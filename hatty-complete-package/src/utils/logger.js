const winston = require('winston');
const path = require('path');
const fs = require('fs');

class Logger {
    constructor() {
        this.logger = this.createLogger();
    }

    createLogger() {
        // Create logs directory if it doesn't exist
        const logsDir = path.join(process.cwd(), 'logs');
        if (!fs.existsSync(logsDir)) {
            fs.mkdirSync(logsDir, { recursive: true });
        }

        // Define log format
        const logFormat = winston.format.combine(
            winston.format.timestamp({
                format: 'YYYY-MM-DD HH:mm:ss'
            }),
            winston.format.errors({ stack: true }),
            winston.format.json()
        );

        // Define console format for better readability
        const consoleFormat = winston.format.combine(
            winston.format.colorize(),
            winston.format.timestamp({
                format: 'HH:mm:ss'
            }),
            winston.format.printf(({ timestamp, level, message, ...meta }) => {
                let msg = `${timestamp} [${level}]: ${message}`;
                if (Object.keys(meta).length > 0) {
                    msg += ` ${JSON.stringify(meta)}`;
                }
                return msg;
            })
        );

        // Create logger instance
        const logger = winston.createLogger({
            level: process.env.LOG_LEVEL || 'info',
            format: logFormat,
            defaultMeta: { service: 'vyron-blockchain' },
            transports: [
                // Console transport
                new winston.transports.Console({
                    format: consoleFormat,
                    level: 'debug'
                }),
                
                // File transport for all logs
                new winston.transports.File({
                    filename: path.join(logsDir, 'vyron.log'),
                    format: logFormat,
                    maxsize: 10 * 1024 * 1024, // 10MB
                    maxFiles: 5,
                    tailable: true
                }),
                
                // Error file transport
                new winston.transports.File({
                    filename: path.join(logsDir, 'error.log'),
                    level: 'error',
                    format: logFormat,
                    maxsize: 10 * 1024 * 1024, // 10MB
                    maxFiles: 5,
                    tailable: true
                })
            ]
        });

        // Add custom methods for blockchain-specific logging
        logger.blockchain = (message, meta = {}) => {
            logger.info(message, { ...meta, component: 'blockchain' });
        };

        logger.mining = (message, meta = {}) => {
            logger.info(message, { ...meta, component: 'mining' });
        };

        logger.ai = (message, meta = {}) => {
            logger.info(message, { ...meta, component: 'ai' });
        };

        logger.network = (message, meta = {}) => {
            logger.info(message, { ...meta, component: 'network' });
        };

        logger.wallet = (message, meta = {}) => {
            logger.info(message, { ...meta, component: 'wallet' });
        };

        logger.transaction = (message, meta = {}) => {
            logger.info(message, { ...meta, component: 'transaction' });
        };

        logger.peer = (message, meta = {}) => {
            logger.info(message, { ...meta, component: 'peer' });
        };

        logger.security = (message, meta = {}) => {
            logger.warn(message, { ...meta, component: 'security' });
        };

        logger.performance = (message, meta = {}) => {
            logger.info(message, { ...meta, component: 'performance' });
        };

        return logger;
    }

    // Standard logging methods
    error(message, meta = {}) {
        this.logger.error(message, meta);
    }

    warn(message, meta = {}) {
        this.logger.warn(message, meta);
    }

    info(message, meta = {}) {
        this.logger.info(message, meta);
    }

    debug(message, meta = {}) {
        this.logger.debug(message, meta);
    }

    // Component-specific logging methods
    blockchain(message, meta = {}) {
        this.logger.blockchain(message, meta);
    }

    mining(message, meta = {}) {
        this.logger.mining(message, meta);
    }

    ai(message, meta = {}) {
        this.logger.ai(message, meta);
    }

    network(message, meta = {}) {
        this.logger.network(message, meta);
    }

    wallet(message, meta = {}) {
        this.logger.wallet(message, meta);
    }

    transaction(message, meta = {}) {
        this.logger.transaction(message, meta);
    }

