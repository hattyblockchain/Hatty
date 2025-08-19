//! VYRON Hybrid Blockchain Node
//! Combines Rust core (blockchain, mining, crypto) with JavaScript AI layer

const VyronBridge = require('./js-bridge');
const AIPlatform = require('./ai/platform');
const Config = require('./config/config');
const Logger = require('./utils/logger');

class AIBlockchainNode {
    constructor() {
        this.bridge = new VyronBridge();
        this.aiPlatform = null;
        this.config = null;
        this.logger = null;
        this.isInitialized = false;
    }

    /**
     * Initialize the hybrid VYRON node
     */
    async initialize() {
        try {
            this.logger = new Logger();
            this.logger.info('🚀 Initializing VYRON Hybrid Blockchain Node...');

            // Initialize configuration
            this.config = new Config();
            this.logger.info('✅ Configuration loaded');

            // Initialize Rust core
            await this.bridge.initialize();
            this.logger.info('✅ Rust core initialized');

            // Initialize AI platform (JavaScript layer)
            this.aiPlatform = new AIPlatform(this.config);
            await this.aiPlatform.initialize();
            this.logger.info('✅ AI platform initialized');

            this.isInitialized = true;
            this.logger.info('🎉 VYRON Hybrid Node fully initialized');

            // Start periodic tasks
            this.startPeriodicTasks();

            return true;
        } catch (error) {
            this.logger?.error('❌ Failed to initialize VYRON node:', error);
            throw error;
        }
    }

    /**
     * Start periodic background tasks
     */
    startPeriodicTasks() {
        // Sync blockchain every 30 seconds
        this.syncInterval = setInterval(() => {
            this.syncBlockchain();
        }, 30000);

        // Distribute AI tasks every 10 seconds
        this.distributeInterval = setInterval(() => {
            this.distributeAITasks();
        }, 10000);

        // Check rewards every 60 seconds
        this.rewardsInterval = setInterval(() => {
            this.checkRewards();
        }, 60000);

        this.logger.info('🔄 Periodic tasks started');
    }

    /**
     * Sync blockchain with network
     */
    async syncBlockchain() {
        try {
            // This would call Rust core blockchain sync
            this.logger.debug('Syncing blockchain...');
        } catch (error) {
            this.logger.error('Failed to sync blockchain:', error);
        }
    }

    /**
     * Distribute AI tasks to contributors
     */
    async distributeAITasks() {
        try {
            await this.aiPlatform.distributeTasks();
            this.logger.debug('AI tasks distributed');
        } catch (error) {
            this.logger.error('Failed to distribute AI tasks:', error);
        }
    }

    /**
     * Check and distribute rewards
     */
    async checkRewards() {
        try {
            // This would call Rust core reward distribution
            this.logger.debug('Checking rewards...');
        } catch (error) {
            this.logger.error('Failed to check rewards:', error);
        }
    }

    /**
     * Get node status
     */
    getStatus() {
        return {
            initialized: this.isInitialized,
            coreVersion: this.bridge.getVersion(),
            coreFeatures: this.bridge.getFeatures(),
            aiPlatform: this.aiPlatform?.getStatus(),
            config: this.config?.getConfig()
        };
    }

    /**
     * Create AI task
     */
    async createAITask(input, model, userAddress = null) {
        if (!this.isInitialized) {
            throw new Error('Node not initialized');
        }
        return await this.aiPlatform.createTask(input, model, 'normal', userAddress);
    }

    /**
     * Get AI platform status
     */
    getAIPlatformStatus() {
        return this.aiPlatform?.getStatus();
    }

    /**
     * Get configuration
     */
    getConfig() {
        return this.config?.getConfig();
    }

    /**
     * Shutdown the node
     */
    async shutdown() {
        try {
            this.logger.info('🛑 Shutting down VYRON node...');
            
            // Clear periodic tasks
            if (this.syncInterval) {
                clearInterval(this.syncInterval);
            }
            if (this.distributeInterval) {
                clearInterval(this.distributeInterval);
            }
            if (this.rewardsInterval) {
                clearInterval(this.rewardsInterval);
            }
            
            // Shutdown AI platform
            if (this.aiPlatform) {
                await this.aiPlatform.stop();
            }

            this.isInitialized = false;
            this.logger.info('✅ VYRON node shutdown complete');
        } catch (error) {
            this.logger.error('❌ Error during shutdown:', error);
            throw error;
        }
    }
}

module.exports = AIBlockchainNode;
