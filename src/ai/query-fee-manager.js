const crypto = require('crypto');
const Logger = require('../utils/logger');

class AIQueryFeeManager {
    constructor(config) {
        this.config = config;
        this.logger = new Logger();
        this.queryFees = new Map();
        this.feeTransactions = new Map();
        this.isInitialized = false;
    }

    async initialize() {
        this.logger.info('💰 Initializing AI Query Fee Manager...');
        
        // Validate fee configuration
        this.validateFeeConfig();
        
        // Initialize fee wallets
        await this.initializeFeeWallets();
        
        this.isInitialized = true;
        this.logger.info('✅ AI Query Fee Manager initialized successfully');
    }

    validateFeeConfig() {
        const feeConfig = this.config.get('ai.queryFee');
        
        if (!feeConfig || !feeConfig.amount || feeConfig.amount <= 0) {
            throw new Error('Invalid AI query fee amount');
        }

        if (!feeConfig.distribution || 
            !feeConfig.distribution.rewardsWallet || 
            !feeConfig.distribution.maintenanceWallet) {
            throw new Error('Invalid fee distribution configuration');
        }

        const totalDistribution = feeConfig.distribution.rewardsWallet + feeConfig.distribution.maintenanceWallet;
        if (Math.abs(totalDistribution - 1.0) > 0.001) {
            throw new Error('Fee distribution must sum to 1.0');
        }

        this.logger.info(`💰 AI Query Fee: ${feeConfig.amount} VYRON`);
        this.logger.info(`💰 Distribution: ${feeConfig.distribution.rewardsWallet * 100}% rewards, ${feeConfig.distribution.maintenanceWallet * 100}% maintenance`);
    }

    async initializeFeeWallets() {
        const feeConfig = this.config.get('ai.queryFee');
        
        // Initialize rewards wallet
        this.rewardsWallet = {
            address: feeConfig.wallets.rewards,
            balance: 0,
            totalFeesCollected: 0,
            lastUpdated: Date.now()
        };

        // Initialize maintenance wallet
        this.maintenanceWallet = {
            address: feeConfig.wallets.maintenance,
            balance: 0,
            totalFeesCollected: 0,
            lastUpdated: Date.now()
        };

        this.logger.info(`💰 Rewards wallet: ${this.rewardsWallet.address}`);
        this.logger.info(`💰 Maintenance wallet: ${this.maintenanceWallet.address}`);
    }

    /**
     * Process AI query fee
     * @param {string} userAddress - Address of the user making the query
     * @param {string} queryId - Unique identifier for the query
     * @param {string} modelType - Type of AI model used
     * @param {object} queryData - Query data for transaction
     * @returns {object} Fee transaction details
     */
    async processQueryFee(userAddress, queryId, modelType, queryData = {}) {
        if (!this.isInitialized) {
            throw new Error('AI Query Fee Manager not initialized');
        }

        const feeConfig = this.config.get('ai.queryFee');
        const feeAmount = feeConfig.amount;

        // Calculate fee distribution
        const rewardsAmount = feeAmount * feeConfig.distribution.rewardsWallet;
        const maintenanceAmount = feeAmount * feeConfig.distribution.maintenanceWallet;

        // Create fee transaction
        const feeTransaction = {
            id: this.generateTransactionId(),
            userAddress: userAddress,
            queryId: queryId,
            modelType: modelType,
            totalFee: feeAmount,
            rewardsAmount: rewardsAmount,
            maintenanceAmount: maintenanceAmount,
            timestamp: Date.now(),
            status: 'pending',
            blockHash: null,
            transactionHash: null
        };

        // Store fee transaction
        this.feeTransactions.set(feeTransaction.id, feeTransaction);

        // Update wallet balances
        this.rewardsWallet.balance += rewardsAmount;
        this.rewardsWallet.totalFeesCollected += rewardsAmount;
        this.rewardsWallet.lastUpdated = Date.now();

        this.maintenanceWallet.balance += maintenanceAmount;
        this.maintenanceWallet.totalFeesCollected += maintenanceAmount;
        this.maintenanceWallet.lastUpdated = Date.now();

        // Log the fee transaction
        this.logger.info(`💰 AI Query Fee processed: ${feeAmount} VYRON`, {
            queryId: queryId,
            userAddress: userAddress,
            modelType: modelType,
            rewardsAmount: rewardsAmount,
            maintenanceAmount: maintenanceAmount
        });

        return feeTransaction;
    }

    /**
     * Get fee statistics
     * @returns {object} Fee statistics
     */
    getFeeStats() {
        const totalTransactions = this.feeTransactions.size;
        const totalFeesCollected = Array.from(this.feeTransactions.values())
            .reduce((sum, tx) => sum + tx.totalFee, 0);

        return {
            totalTransactions: totalTransactions,
            totalFeesCollected: totalFeesCollected,
            rewardsWallet: {
                address: this.rewardsWallet.address,
                balance: this.rewardsWallet.balance,
                totalFeesCollected: this.rewardsWallet.totalFeesCollected,
                lastUpdated: this.rewardsWallet.lastUpdated
            },
            maintenanceWallet: {
                address: this.maintenanceWallet.address,
                balance: this.maintenanceWallet.balance,
                totalFeesCollected: this.maintenanceWallet.totalFeesCollected,
                lastUpdated: this.maintenanceWallet.lastUpdated
            },
            feeConfig: this.config.get('ai.queryFee')
        };
    }

