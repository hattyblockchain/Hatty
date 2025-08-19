const crypto = require('crypto');
const chalk = require('chalk');

/**
 * Base Wallet Provider Class
 */
class BaseWalletProvider {
    constructor() {
        this.isConnected = false;
        this.address = null;
        this.chainId = null;
        this.providerName = 'base';
    }

    async connect() {
        throw new Error('connect() method must be implemented by subclass');
    }

    async disconnect() {
        this.isConnected = false;
        this.address = null;
        this.chainId = null;
    }

    async getBalance() {
        throw new Error('getBalance() method must be implemented by subclass');
    }

    async signTransaction(transaction) {
        throw new Error('signTransaction() method must be implemented by subclass');
    }

    async signMessage(message) {
        throw new Error('signMessage() method must be implemented by subclass');
    }

    isAvailable() {
        return false;
    }
}

/**
 * VYRON Dedicated Wallet Provider
 */
class VyronWalletProvider extends BaseWalletProvider {
    constructor() {
        super();
        this.providerName = 'vyron';
        this.privateKey = null;
        this.walletData = null;
    }

    async connect() {
        try {
            // Generate or load VYRON wallet
            this.walletData = await this.generateVyronWallet();
            this.address = this.walletData.address;
            this.privateKey = this.walletData.privateKey;
            this.chainId = 'vyron-mainnet';
            this.isConnected = true;

            console.log(chalk.green(`✅ VYRON Wallet connected: ${this.address}`));
            return this.walletData;
        } catch (error) {
            console.error(chalk.red('❌ Failed to connect VYRON wallet:'), error.message);
            throw error;
        }
    }

    async generateVyronWallet() {
        // Generate VYRON-specific wallet using simple key generation
        const privateKey = crypto.randomBytes(32);
        const publicKey = crypto.createHash('sha256').update(privateKey).digest();
        
        const address = this.generateVyronAddress(publicKey);
        
        return {
            address,
            privateKey: privateKey.toString('hex'),
            publicKey: publicKey.toString('hex'),
            type: 'vyron'
        };
    }

    generateVyronAddress(publicKey) {
        // VYRON-specific address generation
        const hash = crypto.createHash('sha256').update(publicKey).digest();
        const address = 'VYRON_' + hash.toString('hex').substring(0, 16).toUpperCase();
        return address;
    }

    async getBalance() {
        if (!this.isConnected) {
            throw new Error('Wallet not connected');
        }
        
        // Mock balance for demo - in real implementation, query blockchain
        return {
            address: this.address,
            balance: Math.floor(Math.random() * 10000),
            currency: 'VYRON',
            chainId: this.chainId
        };
    }

    async signTransaction(transaction) {
        if (!this.isConnected || !this.privateKey) {
            throw new Error('Wallet not connected or no private key');
        }

        // Sign transaction with VYRON-specific algorithm
        const transactionHash = crypto.createHash('sha256')
            .update(JSON.stringify(transaction))
            .digest('hex');
        
        const signature = crypto.createHmac('sha256', this.privateKey)
            .update(transactionHash)
            .digest('hex');

        return {
            transaction,
            signature,
            address: this.address
        };
    }

    async signMessage(message) {
        if (!this.isConnected || !this.privateKey) {
            throw new Error('Wallet not connected or no private key');
        }

        const signature = crypto.createHmac('sha256', this.privateKey)
            .update(message)
            .digest('hex');

        return {
            message,
            signature,
            address: this.address
        };
    }

    isAvailable() {
        return true; // VYRON wallet is always available
    }

    async exportWallet() {
        if (!this.walletData) {
            throw new Error('No wallet data to export');
        }

        return {
            ...this.walletData,
            provider: this.providerName
        };
    }

    async importWallet(walletData) {
        if (walletData.type !== 'vyron') {
            throw new Error('Invalid wallet type for VYRON provider');
        }

        this.walletData = walletData;
        this.address = walletData.address;
        this.privateKey = walletData.privateKey;
        this.chainId = 'vyron-mainnet';
        this.isConnected = true;

        console.log(chalk.green(`✅ VYRON Wallet imported: ${this.address}`));
        return this.walletData;
    }
}

