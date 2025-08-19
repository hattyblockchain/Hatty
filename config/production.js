// Production configuration for Hatty.net
module.exports = {
    // Server configuration
    port: process.env.PORT || 3000,
    host: '0.0.0.0', // Allow external connections
    environment: 'production',
    
    // Domain configuration
    domain: process.env.DOMAIN || 'hatty.net',
    protocol: process.env.PROTOCOL || 'https',
    
    // Security settings
    cors: {
        origin: ['https://hatty.net', 'https://www.hatty.net'],
        credentials: true
    },
    
    // Rate limiting
    rateLimit: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100 // limit each IP to 100 requests per windowMs
    },
    
    // Logging
    logging: {
        level: 'info',
        file: 'logs/hatty-production.log'
    },
    
    // AI Configuration
    ai: {
        maxResponseTime: 30000, // 30 seconds
        maxConcurrentRequests: 10,
        cacheEnabled: true,
        cacheTTL: 300 // 5 minutes
    },
    
    // Performance
    performance: {
        compression: true,
        staticCache: 86400, // 24 hours
        apiCache: 300 // 5 minutes
    }
};
