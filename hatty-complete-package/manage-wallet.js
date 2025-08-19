#!/usr/bin/env node

/**
 * VYRON Wallet Management Script
 * Check and manage your mining wallet
 */

const chalk = require('chalk');
const fs = require('fs');
const path = require('path');

class VYRONWalletManager {
    constructor() {
        this.dataPath = path.join(__dirname, 'data');
    }

    checkWallet() {
        console.log(chalk.blue.bold('💰 VYRON WALLET MANAGEMENT'));
        console.log(chalk.blue('=' .repeat(40)));
        console.log(chalk.gray(`Checked at: ${new Date().toLocaleString()}\n`));

        try {
            // Check wallet file
            this.checkWalletFile();
            
            // Check mining state
            this.checkMiningState();
            
            // Check blockchain balance
            this.checkBlockchainBalance();
            
            // Show wallet recommendations
            this.showRecommendations();
            
        } catch (error) {
            console.error(chalk.red('❌ Error checking wallet:', error.message));
        }
    }

    checkWalletFile() {
        const walletPath = path.join(this.dataPath, 'wallet', 'wallet.json');
        
        console.log(chalk.yellow('🏦 WALLET FILE:'));
        console.log(chalk.gray('─'.repeat(30)));
        
        if (fs.existsSync(walletPath)) {
            const walletData = JSON.parse(fs.readFileSync(walletPath, 'utf8'));
            
            console.log(chalk.cyan('📍 Address:'), walletData.address);
            console.log(chalk.cyan('📅 Created:'), new Date(walletData.createdAt).toLocaleString());
            console.log(chalk.cyan('🏷️  Type:'), walletData.type);
            
            if (walletData.isTemporary) {
                console.log(chalk.yellow('⚠️  Status: TEMPORARY WALLET'));
                console.log(chalk.gray('   This wallet was auto-generated for background mining'));
                console.log(chalk.gray('   Use interactive mining to set your permanent wallet'));
            } else if (walletData.setByUser) {
                console.log(chalk.green('✅ Status: PERMANENT USER WALLET'));
                console.log(chalk.gray('   This wallet was set by you and is locked'));
            } else {
                console.log(chalk.blue('ℹ️  Status: EXISTING WALLET'));
                console.log(chalk.gray('   This wallet was found in the system'));
            }
            
            if (walletData.note) {
                console.log(chalk.gray('📝 Note:'), walletData.note);
            }
        } else {
            console.log(chalk.yellow('⚠️  No wallet file found'));
            console.log(chalk.gray('   Run interactive mining to create a wallet'));
        }
        console.log();
    }

    checkMiningState() {
        const statePath = path.join(this.dataPath, 'mining-state.json');
        
        console.log(chalk.yellow('⛏️ MINING STATE:'));
        console.log(chalk.gray('─'.repeat(30)));
        
        if (fs.existsSync(statePath)) {
            const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
            
            if (state.minerWallet) {
                console.log(chalk.cyan('💰 Mining Wallet:'), state.minerWallet);
                console.log(chalk.cyan('🆔 Miner ID:'), state.minerId || 'Not set');
                console.log(chalk.cyan('📦 Blocks Mined:'), state.blocksMined || 0);
                console.log(chalk.cyan('⚡ Hash Rate:'), state.hashRate || '0 H/s');
                
                if (state.isRunning) {
                    console.log(chalk.green('🟢 Status: MINING ACTIVE'));
                } else {
                    console.log(chalk.red('🔴 Status: MINING STOPPED'));
                }
            } else {
                console.log(chalk.yellow('⚠️  No mining wallet configured'));
            }
        } else {
            console.log(chalk.yellow('⚠️  No mining state found'));
        }
        console.log();
    }

