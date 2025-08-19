const crypto = require('crypto');
const Logger = require('../utils/logger');

class RewardManager {
    constructor(config) {
        this.config = config;
        this.logger = new Logger();
        this.blockRewards = new Map(); // Track block rewards
        this.contributorRewards = new Map(); // Track contributor rewards
        this.transactionFees = new Map(); // Track transaction fees
        this.computingPowerContributions = new Map(); // Track computing power contributions
        this.totalCoinsMined = 0;
        this.currentBlockReward = config.blockchain.initialBlockReward;
        this.halvingCount = 0;
        this.isInitialized = false;
    }

    async initialize() {
        this.logger.info('💰 Initializing POUW Reward Manager...');
        
        // Calculate current block reward based on total coins mined
        this.updateBlockReward();
        
        this.isInitialized = true;
        this.logger.info(`✅ POUW Reward Manager initialized. Current block reward: ${this.currentBlockReward} VYRON`);
    }

    /**
     * Register computing power contribution from a node
     * This is the key method - nodes register their computing power, not task completion
     * @param {string} address - Node address
     * @param {Object} computingPower - Computing power specification
     */
    async registerComputingPower(address, computingPower) {
        if (!this.isInitialized) {
            throw new Error('Reward Manager not initialized');
        }

        const contribution = {
            address,
            cpuCores: computingPower.cpuCores || 1,
            cpuSpeed: computingPower.cpuSpeed || 2.0, // GHz
            memoryGB: computingPower.memoryGB || 8,
            gpuCores: computingPower.gpuCores || 0,
            gpuMemoryGB: computingPower.gpuMemoryGB || 0,
            networkSpeed: computingPower.networkSpeed || 100, // Mbps
            uptime: computingPower.uptime || 0, // seconds
            lastUpdate: Date.now(),
            totalComputingPower: this.calculateComputingPowerScore(computingPower)
        };

        this.computingPowerContributions.set(address, contribution);
        
        this.logger.info(`💻 Registered computing power for ${address}: ${contribution.totalComputingPower.toFixed(2)} power units`);
        return contribution;
    }

    /**
     * Calculate computing power score based on hardware specifications
     * This determines reward share, not task completion
     */
    calculateComputingPowerScore(computingPower) {
        const cpuScore = (computingPower.cpuCores || 1) * (computingPower.cpuSpeed || 2.0);
        const memoryScore = (computingPower.memoryGB || 8) * 0.1;
        const gpuScore = (computingPower.gpuCores || 0) * (computingPower.gpuMemoryGB || 0) * 0.01;
        const networkScore = (computingPower.networkSpeed || 100) * 0.001;
        const uptimeScore = Math.min((computingPower.uptime || 0) / 86400, 1); // Normalize to 24 hours

        return (cpuScore + memoryScore + gpuScore + networkScore) * (0.5 + 0.5 * uptimeScore);
    }

    /**
     * Update computing power contribution (called periodically)
     */
    async updateComputingPower(address, computingPower) {
        const existing = this.computingPowerContributions.get(address);
        if (!existing) {
            return await this.registerComputingPower(address, computingPower);
        }

        // Update existing contribution
        Object.assign(existing, computingPower);
        existing.lastUpdate = Date.now();
        existing.totalComputingPower = this.calculateComputingPowerScore(computingPower);

        this.logger.debug(`💻 Updated computing power for ${address}: ${existing.totalComputingPower.toFixed(2)} power units`);
        return existing;
    }

