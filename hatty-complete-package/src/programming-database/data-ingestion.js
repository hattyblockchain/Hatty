const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const { exec } = require('child_process');
const { promisify } = require('util');

const execAsync = promisify(exec);

class DataIngestionSystem {
    constructor() {
        this.dbPath = path.join(__dirname, '../../data/programming-database');
        this.ingestionPath = path.join(__dirname, '../../data/ingestion-cache');
        this.ensureDirectories();
        this.loadDatabase();
    }

    ensureDirectories() {
        const dirs = [this.ingestionPath, path.join(this.ingestionPath, 'github'), 
                     path.join(this.ingestionPath, 'reddit'), path.join(this.ingestionPath, 'stackoverflow')];
        dirs.forEach(dir => {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
        });
    }

    loadDatabase() {
        try {
            this.schema = JSON.parse(fs.readFileSync(path.join(this.dbPath, 'schema.json'), 'utf8'));
        } catch (error) {
            console.error('Error loading database schema:', error);
            this.schema = {};
        }
    }

    // Fetch data from GitHub API
    async fetchGitHubData(query, language = 'javascript', limit = 100) {
        console.log(`🔍 Fetching GitHub data for: ${query} (${language})`);
        
        const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query + ' language:' + language)}&sort=stars&order=desc&per_page=${limit}`;
        
        try {
            const data = await this.makeRequest(url, {
                'User-Agent': 'VYRON-Programming-Database/1.0',
                'Accept': 'application/vnd.github.v3+json'
            });

            const repos = data.items || [];
            console.log(`📦 Found ${repos.length} repositories`);

            for (const repo of repos.slice(0, 10)) { // Limit to top 10 for demo
                await this.processGitHubRepo(repo);
            }

            return repos.length;
        } catch (error) {
            console.error('Error fetching GitHub data:', error);
            return 0;
        }
    }

    // Process individual GitHub repository
    async processGitHubRepo(repo) {
        try {
            console.log(`📚 Processing repo: ${repo.full_name}`);
            
            // Get repository content
            const contentUrl = `https://api.github.com/repos/${repo.full_name}/contents`;
            const contents = await this.makeRequest(contentUrl, {
                'User-Agent': 'VYRON-Programming-Database/1.0'
            });

            // Process files
            for (const item of contents) {
                if (item.type === 'file' && this.isCodeFile(item.name)) {
                    await this.processCodeFile(repo, item);
                }
            }

        } catch (error) {
            console.error(`Error processing repo ${repo.full_name}:`, error);
        }
    }

    // Process individual code file
    async processCodeFile(repo, file) {
        try {
            const fileUrl = `https://api.github.com/repos/${repo.full_name}/contents/${file.path}`;
            const fileData = await this.makeRequest(fileUrl, {
                'User-Agent': 'VYRON-Programming-Database/1.0'
            });

            if (fileData.content && fileData.encoding === 'base64') {
                const content = Buffer.from(fileData.content, 'base64').toString('utf8');
                await this.extractCodeSnippets(repo, file, content);
            }

        } catch (error) {
            console.error(`Error processing file ${file.path}:`, error);
        }
    }

    // Extract code snippets from file content
    async extractCodeSnippets(repo, file, content) {
        const language = this.getLanguageFromExtension(file.name);
        if (!language) return;

        // Split content into functions/classes
        const snippets = this.parseCodeIntoFunctions(content, language);
        
        for (const snippet of snippets) {
            if (snippet.code.length > 50) { // Only meaningful snippets
                await this.addCodeSnippet({
                    title: `${snippet.name} - ${repo.name}`,
                    description: `Code snippet from ${repo.full_name}`,
                    language: language,
                    framework: this.detectFramework(content, language) || 'Vanilla',
                    category: this.categorizeCode(snippet.code, language),
                    tags: this.extractTags(snippet.code, language),
                    code: snippet.code,
                    output: snippet.description || 'Function implementation',
                    complexity: this.estimateComplexity(snippet.code),
                    author: 'VYRON_AI',
                    source: `github:${repo.full_name}:${file.path}`,
                    stars: repo.stargazers_count,
                    forks: repo.forks_count
                });
            }
        }
    }

    // Fetch data from Reddit programming communities
    async fetchRedditData(subreddit = 'programming', limit = 50) {
        console.log(`🔍 Fetching Reddit data from: r/${subreddit}`);
        
        const url = `https://www.reddit.com/r/${subreddit}/hot.json?limit=${limit}`;
        
        try {
            const data = await this.makeRequest(url, {
                'User-Agent': 'VYRON-Programming-Database/1.0'
            });

            const posts = data.data?.children || [];
            console.log(`📝 Found ${posts.length} Reddit posts`);

            for (const post of posts) {
                await this.processRedditPost(post.data);
            }

            return posts.length;
        } catch (error) {
            console.error('Error fetching Reddit data:', error);
            return 0;
        }
    }

    // Process Reddit post
    async processRedditPost(post) {
        try {
            if (post.selftext && post.selftext.length > 100) {
                // Extract code blocks from post
                const codeBlocks = this.extractCodeBlocks(post.selftext);
                
                for (const block of codeBlocks) {
                    if (block.code.length > 30) {
                        await this.addCodeSnippet({
                            title: post.title,
                            description: post.selftext.substring(0, 200) + '...',
                            language: block.language || 'text',
                            framework: '',
                            category: 'Community Example',
                            tags: this.extractTagsFromText(post.title + ' ' + post.selftext),
                            code: block.code,
                            output: 'Community example',
                            complexity: 'O(1)',
                            author: 'VYRON_AI',
                            source: `reddit:r/${post.subreddit}:${post.id}`,
                            upvotes: post.ups,
                            comments: post.num_comments
                        });
                    }
                }
            }
        } catch (error) {
            console.error(`Error processing Reddit post ${post.id}:`, error);
        }
    }

    // Fetch data from Stack Overflow
    async fetchStackOverflowData(tag = 'javascript', limit = 50) {
        console.log(`🔍 Fetching Stack Overflow data for tag: ${tag}`);
        
        const url = `https://api.stackexchange.com/2.3/questions?order=desc&sort=votes&tagged=${tag}&site=stackoverflow&pagesize=${limit}`;
        
        try {
            const data = await this.makeRequest(url);
            const questions = data.items || [];
            console.log(`❓ Found ${questions.length} Stack Overflow questions`);

            for (const question of questions) {
                await this.processStackOverflowQuestion(question);
            }

            return questions.length;
        } catch (error) {
            console.error('Error fetching Stack Overflow data:', error);
            return 0;
        }
    }

    // Process Stack Overflow question
    async processStackOverflowQuestion(question) {
        try {
            // Extract code from question body
            const codeBlocks = this.extractCodeBlocks(question.body);
            
            for (const block of codeBlocks) {
                if (block.code.length > 30) {
                    await this.addCodeSnippet({
                        title: question.title,
                        description: this.stripHtml(question.body).substring(0, 200) + '...',
                        language: block.language || 'text',
                        framework: '',
                        category: 'Stack Overflow Example',
                        tags: question.tags,
                        code: block.code,
                        output: 'Stack Overflow example',
                        complexity: 'O(1)',
                        author: 'VYRON_AI',
                        source: `stackoverflow:${question.question_id}`,
                        score: question.score,
                        answers: question.answer_count
                    });
                }
            }
        } catch (error) {
            console.error(`Error processing Stack Overflow question ${question.question_id}:`, error);
        }
    }

    // Add code snippet to database
    async addCodeSnippet(snippetData) {
        try {
            const ProgrammingDatabaseContribution = require('./contribution-system');
            const db = new ProgrammingDatabaseContribution();
            
            // Don't award tokens for system ingestion - only for real user contributions
            const result = await db.addContent('codeSnippets', snippetData, null, false);
            
            if (result.success) {
                console.log(`✅ Added snippet: ${snippetData.title} (no tokens - system ingestion)`);
            }
        } catch (error) {
            console.error('Error adding code snippet:', error);
        }
    }

    // Utility methods
    makeRequest(url, headers = {}) {
        return new Promise((resolve, reject) => {
            const protocol = url.startsWith('https:') ? https : http;
            
            const req = protocol.get(url, { headers }, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    try {
                        const jsonData = JSON.parse(data);
                        resolve(jsonData);
                    } catch (error) {
                        reject(error);
                    }
                });
            });
            
            req.on('error', reject);
            req.setTimeout(10000, () => req.destroy());
        });
    }

    isCodeFile(filename) {
        const codeExtensions = ['.js', '.ts', '.py', '.java', '.cpp', '.c', '.cs', '.php', '.rb', '.go', '.rs', '.swift', '.kt'];
        return codeExtensions.some(ext => filename.endsWith(ext));
    }

    getLanguageFromExtension(filename) {
        const languageMap = {
            '.js': 'JavaScript', '.ts': 'TypeScript', '.py': 'Python', '.java': 'Java',
            '.cpp': 'C++', '.c': 'C', '.cs': 'C#', '.php': 'PHP', '.rb': 'Ruby',
            '.go': 'Go', '.rs': 'Rust', '.swift': 'Swift', '.kt': 'Kotlin'
        };
        
        for (const [ext, lang] of Object.entries(languageMap)) {
            if (filename.endsWith(ext)) return lang;
        }
        return null;
    }

    parseCodeIntoFunctions(content, language) {
        const snippets = [];
        
        if (language === 'JavaScript' || language === 'TypeScript') {
            // Extract functions and classes
            const functionRegex = /(?:function\s+(\w+)\s*\([^)]*\)\s*\{[\s\S]*?\}|const\s+(\w+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>\s*\{[\s\S]*?\}|class\s+(\w+)[\s\S]*?\})/g;
            let match;
            
            while ((match = functionRegex.exec(content)) !== null) {
                const name = match[1] || match[2] || match[3] || 'Anonymous';
                snippets.push({
                    name,
                    code: match[0],
                    description: `Function/class from ${language}`
                });
            }
        } else if (language === 'Python') {
            // Extract functions and classes
            const functionRegex = /(?:def\s+(\w+)\s*\([^)]*\):[\s\S]*?(?=def|\n\s*\n|$)|class\s+(\w+)[\s\S]*?(?=class|\n\s*\n|$))/g;
            let match;
            
            while ((match = functionRegex.exec(content)) !== null) {
                const name = match[1] || match[2] || 'Anonymous';
                snippets.push({
                    name,
                    code: match[0],
                    description: `Function/class from ${language}`
                });
            }
        }
        
        return snippets;
    }

    extractCodeBlocks(text) {
        const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
        const blocks = [];
        let match;
        
        while ((match = codeBlockRegex.exec(text)) !== null) {
            blocks.push({
                language: match[1] || 'text',
                code: match[2].trim()
            });
        }
        
        return blocks;
    }

    detectFramework(content, language) {
        const frameworks = {
            'JavaScript': ['react', 'vue', 'angular', 'express', 'next', 'nuxt'],
            'Python': ['django', 'flask', 'fastapi', 'tornado'],
            'Java': ['spring', 'hibernate', 'struts'],
            'C#': ['.net', 'asp.net', 'entity framework']
        };
        
        const langFrameworks = frameworks[language] || [];
        const lowerContent = content.toLowerCase();
        
        for (const framework of langFrameworks) {
            if (lowerContent.includes(framework)) {
                return framework.charAt(0).toUpperCase() + framework.slice(1);
            }
        }
        
        return '';
    }

    categorizeCode(code, language) {
        const lowerCode = code.toLowerCase();
        
        if (lowerCode.includes('function') || lowerCode.includes('def ')) return 'Functions';
        if (lowerCode.includes('class ')) return 'Classes';
        if (lowerCode.includes('async') || lowerCode.includes('await')) return 'Async Programming';
        if (lowerCode.includes('error') || lowerCode.includes('exception')) return 'Error Handling';
        if (lowerCode.includes('test') || lowerCode.includes('spec')) return 'Testing';
        
        return 'General';
    }

    extractTags(code, language) {
        const tags = [language.toLowerCase()];
        const lowerCode = code.toLowerCase();
        
        // Add common programming concepts as tags
        const concepts = ['function', 'class', 'async', 'error', 'test', 'api', 'database', 'algorithm'];
        concepts.forEach(concept => {
            if (lowerCode.includes(concept)) {
                tags.push(concept);
            }
        });
        
        return tags;
    }

    extractTagsFromText(text) {
        const tags = [];
        const lowerText = text.toLowerCase();
        
        const programmingTerms = ['javascript', 'python', 'react', 'node', 'api', 'database', 'algorithm', 'function', 'class'];
        programmingTerms.forEach(term => {
            if (lowerText.includes(term)) {
                tags.push(term);
            }
        });
        
        return tags;
    }

    estimateComplexity(code) {
        const lines = code.split('\n').length;
        if (lines < 10) return 'O(1)';
        if (lines < 50) return 'O(n)';
        return 'O(n²)';
    }

    stripHtml(html) {
        return html.replace(/<[^>]*>/g, '');
    }

    // Main ingestion method
    async runIngestion() {
        console.log('🚀 Starting VYRON Programming Database Ingestion...\n');
        
        let totalItems = 0;
        
        // GitHub ingestion
        console.log('📦 Ingesting from GitHub...');
        const githubItems = await this.fetchGitHubData('react hooks', 'javascript');
        totalItems += githubItems;
        
        const pythonItems = await this.fetchGitHubData('machine learning', 'python');
        totalItems += pythonItems;
        
        // Reddit ingestion
        console.log('\n📝 Ingesting from Reddit...');
        const redditItems = await this.fetchRedditData('programming');
        totalItems += redditItems;
        
        const jsItems = await this.fetchRedditData('javascript');
        totalItems += jsItems;
        
        // Stack Overflow ingestion
        console.log('\n❓ Ingesting from Stack Overflow...');
        const soItems = await this.fetchStackOverflowData('javascript');
        totalItems += soItems;
        
        console.log(`\n✅ Ingestion complete! Total items processed: ${totalItems}`);
        console.log('🎉 VYRON Programming Database is now populated with real-world examples!');
        
        return totalItems;
    }
}

module.exports = DataIngestionSystem;