/**
 * MetaMask Wallet Provider
 */
class MetaMaskWalletProvider extends BaseWalletProvider {
    constructor() {
        super();
        this.providerName = 'metamask';
        this.ethereum = null;
    }

    isAvailable() {
        return typeof window !== 'undefined' && window.ethereum && window.ethereum.isMetaMask;
    }

    async connect() {
        if (!this.isAvailable()) {
            throw new Error('MetaMask is not available');
        }

        try {
            this.ethereum = window.ethereum;
            
            // Request account access
            const accounts = await this.ethereum.request({ 
                method: 'eth_requestAccounts' 
            });
            
            this.address = accounts[0];
            this.chainId = await this.ethereum.request({ 
                method: 'eth_chainId' 
            });
            this.isConnected = true;

            console.log(chalk.green(`✅ MetaMask connected: ${this.address}`));
            return {
                address: this.address,
                chainId: this.chainId,
                provider: this.providerName
            };
        } catch (error) {
            console.error(chalk.red('❌ Failed to connect MetaMask:'), error.message);
            throw error;
        }
    }

    async getBalance() {
        if (!this.isConnected) {
            throw new Error('MetaMask not connected');
        }

        const balance = await this.ethereum.request({
            method: 'eth_getBalance',
            params: [this.address, 'latest']
        });

        return {
            address: this.address,
            balance: parseInt(balance, 16),
            currency: 'ETH',
            chainId: this.chainId
        };
    }

    async signTransaction(transaction) {
        if (!this.isConnected) {
            throw new Error('MetaMask not connected');
        }

        const signature = await this.ethereum.request({
            method: 'eth_signTransaction',
            params: [transaction]
        });

        return {
            transaction,
            signature,
            address: this.address
        };
    }

    async signMessage(message) {
        if (!this.isConnected) {
            throw new Error('MetaMask not connected');
        }

        const signature = await this.ethereum.request({
            method: 'personal_sign',
            params: [message, this.address]
        });

        return {
            message,
            signature,
            address: this.address
        };
    }

    async switchNetwork(chainId) {
        if (!this.isConnected) {
            throw new Error('MetaMask not connected');
        }

        try {
            await this.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId }]
            });
            this.chainId = chainId;
        } catch (error) {
            console.error(chalk.red('❌ Failed to switch network:'), error.message);
            throw error;
        }
    }
}

/**
 * Trust Wallet Provider
 */
class TrustWalletProvider extends BaseWalletProvider {
    constructor() {
        super();
        this.providerName = 'trustwallet';
        this.trustwallet = null;
    }

    isAvailable() {
        return typeof window !== 'undefined' && window.trustwallet;
    }

    async connect() {
        if (!this.isAvailable()) {
            throw new Error('Trust Wallet is not available');
        }

        try {
            this.trustwallet = window.trustwallet;
            
            // Request connection
            const accounts = await this.trustwallet.request({ 
                method: 'eth_requestAccounts' 
            });
            
            this.address = accounts[0];
            this.chainId = await this.trustwallet.request({ 
                method: 'eth_chainId' 
            });
            this.isConnected = true;

            console.log(chalk.green(`✅ Trust Wallet connected: ${this.address}`));
            return {
                address: this.address,
                chainId: this.chainId,
                provider: this.providerName
            };
        } catch (error) {
            console.error(chalk.red('❌ Failed to connect Trust Wallet:'), error.message);
            throw error;
        }
    }

    async getBalance() {
        if (!this.isConnected) {
            throw new Error('Trust Wallet not connected');
        }

        const balance = await this.trustwallet.request({
            method: 'eth_getBalance',
            params: [this.address, 'latest']
        });

        return {
            address: this.address,
            balance: parseInt(balance, 16),
            currency: 'ETH',
            chainId: this.chainId
        };
    }