    peer(message, meta = {}) {
        this.logger.peer(message, meta);
    }

    security(message, meta = {}) {
        this.logger.security(message, meta);
    }

    performance(message, meta = {}) {
        this.logger.performance(message, meta);
    }

    // Specialized logging methods for blockchain events
    blockMined(blockIndex, minerAddress, blockHash, meta = {}) {
        this.mining(`Block ${blockIndex} mined by ${minerAddress}`, {
            ...meta,
            blockIndex,
            minerAddress,
            blockHash: blockHash.substring(0, 16) + '...'
        });
    }

    transactionCreated(txHash, from, to, amount, meta = {}) {
        this.transaction(`Transaction created: ${amount} coins from ${from} to ${to}`, {
            ...meta,
            txHash: txHash.substring(0, 16) + '...',
            from,
            to,
            amount
        });
    }

    peerConnected(peerId, address, port, meta = {}) {
        this.peer(`Peer connected: ${peerId} from ${address}:${port}`, {
            ...meta,
            peerId,
            address,
            port
        });
    }

    peerDisconnected(peerId, meta = {}) {
        this.peer(`Peer disconnected: ${peerId}`, {
            ...meta,
            peerId
        });
    }

    aiTaskCreated(taskId, modelType, meta = {}) {
        this.ai(`AI task created: ${taskId} (${modelType})`, {
            ...meta,
            taskId,
            modelType
        });
    }

    aiTaskCompleted(taskId, computationTime, meta = {}) {
        this.ai(`AI task completed: ${taskId} in ${computationTime}ms`, {
            ...meta,
            taskId,
            computationTime
        });
    }

    walletBalance(address, balance, meta = {}) {
        this.wallet(`Wallet balance: ${balance} coins for ${address}`, {
            ...meta,
            address,
            balance
        });
    }

    networkSync(peerCount, blockHeight, meta = {}) {
        this.network(`Network sync: ${peerCount} peers, block height ${blockHeight}`, {
            ...meta,
            peerCount,
            blockHeight
        });
    }

    securityAlert(alert, details, meta = {}) {
        this.security(`Security alert: ${alert}`, {
            ...meta,
            alert,
            details
        });
    }

    performanceMetric(metric, value, unit, meta = {}) {
        this.performance(`${metric}: ${value}${unit}`, {
            ...meta,
            metric,
            value,
            unit
        });
    }

    // Error logging with context
    blockchainError(error, context = {}, meta = {}) {
        this.error(`Blockchain error: ${error.message}`, {
            ...meta,
            ...context,
            error: {
                message: error.message,
                stack: error.stack,
                name: error.name
            }
        });
    }

    miningError(error, context = {}, meta = {}) {
        this.error(`Mining error: ${error.message}`, {
            ...meta,
            ...context,
            error: {
                message: error.message,
                stack: error.stack,
                name: error.name
            }
        });
    }

    networkError(error, context = {}, meta = {}) {
        this.error(`Network error: ${error.message}`, {
            ...meta,
            ...context,
            error: {
                message: error.message,
                stack: error.stack,
                name: error.name
            }
        });
    }

    // Utility methods
    setLevel(level) {
        this.logger.level = level;
    }

    getLevel() {
        return this.logger.level;
    }

    // Create a child logger with additional context
    child(additionalMeta = {}) {
        const childLogger = new Logger();
        childLogger.logger = this.logger.child(additionalMeta);
        return childLogger;
    }

    // Log startup information
    logStartup(config) {
        this.info('🚀 VYRON Blockchain starting up...', {
            version: config.version,
            mode: config.development.mode,
            debug: config.development.debug
        });
    }

    // Log shutdown information
    logShutdown(reason = 'normal') {
        this.info('🛑 VYRON Blockchain shutting down...', {
            reason,
            timestamp: new Date().toISOString()
        });
    }

    // Log system statistics
    logStats(stats) {
        this.performance('System statistics', {
            ...stats,
            timestamp: Date.now()
        });
    }
}

module.exports = Logger;