    /**
     * Calculate and distribute block rewards according to POUW white paper
     * @param {string} blockHash - The hash of the mined block
     * @param {string} minerAddress - Address of the miner who solved the block
     * @param {number} blockIndex - Current block index
     */
    async distributeBlockRewards(blockHash, minerAddress, blockIndex) {
        if (!this.isInitialized) {
            throw new Error('Reward Manager not initialized');
        }

        this.logger.info(`💰 Distributing POUW block rewards for block ${blockIndex} (${this.currentBlockReward} VYRON)`);

        // Calculate reward distribution
        const puzzleSolverReward = this.currentBlockReward * this.config.mining.rewards.puzzleSolver;
        const contributorsReward = this.currentBlockReward * this.config.mining.rewards.contributors;

        // Reward the puzzle solver (50%)
        await this.addReward(minerAddress, puzzleSolverReward, 'block_puzzle_solver', {
            blockHash,
            blockIndex,
            rewardType: 'puzzle_solver'
        });

        // Distribute rewards to all contributors based on computing power (50%)
        const activeContributors = this.getActiveContributors();
        if (activeContributors.length > 0) {
            const totalComputingPower = activeContributors.reduce((sum, c) => sum + c.totalComputingPower, 0);
            
            for (const contributor of activeContributors) {
                if (contributor.totalComputingPower > 0) {
                    const contributorShare = (contributor.totalComputingPower / totalComputingPower) * contributorsReward;
                    await this.addReward(contributor.address, contributorShare, 'block_contributor', {
                        blockHash,
                        blockIndex,
                        rewardType: 'contributor',
                        computingPower: contributor.totalComputingPower,
                        totalComputingPower,
                        share: contributorShare / contributorsReward
                    });
                }
            }
        }

        // Update total coins mined and check for halving
        this.totalCoinsMined += this.currentBlockReward;
        this.updateBlockReward();

        // Store block reward record
        this.blockRewards.set(blockHash, {
            blockIndex,
            minerAddress,
            totalReward: this.currentBlockReward,
            puzzleSolverReward,
            contributorsReward,
            contributorsCount: activeContributors.length,
            timestamp: Date.now()
        });

        this.logger.info(`✅ POUW block rewards distributed: ${puzzleSolverReward} to solver, ${contributorsReward} to ${activeContributors.length} contributors`);
    }

    /**
     * Process transaction fees according to white paper
     * @param {string} transactionHash - Transaction hash
     * @param {number} transactionAmount - Transaction amount
     */
    async processTransactionFees(transactionHash, transactionAmount) {
        const feeAmount = transactionAmount * this.config.blockchain.transactionFee;
        
        if (feeAmount <= 0) return;

        this.logger.info(`💰 Processing transaction fee: ${feeAmount} VYRON`);

        // Calculate fee distribution
        const minersFee = feeAmount * this.config.blockchain.feeDistribution.miners;
        const operationsFee = feeAmount * this.config.blockchain.feeDistribution.operations;

        // Distribute to miners based on computing power (50%)
        const activeContributors = this.getActiveContributors();
        if (activeContributors.length > 0) {
            const totalComputingPower = activeContributors.reduce((sum, c) => sum + c.totalComputingPower, 0);
            
            for (const contributor of activeContributors) {
                if (contributor.totalComputingPower > 0) {
                    const contributorShare = (contributor.totalComputingPower / totalComputingPower) * minersFee;
                    await this.addReward(contributor.address, contributorShare, 'transaction_fee', {
                        transactionHash,
                        feeAmount,
                        rewardType: 'transaction_fee',
                        computingPower: contributor.totalComputingPower,
                        totalComputingPower
                    });
                }
            }
        }

        // Store operations fee (50%) - will be returned to miners later
        this.transactionFees.set(transactionHash, {
            totalFee: feeAmount,
            minersFee,
            operationsFee,
            timestamp: Date.now()
        });

        this.logger.info(`✅ Transaction fee processed: ${minersFee} to miners, ${operationsFee} to operations`);
    }

    /**
     * Get active contributors (nodes that have been active in the last 5 minutes)
     */
    getActiveContributors() {
        const now = Date.now();
        const activeThreshold = 5 * 60 * 1000; // 5 minutes

        return Array.from(this.computingPowerContributions.values()).filter(contributor => {
            return (now - contributor.lastUpdate) < activeThreshold;
        });
    }

