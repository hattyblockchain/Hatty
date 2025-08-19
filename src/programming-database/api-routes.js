const express = require('express');
const ProgrammingDatabaseContribution = require('./contribution-system');
const path = require('path');

const router = express.Router();
const db = new ProgrammingDatabaseContribution();

// Initialize database on startup
db.initializeDatabase();

// Middleware to parse JSON
router.use(express.json({ limit: '10mb' }));

// GET /api/database/stats - Get database statistics
router.get('/stats', async (req, res) => {
    try {
        const stats = await db.getDatabaseStats();
        res.json({
            success: true,
            stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET /api/database/search - Search content
router.get('/search', async (req, res) => {
    try {
        const { query, language, category, difficulty } = req.query;
        
        if (!query) {
            return res.status(400).json({
                success: false,
                error: 'Search query is required'
            });
        }

        const filters = {};
        if (language) filters.language = language;
        if (category) filters.category = category;
        if (difficulty) filters.difficulty = difficulty;

        const results = await db.searchContent(query, filters);
        
        res.json({
            success: true,
            results,
            count: results.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// POST /api/database/contribute - Add new content
router.post('/contribute', async (req, res) => {
    try {
        const { collection, content, walletAddress } = req.body;

        if (!collection || !content || !walletAddress) {
            return res.status(400).json({
                success: false,
                error: 'Collection, content, and wallet address are required'
            });
        }

        // User contributions always get tokens
        const result = await db.addContent(collection, content, walletAddress, true);
        
        if (result.success) {
            res.status(201).json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// POST /api/database/vote - Vote on content
router.post('/vote', async (req, res) => {
    try {
        const { contentId, voteType, walletAddress } = req.body;

        if (!contentId || !voteType || !walletAddress) {
            return res.status(400).json({
                success: false,
                error: 'Content ID, vote type, and wallet address are required'
            });
        }

        if (!['upvote', 'downvote'].includes(voteType)) {
            return res.status(400).json({
                success: false,
                error: 'Vote type must be "upvote" or "downvote"'
            });
        }

        const result = await db.voteOnContent(contentId, voteType, walletAddress);
        
        if (result.success) {
            res.json(result);
        } else {
            res.status(400).json(result);
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET /api/database/contributor/:walletAddress - Get contributor statistics
router.get('/contributor/:walletAddress', async (req, res) => {
    try {
        const { walletAddress } = req.params;
        const stats = await db.getContributorStats(walletAddress);
        
        if (stats) {
            res.json({
                success: true,
                stats
            });
        } else {
            res.status(404).json({
                success: false,
                error: 'Contributor not found'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET /api/database/content/:collection - Get content by collection
router.get('/content/:collection', async (req, res) => {
    try {
        const { collection } = req.params;
        const { limit = 20, offset = 0, sort = 'createdAt' } = req.query;

        const collectionPath = path.join(db.dbPath, collection);
        if (!require('fs').existsSync(collectionPath)) {
            return res.status(404).json({
                success: false,
                error: 'Collection not found'
            });
        }

        const files = require('fs').readdirSync(collectionPath)
            .filter(file => file.endsWith('.json'))
            .slice(parseInt(offset), parseInt(offset) + parseInt(limit));

        const content = files.map(file => {
            const filePath = path.join(collectionPath, file);
            return JSON.parse(require('fs').readFileSync(filePath, 'utf8'));
        });

        // Sort content
        if (sort === 'upvotes') {
            content.sort((a, b) => b.upvotes - a.upvotes);
        } else if (sort === 'views') {
            content.sort((a, b) => b.views - a.views);
        } else {
            content.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        res.json({
            success: true,
            content,
            count: content.length,
            total: require('fs').readdirSync(collectionPath).filter(file => file.endsWith('.json')).length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET /api/database/content/:collection/:id - Get specific content
router.get('/content/:collection/:id', async (req, res) => {
    try {
        const { collection, id } = req.params;
        const filePath = path.join(db.dbPath, collection, `${id}.json`);

        if (!require('fs').existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                error: 'Content not found'
            });
        }

        const content = JSON.parse(require('fs').readFileSync(filePath, 'utf8'));
        
        // Increment view count
        content.views += 1;
        require('fs').writeFileSync(filePath, JSON.stringify(content, null, 2));

        res.json({
            success: true,
            content
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET /api/database/categories - Get available categories
router.get('/categories', (req, res) => {
    try {
        const categories = db.schema.categories || {};
        res.json({
            success: true,
            categories
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// POST /api/database/query - Log search query
router.post('/query', async (req, res) => {
    try {
        const { query, language, category, user, results } = req.body;

        if (!query || !user) {
            return res.status(400).json({
                success: false,
                error: 'Query and user are required'
            });
        }

        const queryData = {
            id: db.generateId('queries'),
            query,
            language: language || '',
            category: category || '',
            results: results || [],
            user,
            timestamp: new Date().toISOString(),
            successful: results && results.length > 0
        };

        const filePath = path.join(db.dbPath, 'queries', `${queryData.id}.json`);
        require('fs').writeFileSync(filePath, JSON.stringify(queryData, null, 2));

        res.status(201).json({
            success: true,
            queryId: queryData.id
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET /api/database/trending - Get trending content
router.get('/trending', async (req, res) => {
    try {
        const { limit = 10 } = req.query;
        const collections = Object.keys(db.schema.collections);
        const allContent = [];

        for (const collection of collections) {
            const collectionPath = path.join(db.dbPath, collection);
            if (!require('fs').existsSync(collectionPath)) continue;

            const files = require('fs').readdirSync(collectionPath).filter(file => file.endsWith('.json'));
            
            for (const file of files) {
                const content = JSON.parse(require('fs').readFileSync(path.join(collectionPath, file), 'utf8'));
                allContent.push({
                    collection,
                    ...content
                });
            }
        }

        // Sort by trending score (upvotes + views + recency)
        allContent.sort((a, b) => {
            const scoreA = (a.upvotes * 10) + (a.views * 0.1) + (new Date(a.createdAt).getTime() * 0.0001);
            const scoreB = (b.upvotes * 10) + (b.views * 0.1) + (new Date(b.createdAt).getTime() * 0.0001);
            return scoreB - scoreA;
        });

        const trending = allContent.slice(0, parseInt(limit));

        res.json({
            success: true,
            trending,
            count: trending.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// POST /api/database/fork - Create a fork for AI systems
router.post('/fork', async (req, res) => {
    try {
        const { name, description, purpose, apiKey, permissions } = req.body;

        if (!name || !description || !purpose || !apiKey) {
            return res.status(400).json({
                success: false,
                error: 'Name, description, purpose, and API key are required'
            });
        }

        const forkData = {
            id: db.generateId('forks'),
            name,
            description,
            purpose,
            apiKey,
            permissions: permissions || ['read'],
            usage: {
                queries: 0,
                lastQuery: null,
                dataUsed: 0
            },
            createdAt: new Date().toISOString(),
            lastActive: new Date().toISOString()
        };

        const filePath = path.join(db.dbPath, 'forks', `${forkData.id}.json`);
        require('fs').writeFileSync(filePath, JSON.stringify(forkData, null, 2));

        res.status(201).json({
            success: true,
            fork: forkData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
