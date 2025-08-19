const crypto = require('crypto');
const Logger = require('../utils/logger');

class DistributedAITraining {
    constructor(config) {
        this.config = config;
        this.logger = new Logger();
        this.trainingNodes = new Map(); // Active training nodes
        this.trainingTasks = new Map(); // Current training tasks
        this.modelVersions = new Map(); // Model version history
        this.currentModelVersion = 'v1.0.0';
        this.isInitialized = false;
        
        // Training configuration
        this.trainingConfig = {
            batchSize: 32,
            learningRate: 0.001,
            epochs: 10,
            modelSize: 'medium', // small, medium, large
            distributedTraining: true,
            syncInterval: 30000, // 30 seconds
            checkpointInterval: 300000 // 5 minutes
        };
    }

    async initialize() {
        this.logger.info('🤖 Initializing Distributed AI Training System...');
        
        // Initialize model version tracking
        this.modelVersions.set(this.currentModelVersion, {
            version: this.currentModelVersion,
            createdAt: Date.now(),
            trainingNodes: 0,
            totalTrainingTime: 0,
            accuracy: 0.0,
            parameters: 0,
            status: 'training'
        });

        this.isInitialized = true;
        this.logger.info('✅ Distributed AI Training System initialized');
    }

    /**
     * Register a training node (miner's PC)
     */
    async registerTrainingNode(nodeId, nodeSpecs) {
        if (!this.isInitialized) {
            throw new Error('Distributed AI Training not initialized');
        }

        const node = {
            id: nodeId,
            specs: {
                cpuCores: nodeSpecs.cpuCores || 4,
                cpuSpeed: nodeSpecs.cpuSpeed || 2.5,
                memoryGB: nodeSpecs.memoryGB || 8,
                gpuCores: nodeSpecs.gpuCores || 0,
                gpuMemoryGB: nodeSpecs.gpuMemoryGB || 0,
                storageGB: nodeSpecs.storageGB || 100,
                networkSpeed: nodeSpecs.networkSpeed || 100
            },
            status: 'idle',
            currentTask: null,
            trainingStats: {
                batchesProcessed: 0,
                totalTrainingTime: 0,
                lastSync: Date.now(),
                contributionScore: this.calculateContributionScore(nodeSpecs)
            },
            registeredAt: Date.now(),
            lastHeartbeat: Date.now()
        };

        this.trainingNodes.set(nodeId, node);
        this.logger.info(`💻 Training node registered: ${nodeId} (${node.trainingStats.contributionScore.toFixed(2)} contribution score)`);
        
        return node;
    }

    /**
     * Calculate contribution score based on hardware specs
     */
    calculateContributionScore(specs) {
        const cpuScore = (specs.cpuCores || 1) * (specs.cpuSpeed || 2.0) * 0.3;
        const memoryScore = (specs.memoryGB || 4) * 0.2;
        const gpuScore = (specs.gpuCores || 0) * (specs.gpuMemoryGB || 0) * 0.01 * 0.4;
        const storageScore = Math.min((specs.storageGB || 50) / 100, 1) * 0.1;
        
        return cpuScore + memoryScore + gpuScore + storageScore;
    }

    /**
     * Start distributed training task
     */
    async startTrainingTask(taskId, trainingData, modelType = 'gpt-medium') {
        if (!this.isInitialized) {
            throw new Error('Distributed AI Training not initialized');
        }

        const task = {
            id: taskId,
            modelType,
            trainingData: trainingData,
            status: 'running',
            createdAt: Date.now(),
            assignedNodes: [],
            progress: {
                completedBatches: 0,
                totalBatches: Math.ceil(trainingData.length / this.trainingConfig.batchSize),
                currentEpoch: 0,
                totalEpochs: this.trainingConfig.epochs,
                accuracy: 0.0,
                loss: 1.0
            },
            distributedConfig: {
                ...this.trainingConfig,
                nodeAllocation: this.allocateNodesToTask(taskId)
            }
        };

        this.trainingTasks.set(taskId, task);
        this.logger.info(`🚀 Started distributed training task: ${taskId} (${task.progress.totalBatches} batches)`);
        
        return task;
    }

    /**
     * Allocate available nodes to training task
     */
    allocateNodesToTask(taskId) {
        const availableNodes = Array.from(this.trainingNodes.values())
            .filter(node => node.status === 'idle')
            .sort((a, b) => b.trainingStats.contributionScore - a.trainingStats.contributionScore);

        const maxNodes = Math.min(availableNodes.length, 10); // Max 10 nodes per task
        const allocatedNodes = availableNodes.slice(0, maxNodes);

        // Update node status
        allocatedNodes.forEach(node => {
            node.status = 'training';
            node.currentTask = taskId;
        });

        return allocatedNodes.map(node => ({
            nodeId: node.id,
            contributionScore: node.trainingStats.contributionScore,
            assignedBatches: Math.ceil(this.trainingConfig.batchSize / allocatedNodes.length)
        }));
    }

