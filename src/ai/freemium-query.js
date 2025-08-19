const crypto = require('crypto');
const Logger = require('../utils/logger');
const VYRONModel = require('./vyron-model');

class FreemiumQuerySystem {
    constructor(config) {
        this.config = config;
        this.logger = new Logger();
        this.queryHistory = new Map(); // Track user queries
        this.freeQueriesPerDay = 50; // Free queries per user per day
        this.isInitialized = false;
        this.vyronModel = null; // Custom VYRON AI model
        
        // Query complexity levels and pricing
        this.complexityLevels = {
            simple: {
                maxTokens: 100,
                maxResponseTime: 2000, // 2 seconds
                cost: 0, // Free
                examples: ['hello', 'what is 2+2', 'current time', 'weather']
            },
            basic: {
                maxTokens: 500,
                maxResponseTime: 5000, // 5 seconds
                cost: 0.000001, // 0.000001 VYRON
                examples: ['explain photosynthesis', 'write a short poem', 'translate hello to spanish']
            },
            moderate: {
                maxTokens: 2000,
                maxResponseTime: 15000, // 15 seconds
                cost: 0.000005, // 0.000005 VYRON
                examples: ['write a blog post about AI', 'analyze this code', 'create a business plan']
            },
            complex: {
                maxTokens: 5000,
                maxResponseTime: 30000, // 30 seconds
                cost: 0.00001, // 0.00001 VYRON
                examples: ['write a research paper', 'debug complex code', 'create a detailed analysis']
            },
            advanced: {
                maxTokens: 10000,
                maxResponseTime: 60000, // 1 minute
                cost: 0.00005, // 0.00005 VYRON
                examples: ['write a novel chapter', 'create a software architecture', 'comprehensive analysis']
            }
        };
    }

    async initialize() {
        this.logger.info('🎯 Initializing Freemium Query System...');
        
        // Initialize custom VYRON model
        this.vyronModel = new VYRONModel(this.config);
        await this.vyronModel.initialize();
        
        this.isInitialized = true;
        this.logger.info('✅ Freemium Query System initialized with custom VYRON model');
    }

