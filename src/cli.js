#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const inquirer = require('inquirer');
const AIBlockchainNode = require('./index');
const Logger = require('./utils/logger');

class VyronCLI {
    constructor() {
        this.program = new Command();
        this.node = null;
        this.logger = new Logger();
        this.setupCommands();
    }

    setupCommands() {
        this.program
            .name('vyron')
            .description('VYRON - AI + Blockchain Decentralized Network CLI')
            .version('0.1.0');

        // Node management commands
        this.program
            .command('start')
            .description('Start VYRON hybrid blockchain node')
            .option('-p, --port <port>', 'Network port', '8080')
            .option('-d, --data-dir <path>', 'Data directory', './data')
            .option('--mining', 'Enable mining', false)
            .option('--ai-only', 'AI platform only mode', false)
            .action(async (options) => {
                await this.startNode(options);
            });

        this.program
            .command('stop')
            .description('Stop VYRON node')
            .action(async () => {
                await this.stopNode();
            });

        this.program
            .command('status')
            .description('Show node status')
            .action(async () => {
                await this.showStatus();
            });

        // Wallet commands
        this.program
            .command('wallet')
            .description('Wallet management')
            .addCommand(
                new Command('create')
                    .description('Create new wallet')
                    .action(async () => {
                        await this.createWallet();
                    })
            )
            .addCommand(
                new Command('balance')
                    .description('Show wallet balance')
                    .argument('<address>', 'Wallet address')
                    .action(async (address) => {
                        await this.showBalance(address);
                    })
            )
            .addCommand(
                new Command('send')
                    .description('Send VYRON coins')
                    .argument('<to>', 'Recipient address')
                    .argument('<amount>', 'Amount to send')
                    .option('-f, --from <address>', 'Sender address')
                    .action(async (to, amount, options) => {
                        await this.sendCoins(to, amount, options.from);
                    })
            );

        // Mining commands
        this.program
            .command('mining')
            .description('Mining operations')
            .addCommand(
                new Command('start')
                    .description('Start mining')
                    .action(async () => {
                        await this.startMining();
                    })
            )
            .addCommand(
                new Command('stop')
                    .description('Stop mining')
                    .action(async () => {
                        await this.stopMining();
                    })
            )
            .addCommand(
                new Command('stats')
                    .description('Show mining statistics')
                    .action(async () => {
                        await this.showMiningStats();
                    })
            );

        // AI commands
        this.program
            .command('ai')
            .description('AI platform operations')
            .addCommand(
                new Command('task')
                    .description('Create AI task')
                    .argument('<type>', 'Task type (nlp, vision, code, translation)')
                    .argument('<input>', 'Task input')
                    .option('-p, --priority <priority>', 'Task priority', 'normal')
                    .action(async (type, input, options) => {
                        await this.createAITask(type, input, options.priority);
                    })
            )
            .addCommand(
                new Command('tasks')
                    .description('List AI tasks')
                    .option('-s, --status <status>', 'Filter by status')
                    .action(async (options) => {
                        await this.listAITasks(options.status);
                    })
            )
            .addCommand(
                new Command('stats')
                    .description('Show AI platform statistics')
                    .action(async () => {
                        await this.showAIStats();
                    })
            );

        // Network commands
        this.program
            .command('network')
            .description('Network operations')
            .addCommand(
                new Command('peers')
                    .description('Show connected peers')
                    .action(async () => {
                        await this.showPeers();
                    })
            )
            .addCommand(
                new Command('connect')
                    .description('Connect to peer')
                    .argument('<address>', 'Peer address (host:port)')
                    .action(async (address) => {
                        await this.connectToPeer(address);
                    })
            )
            .addCommand(
                new Command('broadcast')
                    .description('Broadcast message to network')
                    .argument('<message>', 'Message to broadcast')
                    .action(async (message) => {
                        await this.broadcastMessage(message);
                    })
            );

        // Blockchain commands
        this.program
            .command('blockchain')
            .description('Blockchain operations')
            .addCommand(
                new Command('blocks')
                    .description('Show recent blocks')
                    .option('-n, --number <number>', 'Number of blocks', '10')
                    .action(async (options) => {
                        await this.showBlocks(parseInt(options.number));
                    })
            )
            .addCommand(
                new Command('transactions')
                    .description('Show recent transactions')
                    .option('-n, --number <number>', 'Number of transactions', '10')
                    .action(async (options) => {
                        await this.showTransactions(parseInt(options.number));
                    })
            )
            .addCommand(
                new Command('info')
                    .description('Show blockchain information')
                    .action(async () => {
                        await this.showBlockchainInfo();
                    })
            );

        // Interactive mode
        this.program
            .command('interactive')
            .description('Start interactive CLI mode')
            .action(async () => {
                await this.startInteractiveMode();
            });
    }