    /**
     * Process training batch from a node
     */
    async processTrainingBatch(nodeId, taskId, batchData, batchResults) {
        const node = this.trainingNodes.get(nodeId);
        const task = this.trainingTasks.get(taskId);

        if (!node || !task) {
            throw new Error('Invalid node or task');
        }

        // Update node stats
        node.trainingStats.batchesProcessed++;
        node.trainingStats.totalTrainingTime += batchResults.trainingTime || 0;
        node.lastHeartbeat = Date.now();

        // Update task progress
        task.progress.completedBatches++;
        task.progress.accuracy = (task.progress.accuracy + batchResults.accuracy) / 2;
        task.progress.loss = (task.progress.loss + batchResults.loss) / 2;

        // Check if task is complete
        if (task.progress.completedBatches >= task.progress.totalBatches) {
            await this.completeTrainingTask(taskId);
        }

        this.logger.debug(`📊 Training batch processed by ${nodeId}: accuracy=${batchResults.accuracy.toFixed(4)}, loss=${batchResults.loss.toFixed(4)}`);
        
        return {
            success: true,
            nextBatch: this.getNextBatchForNode(nodeId, taskId),
            taskProgress: task.progress
        };
    }

    /**
     * Complete training task and update model
     */
    async completeTrainingTask(taskId) {
        const task = this.trainingTasks.get(taskId);
        if (!task) return;

        // Create new model version
        const newVersion = this.incrementModelVersion();
        const modelVersion = {
            version: newVersion,
            createdAt: Date.now(),
            trainingNodes: task.distributedConfig.nodeAllocation.length,
            totalTrainingTime: Date.now() - task.createdAt,
            accuracy: task.progress.accuracy,
            parameters: this.estimateModelParameters(task.modelType),
            status: 'ready',
            taskId: taskId
        };

        this.modelVersions.set(newVersion, modelVersion);
        this.currentModelVersion = newVersion;

        // Release nodes
        task.distributedConfig.nodeAllocation.forEach(allocation => {
            const node = this.trainingNodes.get(allocation.nodeId);
            if (node) {
                node.status = 'idle';
                node.currentTask = null;
            }
        });

        task.status = 'completed';
        this.logger.info(`🎉 Training task completed: ${taskId} -> Model ${newVersion} (accuracy: ${task.progress.accuracy.toFixed(4)})`);
    }

    /**
     * Increment model version
     */
    incrementModelVersion() {
        const [major, minor, patch] = this.currentModelVersion.split('.').map(Number);
        return `v${major}.${minor}.${patch + 1}`;
    }

    /**
     * Estimate model parameters based on type
     */
    estimateModelParameters(modelType) {
        const parameterMap = {
            'gpt-small': 125000000,    // 125M parameters
            'gpt-medium': 350000000,   // 350M parameters
            'gpt-large': 774000000,    // 774M parameters
            'gpt-xl': 1558000000       // 1.5B parameters
        };
        return parameterMap[modelType] || parameterMap['gpt-medium'];
    }

    /**
     * Get next batch for a specific node
     */
    getNextBatchForNode(nodeId, taskId) {
        const task = this.trainingTasks.get(taskId);
        if (!task) return null;

        // Simple round-robin batch allocation
        const nodeIndex = task.distributedConfig.nodeAllocation.findIndex(a => a.nodeId === nodeId);
        if (nodeIndex === -1) return null;

        const batchIndex = task.progress.completedBatches + nodeIndex;
        if (batchIndex >= task.progress.totalBatches) return null;

        return {
            batchIndex,
            data: task.trainingData.slice(
                batchIndex * this.trainingConfig.batchSize,
                (batchIndex + 1) * this.trainingConfig.batchSize
            )
        };
    }

    /**
     * Get training statistics
     */
    getTrainingStats() {
        const activeNodes = Array.from(this.trainingNodes.values()).filter(n => n.status === 'training');
        const idleNodes = Array.from(this.trainingNodes.values()).filter(n => n.status === 'idle');
        const activeTasks = Array.from(this.trainingTasks.values()).filter(t => t.status === 'running');

        return {
            totalNodes: this.trainingNodes.size,
            activeNodes: activeNodes.length,
            idleNodes: idleNodes.length,
            activeTasks: activeTasks.length,
            currentModelVersion: this.currentModelVersion,
            totalTrainingTime: activeNodes.reduce((sum, n) => sum + n.trainingStats.totalTrainingTime, 0),
            averageContributionScore: Array.from(this.trainingNodes.values())
                .reduce((sum, n) => sum + n.trainingStats.contributionScore, 0) / this.trainingNodes.size
        };
    }

    /**
     * Get node information
     */
    getNodeInfo(nodeId) {
        return this.trainingNodes.get(nodeId);
    }

    /**
     * Get all nodes
     */
    getAllNodes() {
        return Array.from(this.trainingNodes.values());
    }

    /**
     * Get model version history
     */
    getModelVersions() {
        return Array.from(this.modelVersions.values());
    }

    /**
     * Cleanup inactive nodes
     */
    cleanupInactiveNodes(timeoutMs = 300000) { // 5 minutes
        const now = Date.now();
        for (const [nodeId, node] of this.trainingNodes.entries()) {
            if (now - node.lastHeartbeat > timeoutMs) {
                this.trainingNodes.delete(nodeId);
                this.logger.info(`🧹 Removed inactive training node: ${nodeId}`);
            }
        }
    }
}

module.exports = DistributedAITraining;