    /**
     * Add reward to a specific address
     */
    async addReward(address, amount, rewardType, metadata = {}) {
        if (!this.contributorRewards.has(address)) {
            this.contributorRewards.set(address, {
                address,
                totalRewards: 0,
                rewards: []
            });
        }

        const contributor = this.contributorRewards.get(address);
        const reward = {
            id: crypto.randomBytes(16).toString('hex'),
            amount,
            type: rewardType,
            timestamp: Date.now(),
            metadata
        };

        contributor.rewards.push(reward);
        contributor.totalRewards += amount;

        this.logger.debug(`💰 Added reward to ${address}: ${amount} VYRON (${rewardType})`);
    }

    /**
     * Update block reward based on halving schedule
     */
    updateBlockReward() {
        const halvings = Math.floor(this.totalCoinsMined / this.config.blockchain.halvingInterval);
        
        if (halvings > this.halvingCount) {
            this.halvingCount = halvings;
            this.currentBlockReward = Math.max(
                this.config.blockchain.minimumReward,
                this.config.blockchain.initialBlockReward / Math.pow(2, halvings)
            );
            
            this.logger.info(`📉 Block reward halved! New reward: ${this.currentBlockReward} VYRON (halving #${halvings})`);
        }
    }

    /**
     * Get current reward statistics
     */
    getRewardStats() {
        const totalRewards = Array.from(this.contributorRewards.values())
            .reduce((sum, c) => sum + c.totalRewards, 0);

        const totalFees = Array.from(this.transactionFees.values())
            .reduce((sum, f) => sum + f.totalFee, 0);

        const activeContributors = this.getActiveContributors();
        const totalComputingPower = activeContributors.reduce((sum, c) => sum + c.totalComputingPower, 0);

        return {
            currentBlockReward: this.currentBlockReward,
            totalCoinsMined: this.totalCoinsMined,
            halvingCount: this.halvingCount,
            totalRewardsDistributed: totalRewards,
            totalTransactionFees: totalFees,
            activeContributorCount: activeContributors.length,
            totalComputingPower: totalComputingPower,
            averageComputingPower: activeContributors.length > 0 ? totalComputingPower / activeContributors.length : 0,
            blockRewardCount: this.blockRewards.size,
            transactionFeeCount: this.transactionFees.size,
            nextHalvingAt: this.config.blockchain.halvingInterval - (this.totalCoinsMined % this.config.blockchain.halvingInterval)
        };
    }

    /**
     * Get rewards for a specific address
     */
    getAddressRewards(address) {
        const contributor = this.contributorRewards.get(address);
        const computingPower = this.computingPowerContributions.get(address);
        
        if (!contributor) {
            return {
                address,
                totalRewards: 0,
                rewards: [],
                computingPower: computingPower || null
            };
        }
        
        return {
            ...contributor,
            computingPower: computingPower || null
        };
    }

    /**
     * Get all contributor rewards with computing power info
     */
    getAllContributorRewards() {
        return Array.from(this.contributorRewards.values()).map(contributor => {
            const computingPower = this.computingPowerContributions.get(contributor.address);
            return {
                ...contributor,
                computingPower: computingPower || null
            };
        });
    }

    /**
     * Get computing power leaderboard
     */
    getComputingPowerLeaderboard() {
        const activeContributors = this.getActiveContributors();
        return activeContributors
            .sort((a, b) => b.totalComputingPower - a.totalComputingPower)
            .map((contributor, index) => ({
                rank: index + 1,
                address: contributor.address,
                computingPower: contributor.totalComputingPower,
                cpuCores: contributor.cpuCores,
                memoryGB: contributor.memoryGB,
                gpuCores: contributor.gpuCores,
                uptime: contributor.uptime,
                lastUpdate: contributor.lastUpdate
            }));
    }

    /**
     * Remove inactive contributors (cleanup)
     */
    cleanupInactiveContributors() {
        const now = Date.now();
        const inactiveThreshold = 10 * 60 * 1000; // 10 minutes

        for (const [address, contributor] of this.computingPowerContributions.entries()) {
            if ((now - contributor.lastUpdate) > inactiveThreshold) {
                this.computingPowerContributions.delete(address);
                this.logger.debug(`👋 Removed inactive contributor: ${address}`);
            }
        }
    }
}

module.exports = RewardManager;
