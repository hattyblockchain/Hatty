const fs = require('fs');
const path = require('path');

class Config {
    constructor() {
        this.config = this.loadConfig();
    }

    loadConfig() {
        const defaultConfig = {
            version: '1.0.0',
            name: 'Hatty',
            
            blockchain: {
                genesisBlock: {
                    index: 0,
                    timestamp: Date.now(),
                    data: 'Hatty Genesis Block - AI + Blockchain Decentralized Network',
                    previousHash: '0',
                    nonce: 0
                },
                blockTime: 12 * 60 * 1000, // 12 minutes in milliseconds
                difficultyAdjustmentInterval: 2016, // Every 2016 blocks
                maxBlockSize: 1024 * 1024, // 1MB
                initialBlockReward: 20, // Updated to 20 Hatty per block
                minimumReward: 5,
                halvingInterval: 1000000, // Every 1,000,000 coins mined
                totalSupply: 100000000, // 100M total supply
                transactionFee: 0.005, // 0.5% transaction fee
                feeDistribution: {
                    miners: 0.5, // 50% to miners
                    operations: 0.5 // 50% to operations (later returned to miners)
                }
            },

            ai: {
                models: {
                    nlp: {
                        name: 'Natural Language Processing',
                        complexity: 'medium',
                        avgComputationTime: 5000,
                        memoryRequirement: 2
                    },
                    vision: {
                        name: 'Computer Vision',
                        complexity: 'high',
                        avgComputationTime: 8000,
                        memoryRequirement: 4
                    },
                    code: {
                        name: 'Code Generation',
                        complexity: 'medium',
                        avgComputationTime: 6000,
                        memoryRequirement: 3
                    },
                    translation: {
                        name: 'Language Translation',
                        complexity: 'low',
                        avgComputationTime: 3000,
                        memoryRequirement: 1
                    }
                },
                computationAllocation: {
                    mining: 0.05, // 5% for mining
                    ai: 0.95      // 95% for AI tasks
                },
                taskQueueSize: 1000,
                maxConcurrentTasks: 10,
                taskTimeout: 5 * 60 * 1000, // 5 minutes
                queryFee: {
                    amount: 0.000001, // 0.000001 Hatty per AI query
                    distribution: {
                        rewardsWallet: 0.9, // 90% to rewards wallet
                        maintenanceWallet: 0.1 // 10% to maintenance wallet
                    },
                    wallets: {
                        rewards: '0xF0A846b71FF8fB64038F196c116B82Cc93D1d2fB',
                        maintenance: '0x248157003f621E9986795d892c45C8E4f2E27007'
                    }
                }
            },

            mining: {
                enabled: true,
                algorithm: 'pouw', // Proof-of-Useful-Work
                computationAllocation: {
                    mining: 0.05, // 5% for blockchain mining
                    ai: 0.95      // 95% for AI tasks
                },
                difficulty: {
                    initial: 4,
                    target: 0x0000ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff,
                    adjustmentFactor: 0.25
                },
                rewards: {
                    individualMiner: 0.3, // 30% to the miner who solves the block
                    distributedPool: 0.7  // 70% distributed among all miners based on computing contribution
                },
                aiTaskIntegration: true,
                fallbackToPoW: true
            },

            network: {
                port: 8080,
                maxPeers: 50,
                peerDiscovery: {
                    enabled: true,
                    interval: 5 * 60 * 1000, // 5 minutes
                    maxPeersToRequest: 10
                },
                connection: {
                    timeout: 30000, // 30 seconds
                    keepAlive: 60000, // 1 minute
                    maxRetries: 3
                },
                protocol: {
                    version: '1.0',
                    handshakeTimeout: 10000, // 10 seconds
                    messageTimeout: 30000 // 30 seconds
                }
            },

            wallet: {
                encryption: {
                    algorithm: 'aes-256-cbc',
                    iterations: 100000,
                    keyLength: 32
                },
                backup: {
                    autoBackup: true,
                    backupInterval: 24 * 60 * 60 * 1000, // 24 hours
                    maxBackups: 10
                },
                security: {
                    requirePassword: true,
                    sessionTimeout: 30 * 60 * 1000 // 30 minutes
                }
            },

            storage: {
                type: 'leveldb', // or 'sqlite', 'redis'
                path: './data',
                blockchain: {
                    path: './data/blockchain',
                    compression: true
                },
                wallet: {
                    path: './data/wallet',
                    encryption: true
                },
                ai: {
                    path: './data/ai',
                    cacheSize: 1000
                }
            },

            security: {
                quantumResistant: {
                    enabled: true,
                    algorithm: 'multi-layer-sha',
                    layers: ['sha512', 'sha256', 'sha512']
                },
                cryptography: {
                    curve: 'secp256k1',
                    hashAlgorithm: 'sha256',
                    signatureAlgorithm: 'ecdsa'
                }
            },

            logging: {
                level: 'info', // 'debug', 'info', 'warn', 'error'
                format: 'json',
                output: {
                    console: true,
                    file: true,
                    filePath: './logs/hatty.log'
                },
                rotation: {
                    enabled: true,
                    maxSize: '10m',
                    maxFiles: 5
                }
            },

            api: {
                enabled: true,
                port: 3000,
                cors: {
                    enabled: true,
                    origin: '*'
                },
                rateLimit: {
                    enabled: true,
                    windowMs: 15 * 60 * 1000, // 15 minutes
                    max: 100 // limit each IP to 100 requests per windowMs
                }
            },

            governance: {
                enabled: false, // Will be enabled in Phase 6
                votingPeriod: 7 * 24 * 60 * 60 * 1000, // 7 days
                quorum: 0.1, // 10% of total supply
                proposalFee: 100 // coins required to submit proposal
            },

            development: {
                mode: 'development', // 'development', 'testnet', 'mainnet'
                debug: true,
                testMode: false
            }
        };

        // Try to load config file
        const configPath = path.join(process.cwd(), 'config.json');
        let userConfig = {};

        try {
            if (fs.existsSync(configPath)) {
                const configData = fs.readFileSync(configPath, 'utf8');
                userConfig = JSON.parse(configData);
            }
        } catch (error) {
            console.warn('⚠️  Could not load config file, using defaults');
        }

        // Merge user config with defaults
        return this.mergeConfig(defaultConfig, userConfig);
    }

