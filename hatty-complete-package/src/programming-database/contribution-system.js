const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class ProgrammingDatabaseContribution {
    constructor() {
        this.dbPath = path.join(__dirname, '../../data/programming-database');
        this.ensureDirectories();
        this.loadDatabase();
    }

    ensureDirectories() {
        const collections = [
            'languages', 'frameworks', 'codeSnippets', 'tutorials', 
            'documentation', 'projects', 'concepts', 'algorithms', 
            'designPatterns', 'contributors', 'queries', 'forks'
        ];

        collections.forEach(collection => {
            const dir = path.join(this.dbPath, collection);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
        });
    }

    loadDatabase() {
        try {
            this.schema = JSON.parse(fs.readFileSync(path.join(this.dbPath, 'schema.json'), 'utf8'));
            this.sampleData = JSON.parse(fs.readFileSync(path.join(this.dbPath, 'sample-data.json'), 'utf8'));
        } catch (error) {
            console.error('Error loading database:', error);
            this.schema = {};
            this.sampleData = {};
        }
    }

    // Generate unique ID for new entries
    generateId(collection) {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 5);
        return `${collection}-${timestamp}-${random}`;
    }

    // Validate content against schema
    validateContent(collection, content) {
        const schema = this.schema.collections[collection]?.schema;
        if (!schema) {
            throw new Error(`Unknown collection: ${collection}`);
        }

        const errors = [];
        const requiredFields = Object.keys(schema);

        for (const field of requiredFields) {
            // Skip fields that will be added automatically
            if (['id', 'contributor', 'upvotes', 'downvotes', 'views', 'verified', 'createdAt', 'updatedAt'].includes(field)) {
                continue;
            }

            if (schema[field] === 'string' && (!content[field] || typeof content[field] !== 'string')) {
                errors.push(`Missing or invalid string field: ${field}`);
            } else if (schema[field] === 'number' && (typeof content[field] !== 'number')) {
                errors.push(`Missing or invalid number field: ${field}`);
            } else if (schema[field] === 'boolean' && (typeof content[field] !== 'boolean')) {
                errors.push(`Missing or invalid boolean field: ${field}`);
            } else if (Array.isArray(schema[field]) && (!Array.isArray(content[field]))) {
                errors.push(`Missing or invalid array field: ${field}`);
            } else if (typeof schema[field] === 'object' && schema[field] !== null && !Array.isArray(schema[field])) {
                // Handle nested objects like complexity
                if (!content[field] || typeof content[field] !== 'object') {
                    errors.push(`Missing or invalid object field: ${field}`);
                }
            }
        }

        if (errors.length > 0) {
            throw new Error(`Validation errors: ${errors.join(', ')}`);
        }

        return true;
    }

    // Check for duplicate content
    async checkForDuplicates(collection, content) {
        try {
            const collectionPath = path.join(this.dbPath, collection);
            if (!fs.existsSync(collectionPath)) return null;

            const files = fs.readdirSync(collectionPath).filter(file => file.endsWith('.json'));
            
            for (const file of files) {
                const existingContent = JSON.parse(fs.readFileSync(path.join(collectionPath, file), 'utf8'));
                
                // Check for exact title match
                if (existingContent.title && content.title && 
                    existingContent.title.toLowerCase() === content.title.toLowerCase()) {
                    return existingContent;
                }
                
                // Check for similar code content (for code snippets)
                if (content.code && existingContent.code) {
                    const normalizedNewCode = content.code.replace(/\s+/g, ' ').trim().toLowerCase();
                    const normalizedExistingCode = existingContent.code.replace(/\s+/g, ' ').trim().toLowerCase();
                    
                    if (normalizedNewCode === normalizedExistingCode) {
                        return existingContent;
                    }
                }
                
                // Check for similar description
                if (content.description && existingContent.description) {
                    const normalizedNewDesc = content.description.replace(/\s+/g, ' ').trim().toLowerCase();
                    const normalizedExistingDesc = existingContent.description.replace(/\s+/g, ' ').trim().toLowerCase();
                    
                    if (normalizedNewDesc === normalizedExistingDesc) {
                        return existingContent;
                    }
                }
            }
            
            return null; // No duplicates found
        } catch (error) {
            console.error('Error checking for duplicates:', error);
            return null;
        }
    }

    // Add new content to database
    async addContent(collection, content, contributorWallet, awardTokens = true) {
        try {
            // Validate content
            this.validateContent(collection, content);

            // Check for duplicates
            const duplicate = await this.checkForDuplicates(collection, content);
            if (duplicate) {
                return {
                    success: false,
                    error: 'Duplicate content detected',
                    duplicateId: duplicate.id,
                    duplicateTitle: duplicate.title,
                    message: 'Similar content already exists in the database'
                };
            }

            // Generate ID and timestamps
            const id = this.generateId(collection);
            const now = new Date().toISOString();

            // Prepare content with metadata
            const newContent = {
                id,
                ...content,
                contributor: contributorWallet,
                upvotes: 0,
                downvotes: 0,
                views: 0,
                verified: false,
                createdAt: now,
                updatedAt: now
            };

            // Save to file
            const filePath = path.join(this.dbPath, collection, `${id}.json`);
            fs.writeFileSync(filePath, JSON.stringify(newContent, null, 2));

            // Update contributor stats and award tokens only for real users
            let tokensAwarded = 0;
            if (contributorWallet && awardTokens) {
                await this.updateContributorStats(contributorWallet, collection);
                tokensAwarded = await this.awardContributionTokens(contributorWallet, collection, content);
                console.log(`✅ Content added to ${collection}: ${id}`);
                console.log(`💰 ${tokensAwarded} VYRON tokens awarded to ${contributorWallet}`);
            } else {
                console.log(`✅ Content added to ${collection}: ${id} (no tokens - system ingestion)`);
            }

            return {
                success: true,
                id,
                tokensAwarded,
                content: newContent
            };

        } catch (error) {
            console.error(`❌ Error adding content to ${collection}:`, error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Update contributor statistics
    async updateContributorStats(walletAddress, collection) {
        try {
            const contributorPath = path.join(this.dbPath, 'contributors', `${walletAddress}.json`);
            let contributor = {
                id: walletAddress,
                walletAddress,
                username: `Contributor_${walletAddress.slice(-6)}`,
                email: '',
                reputation: 0,
                contributions: 0,
                verifiedContributor: false,
                specializations: [],
                joinedAt: new Date().toISOString(),
                lastActive: new Date().toISOString()
            };

            if (fs.existsSync(contributorPath)) {
                contributor = JSON.parse(fs.readFileSync(contributorPath, 'utf8'));
            }

            contributor.contributions += 1;
            contributor.lastActive = new Date().toISOString();

            if (!contributor.specializations.includes(collection)) {
                contributor.specializations.push(collection);
            }

            fs.writeFileSync(contributorPath, JSON.stringify(contributor, null, 2));

        } catch (error) {
            console.error('Error updating contributor stats:', error);
        }
    }

    // Award VYRON tokens for contributions (divided by 100 for higher coin value)
    async awardContributionTokens(walletAddress, collection, content) {
        try {
            // Base token rewards by content type (divided by 100)
            const baseRewards = {
                codeSnippets: 0.1,
                tutorials: 0.5,
                algorithms: 0.3,
                concepts: 0.2,
                designPatterns: 0.25,
                documentation: 0.15,
                projects: 1.0,
                languages: 0.05,
                frameworks: 0.05
            };

            let baseReward = baseRewards[collection] || 0.05;

            // Bonus for content quality (divided by 100)
            let qualityBonus = 0;
            if (content.description && content.description.length > 100) qualityBonus += 0.05;
            if (content.tags && content.tags.length > 2) qualityBonus += 0.03;
            if (content.examples && content.examples.length > 0) qualityBonus += 0.1;
            if (content.implementation && content.implementation.length > 200) qualityBonus += 0.15;

            const totalReward = baseReward + qualityBonus;

            // Update wallet balance
            await this.updateWalletBalance(walletAddress, totalReward);

            return totalReward;

        } catch (error) {
            console.error('Error awarding tokens:', error);
            return 0;
        }
    }

    // Update wallet balance
    async updateWalletBalance(walletAddress, amount) {
        try {
            const walletPath = path.join(__dirname, '../../data/wallet/wallet.json');
            let walletData = { balance: 0, address: walletAddress };

            if (fs.existsSync(walletPath)) {
                walletData = JSON.parse(fs.readFileSync(walletPath, 'utf8'));
            }

            walletData.balance += amount;
            walletData.address = walletAddress;
            walletData.lastUpdated = new Date().toISOString();

            fs.writeFileSync(walletPath, JSON.stringify(walletData, null, 2));

        } catch (error) {
            console.error('Error updating wallet balance:', error);
        }
    }

    // Search content in database
    async searchContent(query, filters = {}) {
        try {
            const results = [];
            const collections = Object.keys(this.schema.collections);

            for (const collection of collections) {
                const collectionPath = path.join(this.dbPath, collection);
                if (!fs.existsSync(collectionPath)) continue;

                const files = fs.readdirSync(collectionPath).filter(file => file.endsWith('.json'));

                for (const file of files) {
                    const content = JSON.parse(fs.readFileSync(path.join(collectionPath, file), 'utf8'));

                    // Apply filters
                    if (filters.language && content.language !== filters.language) continue;
                    if (filters.category && content.category !== filters.category) continue;
                    if (filters.difficulty && content.difficulty !== filters.difficulty) continue;

                    // Search in content
                    const searchFields = ['title', 'description', 'content', 'tags', 'code'];
                    const searchText = query.toLowerCase();
                    let matchFound = false;

                    for (const field of searchFields) {
                        if (content[field]) {
                            if (typeof content[field] === 'string' && content[field].toLowerCase().includes(searchText)) {
                                matchFound = true;
                                break;
                            } else if (Array.isArray(content[field])) {
                                // Search in arrays (like tags)
                                for (const item of content[field]) {
                                    if (typeof item === 'string' && item.toLowerCase().includes(searchText)) {
                                        matchFound = true;
                                        break;
                                    }
                                }
                                if (matchFound) break;
                            }
                        }
                    }

                    if (matchFound) {
                        results.push({
                            collection,
                            ...content
                        });
                    }
                }
            }

            // Sort by relevance (upvotes, views, recency)
            results.sort((a, b) => {
                const scoreA = (a.upvotes * 10) + (a.views * 0.1) + (new Date(a.createdAt).getTime() * 0.0001);
                const scoreB = (b.upvotes * 10) + (b.views * 0.1) + (new Date(b.createdAt).getTime() * 0.0001);
                return scoreB - scoreA;
            });

            return results.slice(0, 50); // Limit to top 50 results

        } catch (error) {
            console.error('Error searching content:', error);
            return [];
        }
    }

    // Vote on content (no rewards - just for community feedback)
    async voteOnContent(contentId, voteType, voterWallet) {
        try {
            // Find content file
            const collections = Object.keys(this.schema.collections);
            let contentFile = null;
            let collection = null;

            for (const col of collections) {
                const collectionPath = path.join(this.dbPath, col);
                if (!fs.existsSync(collectionPath)) continue;

                const files = fs.readdirSync(collectionPath);
                const file = files.find(f => f.startsWith(contentId));
                
                if (file) {
                    contentFile = path.join(collectionPath, file);
                    collection = col;
                    break;
                }
            }

            if (!contentFile) {
                throw new Error('Content not found');
            }

            const content = JSON.parse(fs.readFileSync(contentFile, 'utf8'));

            // Update votes (no rewards)
            if (voteType === 'upvote') {
                content.upvotes += 1;
            } else if (voteType === 'downvote') {
                content.downvotes += 1;
            }

            content.updatedAt = new Date().toISOString();

            // Save updated content
            fs.writeFileSync(contentFile, JSON.stringify(content, null, 2));

            return {
                success: true,
                upvotes: content.upvotes,
                downvotes: content.downvotes
            };

        } catch (error) {
            console.error('Error voting on content:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Get contributor statistics
    async getContributorStats(walletAddress) {
        try {
            const contributorPath = path.join(this.dbPath, 'contributors', `${walletAddress}.json`);
            
            if (!fs.existsSync(contributorPath)) {
                return {
                    walletAddress,
                    contributions: 0,
                    reputation: 0,
                    specializations: [],
                    joinedAt: null
                };
            }

            return JSON.parse(fs.readFileSync(contributorPath, 'utf8'));

        } catch (error) {
            console.error('Error getting contributor stats:', error);
            return null;
        }
    }

    // Get database statistics
    async getDatabaseStats() {
        try {
            const stats = {
                totalEntries: 0,
                collections: {},
                topContributors: [],
                recentActivity: []
            };

            const collections = Object.keys(this.schema.collections);

            for (const collection of collections) {
                const collectionPath = path.join(this.dbPath, collection);
                if (!fs.existsSync(collectionPath)) {
                    stats.collections[collection] = 0;
                    continue;
                }

                const files = fs.readdirSync(collectionPath).filter(file => file.endsWith('.json'));
                stats.collections[collection] = files.length;
                stats.totalEntries += files.length;
            }

            return stats;

        } catch (error) {
            console.error('Error getting database stats:', error);
            return null;
        }
    }

    // Initialize database with sample data
    async initializeDatabase() {
        try {
            console.log('🚀 Initializing VYRON Programming Database...');

            for (const [collection, items] of Object.entries(this.sampleData)) {
                console.log(`📚 Adding ${items.length} items to ${collection}...`);
                
                for (const item of items) {
                    const filePath = path.join(this.dbPath, collection, `${item.id}.json`);
                    fs.writeFileSync(filePath, JSON.stringify(item, null, 2));
                }
            }

            console.log('✅ Database initialized successfully!');
            return true;

        } catch (error) {
            console.error('❌ Error initializing database:', error);
            return false;
        }
    }
}

module.exports = ProgrammingDatabaseContribution;
