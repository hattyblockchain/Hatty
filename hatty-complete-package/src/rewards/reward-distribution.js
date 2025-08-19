const chalk = require('chalk');
const crypto = require('crypto');

class RewardDistribution {
    constructor() {
        // VYRON Official Wallets
        this.vyronWallets = {
            maintenance: '0x6F1358C31a64308B83DE2dc96E9fc80eAcb3913F',
            rewards: '0x60d48278e52Ce293DC8C382C906Fdd9Ec4b681F3'
        };
        
        // New reward distribution: 30% individual miner + 70% distributed among all miners
        this.rewardDistribution = {
            individualMiner: 0.3, // 30% to the miner who solves the block
            distributedPool: 0.7  // 70% distributed among all miners based on computing contribution
        };
        
        // Load config to get tokenomics
        let config;
        try {
            config = require('../../mining-config.json');
        } catch (error) {
            config = { tokenomics: { initialBlockReward: 20 } };
        }
        
        this.blockReward = config.tokenomics?.initialBlockReward || 20; // VYRON per block
        this.halvingBlocks = 100000; // Blocks between halvings
        
        // Transaction fees split: 70% to rewards, 30% to maintenance
        this.transactionFees = {
            standardTransfer: 0.001, // 0.1% for standard transfers
            aiQuery: 0.000001, // 0.0001% for AI queries
            smartContract: 0.005, // 0.5% for smart contract interactions
            rewardsShare: 0.70, // 70% of transaction fees to rewards
            maintenanceShare: 0.30 // 30% of transaction fees to maintenance
        };
        
        console.log(chalk.blue('💰 Hatty Reward Distribution System Initialized'));
        console.log(chalk.blue(`⛏️ Individual Miner: ${(this.rewardDistribution.individualMiner * 100).toFixed(1)}% of block rewards`));
        console.log(chalk.blue(`🌐 Distributed Pool: ${(this.rewardDistribution.distributedPool * 100).toFixed(1)}% shared among all miners`));
        console.log(chalk.blue(`💸 Transaction Fees: ${(this.transactionFees.rewardsShare * 100).toFixed(1)}% to rewards, ${(this.transactionFees.maintenanceShare * 100).toFixed(1)}% to maintenance`));
        console.log(chalk.blue(`🎁 Rewards Wallet: ${this.vyronWallets.rewards}`));
        console.log(chalk.blue(`🔧 Maintenance Wallet: ${this.vyronWallets.maintenance}`));
        
        // Initialize computing contribution tracking
        this.computingContributions = new Map(); // minerAddress -> computingPower
        this.totalNetworkPower = 0;
    }
    
    calculateBlockReward(blockHeight) {
        // Calculate halving events
        const halvingEvents = Math.floor((blockHeight - 1) / this.halvingBlocks);
        const currentBlockReward = this.blockReward / Math.pow(2, halvingEvents);
        
        return {
            totalReward: currentBlockReward,
            individualReward: currentBlockReward * this.rewardDistribution.individualMiner, // 30% for individual miner
            distributedPool: currentBlockReward * this.rewardDistribution.distributedPool, // 70% for distributed pool
            halvingEvents: halvingEvents,
            era: halvingEvents + 1
        };
    }
    
    distributeRewards(blockHeight, minerAddress, miningPower = 1.0, totalNetworkPower = 1.0, winnerAddress = null) {
        const rewards = this.calculateBlockReward(blockHeight);
        
        // Individual miner (puzzle solver) gets 30% only if this miner is the winner
        const isWinner = winnerAddress ? (minerAddress === winnerAddress) : true; // backward-compatible default
        const individualReward = isWinner ? rewards.individualReward : 0;
        
        // Calculate distributed pool share based on computing contribution
        const distributedShare = (rewards.distributedPool * miningPower) / totalNetworkPower;
        
        // Total reward for this miner
        const totalMinerReward = individualReward + distributedShare;
        
        return {
            blockHeight: blockHeight,
            totalReward: rewards.totalReward,
            individualReward: individualReward,
            distributedPool: rewards.distributedPool,
            distributedShare: distributedShare,
            totalMinerReward: totalMinerReward,
            miningPower: miningPower,
            networkPower: totalNetworkPower,
            halvingEvents: rewards.halvingEvents,
            era: rewards.era,
            timestamp: Date.now()
        };
    }
    
    getMaintenanceWallets() {
        return this.maintenanceWallets;
    }
    
    getVyronWallets() {
        return this.vyronWallets;
    }
    
    getMaintenanceBalance() {
        const balances = {};
        for (const [walletType, wallet] of Object.entries(this.maintenanceWallets)) {
            balances[walletType] = {
                address: wallet.address,
                percentage: wallet.percentage,
                description: wallet.description,
                // Simulate accumulated balance (in real implementation, this would query the blockchain)
                accumulatedBalance: Math.floor(Math.random() * 10000) + 1000
            };
        }
        return balances;
    }
    
    // Track computing contribution for a miner
    updateComputingContribution(minerAddress, computingPower) {
        const oldPower = this.computingContributions.get(minerAddress) || 0;
        this.totalNetworkPower = this.totalNetworkPower - oldPower + computingPower;
        this.computingContributions.set(minerAddress, computingPower);
        
        console.log(chalk.green(`📊 Updated computing contribution for ${minerAddress}: ${computingPower.toFixed(2)} (Total Network: ${this.totalNetworkPower.toFixed(2)})`));
    }
    
