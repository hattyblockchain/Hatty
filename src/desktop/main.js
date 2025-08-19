const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
const path = require('path');
const AIBlockchainNode = require('../index');
const Logger = require('../utils/logger');

class VyronDesktop {
    constructor() {
        this.mainWindow = null;
        this.node = null;
        this.logger = new Logger();
        this.isNodeRunning = false;
    }

    async createWindow() {
        // Create the browser window
        this.mainWindow = new BrowserWindow({
            width: 1200,
            height: 800,
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: false,
                enableRemoteModule: true
            },
            icon: path.join(__dirname, 'assets', 'icon.png'),
            title: 'VYRON - AI + Blockchain Decentralized Network',
            show: false
        });

        // Load the index.html file
        this.mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

        // Show window when ready
        this.mainWindow.once('ready-to-show', () => {
            this.mainWindow.show();
            this.logger.info('🚀 VYRON Desktop Client started');
        });

        // Handle window closed
        this.mainWindow.on('closed', () => {
            this.mainWindow = null;
        });

        // Create menu
        this.createMenu();
    }

    createMenu() {
        const template = [
            {
                label: 'File',
                submenu: [
                    {
                        label: 'Start Node',
                        accelerator: 'CmdOrCtrl+S',
                        click: () => {
                            this.startNode();
                        }
                    },
                    {
                        label: 'Stop Node',
                        accelerator: 'CmdOrCtrl+X',
                        click: () => {
                            this.stopNode();
                        }
                    },
                    {
                        type: 'separator'
                    },
                    {
                        label: 'Exit',
                        accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
                        click: () => {
                            app.quit();
                        }
                    }
                ]
            },
            {
                label: 'View',
                submenu: [
                    { role: 'reload' },
                    { role: 'forceReload' },
                    { role: 'toggleDevTools' },
                    { type: 'separator' },
                    { role: 'resetZoom' },
                    { role: 'zoomIn' },
                    { role: 'zoomOut' },
                    { type: 'separator' },
                    { role: 'togglefullscreen' }
                ]
            },
            {
                label: 'Window',
                submenu: [
                    { role: 'minimize' },
                    { role: 'close' }
                ]
            },
            {
                label: 'Help',
                submenu: [
                    {
                        label: 'About VYRON',
                        click: () => {
                            this.showAboutDialog();
                        }
                    },
                    {
                        label: 'Documentation',
                        click: () => {
                            this.openDocumentation();
                        }
                    }
                ]
            }
        ];

        const menu = Menu.buildFromTemplate(template);
        Menu.setApplicationMenu(menu);
    }

    async startNode() {
        try {
            if (this.isNodeRunning) {
                this.logger.warn('⚠️ Node is already running');
                return;
            }

            this.logger.info('🚀 Starting VYRON node...');
            this.node = new AIBlockchainNode();
            await this.node.initialize();
            this.isNodeRunning = true;

            // Notify renderer process
            if (this.mainWindow) {
                this.mainWindow.webContents.send('node-status-changed', {
                    running: true,
                    status: this.node.getStatus()
                });
            }

            this.logger.info('✅ VYRON node started successfully');
        } catch (error) {
            this.logger.error('❌ Failed to start VYRON node:', error);
            dialog.showErrorBox('Node Start Error', `Failed to start VYRON node: ${error.message}`);
        }
    }

    async stopNode() {
        try {
            if (!this.isNodeRunning || !this.node) {
                this.logger.warn('⚠️ No node running');
                return;
            }

            this.logger.info('🛑 Stopping VYRON node...');
            await this.node.shutdown();
            this.node = null;
            this.isNodeRunning = false;

            // Notify renderer process
            if (this.mainWindow) {
                this.mainWindow.webContents.send('node-status-changed', {
                    running: false,
                    status: null
                });
            }

            this.logger.info('✅ VYRON node stopped');
        } catch (error) {
            this.logger.error('❌ Failed to stop VYRON node:', error);
            dialog.showErrorBox('Node Stop Error', `Failed to stop VYRON node: ${error.message}`);
        }
    }

    showAboutDialog() {
        dialog.showMessageBox(this.mainWindow, {
            type: 'info',
            title: 'About VYRON',
            message: 'VYRON - AI + Blockchain Decentralized Network',
            detail: 'Version 0.1.0\n\nA revolutionary blockchain platform that combines Proof-of-Useful-Work (POUW) mining with AI computation.\n\nEvery AI user is automatically a miner, creating a fully decentralized ecosystem that scales with its user base.',
            buttons: ['OK']
        });
    }

    openDocumentation() {
        // Open documentation in default browser
        require('electron').shell.openExternal('https://github.com/ai-blockchain/ai-powered-blockchain');
    }

    setupIPC() {
        // Handle node start request
        ipcMain.handle('start-node', async () => {
            await this.startNode();
            return { success: true };
        });

        // Handle node stop request
        ipcMain.handle('stop-node', async () => {
            await this.stopNode();
            return { success: true };
        });

        // Handle get node status request
        ipcMain.handle('get-node-status', () => {
            if (!this.node) {
                return { running: false, status: null };
            }
            return {
                running: this.isNodeRunning,
                status: this.node.getStatus()
            };
        });

        // Handle create AI task request
        ipcMain.handle('create-ai-task', async (event, taskData) => {
            if (!this.node) {
                throw new Error('Node not running');
            }
            return await this.node.createAITask(taskData.input, taskData.type, taskData.priority);
        });

        // Handle get AI platform status request
        ipcMain.handle('get-ai-status', () => {
            if (!this.node) {
                return null;
            }
            return this.node.getAIPlatformStatus();
        });

        // Handle mining start request
        ipcMain.handle('start-mining', async () => {
            if (!this.node) {
                throw new Error('Node not running');
            }
            // This would integrate with the Rust core mining engine
            return { success: true, message: 'Mining started' };
        });

        // Handle mining stop request
        ipcMain.handle('stop-mining', async () => {
            if (!this.node) {
                throw new Error('Node not running');
            }
            // This would integrate with the Rust core mining engine
            return { success: true, message: 'Mining stopped' };
        });

        // Handle wallet operations
        ipcMain.handle('create-wallet', async () => {
            // This would integrate with the Rust core wallet functionality
            const walletAddress = "VYRON_" + Math.random().toString(36).substr(2, 9).toUpperCase();
            const privateKey = "sk_" + Math.random().toString(36).substr(2, 32);
            return { address: walletAddress, privateKey };
        });

        ipcMain.handle('get-balance', async (event, address) => {
            if (!this.node) {
                throw new Error('Node not running');
            }
            // This would query the Rust core blockchain
            return Math.floor(Math.random() * 1000); // Mock balance
        });

        // Handle network operations
        ipcMain.handle('get-peers', async () => {
            if (!this.node) {
                return [];
            }
            // This would get peers from the Rust core network
            return [
                { address: '192.168.1.100:8080', status: 'active', lastSeen: '2 min ago' },
                { address: '10.0.0.50:8080', status: 'active', lastSeen: '5 min ago' }
            ];
        });

        // Handle blockchain operations
        ipcMain.handle('get-blockchain-info', async () => {
            if (!this.node) {
                return null;
            }
            // This would get info from the Rust core blockchain
            return {
                height: Math.floor(Math.random() * 10000),
                totalSupply: "100,000,000 VYRON",
                circulatingSupply: Math.floor(Math.random() * 50000000) + " VYRON",
                blockTime: "12 minutes",
                difficulty: Math.floor(Math.random() * 1000000)
            };
        });
    }

    async initialize() {
        // Setup IPC handlers
        this.setupIPC();

        // Create main window
        await this.createWindow();

        // Handle app events
        app.on('window-all-closed', () => {
            if (process.platform !== 'darwin') {
                app.quit();
            }
        });

        app.on('activate', () => {
            if (BrowserWindow.getAllWindows().length === 0) {
                this.createWindow();
            }
        });

        app.on('before-quit', async () => {
            if (this.isNodeRunning && this.node) {
                this.logger.info('🛑 Shutting down VYRON node...');
                await this.node.shutdown();
            }
        });
    }
}

// Initialize the desktop application
const vyronDesktop = new VyronDesktop();

app.whenReady().then(async () => {
    await vyronDesktop.initialize();
});

// Quit when all windows are closed
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        vyronDesktop.createWindow();
    }
});