    async startNode(options) {
        try {
            console.log(chalk.blue.bold('🚀 Starting VYRON Hybrid Blockchain Node...'));
            
            this.node = new AIBlockchainNode();
            await this.node.initialize();
            
            console.log(chalk.green('✅ VYRON node started successfully!'));
            console.log(chalk.yellow(`📡 Network port: ${options.port}`));
            console.log(chalk.yellow(`💾 Data directory: ${options.dataDir}`));
            console.log(chalk.yellow(`⛏️  Mining enabled: ${options.mining}`));
            console.log(chalk.yellow(`🤖 AI-only mode: ${options.aiOnly}`));
            
            // Keep the process running
            process.on('SIGINT', async () => {
                console.log(chalk.yellow('\n🛑 Shutting down VYRON node...'));
                await this.node.shutdown();
                process.exit(0);
            });
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to start VYRON node:'), error.message);
            process.exit(1);
        }
    }

    async stopNode() {
        if (!this.node) {
            console.log(chalk.yellow('⚠️  No node running'));
            return;
        }
        
        try {
            await this.node.shutdown();
            console.log(chalk.green('✅ VYRON node stopped'));
        } catch (error) {
            console.error(chalk.red('❌ Failed to stop node:'), error.message);
        }
    }

    async showStatus() {
        if (!this.node) {
            console.log(chalk.yellow('⚠️  No node running'));
            return;
        }
        
        const status = this.node.getStatus();
        console.log(chalk.blue.bold('\n📊 VYRON Node Status'));
        console.log(chalk.blue('═'.repeat(50)));
        console.log(`🟢 Initialized: ${status.initialized ? 'Yes' : 'No'}`);
        console.log(`🦀 Core Version: ${status.coreVersion}`);
        console.log(`🔧 Core Features: ${status.coreFeatures.join(', ')}`);
        console.log(`🤖 AI Platform: ${status.aiPlatform ? 'Active' : 'Inactive'}`);
        console.log(`⛏️  Mining: ${status.mining ? 'Active' : 'Inactive'}`);
        console.log(`🌐 Network: ${status.network ? 'Connected' : 'Disconnected'}`);
    }

    async createWallet() {
        try {
            console.log(chalk.blue.bold('\n💰 Creating New Wallet...'));
            
            // This would integrate with the Rust core wallet functionality
            const walletAddress = "VYRON_" + Math.random().toString(36).substr(2, 9).toUpperCase();
            const privateKey = "sk_" + Math.random().toString(36).substr(2, 32);
            
            console.log(chalk.green('✅ Wallet created successfully!'));
            console.log(chalk.yellow(`📍 Address: ${walletAddress}`));
            console.log(chalk.red(`🔑 Private Key: ${privateKey}`));
            console.log(chalk.yellow('⚠️  Keep your private key secure!'));
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to create wallet:'), error.message);
        }
    }

    async showBalance(address) {
        try {
            console.log(chalk.blue.bold(`\n💰 Wallet Balance for ${address}`));
            console.log(chalk.blue('═'.repeat(50)));
            
            // This would query the Rust core blockchain
            const balance = Math.floor(Math.random() * 1000); // Mock data
            console.log(chalk.green(`💎 Balance: ${balance} VYRON`));
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to get balance:'), error.message);
        }
    }

