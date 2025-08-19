const crypto = require('crypto');
const Logger = require('../utils/logger');
// Use simple model manager to avoid TensorFlow dependencies
const AIModelManager = require('./models-simple');
const AIQueryFeeManager = require('./query-fee-manager');

class AIPlatform {
    constructor(config) {
        this.config = config;
        this.logger = new Logger();
        this.tasks = new Map();
        this.activeTasks = new Map();
        this.completedTasks = new Map();
        this.contributors = new Map();
        this.models = new Map();
        this.isInitialized = false;
        this.taskQueue = [];
        this.modelManager = new AIModelManager();
        this.queryFeeManager = new AIQueryFeeManager(config);
        this.computationAllocation = {
            mining: 0.05, // 5% for mining
            ai: 0.95      // 95% for AI tasks
        };
    }

    async initialize() {
        this.logger.info('🤖 Initializing AI Platform...');
        
        // Initialize AI model manager
        await this.modelManager.initialize();
        
        // Initialize AI query fee manager
        await this.queryFeeManager.initialize();
        
        // Initialize AI models
        await this.initializeModels();
        
        // Load existing tasks and contributors
        await this.loadState();
        
        this.isInitialized = true;
        this.logger.info('✅ AI Platform initialized successfully');
    }

    async initializeModels() {
        // Get models from the model manager
        const availableModels = this.modelManager.getAvailableModels();
        
        // Initialize different AI model types
        for (const [type, models] of Object.entries(availableModels)) {
            this.models.set(type, models[0]); // Use the first model of each type
        }

        this.logger.info(`📚 Initialized ${this.models.size} AI model types`);
    }

    async loadState() {
        // In a real implementation, this would load from persistent storage
        this.logger.info('📚 Loading AI Platform state...');
    }

    async start() {
        this.logger.info('🚀 Starting AI Platform...');
        
        // Start task distribution
        this.startTaskDistribution();
        
        // Start contributor monitoring
        this.startContributorMonitoring();
        
        this.logger.info('✅ AI Platform started');
    }

    async stop() {
        this.logger.info('🛑 Stopping AI Platform...');
        // Cleanup and save state
        await this.saveState();
        this.logger.info('✅ AI Platform stopped');
    }

    async shutdown() {
        return await this.stop();
    }

    startTaskDistribution() {
        // Distribute tasks every 30 seconds
        setInterval(async () => {
            await this.distributeTasks();
        }, 30000);
    }

    startContributorMonitoring() {
        // Monitor contributors every minute
        setInterval(async () => {
            await this.updateContributorStats();
        }, 60000);
    }

    async distributeTasks() {
        if (this.taskQueue.length === 0) {
            return;
        }

        const availableContributors = this.getAvailableContributors();
        if (availableContributors.length === 0) {
            return;
        }

        // Distribute tasks based on contributor capabilities
        for (const contributor of availableContributors) {
            if (this.taskQueue.length === 0) break;

            const task = this.taskQueue.shift();
            await this.assignTaskToContributor(task, contributor);
        }

        this.logger.debug(`📤 Distributed ${this.taskQueue.length} tasks to contributors`);
    }

    async assignTaskToContributor(task, contributor) {
        // Check if contributor can handle this task type
        if (!this.canHandleTask(contributor, task)) {
            this.taskQueue.push(task); // Put back in queue
            return;
        }

        // Assign task to contributor
        task.assignedTo = contributor.address;
        task.assignedAt = Date.now();
        task.status = 'assigned';

        this.activeTasks.set(task.id, task);
        this.tasks.set(task.id, task);

        // Notify contributor (in real implementation, this would be via network)
        this.logger.info(`📋 Task ${task.id} assigned to ${contributor.address}`);
    }

    canHandleTask(contributor, task) {
        const model = this.models.get(task.modelType);
        if (!model) return false;

        // Check if contributor has enough resources
        return contributor.availableMemory >= model.memoryRequirement &&
               contributor.cpuCores >= 1; // Minimum requirement
    }

    async createTask(input, modelType, priority = 'normal', userAddress = null) {
        const taskId = this.generateTaskId();
        const inputHash = this.calculateHash(JSON.stringify(input));

        // Process query fee if user address is provided
        let feeTransaction = null;
        if (userAddress) {
            try {
                feeTransaction = await this.queryFeeManager.processQueryFee(
                    userAddress, 
                    taskId, 
                    modelType, 
                    { input, priority }
                );
                this.logger.info(`💰 Query fee processed for task ${taskId}: ${feeTransaction.totalFee} VYRON`);
            } catch (error) {
                this.logger.error(`❌ Failed to process query fee for task ${taskId}:`, error.message);
                throw new Error(`Query fee processing failed: ${error.message}`);
            }
        }

        const task = {
            id: taskId,
            input: input,
            inputHash: inputHash,
            modelType: modelType,
            priority: priority,
            status: 'pending',
            createdAt: Date.now(),
            assignedTo: null,
            assignedAt: null,
            completedAt: null,
            result: null,
            resultHash: null,
            computationTime: 0,
            reward: this.calculateTaskReward(modelType),
            userAddress: userAddress,
            feeTransaction: feeTransaction
        };

        this.tasks.set(taskId, task);
        this.taskQueue.push(task);

        this.logger.info(`📝 Created AI task ${taskId} (${modelType})${userAddress ? ` for user ${userAddress}` : ''}`);
        return task;
    }