    /**
     * Get recent fee transactions
     * @param {number} limit - Number of recent transactions to return
     * @returns {Array} Recent fee transactions
     */
    getRecentFeeTransactions(limit = 10) {
        const transactions = Array.from(this.feeTransactions.values())
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, limit);

        return transactions;
    }

    /**
     * Get fee transactions by user
     * @param {string} userAddress - User address to filter by
     * @returns {Array} User's fee transactions
     */
    getUserFeeTransactions(userAddress) {
        return Array.from(this.feeTransactions.values())
            .filter(tx => tx.userAddress === userAddress)
            .sort((a, b) => b.timestamp - a.timestamp);
    }

    /**
     * Get fee transactions by model type
     * @param {string} modelType - Model type to filter by
     * @returns {Array} Fee transactions for the model type
     */
    getModelTypeFeeTransactions(modelType) {
        return Array.from(this.feeTransactions.values())
            .filter(tx => tx.modelType === modelType)
            .sort((a, b) => b.timestamp - a.timestamp);
    }

    /**
     * Calculate user's total fees paid
     * @param {string} userAddress - User address
     * @returns {number} Total fees paid by user
     */
    getUserTotalFees(userAddress) {
        return this.getUserFeeTransactions(userAddress)
            .reduce((sum, tx) => sum + tx.totalFee, 0);
    }

    /**
     * Get fee breakdown by model type
     * @returns {object} Fee breakdown by model type
     */
    getFeeBreakdownByModel() {
        const breakdown = {};
        
        for (const tx of this.feeTransactions.values()) {
            if (!breakdown[tx.modelType]) {
                breakdown[tx.modelType] = {
                    totalFees: 0,
                    transactionCount: 0,
                    averageFee: 0
                };
            }
            
            breakdown[tx.modelType].totalFees += tx.totalFee;
            breakdown[tx.modelType].transactionCount += 1;
        }

        // Calculate averages
        for (const modelType in breakdown) {
            breakdown[modelType].averageFee = breakdown[modelType].totalFees / breakdown[modelType].transactionCount;
        }

        return breakdown;
    }

    /**
     * Validate if user has sufficient balance for query fee
     * @param {string} userAddress - User address
     * @param {number} userBalance - User's current balance
     * @returns {boolean} True if user has sufficient balance
     */
    hasSufficientBalance(userAddress, userBalance) {
        const feeAmount = this.config.get('ai.queryFee.amount');
        return userBalance >= feeAmount;
    }

    /**
     * Get required fee amount for AI query
     * @returns {number} Required fee amount
     */
    getRequiredFeeAmount() {
        return this.config.get('ai.queryFee.amount');
    }

    /**
     * Generate unique transaction ID
     * @returns {string} Transaction ID
     */
    generateTransactionId() {
        return crypto.randomBytes(16).toString('hex');
    }

    /**
     * Clean up old fee transactions (for memory management)
     * @param {number} maxAge - Maximum age in milliseconds
     */
    cleanupOldTransactions(maxAge = 30 * 24 * 60 * 60 * 1000) { // 30 days
        const cutoffTime = Date.now() - maxAge;
        let cleanedCount = 0;

        for (const [id, transaction] of this.feeTransactions.entries()) {
            if (transaction.timestamp < cutoffTime) {
                this.feeTransactions.delete(id);
                cleanedCount++;
            }
        }

        if (cleanedCount > 0) {
            this.logger.info(`🧹 Cleaned up ${cleanedCount} old fee transactions`);
        }
    }

    /**
     * Export fee data for backup
     * @returns {object} Fee data for backup
     */
    exportFeeData() {
        return {
            rewardsWallet: this.rewardsWallet,
            maintenanceWallet: this.maintenanceWallet,
            feeTransactions: Array.from(this.feeTransactions.values()),
            stats: this.getFeeStats(),
            exportTimestamp: Date.now()
        };
    }

    /**
     * Import fee data from backup
     * @param {object} feeData - Fee data to import
     */
    importFeeData(feeData) {
        if (feeData.rewardsWallet) {
            this.rewardsWallet = feeData.rewardsWallet;
        }
        
        if (feeData.maintenanceWallet) {
            this.maintenanceWallet = feeData.maintenanceWallet;
        }
        
        if (feeData.feeTransactions) {
            this.feeTransactions.clear();
            for (const tx of feeData.feeTransactions) {
                this.feeTransactions.set(tx.id, tx);
            }
        }

        this.logger.info(`📥 Imported ${feeData.feeTransactions?.length || 0} fee transactions`);
    }
}

module.exports = AIQueryFeeManager;