    mergeConfig(defaultConfig, userConfig) {
        const merged = { ...defaultConfig };
        
        for (const [key, value] of Object.entries(userConfig)) {
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                merged[key] = this.mergeConfig(merged[key] || {}, value);
            } else {
                merged[key] = value;
            }
        }
        
        return merged;
    }

    get(path) {
        const keys = path.split('.');
        let value = this.config;
        
        for (const key of keys) {
            if (value && typeof value === 'object' && key in value) {
                value = value[key];
            } else {
                return undefined;
            }
        }
        
        return value;
    }

    set(path, value) {
        const keys = path.split('.');
        let current = this.config;
        
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            if (!(key in current) || typeof current[key] !== 'object') {
                current[key] = {};
            }
            current = current[key];
        }
        
        current[keys[keys.length - 1]] = value;
    }

    save() {
        const configPath = path.join(process.cwd(), 'config.json');
        try {
            fs.writeFileSync(configPath, JSON.stringify(this.config, null, 2));
            return true;
        } catch (error) {
            console.error('❌ Failed to save config:', error);
            return false;
        }
    }

    // Convenience methods for common config access
    getBlockchainConfig() {
        return this.config.blockchain;
    }

    getAIConfig() {
        return this.config.ai;
    }

    getMiningConfig() {
        return this.config.mining;
    }

    getNetworkConfig() {
        return this.config.network;
    }

    getWalletConfig() {
        return this.config.wallet;
    }

    getStorageConfig() {
        return this.config.storage;
    }

    getSecurityConfig() {
        return this.config.security;
    }

    getLoggingConfig() {
        return this.config.logging;
    }

    getAPIConfig() {
        return this.config.api;
    }

    getGovernanceConfig() {
        return this.config.governance;
    }

    getDevelopmentConfig() {
        return this.config.development;
    }

    // Environment-specific configs
    isDevelopment() {
        return this.config.development.mode === 'development';
    }

    isTestnet() {
        return this.config.development.mode === 'testnet';
    }

    isMainnet() {
        return this.config.development.mode === 'mainnet';
    }

    isDebugEnabled() {
        return this.config.development.debug;
    }

    // Validation methods
    validate() {
        const errors = [];

        // Validate blockchain config
        if (this.config.blockchain.totalSupply <= 0) {
            errors.push('Total supply must be positive');
        }

        if (this.config.blockchain.initialBlockReward <= 0) {
            errors.push('Initial block reward must be positive');
        }

        if (this.config.blockchain.blockTime <= 0) {
            errors.push('Block time must be positive');
        }

        // Validate AI config
        const aiAllocation = this.config.ai.computationAllocation;
        if (aiAllocation.mining + aiAllocation.ai !== 1.0) {
            errors.push('AI computation allocation must sum to 1.0');
        }

        // Validate mining config
        const miningRewards = this.config.mining.rewards;
        if (miningRewards.puzzleSolver + miningRewards.contributors !== 1.0) {
            errors.push('Mining rewards must sum to 1.0');
        }

        // Validate network config
        if (this.config.network.port <= 0 || this.config.network.port > 65535) {
            errors.push('Network port must be between 1 and 65535');
        }

        if (this.config.network.maxPeers <= 0) {
            errors.push('Maximum peers must be positive');
        }

        return errors;
    }

    // Get all config as object
    getAll() {
        return this.config;
    }
}

module.exports = Config;