    checkBlockchainBalance() {
        const transactionsPath = path.join(this.dataPath, 'blockchain', 'transactions.json');
        const walletPath = path.join(this.dataPath, 'wallet', 'wallet.json');
        
        console.log(chalk.yellow('💎 BLOCKCHAIN BALANCE:'));
        console.log(chalk.gray('─'.repeat(30)));
        
        if (fs.existsSync(transactionsPath) && fs.existsSync(walletPath)) {
            const transactions = JSON.parse(fs.readFileSync(transactionsPath, 'utf8'));
            const walletData = JSON.parse(fs.readFileSync(walletPath, 'utf8'));
            
            const balance = this.calculateWalletBalance(walletData.address, transactions);
            console.log(chalk.cyan('🏦 Wallet:'), walletData.address);
            console.log(chalk.green('💰 Balance:'), `${balance} VYRON`);
            
            // Calculate earnings
            const blockRewards = transactions.filter(tx => 
                tx.to === walletData.address && tx.type === 'BLOCK_REWARD'
            );
            
            if (blockRewards.length > 0) {
                const totalEarned = blockRewards.reduce((sum, tx) => sum + tx.amount, 0);
                console.log(chalk.cyan('💎 Total Earned:'), `${totalEarned} VYRON`);
                console.log(chalk.cyan('📦 Blocks Rewarded:'), blockRewards.length);
                
                // Calculate average earnings
                const avgPerBlock = totalEarned / blockRewards.length;
                console.log(chalk.cyan('📊 Avg per Block:'), `${avgPerBlock} VYRON`);
            } else {
                console.log(chalk.yellow('⚠️  No mining rewards yet'));
            }
        } else {
            console.log(chalk.yellow('⚠️  No blockchain data found'));
        }
        console.log();
    }

    showRecommendations() {
        console.log(chalk.yellow('💡 RECOMMENDATIONS:'));
        console.log(chalk.gray('─'.repeat(30)));
        
        const walletPath = path.join(this.dataPath, 'wallet', 'wallet.json');
        
        if (fs.existsSync(walletPath)) {
            const walletData = JSON.parse(fs.readFileSync(walletPath, 'utf8'));
            
            if (walletData.isTemporary) {
                console.log(chalk.yellow('🔧 Action Required:'));
                console.log(chalk.cyan('   1. Run interactive mining to set your permanent wallet'));
                console.log(chalk.cyan('      Command: node vyron-mining-script.js'));
                console.log(chalk.cyan('   2. Enter your preferred wallet address when prompted'));
                console.log(chalk.cyan('   3. Your wallet will be locked and cannot be changed'));
            } else if (walletData.setByUser) {
                console.log(chalk.green('✅ Wallet Status: PERMANENT'));
                console.log(chalk.gray('   Your wallet is set and locked'));
                console.log(chalk.cyan('   You can start mining with:'));
                console.log(chalk.cyan('   - Background mining: node vyron-background-miner.js'));
                console.log(chalk.cyan('   - Interactive mining: node vyron-mining-script.js'));
            } else {
                console.log(chalk.blue('ℹ️  Wallet Status: EXISTING'));
                console.log(chalk.gray('   Found existing wallet in system'));
                console.log(chalk.cyan('   You can start mining with:'));
                console.log(chalk.cyan('   - Background mining: node vyron-background-miner.js'));
                console.log(chalk.cyan('   - Interactive mining: node vyron-mining-script.js'));
            }
        } else {
            console.log(chalk.yellow('🔧 Action Required:'));
            console.log(chalk.cyan('   1. Run interactive mining to create your wallet'));
            console.log(chalk.cyan('      Command: node vyron-mining-script.js'));
            console.log(chalk.cyan('   2. Enter your preferred wallet address when prompted'));
            console.log(chalk.cyan('   3. Your wallet will be locked and cannot be changed'));
        }
        
        console.log();
        console.log(chalk.cyan('📊 Monitor mining:'));
        console.log(chalk.gray('   - Check status: node check-mining-status.js'));
        console.log(chalk.gray('   - View logs: Get-Content logs/mining.log -Tail 20'));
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

// Run the wallet manager
const walletManager = new VYRONWalletManager();
walletManager.checkWallet();