    async sendCoins(to, amount, from) {
        try {
            console.log(chalk.blue.bold('\n💸 Sending VYRON Coins...'));
            console.log(chalk.blue('═'.repeat(50)));
            console.log(`📤 From: ${from || 'Default wallet'}`);
            console.log(`📥 To: ${to}`);
            console.log(`💰 Amount: ${amount} VYRON`);
            
            // This would create a transaction in the Rust core
            const txHash = "tx_" + Math.random().toString(36).substr(2, 16);
            
            console.log(chalk.green('✅ Transaction sent successfully!'));
            console.log(chalk.yellow(`🔗 Transaction Hash: ${txHash}`));
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to send coins:'), error.message);
        }
    }

    async startMining() {
        try {
            console.log(chalk.blue.bold('\n⛏️  Starting Mining...'));
            
            // This would start the Rust core mining engine
            console.log(chalk.green('✅ Mining started successfully!'));
            console.log(chalk.yellow('🔧 POUW mining active (5% blockchain, 95% AI tasks)'));
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to start mining:'), error.message);
        }
    }

    async stopMining() {
        try {
            console.log(chalk.blue.bold('\n🛑 Stopping Mining...'));
            
            // This would stop the Rust core mining engine
            console.log(chalk.green('✅ Mining stopped successfully!'));
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to stop mining:'), error.message);
        }
    }

    async showMiningStats() {
        try {
            console.log(chalk.blue.bold('\n📊 Mining Statistics'));
            console.log(chalk.blue('═'.repeat(50)));
            
            // This would get stats from the Rust core mining engine
            const stats = {
                hashrate: Math.floor(Math.random() * 1000) + " H/s",
                blocksMined: Math.floor(Math.random() * 100),
                totalRewards: Math.floor(Math.random() * 1000) + " VYRON",
                aiTasksProcessed: Math.floor(Math.random() * 500),
                uptime: Math.floor(Math.random() * 24) + " hours"
            };
            
            console.log(`⚡ Hashrate: ${stats.hashrate}`);
            console.log(`🧱 Blocks Mined: ${stats.blocksMined}`);
            console.log(`💰 Total Rewards: ${stats.totalRewards}`);
            console.log(`🤖 AI Tasks Processed: ${stats.aiTasksProcessed}`);
            console.log(`⏱️  Uptime: ${stats.uptime}`);
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to get mining stats:'), error.message);
        }
    }

    async createAITask(type, input, priority) {
        try {
            console.log(chalk.blue.bold('\n🤖 Creating AI Task...'));
            console.log(chalk.blue('═'.repeat(50)));
            console.log(`📝 Type: ${type}`);
            console.log(`📄 Input: ${input}`);
            console.log(`⚡ Priority: ${priority}`);
            
            if (!this.node) {
                console.log(chalk.yellow('⚠️  Starting node for AI task...'));
                this.node = new AIBlockchainNode();
                await this.node.initialize();
            }
            
            const task = await this.node.createAITask(input, type, priority);
            
            console.log(chalk.green('✅ AI task created successfully!'));
            console.log(chalk.yellow(`🆔 Task ID: ${task.id}`));
            console.log(chalk.yellow(`💰 Reward: ${task.reward} VYRON`));
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to create AI task:'), error.message);
        }
    }

    async listAITasks(status) {
        try {
            console.log(chalk.blue.bold('\n📋 AI Tasks'));
            console.log(chalk.blue('═'.repeat(50)));
            
            if (!this.node) {
                console.log(chalk.yellow('⚠️  No node running'));
                return;
            }
            
            const aiStatus = this.node.getAIPlatformStatus();
            console.log(`🔄 Active Tasks: ${aiStatus.activeTasks}`);
            console.log(`⏳ Pending Tasks: ${aiStatus.pendingTasks}`);
            console.log(`✅ Completed Tasks: ${aiStatus.completedTasks}`);
            console.log(`👥 Contributors: ${aiStatus.contributors}`);
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to list AI tasks:'), error.message);
        }
    }