    /**
     * Analyze query complexity and determine pricing
     */
    analyzeQueryComplexity(query) {
        const text = query.toLowerCase();
        const wordCount = text.split(/\s+/).length;
        const charCount = text.length;
        const hasCode = /```|function|class|import|require|def|if|for|while/.test(text);
        const hasAnalysis = /analyze|explain|compare|contrast|evaluate|assess/.test(text);
        const hasCreative = /write|create|generate|compose|design|develop/.test(text);
        const hasTechnical = /algorithm|architecture|system|database|api|protocol/.test(text);

        let complexity = 'simple';
        let score = 0;

        // Base score from length
        score += wordCount * 0.1;
        score += charCount * 0.01;

        // Complexity modifiers
        if (hasCode) score += 50;
        if (hasAnalysis) score += 30;
        if (hasCreative) score += 25;
        if (hasTechnical) score += 40;

        // Determine complexity level
        if (score < 10) complexity = 'simple';
        else if (score < 30) complexity = 'basic';
        else if (score < 60) complexity = 'moderate';
        else if (score < 100) complexity = 'complex';
        else complexity = 'advanced';

        return {
            complexity,
            score: Math.round(score),
            level: this.complexityLevels[complexity],
            estimatedTokens: Math.min(wordCount * 1.5, this.complexityLevels[complexity].maxTokens),
            estimatedTime: Math.min(score * 100, this.complexityLevels[complexity].maxResponseTime)
        };
    }

    /**
     * Process a query and determine if it's free or paid
     */
    async processQuery(userId, query, userAddress = null) {
        if (!this.isInitialized) {
            throw new Error('Freemium Query System not initialized');
        }

        const queryId = crypto.randomBytes(16).toString('hex');
        const analysis = this.analyzeQueryComplexity(query);
        const userHistory = this.getUserQueryHistory(userId);
        const today = new Date().toDateString();

        // Check if user has free queries remaining
        const todayQueries = userHistory.dailyQueries[today] || 0;
        const hasFreeQueries = todayQueries < this.freeQueriesPerDay;

        // Check if model is ready for paid queries
        const modelReady = this.vyronModel.isReadyForPaidQueries();
        
        // Determine if query is free or paid
        let isFree = false;
        let cost = 0;
        let reason = '';

        if (!modelReady) {
            // Model not ready - all queries are free
            isFree = true;
            reason = 'Model in training - all queries free until ready';
        } else if (analysis.complexity === 'simple') {
            isFree = true;
            reason = 'Simple query - always free';
        } else if (hasFreeQueries) {
            isFree = true;
            reason = `Free query (${todayQueries + 1}/${this.freeQueriesPerDay} today)`;
        } else {
            isFree = false;
            cost = analysis.level.cost;
            reason = `Paid query - ${analysis.complexity} complexity`;
        }

        // Generate response using custom VYRON model
        const modelResponse = await this.vyronModel.processQuery(query, analysis.complexity);

        // Record the query
        const queryRecord = {
            id: queryId,
            userId,
            query,
            response: modelResponse.response,
            complexity: analysis.complexity,
            score: analysis.score,
            isFree,
            cost,
            reason,
            timestamp: Date.now(),
            userAddress,
            estimatedTokens: analysis.estimatedTokens,
            estimatedTime: analysis.estimatedTime,
            modelVersion: modelResponse.modelVersion,
            confidence: modelResponse.confidence
        };

        this.queryHistory.set(queryId, queryRecord);
        this.updateUserHistory(userId, queryRecord);

        this.logger.info(`🎯 Query processed: ${queryId} (${analysis.complexity}) - ${isFree ? 'FREE' : cost + ' VYRON'} - Confidence: ${(modelResponse.confidence * 100).toFixed(1)}%`);

        return {
            queryId,
            response: modelResponse.response,
            complexity: analysis.complexity,
            isFree,
            cost,
            reason,
            estimatedTokens: analysis.estimatedTokens,
            estimatedTime: analysis.estimatedTime,
            userQueriesRemaining: Math.max(0, this.freeQueriesPerDay - todayQueries - (isFree ? 1 : 0)),
            modelVersion: modelResponse.modelVersion,
            confidence: modelResponse.confidence,
            modelReady: modelReady,
            trainingProgress: this.vyronModel.getTrainingProgress()
        };
    }

    /**
     * Get user query history
     */
    getUserQueryHistory(userId) {
        const history = {
            totalQueries: 0,
            freeQueries: 0,
            paidQueries: 0,
            totalSpent: 0,
            dailyQueries: {},
            recentQueries: []
        };

        // Calculate statistics from query history
        for (const [queryId, query] of this.queryHistory.entries()) {
            if (query.userId === userId) {
                history.totalQueries++;
                if (query.isFree) {
                    history.freeQueries++;
                } else {
                    history.paidQueries++;
                    history.totalSpent += query.cost;
                }

                const date = new Date(query.timestamp).toDateString();
                history.dailyQueries[date] = (history.dailyQueries[date] || 0) + 1;

                history.recentQueries.push({
                    id: queryId,
                    query: query.query.substring(0, 100) + (query.query.length > 100 ? '...' : ''),
                    complexity: query.complexity,
                    isFree: query.isFree,
                    cost: query.cost,
                    timestamp: query.timestamp
                });
            }
        }

        // Sort recent queries by timestamp
        history.recentQueries.sort((a, b) => b.timestamp - a.timestamp);
        history.recentQueries = history.recentQueries.slice(0, 10); // Keep last 10

        return history;
    }

    /**
     * Update user history
     */
    updateUserHistory(userId, queryRecord) {
        // This would typically update a database
        // For now, we just log it
        this.logger.debug(`📊 Updated user history for ${userId}: ${queryRecord.isFree ? 'FREE' : queryRecord.cost + ' VYRON'}`);
    }

    /**
     * Get query statistics
     */
    getQueryStats() {
        const stats = {
            totalQueries: this.queryHistory.size,
            freeQueries: 0,
            paidQueries: 0,
            totalRevenue: 0,
            complexityBreakdown: {},
            averageCost: 0
        };

        for (const [queryId, query] of this.queryHistory.entries()) {
            if (query.isFree) {
                stats.freeQueries++;
            } else {
                stats.paidQueries++;
                stats.totalRevenue += query.cost;
            }

            stats.complexityBreakdown[query.complexity] = (stats.complexityBreakdown[query.complexity] || 0) + 1;
        }

        stats.averageCost = stats.paidQueries > 0 ? stats.totalRevenue / stats.paidQueries : 0;

        return stats;
    }

    /**
     * Get complexity level information
     */
    getComplexityLevels() {
        return this.complexityLevels;
    }

    /**
     * Check if a query would be free for a user
     */
    checkQueryStatus(userId, query) {
        const analysis = this.analyzeQueryComplexity(query);
        const userHistory = this.getUserQueryHistory(userId);
        const today = new Date().toDateString();
        const todayQueries = userHistory.dailyQueries[today] || 0;
        const hasFreeQueries = todayQueries < this.freeQueriesPerDay;

        let isFree = false;
        let reason = '';

        if (analysis.complexity === 'simple') {
            isFree = true;
            reason = 'Simple query - always free';
        } else if (hasFreeQueries) {
            isFree = true;
            reason = `Free query (${todayQueries + 1}/${this.freeQueriesPerDay} today)`;
        } else {
            isFree = false;
            reason = `Paid query - ${analysis.complexity} complexity`;
        }

        return {
            complexity: analysis.complexity,
            isFree,
            cost: isFree ? 0 : analysis.level.cost,
            reason,
            userQueriesRemaining: Math.max(0, this.freeQueriesPerDay - todayQueries)
        };
    }

    /**
     * Get pricing information
     */
    getPricingInfo() {
        return {
            freeQueriesPerDay: this.freeQueriesPerDay,
            complexityLevels: this.complexityLevels,
            examples: {
                simple: ['hello', 'what is 2+2', 'current time'],
                basic: ['explain photosynthesis', 'write a short poem'],
                moderate: ['write a blog post', 'analyze this code'],
                complex: ['write a research paper', 'debug complex code'],
                advanced: ['write a novel chapter', 'create software architecture']
            }
        };
    }

    /**
     * Get VYRON model information
     */
    getModelInfo() {
        return this.vyronModel ? this.vyronModel.getModelInfo() : null;
    }

    /**
     * Get model statistics
     */
    getModelStats() {
        return this.vyronModel ? this.vyronModel.getModelStats() : null;
    }

    /**
     * Add community training contribution
     */
    async addCommunityContribution(contributor, input, output, category = 'general') {
        if (!this.vyronModel) {
            throw new Error('VYRON model not initialized');
        }
        return await this.vyronModel.addCommunityContribution(contributor, input, output, category);
    }

    /**
     * Get training progress
     */
    getTrainingProgress() {
        return this.vyronModel ? this.vyronModel.getTrainingProgress() : null;
    }

    /**
     * Check if model is ready for paid queries
     */
    isModelReady() {
        return this.vyronModel ? this.vyronModel.isReadyForPaidQueries() : false;
    }
}

module.exports = FreemiumQuerySystem;