    async signTransaction(transaction) {
        if (!this.isConnected) {
            throw new Error('Trust Wallet not connected');
        }

        const signature = await this.trustwallet.request({
            method: 'eth_signTransaction',
            params: [transaction]
        });

        return {
            transaction,
            signature,
            address: this.address
        };
    }

    async signMessage(message) {
        if (!this.isConnected) {
            throw new Error('Trust Wallet not connected');
        }

        const signature = await this.trustwallet.request({
            method: 'personal_sign',
            params: [message, this.address]
        });

        return {
            message,
            signature,
            address: this.address
        };
    }
}

/**
 * Wallet Manager - Manages multiple wallet providers
 */
class WalletManager {
    constructor() {
        this.providers = new Map();
        this.activeProvider = null;
        this.initializeProviders();
    }

    initializeProviders() {
        // Register available providers
        this.providers.set('vyron', new VyronWalletProvider());
        this.providers.set('metamask', new MetaMaskWalletProvider());
        this.providers.set('trustwallet', new TrustWalletProvider());
    }

    getAvailableProviders() {
        const available = [];
        for (const [name, provider] of this.providers) {
            if (provider.isAvailable()) {
                available.push({
                    name,
                    providerName: provider.providerName,
                    isConnected: provider.isConnected
                });
            }
        }
        return available;
    }

    async connectProvider(providerName) {
        const provider = this.providers.get(providerName);
        if (!provider) {
            throw new Error(`Provider '${providerName}' not found`);
        }

        if (!provider.isAvailable()) {
            throw new Error(`Provider '${providerName}' is not available`);
        }

        try {
            const result = await provider.connect();
            this.activeProvider = provider;
            return result;
        } catch (error) {
            console.error(chalk.red(`❌ Failed to connect ${providerName}:`), error.message);
            throw error;
        }
    }

    async disconnectProvider() {
        if (this.activeProvider) {
            await this.activeProvider.disconnect();
            this.activeProvider = null;
            console.log(chalk.yellow('🛑 Wallet disconnected'));
        }
    }

    getActiveProvider() {
        return this.activeProvider;
    }

    async getBalance() {
        if (!this.activeProvider) {
            throw new Error('No active wallet provider');
        }
        return await this.activeProvider.getBalance();
    }

    async signTransaction(transaction) {
        if (!this.activeProvider) {
            throw new Error('No active wallet provider');
        }
        return await this.activeProvider.signTransaction(transaction);
    }

    async signMessage(message) {
        if (!this.activeProvider) {
            throw new Error('No active wallet provider');
        }
        return await this.activeProvider.signMessage(message);
    }

    async createVyronWallet() {
        const vyronProvider = this.providers.get('vyron');
        if (!vyronProvider) {
            throw new Error('VYRON provider not available');
        }

        await vyronProvider.connect();
        this.activeProvider = vyronProvider;
        return vyronProvider.walletData;
    }

    async importVyronWallet(walletData) {
        const vyronProvider = this.providers.get('vyron');
        if (!vyronProvider) {
            throw new Error('VYRON provider not available');
        }

        await vyronProvider.importWallet(walletData);
        this.activeProvider = vyronProvider;
        return vyronProvider.walletData;
    }

    async exportActiveWallet() {
        if (!this.activeProvider) {
            throw new Error('No active wallet to export');
        }

        if (this.activeProvider.providerName === 'vyron') {
            return await this.activeProvider.exportWallet();
        } else {
            return {
                address: this.activeProvider.address,
                chainId: this.activeProvider.chainId,
                provider: this.activeProvider.providerName,
                type: 'external'
            };
        }
    }

    getConnectionStatus() {
        if (!this.activeProvider) {
            return {
                connected: false,
                provider: null,
                address: null
            };
        }

        return {
            connected: this.activeProvider.isConnected,
            provider: this.activeProvider.providerName,
            address: this.activeProvider.address,
            chainId: this.activeProvider.chainId
        };
    }
}

module.exports = {
    WalletManager,
    VyronWalletProvider,
    MetaMaskWalletProvider,
    TrustWalletProvider,
    BaseWalletProvider
};