    // Get computing contribution for a miner
    getComputingContribution(minerAddress) {
        return this.computingContributions.get(minerAddress) || 0;
    }
    
    // Get total network computing power
    getTotalNetworkPower() {
        return this.totalNetworkPower;
    }
    
    // Get all computing contributions
    getAllComputingContributions() {
        const contributions = {};
        for (const [address, power] of this.computingContributions) {
            contributions[address] = {
                computingPower: power,
                percentage: this.totalNetworkPower > 0 ? (power / this.totalNetworkPower * 100) : 0
            };
        }
        return contributions;
    }
    
    getRewardsBalance() {
        // Simulate rewards wallet balance
        return {
            address: this.vyronWallets.rewards,
            description: 'Hatty Rewards Pool',
            accumulatedBalance: Math.floor(Math.random() * 50000) + 5000,
            lastUpdated: new Date().toISOString()
        };
    }
    
    validateTransaction(transaction) {
        // Validate transaction structure
        if (!transaction.from || !transaction.to || !transaction.amount) {
            return { valid: false, error: 'Invalid transaction structure' };
        }
        
        // Validate amount
        if (transaction.amount <= 0) {
            return { valid: false, error: 'Invalid amount' };
        }
        
        // Validate addresses
        if (!this.isValidAddress(transaction.from) || !this.isValidAddress(transaction.to)) {
            return { valid: false, error: 'Invalid address format' };
        }
        
        return { valid: true };
    }
    
    isValidAddress(address) {
        // VYRON address validation
        if (address.startsWith('VYRON_')) {
            return address.length >= 10 && address.length <= 50;
        }
        // Ethereum address validation
        if (address.startsWith('0x')) {
            return /^0x[a-fA-F0-9]{40}$/.test(address);
        }
        return false;
    }
    
    generateMaintenanceReport(blockHeight) {
        const rewards = this.calculateBlockReward(blockHeight);
        const maintenanceBalances = this.getMaintenanceBalance();
        const rewardsBalance = this.getRewardsBalance();
        
        return {
            blockHeight: blockHeight,
            totalBlockReward: rewards.totalReward,
            maintenanceAllocation: rewards.maintenanceReward,
            maintenanceWallets: maintenanceBalances,
            rewardsWallet: rewardsBalance,
            halvingEvents: rewards.halvingEvents,
            era: rewards.era,
            timestamp: Date.now()
        };
    }
    
    // Simulate mining a block and distributing rewards
    mineBlock(blockHeight, minerAddress, miningPower = 1.0) {
        console.log(chalk.green(`\n⛏️ Mining Block ${blockHeight}...`));
        
        const distribution = this.distributeRewards(blockHeight, minerAddress, miningPower);
        
        console.log(chalk.blue(`💰 Block Reward: ${distribution.totalReward} VYRON`));
        console.log(chalk.green(`⛏️ Miner Reward: ${distribution.minerReward.toFixed(2)} VYRON`));
        console.log(chalk.yellow(`🔧 Maintenance: ${distribution.maintenanceReward.toFixed(2)} VYRON`));
        
        // Log maintenance distribution
        console.log(chalk.blue('\n📊 Maintenance Distribution:'));
        for (const [walletType, wallet] of Object.entries(distribution.maintenanceDistribution)) {
            console.log(chalk.blue(`   ${wallet.description}: ${wallet.amount.toFixed(2)} VYRON`));
        }
        
        console.log(chalk.blue(`\n🎁 Rewards Pool: ${this.vyronWallets.rewards}`));
        
        return distribution;
    }
    
    // Get comprehensive wallet information
    getWalletInfo() {
        return {
            maintenance: {
                address: this.vyronWallets.maintenance,
                description: 'VYRON Maintenance Fund',
                balance: this.getMaintenanceBalance(),
                purpose: 'Network maintenance, development, marketing, and community initiatives'
            },
            rewards: {
                address: this.vyronWallets.rewards,
                description: 'VYRON Rewards Pool',
                balance: this.getRewardsBalance(),
                purpose: 'Distribute rewards to miners and community contributors'
            }
        };
    }

    // New method to handle transaction fee distribution
    distributeTransactionFees(transactionAmount, transactionType = 'standardTransfer') {
        const feeRate = this.transactionFees[transactionType] || this.transactionFees.standardTransfer;
        const totalFee = transactionAmount * feeRate;
        const rewardsFee = totalFee * this.transactionFees.rewardsShare; // 70% to rewards
        const maintenanceFee = totalFee * this.transactionFees.maintenanceShare; // 30% to maintenance
        
        return {
            transactionAmount: transactionAmount,
            transactionType: transactionType,
            totalFee: totalFee,
            rewardsFee: rewardsFee,
            maintenanceFee: maintenanceFee,
            rewardsWallet: this.vyronWallets.rewards,
            maintenanceWallet: this.vyronWallets.maintenance,
            timestamp: Date.now()
        };
    }
    
    // Method to get transaction fee rates
    getTransactionFeeRates() {
        return {
            ...this.transactionFees,
            description: 'Transaction fees: 70% to rewards, 30% to maintenance. Block rewards: 100% to miners.'
        };
    }
}

module.exports = RewardDistribution;