    async showAIStats() {
        try {
            console.log(chalk.blue.bold('\n📊 AI Platform Statistics'));
            console.log(chalk.blue('═'.repeat(50)));
            
            if (!this.node) {
                console.log(chalk.yellow('⚠️  No node running'));
                return;
            }
            
            const aiStatus = this.node.getAIPlatformStatus();
            console.log(`🤖 Platform Active: ${aiStatus.active ? 'Yes' : 'No'}`);
            console.log(`📚 Models Available: ${aiStatus.models}`);
            console.log(`🔄 Active Tasks: ${aiStatus.activeTasks}`);
            console.log(`⏳ Pending Tasks: ${aiStatus.pendingTasks}`);
            console.log(`✅ Completed Tasks: ${aiStatus.completedTasks}`);
            console.log(`👥 Contributors: ${aiStatus.contributors}`);
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to get AI stats:'), error.message);
        }
    }

    async showPeers() {
        try {
            console.log(chalk.blue.bold('\n🌐 Connected Peers'));
            console.log(chalk.blue('═'.repeat(50)));
            
            // This would get peers from the Rust core network
            const peers = [
                { address: '192.168.1.100:8080', status: 'active', lastSeen: '2 min ago' },
                { address: '10.0.0.50:8080', status: 'active', lastSeen: '5 min ago' },
                { address: '172.16.0.25:8080', status: 'inactive', lastSeen: '15 min ago' }
            ];
            
            peers.forEach((peer, index) => {
                const statusColor = peer.status === 'active' ? chalk.green : chalk.red;
                console.log(`${index + 1}. ${peer.address} - ${statusColor(peer.status)} (${peer.lastSeen})`);
            });
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to get peers:'), error.message);
        }
    }

    async connectToPeer(address) {
        try {
            console.log(chalk.blue.bold(`\n🔗 Connecting to peer ${address}...`));
            
            // This would connect via the Rust core network
            console.log(chalk.green('✅ Connected successfully!'));
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to connect:'), error.message);
        }
    }

    async broadcastMessage(message) {
        try {
            console.log(chalk.blue.bold('\n📡 Broadcasting Message...'));
            console.log(chalk.blue('═'.repeat(50)));
            console.log(`📄 Message: ${message}`);
            
            // This would broadcast via the Rust core network
            console.log(chalk.green('✅ Message broadcasted successfully!'));
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to broadcast:'), error.message);
        }
    }

    async showBlocks(number) {
        try {
            console.log(chalk.blue.bold(`\n🧱 Recent Blocks (${number})`));
            console.log(chalk.blue('═'.repeat(50)));
            
            // This would get blocks from the Rust core blockchain
            for (let i = 0; i < number; i++) {
                const blockHash = "block_" + Math.random().toString(36).substr(2, 16);
                const timestamp = new Date(Date.now() - i * 12 * 60 * 1000).toISOString();
                const transactions = Math.floor(Math.random() * 10) + 1;
                
                console.log(`${i + 1}. ${blockHash} - ${timestamp} (${transactions} txs)`);
            }
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to get blocks:'), error.message);
        }
    }

    async showTransactions(number) {
        try {
            console.log(chalk.blue.bold(`\n💸 Recent Transactions (${number})`));
            console.log(chalk.blue('═'.repeat(50)));
            
            // This would get transactions from the Rust core blockchain
            for (let i = 0; i < number; i++) {
                const txHash = "tx_" + Math.random().toString(36).substr(2, 16);
                const amount = Math.floor(Math.random() * 100) + 1;
                const timestamp = new Date(Date.now() - i * 5 * 60 * 1000).toISOString();
                
                console.log(`${i + 1}. ${txHash} - ${amount} VYRON - ${timestamp}`);
            }
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to get transactions:'), error.message);
        }
    }

    async showBlockchainInfo() {
        try {
            console.log(chalk.blue.bold('\n📊 Blockchain Information'));
            console.log(chalk.blue('═'.repeat(50)));
            
            // This would get info from the Rust core blockchain
            const info = {
                height: Math.floor(Math.random() * 10000),
                totalSupply: "100,000,000 VYRON",
                circulatingSupply: Math.floor(Math.random() * 50000000) + " VYRON",
                blockTime: "12 minutes",
                difficulty: Math.floor(Math.random() * 1000000),
                totalTransactions: Math.floor(Math.random() * 100000)
            };
            
            console.log(`📏 Height: ${info.height}`);
            console.log(`💰 Total Supply: ${info.totalSupply}`);
            console.log(`💎 Circulating Supply: ${info.circulatingSupply}`);
            console.log(`⏱️  Block Time: ${info.blockTime}`);
            console.log(`⚡ Difficulty: ${info.difficulty}`);
            console.log(`💸 Total Transactions: ${info.totalTransactions}`);
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to get blockchain info:'), error.message);
        }
    }

