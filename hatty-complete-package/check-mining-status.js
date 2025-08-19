#!/usr/bin/env node

/**
 * VYRON Mining Status Checker
 * Check mining status and balance without interrupting background mining
 */

const chalk = require('chalk');
const fs = require('fs');
const path = require('path');

class VYRONMiningStatusChecker {
    constructor() {
        this.dataPath = path.join(__dirname, 'data');
    }

    checkStatus() {
        console.log(chalk.blue.bold('📊 VYRON MINING STATUS'));
        console.log(chalk.blue('=' .repeat(40)));
        console.log(chalk.gray(`Checked at: ${new Date().toLocaleString()}\n`));

        try {
            // Check mining state
            this.checkMiningState();
            
            // Check blockchain data
            this.checkBlockchainData();
            
            // Check wallet balance
            this.checkWalletBalance();
            
            // Check recent logs
            this.checkRecentLogs();
            
        } catch (error) {
            console.error(chalk.red('❌ Error checking status:', error.message));
        }
    }

    checkMiningState() {
        const statePath = path.join(this.dataPath, 'mining-state.json');
        
        if (fs.existsSync(statePath)) {
            const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
            
            console.log(chalk.yellow('⛏️ MINING STATUS:'));
            console.log(chalk.gray('─'.repeat(30)));
            
            if (state.isRunning) {
                console.log(chalk.green('🟢 Status: RUNNING'));
                
                const uptime = this.calculateUptime(state.startTime);
                console.log(chalk.cyan('⏱️  Uptime:'), uptime);
                console.log(chalk.cyan('⚡ Hash Rate:'), state.hashRate);
                console.log(chalk.cyan('📦 Blocks Mined:'), state.blocksMined);
                console.log(chalk.cyan('🆔 Miner ID:'), state.minerId);
                console.log(chalk.cyan('💰 Miner Wallet:'), state.minerWallet);
                
                if (state.lastBlockTime) {
                    const lastBlock = new Date(state.lastBlockTime).toLocaleString();
                    console.log(chalk.cyan('🕐 Last Block:'), lastBlock);
                }
            } else {
                console.log(chalk.red('🔴 Status: STOPPED'));
                if (state.blocksMined > 0) {
                    console.log(chalk.cyan('📦 Total Blocks Mined:'), state.blocksMined);
                }
            }
        } else {
            console.log(chalk.yellow('⚠️  No mining state found - mining may not be running'));
        }
        console.log();
    }

    checkBlockchainData() {
        const blocksPath = path.join(this.dataPath, 'blockchain', 'blocks.json');
        const transactionsPath = path.join(this.dataPath, 'blockchain', 'transactions.json');
        
        console.log(chalk.yellow('⛓️ BLOCKCHAIN DATA:'));
        console.log(chalk.gray('─'.repeat(30)));
        
        let blockCount = 0;
        let transactionCount = 0;
        
        if (fs.existsSync(blocksPath)) {
            const blocks = JSON.parse(fs.readFileSync(blocksPath, 'utf8'));
            blockCount = blocks.length;
        }
        
        if (fs.existsSync(transactionsPath)) {
            const transactions = JSON.parse(fs.readFileSync(transactionsPath, 'utf8'));
            transactionCount = transactions.length;
        }
        
        console.log(chalk.cyan('📦 Total Blocks:'), blockCount);
        console.log(chalk.cyan('💸 Total Transactions:'), transactionCount);
        
        if (blockCount > 0) {
            const blocksPath = path.join(this.dataPath, 'blockchain', 'blocks.json');
            const blocks = JSON.parse(fs.readFileSync(blocksPath, 'utf8'));
            const latestBlock = blocks[blocks.length - 1];
            console.log(chalk.cyan('🆕 Latest Block:'), `#${latestBlock.index}`);
            console.log(chalk.cyan('⏰ Block Time:'), new Date(latestBlock.timestamp).toLocaleString());
        }
        console.log();
    }

    checkWalletBalance() {
        const transactionsPath = path.join(this.dataPath, 'blockchain', 'transactions.json');
        const statePath = path.join(this.dataPath, 'mining-state.json');
        
        console.log(chalk.yellow('💰 WALLET BALANCE:'));
        console.log(chalk.gray('─'.repeat(30)));
        
        if (fs.existsSync(statePath) && fs.existsSync(transactionsPath)) {
            const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
            const transactions = JSON.parse(fs.readFileSync(transactionsPath, 'utf8'));
            
            if (state.minerWallet) {
                const balance = this.calculateWalletBalance(state.minerWallet, transactions);
                console.log(chalk.cyan('🏦 Wallet:'), state.minerWallet);
                console.log(chalk.green('💰 Balance:'), `${balance} VYRON`);
                
                // Calculate earnings
                const blockRewards = transactions.filter(tx => 
                    tx.to === state.minerWallet && tx.type === 'BLOCK_REWARD'
                );
                
                if (blockRewards.length > 0) {
                    const totalEarned = blockRewards.reduce((sum, tx) => sum + tx.amount, 0);
                    console.log(chalk.cyan('💎 Total Earned:'), `${totalEarned} VYRON`);
                    console.log(chalk.cyan('📦 Blocks Rewarded:'), blockRewards.length);
                }
            }
        } else {
            console.log(chalk.yellow('⚠️  No wallet or transaction data found'));
        }
        console.log();
    }

    checkRecentLogs() {
        const logPath = path.join(__dirname, 'logs', 'mining.log');
        
        console.log(chalk.yellow('📝 RECENT MINING LOGS:'));
        console.log(chalk.gray('─'.repeat(30)));
        
        if (fs.existsSync(logPath)) {
            const logContent = fs.readFileSync(logPath, 'utf8');
            const lines = logContent.split('\n').filter(line => line.trim());
            
            if (lines.length > 0) {
                // Show last 5 log entries
                const recentLines = lines.slice(-5);
                recentLines.forEach(line => {
                    if (line.includes('BLOCK MINED')) {
                        console.log(chalk.green(line));
                    } else if (line.includes('Status:')) {
                        console.log(chalk.blue(line));
                    } else if (line.includes('ERROR:')) {
                        console.log(chalk.red(line));
                    } else {
                        console.log(chalk.gray(line));
                    }
                });
            } else {
                console.log(chalk.gray('No recent log entries'));
            }
        } else {
            console.log(chalk.yellow('⚠️  No mining log file found'));
        }
        console.log();
    }

    calculateUptime(startTime) {
        if (!startTime) return '0h 0m';
        
        const now = new Date();
        const start = new Date(startTime);
        const diffMs = now - start;
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
    }

    calculateWalletBalance(walletAddress, transactions) {
        let balance = 0;
        
        transactions.forEach(tx => {
            if (tx.to === walletAddress) {
                balance += tx.amount;
            }
            if (tx.from === walletAddress && tx.from !== '0x0000000000000000000000000000000000000000') {
                balance -= tx.amount;
            }
        });
        
        return balance;
    }
}

// Run the status checker
const statusChecker = new VYRONMiningStatusChecker();
statusChecker.checkStatus();
