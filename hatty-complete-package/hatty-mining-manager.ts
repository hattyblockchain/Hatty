#!/usr/bin/env node

/**
 * Hatty Mining Manager
 * Advanced TypeScript-based management system for Hatty mining operations
 */

import * as chalk from 'chalk';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import * as readline from 'readline';
import { spawn, exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

interface WalletInfo {
    address: string;
    createdAt: string;
    type: string;
    isTemporary: boolean;
    note: string;
}

interface MiningState {
    isRunning: boolean;
    startTime?: string;
    lastBlock?: number;
    totalMined?: number;
    currentWallet?: string;
}

interface MenuOption {
    id: string;
    title: string;
    action: string;
    description?: string;
}

class HattyMiningManager {
    private rl: readline.Interface;
    private miningProcess: any = null;
    private isMining: boolean = false;
    private currentScreen: string = 'main';
    private walletInfo: WalletInfo | null = null;
    private miningState: MiningState | null = null;

    private readonly menuOptions: MenuOption[] = [
        { id: '1', title: '💰 Manage Wallet', action: 'manageWallet', description: 'Set, view, or change your mining wallet' },
        { id: '2', title: '⛏️ Start Mining', action: 'startMining', description: 'Begin mining Hatty tokens' },
        { id: '3', title: '⏹️ Stop Mining', action: 'stopMining', description: 'Stop the mining process' },
        { id: '4', title: '📊 Check Status', action: 'checkStatus', description: 'View current mining status and balance' },
        { id: '5', title: '📋 View Logs', action: 'viewLogs', description: 'See mining activity logs' },
        { id: '6', title: '🔧 Settings', action: 'settings', description: 'Configure mining parameters' },
        { id: '7', title: '❓ Help', action: 'help', description: 'Get help and information' },
        { id: '0', title: '🚪 Exit', action: 'exit', description: 'Exit the mining manager' }
    ];

    constructor() {
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        // Handle Ctrl+C gracefully
        process.on('SIGINT', () => this.handleExit());
        process.on('SIGTERM', () => this.handleExit());
    }

    async start(): Promise<void> {
        await this.loadState();
        await this.showMainScreen();
    }

    private async loadState(): Promise<void> {
        try {
            this.walletInfo = await this.getWalletInfo();
            this.miningState = await this.getMiningState();
            this.isMining = this.miningState?.isRunning || false;
        } catch (error) {
            console.log(chalk.red(`Error loading state: ${error}`));
        }
    }

    private async showMainScreen(): Promise<void> {
        while (true) {
            this.clearScreen();
            this.showHeader();
            await this.showMainMenu();
            
            const choice = await this.question('\nSelect option: ');
            const option = this.menuOptions.find(opt => opt.id === choice);
            
            if (option) {
                await this.executeAction(option.action);
            } else {
                console.log(chalk.red('❌ Invalid option. Please try again.'));
                await this.wait(1000);
            }
        }
    }

    private clearScreen(): void {
        console.clear();
    }

    private showHeader(): void {
        console.log(chalk.blue.bold('╔══════════════════════════════════════════════════════════════╗'));
        console.log(chalk.blue.bold('║                    HATTY MINING MANAGER                    ║'));
        console.log(chalk.blue.bold('║                    Advanced TypeScript System              ║'));
        console.log(chalk.blue.bold('╚══════════════════════════════════════════════════════════════╝'));
        console.log();
    }

    private async showMainMenu(): Promise<void> {
        console.log(chalk.cyan.bold('📋 MAIN MENU'));
        console.log(chalk.gray('─'.repeat(70)));
        
        // Show current status
        await this.showCurrentStatus();
        
        console.log(chalk.gray('─'.repeat(70)));
        console.log(chalk.cyan.bold('Available Options:'));
        
        this.menuOptions.forEach(option => {
            const status = this.getOptionStatus(option.action);
            console.log(chalk.white(`  ${option.id}. ${option.title} ${status}`));
            if (option.description) {
                console.log(chalk.gray(`     ${option.description}`));
            }
        });
        
        console.log(chalk.gray('─'.repeat(70)));
    }

    private async showCurrentStatus(): Promise<void> {
        console.log(chalk.yellow.bold('📊 CURRENT STATUS:'));
        
        // Wallet status
        if (this.walletInfo) {
            console.log(chalk.green(`   💰 Wallet: ${this.walletInfo.address.substring(0, 10)}...${this.walletInfo.address.substring(38)}`));
            console.log(chalk.cyan(`   Type: ${this.walletInfo.isTemporary ? 'Temporary' : 'Permanent'}`));
        } else {
            console.log(chalk.red('   💰 Wallet: Not set'));
        }
        
        // Mining status
        const miningStatus = this.isMining ? chalk.green('RUNNING') : chalk.red('STOPPED');
        console.log(chalk.white(`   ⛏️  Mining: ${miningStatus}`));
        
        // Balance (if wallet exists)
        if (this.walletInfo) {
            try {
                const balance = await this.getWalletBalance();
                console.log(chalk.cyan(`   Balance: ${balance} Hatty`));
            } catch (error) {
                console.log(chalk.gray('   Balance: Unable to fetch'));
            }
        }
    }

    private getOptionStatus(action: string): string {
        switch (action) {
            case 'startMining':
                return this.isMining ? chalk.gray('(Already running)') : '';
            case 'stopMining':
                return !this.isMining ? chalk.gray('(Not running)') : '';
            case 'manageWallet':
                return this.walletInfo ? chalk.green('(Set)') : chalk.red('(Not set)');
            default:
                return '';
        }
    }

    private async executeAction(action: string): Promise<void> {
        switch (action) {
            case 'manageWallet':
                await this.manageWallet();
                break;
            case 'startMining':
                await this.startMining();
                break;
            case 'stopMining':
                await this.stopMining();
                break;
            case 'checkStatus':
                await this.checkStatus();
                break;
            case 'viewLogs':
                await this.viewLogs();
                break;
            case 'settings':
                await this.settings();
                break;
            case 'help':
                await this.help();
                break;
            case 'exit':
                await this.exit();
                break;
        }
    }

    private async manageWallet(): Promise<void> {
        this.clearScreen();
        this.showHeader();
        console.log(chalk.yellow.bold('💰 WALLET MANAGEMENT'));
        console.log(chalk.gray('─'.repeat(70)));
        
        if (this.walletInfo) {
            console.log(chalk.green('✅ Current Wallet:'));
            console.log(chalk.cyan(`   Address: ${this.walletInfo.address}`));
            console.log(chalk.cyan(`   Type: ${this.walletInfo.isTemporary ? 'Temporary' : 'Permanent'}`));
            console.log(chalk.cyan(`   Created: ${new Date(this.walletInfo.createdAt).toLocaleString()}`));
            
            try {
                const balance = await this.getWalletBalance();
                console.log(chalk.cyan(`   Balance: ${balance} Hatty`));
            } catch (error) {
                console.log(chalk.gray('   Balance: Unable to fetch'));
            }
        } else {
            console.log(chalk.yellow('⚠️  No wallet found'));
        }
        
        console.log(chalk.gray('─'.repeat(70)));
        console.log(chalk.white('1. Set new wallet address'));
        console.log(chalk.white('2. Generate random wallet'));
        console.log(chalk.white('3. Import wallet from file'));
        console.log(chalk.white('4. Export current wallet'));
        console.log(chalk.white('5. Back to main menu'));
        
        const choice = await this.question('\nSelect option: ');
        
        switch (choice) {
            case '1':
                await this.setNewWallet();
                break;
            case '2':
                await this.generateRandomWallet();
                break;
            case '3':
                await this.importWallet();
                break;
            case '4':
                await this.exportWallet();
                break;
            case '5':
                return;
            default:
                console.log(chalk.red('❌ Invalid option'));
        }
        
        await this.wait(2000);
    }

    private async setNewWallet(): Promise<void> {
        console.log(chalk.cyan('\nEnter your wallet address:'));
        const address = await this.question('Wallet Address: ');
        
        if (!this.isValidWalletAddress(address)) {
            console.log(chalk.red('❌ Invalid wallet address format'));
            return;
        }
        
        try {
            await this.saveWallet(address, false);
            this.walletInfo = await this.getWalletInfo();
            console.log(chalk.green('✅ Wallet saved successfully'));
        } catch (error) {
            console.log(chalk.red(`❌ Error saving wallet: ${error}`));
        }
    }

    private async generateRandomWallet(): Promise<void> {
        const address = this.generateWalletAddress();
        console.log(chalk.cyan('\nGenerated wallet address:'));
        console.log(chalk.green(address));
        
        const confirm = await this.question('\nUse this wallet? (y/n): ');
        
        if (confirm.toLowerCase() === 'y') {
            try {
                await this.saveWallet(address, false);
                this.walletInfo = await this.getWalletInfo();
                console.log(chalk.green('✅ Random wallet saved successfully'));
            } catch (error) {
                console.log(chalk.red(`❌ Error saving wallet: ${error}`));
            }
        }
    }

    private async importWallet(): Promise<void> {
        console.log(chalk.cyan('\nEnter the path to your wallet file:'));
        const filePath = await this.question('File path: ');
        
        try {
            if (fs.existsSync(filePath)) {
                const walletData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                if (walletData.address && this.isValidWalletAddress(walletData.address)) {
                    await this.saveWallet(walletData.address, false);
                    this.walletInfo = await this.getWalletInfo();
                    console.log(chalk.green('✅ Wallet imported successfully'));
                } else {
                    console.log(chalk.red('❌ Invalid wallet file format'));
                }
            } else {
                console.log(chalk.red('❌ File not found'));
            }
        } catch (error) {
            console.log(chalk.red(`❌ Error importing wallet: ${error}`));
        }
    }

    private async exportWallet(): Promise<void> {
        if (!this.walletInfo) {
            console.log(chalk.red('❌ No wallet to export'));
            return;
        }
        
        const exportPath = path.join(process.cwd(), 'wallet-backup.json');
        try {
            fs.writeFileSync(exportPath, JSON.stringify(this.walletInfo, null, 2));
            console.log(chalk.green(`✅ Wallet exported to: ${exportPath}`));
        } catch (error) {
            console.log(chalk.red(`❌ Error exporting wallet: ${error}`));
        }
    }

    private async startMining(): Promise<void> {
        this.clearScreen();
        this.showHeader();
        console.log(chalk.yellow.bold('⛏️ START MINING'));
        console.log(chalk.gray('─'.repeat(70)));
        
        if (this.isMining) {
            console.log(chalk.yellow('⚠️  Mining is already running'));
            await this.wait(2000);
            return;
        }
        
        if (!this.walletInfo) {
            console.log(chalk.red('❌ No wallet found. Please set a wallet first.'));
            await this.wait(2000);
            return;
        }
        
        console.log(chalk.green('✅ Wallet found:'), this.walletInfo.address);
        console.log(chalk.cyan('Block Reward: 20 Hatty per block'));
        console.log(chalk.cyan('Reward Distribution: 30% individual + 70% distributed pool'));
        
        console.log(chalk.gray('─'.repeat(70)));
        console.log(chalk.white('1. Start background mining (recommended)'));
        console.log(chalk.white('2. Start interactive mining (new window)'));
        console.log(chalk.white('3. Back to main menu'));
        
        const choice = await this.question('\nSelect option: ');
        
        switch (choice) {
            case '1':
                await this.startBackgroundMining();
                break;
            case '2':
                await this.startInteractiveMining();
                break;
            case '3':
                return;
            default:
                console.log(chalk.red('❌ Invalid option'));
        }
        
        await this.wait(2000);
    }

    private async startBackgroundMining(): Promise<void> {
        console.log(chalk.yellow('\nStarting background mining...'));
        
        try {
            // Check if mining is already running
            const isAlreadyRunning = await this.checkIfMiningRunning();
            if (isAlreadyRunning) {
                console.log(chalk.yellow('⚠️  Mining is already running in background'));
                this.isMining = true;
                return;
            }
            
            // Start the background miner
            this.miningProcess = spawn('node', ['hatty-background-miner.js'], {
                stdio: 'pipe',
                detached: true
            });
            
            this.isMining = true;
            await this.updateMiningState(true);
            
            // Wait a moment for the process to start
            await this.wait(2000);
            
            // Check if process is still running
            if (this.miningProcess && !this.miningProcess.killed) {
                console.log(chalk.green('✅ Background mining started'));
                console.log(chalk.gray('Use "Check Status" to monitor progress'));
            } else {
                console.log(chalk.red('❌ Failed to start background mining'));
                this.isMining = false;
                await this.updateMiningState(false);
            }
            
        } catch (error) {
            console.log(chalk.red(`❌ Error starting mining: ${error}`));
            this.isMining = false;
            await this.updateMiningState(false);
        }
    }

    private async startInteractiveMining(): Promise<void> {
        console.log(chalk.yellow('\n⛏️ INTERACTIVE MINING'));
        console.log(chalk.gray('─'.repeat(70)));
        
        console.log(chalk.cyan('Interactive mining runs in the foreground and requires user input.'));
        console.log(chalk.cyan('This will open a new terminal window for the mining session.'));
        console.log(chalk.yellow('⚠️  Note: The manager will be paused while interactive mining runs.'));
        
        const confirm = await this.question('\nStart interactive mining in new window? (y/n): ');
        
        if (confirm.toLowerCase() === 'y') {
            console.log(chalk.green('\n✅ Opening interactive mining in new window...'));
            
            try {
                spawn('start', ['node', 'hatty-mining-script.js'], { 
                    shell: true,
                    detached: true,
                    stdio: 'ignore'
                });
                
                console.log(chalk.green('✅ Interactive mining started in new window'));
                
            } catch (error) {
                console.log(chalk.red(`❌ Error starting interactive mining: ${error}`));
            }
        }
    }

    private async stopMining(): Promise<void> {
        this.clearScreen();
        this.showHeader();
        console.log(chalk.yellow.bold('⏹️ STOP MINING'));
        console.log(chalk.gray('─'.repeat(70)));
        
        if (!this.isMining) {
            console.log(chalk.yellow('⚠️  No mining process is running'));
            await this.wait(2000);
            return;
        }
        
        const confirm = await this.question('Are you sure you want to stop mining? (y/n): ');
        
        if (confirm.toLowerCase() === 'y') {
            try {
                await this.killMiningProcess();
                console.log(chalk.green('✅ Mining stopped successfully'));
            } catch (error) {
                console.log(chalk.red(`❌ Error stopping mining: ${error}`));
            }
        }
        
        await this.wait(2000);
    }

    private async checkStatus(): Promise<void> {
        this.clearScreen();
        this.showHeader();
        console.log(chalk.yellow.bold('📊 MINING STATUS'));
        console.log(chalk.gray('─'.repeat(70)));
        
        try {
            // Check if mining is actually running
            const isRunning = await this.checkIfMiningRunning();
            this.isMining = isRunning;
            
            // Show detailed status
            console.log(chalk.cyan.bold('MINING STATUS:'));
            console.log(chalk.white(`   Status: ${this.isMining ? chalk.green('RUNNING') : chalk.red('STOPPED')}`));
            
            if (this.miningState?.startTime) {
                const startTime = new Date(this.miningState.startTime);
                const duration = Date.now() - startTime.getTime();
                const hours = Math.floor(duration / (1000 * 60 * 60));
                const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
                console.log(chalk.white(`   Duration: ${hours}h ${minutes}m`));
            }
            
            if (this.miningState?.lastBlock) {
                console.log(chalk.white(`   Last Block: ${this.miningState.lastBlock}`));
            }
            
            if (this.miningState?.totalMined) {
                console.log(chalk.white(`   Total Mined: ${this.miningState.totalMined} Hatty`));
            }
            
            console.log(chalk.gray('─'.repeat(70)));
            console.log(chalk.cyan.bold('WALLET STATUS:'));
            
            if (this.walletInfo) {
                console.log(chalk.white(`   Address: ${this.walletInfo.address}`));
                try {
                    const balance = await this.getWalletBalance();
                    console.log(chalk.white(`   Balance: ${balance} Hatty`));
                } catch (error) {
                    console.log(chalk.gray('   Balance: Unable to fetch'));
                }
            } else {
                console.log(chalk.red('   No wallet set'));
            }
            
            console.log(chalk.gray('─'.repeat(70)));
            console.log(chalk.cyan.bold('NETWORK STATUS:'));
            
            // Run status check
            try {
                const status = await this.runCommand('node check-status.js');
                console.log(status);
            } catch (error) {
                console.log(chalk.gray('   Unable to fetch network status'));
            }
            
        } catch (error) {
            console.log(chalk.red(`❌ Error checking status: ${error}`));
        }
        
        await this.question('\nPress Enter to continue...');
    }

    private async viewLogs(): Promise<void> {
        this.clearScreen();
        this.showHeader();
        console.log(chalk.yellow.bold('📋 MINING LOGS'));
        console.log(chalk.gray('─'.repeat(70)));
        
        try {
            const logFile = 'logs/mining.log';
            if (fs.existsSync(logFile)) {
                const logs = fs.readFileSync(logFile, 'utf8');
                const lines = logs.split('\n').slice(-30); // Last 30 lines
                console.log(chalk.gray('Last 30 log entries:'));
                console.log(chalk.gray('─'.repeat(70)));
                lines.forEach(line => {
                    if (line.trim()) {
                        console.log(chalk.white(line));
                    }
                });
            } else {
                console.log(chalk.yellow('⚠️  No log file found'));
            }
        } catch (error) {
            console.log(chalk.red(`❌ Error reading logs: ${error}`));
        }
        
        await this.question('\nPress Enter to continue...');
    }

    private async settings(): Promise<void> {
        this.clearScreen();
        this.showHeader();
        console.log(chalk.yellow.bold('🔧 SETTINGS'));
        console.log(chalk.gray('─'.repeat(70)));
        
        console.log(chalk.white('1. View current settings'));
        console.log(chalk.white('2. Update mining configuration'));
        console.log(chalk.white('3. Reset mining data'));
        console.log(chalk.white('4. Clear logs'));
        console.log(chalk.white('5. Back to main menu'));
        
        const choice = await this.question('\nSelect option: ');
        
        switch (choice) {
            case '1':
                await this.viewSettings();
                break;
            case '2':
                await this.updateMiningConfig();
                break;
            case '3':
                await this.resetMiningData();
                break;
            case '4':
                await this.clearLogs();
                break;
            case '5':
                return;
            default:
                console.log(chalk.red('❌ Invalid option'));
        }
        
        await this.wait(2000);
    }

    private async help(): Promise<void> {
        this.clearScreen();
        this.showHeader();
        console.log(chalk.yellow.bold('❓ HELP & INFORMATION'));
        console.log(chalk.gray('─'.repeat(70)));
        
        console.log(chalk.cyan.bold('Hatty Mining Manager Commands:'));
        console.log(chalk.white('• Manage Wallet: Set, view, or change your mining wallet'));
        console.log(chalk.white('• Start Mining: Begin mining Hatty tokens'));
        console.log(chalk.white('• Stop Mining: Stop the mining process'));
        console.log(chalk.white('• Check Status: View current mining status and balance'));
        console.log(chalk.white('• View Logs: See mining activity logs'));
        console.log(chalk.white('• Settings: Configure mining parameters'));
        
        console.log(chalk.gray('─'.repeat(70)));
        console.log(chalk.cyan.bold('Mining Information:'));
        console.log(chalk.white('• Block Reward: 20 Hatty per block'));
        console.log(chalk.white('• Mining Algorithm: Proof-of-Useful-Work (POUW)'));
        console.log(chalk.white('• AI Tasks: Language model training, optimization'));
        console.log(chalk.white('• Reward Distribution: 30% individual + 70% distributed pool'));
        console.log(chalk.white('• Log File: logs/mining.log'));
        
        console.log(chalk.gray('─'.repeat(70)));
        console.log(chalk.cyan.bold('Tips:'));
        console.log(chalk.white('• Set a permanent wallet before starting mining'));
        console.log(chalk.white('• Background mining runs continuously'));
        console.log(chalk.white('• Check status regularly to monitor progress'));
        console.log(chalk.white('• Use Ctrl+C to stop mining if needed'));
        
        await this.question('\nPress Enter to continue...');
    }

    private async exit(): Promise<void> {
        this.clearScreen();
        this.showHeader();
        console.log(chalk.yellow.bold('🚪 EXITING HATTY MINING MANAGER'));
        console.log(chalk.gray('─'.repeat(70)));
        
        if (this.isMining) {
            const confirm = await this.question('Mining is still running. Stop mining before exiting? (y/n): ');
            if (confirm.toLowerCase() === 'y') {
                await this.killMiningProcess();
            }
        }
        
        console.log(chalk.green('✅ Thank you for using Hatty Mining Manager!'));
        this.rl.close();
        process.exit(0);
    }

    // Utility methods
    private async getWalletInfo(): Promise<WalletInfo | null> {
        try {
            const walletPath = path.join(process.cwd(), 'data', 'wallet', 'wallet.json');
            if (fs.existsSync(walletPath)) {
                return JSON.parse(fs.readFileSync(walletPath, 'utf8'));
            }
        } catch (error) {
            console.log(chalk.red(`Error reading wallet: ${error}`));
        }
        return null;
    }

    private async getMiningState(): Promise<MiningState | null> {
        try {
            const statePath = path.join(process.cwd(), 'data', 'mining-state.json');
            if (fs.existsSync(statePath)) {
                return JSON.parse(fs.readFileSync(statePath, 'utf8'));
            }
        } catch (error) {
            console.log(chalk.red(`Error reading mining state: ${error}`));
        }
        return null;
    }

    private async getWalletBalance(): Promise<string> {
        try {
            // This would normally read from blockchain data
            // For now, return a placeholder
            return '360';
        } catch (error) {
            throw new Error(`Error getting balance: ${error}`);
        }
    }

    private async saveWallet(address: string, isTemporary: boolean): Promise<void> {
        const walletDir = path.join(process.cwd(), 'data', 'wallet');
        if (!fs.existsSync(walletDir)) {
            fs.mkdirSync(walletDir, { recursive: true });
        }
        
        const walletPath = path.join(walletDir, 'wallet.json');
        const walletData: WalletInfo = {
            address: address,
            createdAt: new Date().toISOString(),
            type: 'user_miner',
            isTemporary: isTemporary,
            note: 'User-set permanent mining wallet'
        };
        
        fs.writeFileSync(walletPath, JSON.stringify(walletData, null, 2));
    }

    private async updateMiningState(isRunning: boolean): Promise<void> {
        const stateDir = path.join(process.cwd(), 'data');
        if (!fs.existsSync(stateDir)) {
            fs.mkdirSync(stateDir, { recursive: true });
        }
        
        const statePath = path.join(stateDir, 'mining-state.json');
        const stateData: MiningState = {
            isRunning: isRunning,
            startTime: isRunning ? new Date().toISOString() : undefined,
            currentWallet: this.walletInfo?.address
        };
        
        fs.writeFileSync(statePath, JSON.stringify(stateData, null, 2));
    }

    private async killMiningProcess(): Promise<void> {
        if (this.miningProcess) {
            this.miningProcess.kill();
        }
        
        this.isMining = false;
        await this.updateMiningState(false);
        
        // Kill any other mining processes
        try {
            await execAsync('taskkill /F /IM node.exe');
        } catch (error) {
            // Ignore errors if no processes to kill
        }
    }

    private async runCommand(command: string): Promise<string> {
        return new Promise((resolve, reject) => {
            const child = spawn(command, [], { shell: true });
            let output = '';
            
            child.stdout.on('data', (data) => {
                output += data.toString();
            });
            
            child.stderr.on('data', (data) => {
                output += data.toString();
            });
            
            child.on('close', (code) => {
                if (code === 0) {
                    resolve(output);
                } else {
                    reject(new Error(`Command failed with code ${code}`));
                }
            });
        });
    }

    private async checkIfMiningRunning(): Promise<boolean> {
        try {
            const miningState = await this.getMiningState();
            return miningState?.isRunning || false;
        } catch (error) {
            return false;
        }
    }

    private async viewSettings(): Promise<void> {
        console.log(chalk.cyan('\nCurrent Settings:'));
        console.log(chalk.white('• Block Reward: 20 Hatty per block'));
        console.log(chalk.white('• Mining Interval: 2 seconds'));
        console.log(chalk.white('• Log File: logs/mining.log'));
        console.log(chalk.white('• Algorithm: Proof-of-Useful-Work (POUW)'));
        console.log(chalk.white('• Reward Distribution: 30% individual + 70% distributed pool'));
    }

    private async updateMiningConfig(): Promise<void> {
        console.log(chalk.yellow('\n⚠️  This feature is not yet implemented'));
        console.log(chalk.gray('Mining configuration is currently fixed'));
    }

    private async resetMiningData(): Promise<void> {
        const confirm = await this.question('\n⚠️  This will delete all mining data. Continue? (y/n): ');
        
        if (confirm.toLowerCase() === 'y') {
            try {
                const dataDir = path.join(process.cwd(), 'data');
                if (fs.existsSync(dataDir)) {
                    fs.rmSync(dataDir, { recursive: true, force: true });
                }
                console.log(chalk.green('✅ Mining data reset successfully'));
            } catch (error) {
                console.log(chalk.red(`❌ Error resetting data: ${error}`));
            }
        }
    }

    private async clearLogs(): Promise<void> {
        const confirm = await this.question('\n⚠️  This will clear all mining logs. Continue? (y/n): ');
        
        if (confirm.toLowerCase() === 'y') {
            try {
                const logFile = 'logs/mining.log';
                if (fs.existsSync(logFile)) {
                    fs.writeFileSync(logFile, '');
                    console.log(chalk.green('✅ Logs cleared successfully'));
                } else {
                    console.log(chalk.yellow('⚠️  No log file found'));
                }
            } catch (error) {
                console.log(chalk.red(`❌ Error clearing logs: ${error}`));
            }
        }
    }

    private isValidWalletAddress(address: string): boolean {
        return /^0x[a-fA-F0-9]{40}$/.test(address);
    }

    private generateWalletAddress(): string {
        const privateKey = crypto.randomBytes(32);
        const address = '0x' + crypto.createHash('sha256').update(privateKey).digest('hex').substring(0, 40);
        return address;
    }

    private async question(prompt: string): Promise<string> {
        return new Promise((resolve) => {
            this.rl.question(prompt, resolve);
        });
    }

    private async wait(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    private async handleExit(): Promise<void> {
        console.log(chalk.yellow('\n\n⚠️  Received exit signal. Cleaning up...'));
        
        if (this.isMining) {
            console.log(chalk.yellow('Stopping mining process...'));
            await this.killMiningProcess();
        }
        
        console.log(chalk.green('✅ Cleanup complete. Goodbye!'));
        this.rl.close();
        process.exit(0);
    }
}

// Start the mining manager
const manager = new HattyMiningManager();
manager.start().catch(error => {
    console.error(chalk.red('❌ Mining manager failed:', error));
    process.exit(1);
});