    async completeTask(taskId, result, computationTime) {
        const task = this.tasks.get(taskId);
        if (!task) {
            throw new Error('Task not found');
        }

        if (task.status !== 'assigned') {
            throw new Error('Task is not assigned');
        }

        // Verify result
        const resultHash = this.calculateHash(JSON.stringify(result));
        if (resultHash !== task.resultHash) {
            throw new Error('Result verification failed');
        }

        // Update task
        task.status = 'completed';
        task.completedAt = Date.now();
        task.result = result;
        task.resultHash = resultHash;
        task.computationTime = computationTime;

        // Move to completed tasks
        this.completedTasks.set(taskId, task);
        this.activeTasks.delete(taskId);

        // Update contributor stats
        await this.updateContributorContribution(task.assignedTo, computationTime);

        this.logger.info(`✅ Task ${taskId} completed by ${task.assignedTo}`);
        return task;
    }

    async processAITask(taskId) {
        const task = this.tasks.get(taskId);
        if (!task) {
            throw new Error('Task not found');
        }

        if (task.status !== 'assigned') {
            throw new Error('Task is not assigned');
        }

        try {
            // Process the task using the model manager
            const result = await this.modelManager.processTask(task);
            
            // Update task with result
            task.status = 'completed';
            task.completedAt = Date.now();
            task.result = result;
            task.resultHash = this.calculateHash(JSON.stringify(result));
            task.computationTime = result.processingTime;

            // Move to completed tasks
            this.completedTasks.set(taskId, task);
            this.activeTasks.delete(taskId);

            // Update contributor stats
            await this.updateContributorContribution(task.assignedTo, result.processingTime);

            this.logger.info(`✅ AI Task ${taskId} processed successfully`);
            return task;
            
        } catch (error) {
            task.status = 'failed';
            task.error = error.message;
            this.logger.error(`❌ AI Task ${taskId} failed:`, error.message);
            throw error;
        }
    }

    async updateContributorContribution(address, computationTime) {
        let contributor = this.contributors.get(address);
        if (!contributor) {
            contributor = {
                address: address,
                totalComputationTime: 0,
                tasksCompleted: 0,
                lastActive: Date.now(),
                availableMemory: 8, // GB
                cpuCores: 4,
                contribution: 0
            };
            this.contributors.set(address, contributor);
        }

        contributor.totalComputationTime += computationTime;
        contributor.tasksCompleted += 1;
        contributor.lastActive = Date.now();
        contributor.contribution = this.calculateContribution(contributor);

        this.logger.debug(`📊 Updated contribution for ${address}: ${contributor.contribution}`);
    }

    calculateContribution(contributor) {
        // Calculate contribution based on computation time and tasks completed
        const timeWeight = 0.7;
        const taskWeight = 0.3;
        
        const timeScore = Math.log(contributor.totalComputationTime + 1) / Math.log(1000000);
        const taskScore = Math.log(contributor.tasksCompleted + 1) / Math.log(1000);
        
        return (timeScore * timeWeight) + (taskScore * taskWeight);
    }

    // Note: No individual task rewards in POUW system
    // Rewards are based on computing power contribution, not task completion
    calculateTaskReward(modelType) {
        // In POUW, you don't get rewarded for completing individual tasks
        // You get rewarded for donating computing power to the ecosystem
        return 0;
    }

    getAvailableContributors() {
        const now = Date.now();
        const activeThreshold = 5 * 60 * 1000; // 5 minutes

        return Array.from(this.contributors.values()).filter(contributor => {
            return (now - contributor.lastActive) < activeThreshold;
        });
    }

    getActiveTaskCount() {
        return this.activeTasks.size;
    }

    getPendingTaskCount() {
        return this.taskQueue.length;
    }

    getCompletedTaskCount() {
        return this.completedTasks.size;
    }

    getContributorCount() {
        return this.contributors.size;
    }

    getStatus() {
        return {
            active: this.isInitialized,
            activeTasks: this.getActiveTaskCount(),
            pendingTasks: this.getPendingTaskCount(),
            completedTasks: this.getCompletedTaskCount(),
            contributors: this.getContributorCount(),
            models: this.models.size,
            queryFees: this.queryFeeManager.getFeeStats()
        };
    }

    generateTaskId() {
        return crypto.randomBytes(16).toString('hex');
    }

    calculateHash(data) {
        return crypto.createHash('sha256').update(data).digest('hex');
    }

    async saveState() {
        // In a real implementation, this would save to persistent storage
        this.logger.debug('💾 Saving AI Platform state...');
    }

    async updateContributorStats() {
        // Update contributor statistics and remove inactive ones
        const now = Date.now();
        const inactiveThreshold = 10 * 60 * 1000; // 10 minutes

        for (const [address, contributor] of this.contributors.entries()) {
            if ((now - contributor.lastActive) > inactiveThreshold) {
                this.contributors.delete(address);
                this.logger.debug(`👋 Removed inactive contributor: ${address}`);
            }
        }
    }

    // Methods for mining engine integration
    getComputationAllocation() {
        return this.computationAllocation;
    }

    getActiveContributorsForMining() {
        return Array.from(this.contributors.values()).map(contributor => ({
            address: contributor.address,
            contribution: contributor.contribution,
            lastActive: contributor.lastActive
        }));
    }

    getAITaskHash() {
        // Generate a hash representing all active AI tasks
        const activeTaskData = Array.from(this.activeTasks.values()).map(task => ({
            id: task.id,
            modelType: task.modelType,
            inputHash: task.inputHash,
            assignedTo: task.assignedTo
        }));

        return this.calculateHash(JSON.stringify(activeTaskData));
    }
}

module.exports = AIPlatform;