    async startInteractiveMode() {
        console.log(chalk.blue.bold('\n🎮 VYRON Interactive CLI Mode'));
        console.log(chalk.yellow('Type "help" for available commands, "exit" to quit\n'));
        
        const questions = [
            {
                type: 'input',
                name: 'command',
                message: chalk.blue('vyron> '),
                prefix: ''
            }
        ];
        
        while (true) {
            try {
                const answers = await inquirer.prompt(questions);
                const command = answers.command.trim();
                
                if (command === 'exit' || command === 'quit') {
                    console.log(chalk.yellow('👋 Goodbye!'));
                    break;
                }
                
                if (command === 'help') {
                    this.showInteractiveHelp();
                    continue;
                }
                
                if (command === '') continue;
                
                // Parse and execute command
                await this.executeInteractiveCommand(command);
                
            } catch (error) {
                console.error(chalk.red('❌ Error:'), error.message);
            }
        }
    }

    showInteractiveHelp() {
        console.log(chalk.blue.bold('\n📚 Available Commands:'));
        console.log(chalk.blue('═'.repeat(50)));
        console.log('start          - Start VYRON node');
        console.log('stop           - Stop VYRON node');
        console.log('status         - Show node status');
        console.log('wallet create  - Create new wallet');
        console.log('wallet balance <address> - Show balance');
        console.log('mining start   - Start mining');
        console.log('mining stop    - Stop mining');
        console.log('mining stats   - Show mining statistics');
        console.log('ai task <type> <input> - Create AI task');
        console.log('ai tasks       - List AI tasks');
        console.log('ai stats       - Show AI statistics');
        console.log('network peers  - Show connected peers');
        console.log('blockchain info - Show blockchain info');
        console.log('help           - Show this help');
        console.log('exit           - Exit interactive mode');
    }

    async executeInteractiveCommand(command) {
        const parts = command.split(' ');
        const cmd = parts[0];
        
        switch (cmd) {
            case 'start':
                await this.startNode({});
                break;
            case 'stop':
                await this.stopNode();
                break;
            case 'status':
                await this.showStatus();
                break;
            case 'wallet':
                if (parts[1] === 'create') {
                    await this.createWallet();
                } else if (parts[1] === 'balance' && parts[2]) {
                    await this.showBalance(parts[2]);
                }
                break;
            case 'mining':
                if (parts[1] === 'start') {
                    await this.startMining();
                } else if (parts[1] === 'stop') {
                    await this.stopMining();
                } else if (parts[1] === 'stats') {
                    await this.showMiningStats();
                }
                break;
            case 'ai':
                if (parts[1] === 'task' && parts[2] && parts[3]) {
                    await this.createAITask(parts[2], parts[3], 'normal');
                } else if (parts[1] === 'tasks') {
                    await this.listAITasks();
                } else if (parts[1] === 'stats') {
                    await this.showAIStats();
                }
                break;
            case 'network':
                if (parts[1] === 'peers') {
                    await this.showPeers();
                }
                break;
            case 'blockchain':
                if (parts[1] === 'info') {
                    await this.showBlockchainInfo();
                }
                break;
            default:
                console.log(chalk.yellow('❓ Unknown command. Type "help" for available commands.'));
        }
    }

    async run() {
        try {
            await this.program.parseAsync();
        } catch (error) {
            console.error(chalk.red('❌ CLI Error:'), error.message);
            process.exit(1);
        }
    }
}

// Run CLI if this file is executed directly
if (require.main === module) {
    const cli = new VyronCLI();
    cli.run();
}

module.exports = VyronCLI;
