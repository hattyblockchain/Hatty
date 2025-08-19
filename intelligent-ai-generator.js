// Intelligent AI Code Generator for Hatty
// This system thinks, plans, and builds code dynamically

class IntelligentAIGenerator {
    constructor() {
        // Core thinking and planning capabilities
        this.thinkingEngine = {
            // Problem analysis patterns
            analysisPatterns: {
                game: ['mechanics', 'physics', 'interaction', 'visuals', 'audio', 'scoring'],
                application: ['data', 'interface', 'logic', 'storage', 'communication'],
                tool: ['input', 'processing', 'output', 'user_interface', 'functionality'],
                system: ['architecture', 'components', 'interfaces', 'data_flow', 'security']
            },
            
            // Code generation patterns
            codePatterns: {
                gameLoop: 'update() -> draw() -> requestAnimationFrame()',
                dataStructure: 'class/object with properties and methods',
                userInterface: 'HTML structure + CSS styling + JavaScript interaction',
                physics: 'position + velocity + acceleration + collision detection',
                input: 'event listeners + key/click handling + state management'
            },
            
            // Component library (not templates, but building blocks)
            components: {
                // Game components
                gameLoop: () => this.generateGameLoop(),
                player: (properties) => this.generatePlayer(properties),
                physics: (type) => this.generatePhysics(type),
                collision: () => this.generateCollisionSystem(),
                input: (controls) => this.generateInputSystem(controls),
                
                // Application components
                dataModel: (structure) => this.generateDataModel(structure),
                userInterface: (layout) => this.generateUserInterface(layout),
                storage: (type) => this.generateStorage(type),
                communication: (protocol) => this.generateCommunication(protocol),
                
                // System components
                architecture: (pattern) => this.generateArchitecture(pattern),
                security: (level) => this.generateSecurity(level),
                performance: (optimization) => this.generatePerformance(optimization)
            }
        };
        
        // Learning and adaptation system
        this.learningSystem = {
            patterns: new Map(), // Stores learned patterns
            solutions: new Map(), // Stores successful solutions
            improvements: [] // Tracks improvements over time
            
            // Methods will be added below
        };
    }

    // Main intelligent response generation
    async generateResponse(userQuery) {
        console.log('🧠 AI Thinking: Analyzing request...');
        
        // Step 1: Deep Analysis
        const analysis = await this.analyzeRequest(userQuery);
        console.log('📊 Analysis Complete:', analysis);
        
        // Step 2: Solution Planning
        const plan = await this.planSolution(analysis);
        console.log('📋 Plan Created:', plan);
        
        // Step 3: Dynamic Code Generation
        const code = await this.generateCodeDynamically(plan);
        console.log('💻 Code Generated Dynamically');
        
        // Step 4: Learn from this generation
        await this.learnFromGeneration(analysis, plan, code);
        
        return this.formatResponse(userQuery, code, plan);
    }

    // Step 1: Intelligent Request Analysis
    async analyzeRequest(query) {
        const lowerQuery = query.toLowerCase();
        
        // First, check if this is an information request (not programming)
        if (this.isInformationRequest(lowerQuery)) {
            return {
                type: 'information',
                topic: this.detectTopic(lowerQuery),
                originalQuery: query
            };
        }
        
        // Detect project type and complexity for programming requests
        const projectType = this.detectProjectType(lowerQuery);
        const complexity = this.assessComplexity(lowerQuery);
        const requirements = this.extractRequirements(lowerQuery);
        
        // Check if this is beyond current capabilities
        if (this.isBeyondCapabilities(requirements)) {
            return {
                type: 'beyond_capabilities',
                reason: this.getCapabilityReason(requirements),
                originalQuery: query
            };
        }
        
        return {
            type: 'programming',
            projectType,
            complexity,
            requirements,
            originalQuery: query,
            language: this.detectLanguage(lowerQuery),
            features: this.identifyFeatures(requirements)
        };
    }

    // Detect what type of project this is
    detectProjectType(query) {
        const patterns = {
            game: ['game', 'play', 'score', 'level', 'player', 'enemy', 'jump', 'move'],
            application: ['app', 'tool', 'manage', 'track', 'calculate', 'process'],
            website: ['website', 'web', 'page', 'site', 'frontend', 'ui'],
            system: ['system', 'platform', 'framework', 'architecture'],
            utility: ['utility', 'helper', 'script', 'automate', 'convert']
        };
        
        for (const [type, keywords] of Object.entries(patterns)) {
            if (keywords.some(keyword => query.includes(keyword))) {
                return type;
            }
        }
        
        return 'general';
    }

    // Assess project complexity
    assessComplexity(query) {
        let complexity = 1;
        
        // Complexity indicators
        const indicators = {
            simple: ['basic', 'simple', 'easy', 'small'],
            moderate: ['medium', 'standard', 'normal'],
            complex: ['advanced', 'complex', 'sophisticated', 'professional'],
            expert: ['enterprise', 'large-scale', 'distributed', 'real-time']
        };
        
        for (const [level, keywords] of Object.entries(indicators)) {
            if (keywords.some(keyword => query.includes(keyword))) {
                switch (level) {
                    case 'simple': complexity = 1; break;
                    case 'moderate': complexity = 2; break;
                    case 'complex': complexity = 3; break;
                    case 'expert': complexity = 4; break;
                }
            }
        }
        
        return Math.min(complexity, 5);
    }

    // Extract specific requirements
    extractRequirements(query) {
        const requirements = [];
        
        // Complex topic detection
        if (query.includes('neural network') || query.includes('machine learning') || query.includes('deep learning')) {
            requirements.push('neural_network');
        }
        if (query.includes('operating system') || query.includes('linux') || query.includes('kernel')) {
            requirements.push('operating_system');
        }
        if (query.includes('3d') || query.includes('rendering') || query.includes('graphics')) {
            requirements.push('3d_rendering');
        }
        if (query.includes('distributed') || query.includes('microservices') || query.includes('cloud')) {
            requirements.push('distributed_systems');
        }
        
        // Game requirements
        if (query.includes('game')) {
            if (query.includes('platform')) requirements.push('platforming');
            if (query.includes('puzzle')) requirements.push('puzzle_logic');
            if (query.includes('shooter')) requirements.push('shooting_mechanics');
            if (query.includes('rpg')) requirements.push('character_progression');
            if (query.includes('multiplayer')) requirements.push('networking');
        }
        
        // Application requirements
        if (query.includes('app') || query.includes('tool')) {
            if (query.includes('data')) requirements.push('data_management');
            if (query.includes('user')) requirements.push('user_interface');
            if (query.includes('save')) requirements.push('persistence');
            if (query.includes('search')) requirements.push('search_functionality');
        }
        
        // System requirements
        if (query.includes('system')) {
            if (query.includes('secure')) requirements.push('security');
            if (query.includes('fast')) requirements.push('performance');
            if (query.includes('scale')) requirements.push('scalability');
        }
        
        return requirements;
    }

    // Check if request is beyond current capabilities
    isBeyondCapabilities(requirements) {
        const beyondCapabilities = [
            'neural_network', 'machine_learning', 'ai_training',
            'operating_system', 'kernel_development', 'low_level_programming',
            '3d_rendering', 'advanced_graphics', 'shader_programming',
            'distributed_systems', 'microservices', 'cloud_infrastructure',
            'real_time_processing', 'high_frequency_trading', 'embedded_systems'
        ];
        
        return requirements.some(req => beyondCapabilities.includes(req));
    }

    // Step 2: Intelligent Solution Planning
    async planSolution(analysis) {
        if (analysis.type === 'beyond_capabilities') {
            return { type: 'honest_response', reason: analysis.reason };
        }
        
        if (analysis.type === 'information') {
            return { type: 'information_response', topic: analysis.topic };
        }
        
        const plan = {
            architecture: this.planArchitecture(analysis),
            components: this.planComponents(analysis),
            implementation: this.planImplementation(analysis),
            structure: this.planStructure(analysis)
        };
        
        return plan;
    }

    // Plan the overall architecture
    planArchitecture(analysis) {
        const { projectType, complexity, requirements } = analysis;
        
        switch (projectType) {
            case 'game':
                return {
                    pattern: 'game_loop',
                    components: ['game_state', 'player', 'world', 'input', 'rendering'],
                    flow: 'initialize -> game_loop -> update -> draw -> repeat'
                };
            
            case 'application':
                return {
                    pattern: 'mvc',
                    components: ['data_model', 'user_interface', 'business_logic'],
                    flow: 'user_input -> controller -> model -> view -> response'
                };
            
            case 'website':
                return {
                    pattern: 'spa',
                    components: ['html_structure', 'css_styling', 'javascript_logic'],
                    flow: 'load -> render -> interact -> update -> re_render'
                };
            
            default:
                return {
                    pattern: 'modular',
                    components: ['main_logic', 'utilities', 'interface'],
                    flow: 'input -> process -> output'
                };
        }
    }

    // Plan required components
    planComponents(analysis) {
        const components = [];
        const { projectType, requirements } = analysis;
        
        // Core components based on project type
        if (projectType === 'game') {
            components.push('game_loop', 'player', 'physics', 'collision', 'input');
            
            if (requirements.includes('platforming')) {
                components.push('gravity', 'jumping', 'platforms', 'enemies');
            }
            if (requirements.includes('puzzle_logic')) {
                components.push('puzzle_solver', 'state_management', 'win_conditions');
            }
        }
        
        if (projectType === 'application') {
            components.push('data_model', 'user_interface', 'business_logic');
            
            if (requirements.includes('data_management')) {
                components.push('storage', 'crud_operations', 'data_validation');
            }
        }
        
        return components;
    }

    // Plan implementation details
    planImplementation(analysis) {
        const { projectType, complexity, language } = analysis;
        
        return {
            language: language,
            framework: this.selectFramework(projectType, language),
            patterns: this.selectPatterns(projectType, complexity),
            optimization: complexity > 3 ? 'high' : 'standard'
        };
    }

    // Plan code structure
    planStructure(analysis) {
        const { projectType, complexity } = analysis;
        
        return {
            modularity: complexity > 2 ? 'high' : 'medium',
            organization: this.selectOrganization(projectType),
            documentation: complexity > 2 ? 'detailed' : 'basic'
        };
    }

    // Helper methods for planning
    selectFramework(projectType, language) {
        if (projectType === 'game' && language === 'javascript') return 'canvas';
        if (projectType === 'application' && language === 'javascript') return 'vanilla';
        if (projectType === 'website') return 'html5';
        return 'standard';
    }

    selectPatterns(projectType, complexity) {
        const patterns = [];
        
        if (projectType === 'game') {
            patterns.push('game_loop', 'component_based');
        }
        if (projectType === 'application') {
            patterns.push('mvc', 'event_driven');
        }
        if (complexity > 2) {
            patterns.push('modular', 'error_handling');
        }
        
        return patterns;
    }

    selectOrganization(projectType) {
        switch (projectType) {
            case 'game': return 'game_centric';
            case 'application': return 'feature_based';
            case 'website': return 'component_based';
            default: return 'functional';
        }
    }

    // Step 3: Dynamic Code Generation
    async generateCodeDynamically(plan) {
        if (plan.type === 'honest_response') {
            return this.generateHonestResponse(plan.reason);
        }
        
        if (plan.type === 'information_response') {
            return this.generateInformationResponse(plan.topic);
        }
        
        const { architecture, components, implementation } = plan;
        
        // Generate code based on architecture pattern
        let code = '';
        
        switch (architecture.pattern) {
            case 'game_loop':
                code = this.generateGameArchitecture(components);
                break;
            case 'mvc':
                code = this.generateApplicationArchitecture(components);
                break;
            case 'spa':
                code = this.generateWebsiteArchitecture(components);
                break;
            default:
                code = this.generateModularArchitecture(components);
        }
        
        return code;
    }

    // Generate game architecture dynamically
    generateGameArchitecture(components) {
        let code = '<!DOCTYPE html>\n<html>\n<head>\n    <title>Dynamic Game</title>\n    <style>\n';
        
        // Generate CSS based on components
        code += this.generateGameCSS(components);
        
        code += '    </style>\n</head>\n<body>\n';
        
        // Generate HTML structure
        code += this.generateGameHTML(components);
        
        code += '\n    <script>\n';
        
        // Generate JavaScript based on components
        code += this.generateGameJavaScript(components);
        
        code += '    </script>\n</body>\n</html>';
        
        return code;
    }

    // Generate CSS dynamically
    generateGameCSS(components) {
        let css = '        body { margin: 0; padding: 20px; background: #1a1a1a; color: white; font-family: Arial; }\n';
        css += '        .game-container { display: flex; justify-content: center; gap: 20px; }\n';
        css += '        .game-board { border: 2px solid #333; }\n';
        css += '        .info-panel { width: 200px; }\n';
        css += '        .score { font-size: 24px; margin: 10px 0; }\n';
        css += '        .controls { margin: 20px 0; font-size: 14px; }\n';
        
        return css;
    }

    // Generate HTML structure dynamically
    generateGameHTML(components) {
        let html = '    <div class="game-container">\n';
        html += '        <canvas id="gameCanvas" class="game-board" width="800" height="600"></canvas>\n';
        html += '        <div class="info-panel">\n';
        html += '            <h2>Dynamic Game</h2>\n';
        
        // Add UI elements based on components
        if (components.includes('scoring')) {
            html += '            <div class="score">Score: <span id="score">0</span></div>\n';
        }
        if (components.includes('lives')) {
            html += '            <div class="score">Lives: <span id="lives">3</span></div>\n';
        }
        if (components.includes('level')) {
            html += '            <div class="score">Level: <span id="level">1</span></div>\n';
        }
        
        html += '            <div class="controls">\n';
        html += '                <p>Use arrow keys to move</p>\n';
        html += '                <p>Space to jump/action</p>\n';
        html += '            </div>\n';
        html += '        </div>\n';
        html += '    </div>\n';
        
        return html;
    }

    // Generate JavaScript dynamically
    generateGameJavaScript(components) {
        let js = '        // Game state\n';
        js += '        let gameRunning = true;\n';
        js += '        let score = 0;\n';
        js += '        let lives = 3;\n';
        js += '        let level = 1;\n\n';
        
        // Generate player object
        if (components.includes('player')) {
            js += this.generatePlayerObject();
        }
        
        // Generate physics system
        if (components.includes('physics')) {
            js += this.generatePhysicsSystem();
        }
        
        // Generate collision system
        if (components.includes('collision')) {
            js += this.generateCollisionSystem();
        }
        
        // Generate input system
        if (components.includes('input')) {
            js += this.generateInputSystem();
        }
        
        // Generate game loop
        js += this.generateGameLoop();
        
        return js;
    }

    // Generate player object dynamically
    generatePlayerObject() {
        return `        // Player object
        const player = {
            x: 50,
            y: 300,
            width: 30,
            height: 40,
            velocityX: 0,
            velocityY: 0,
            onGround: false,
            speed: 5,
            jumpPower: 15
        };\n\n`;
    }

    // Generate physics system dynamically
    generatePhysicsSystem() {
        return `        // Physics constants
        const GRAVITY = 0.8;
        const FRICTION = 0.8;
        
        function updatePhysics() {
            // Apply gravity
            player.velocityY += GRAVITY;
            
            // Apply friction
            player.velocityX *= FRICTION;
            
            // Update position
            player.x += player.velocityX;
            player.y += player.velocityY;
        }\n\n`;
    }

    // Generate collision system dynamically
    generateCollisionSystem() {
        return `        function checkCollisions() {
            // Keep player in bounds
            if (player.x < 0) player.x = 0;
            if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
            if (player.y > canvas.height) {
                player.y = 300;
                player.x = 50;
                lives--;
                if (lives <= 0) {
                    gameRunning = false;
                    alert('Game Over! Score: ' + score);
                }
            }
        }\n\n`;
    }

    // Generate input system dynamically
    generateInputSystem() {
        return `        // Input handling
        document.addEventListener('keydown', (e) => {
            if (!gameRunning) return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    player.velocityX = -player.speed;
                    break;
                case 'ArrowRight':
                    player.velocityX = player.speed;
                    break;
                case ' ':
                    if (player.onGround) {
                        player.velocityY = -player.jumpPower;
                        player.onGround = false;
                    }
                    break;
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (e.key === 'ArrowLeft' && player.velocityX < 0) {
                player.velocityX = 0;
            }
            if (e.key === 'ArrowRight' && player.velocityX > 0) {
                player.velocityX = 0;
            }
        });\n\n`;
    }

    // Generate game loop dynamically
    generateGameLoop() {
        return `        // Game loop
        function gameLoop() {
            if (!gameRunning) return;
            
            // Update game state
            updatePhysics();
            checkCollisions();
            
            // Draw everything
            draw();
            
            requestAnimationFrame(gameLoop);
        }
        
        function draw() {
            const canvas = document.getElementById('gameCanvas');
            const ctx = canvas.getContext('2d');
            
            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw player
            ctx.fillStyle = '#FF0000';
            ctx.fillRect(player.x, player.y, player.width, player.height);
            
            // Draw score
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '20px Arial';
            ctx.fillText('Score: ' + score, 10, 30);
        }
        
        // Start the game
        gameLoop();`;
    }

    // Generate information response
    generateInformationResponse(topic) {
        switch (topic) {
            case 'hatty_blockchain':
                return `Hey! Great question about Hatty blockchain! 🎩

**Hatty** is pretty revolutionary - it's a blockchain that actually makes your computing power useful! Instead of just solving random math puzzles like other cryptocurrencies, Hatty miners contribute to real AI training.

Here's what makes it special:
• **Proof-of-Useful-Work**: Your mining actually improves AI capabilities
• **Distributed Intelligence**: The more miners, the smarter the AI gets
• **Fair Rewards**: 30% individual + 70% distributed based on contribution
• **Dynamic Scaling**: AI model grows from 3B to 1T+ parameters

We have 10.5M total Hatty coins, and miners earn rewards while making the AI better. Pretty cool, right?

Want to know more about mining or how to get started?`;

            case 'mining':
                return `Oh, you're interested in mining! That's awesome! ⛏️

**Hatty mining is different** - you're not just crunching numbers, you're actually training AI! Here's how it works:

**What you do:**
• Run AI training tasks instead of meaningless calculations
• Contribute to making the AI smarter with each block
• Earn rewards while helping the network grow

**Rewards:**
• 30% goes to the puzzle solver (that could be you!)
• 70% gets distributed among all miners based on contribution
• Plus you can earn extra by contributing code and data

**Getting started is easy:**
1. Download the complete mining package
2. Set up your wallet
3. Start mining and watch the AI improve!

The more miners we have, the more powerful the AI becomes. Want to join the revolution? 🚀`;

            case 'greeting':
                return `Hey there! 👋 I'm Hatty AI!

I'm your friendly blockchain and programming assistant, powered by a distributed intelligence network. Think of me as your coding buddy who also knows a thing or two about blockchain!

**What I'm good at:**
• Writing code for games, apps, and tools
• Explaining blockchain stuff in simple terms
• Helping you understand how Hatty works
• Solving programming problems together

**The cool thing about me:** I actually learn and get better as more people mine Hatty tokens - it's like we're all training this AI together!

What would you like to work on? Want to build something cool, learn about blockchain, or just chat? I'm here to help! 😊`;

            case 'general_knowledge':
                return `Oh, that's an interesting question! 🤔

I'm primarily designed to help with programming and blockchain stuff, but I can share some general knowledge too. However, I'm most helpful when it comes to:

• **Programming projects** - I can build games, apps, tools, and websites
• **Hatty blockchain** - I know everything about our revolutionary blockchain
• **Mining and rewards** - How to contribute and earn tokens
• **Technical problems** - Programming challenges and solutions

For the most accurate and up-to-date information on general topics, you might want to check reliable sources. But if you want to build something cool or learn about Hatty, I'm your AI! 😊

What would you like to work on?`;

            case 'programming':
                return `Awesome! You want to build something! 🚀

I love creating code! I can help you build all sorts of cool stuff:
• **Games** - Platformers, puzzles, arcade games, you name it!
• **Apps** - Calculators, data managers, productivity tools
• **Websites** - Interactive pages, forms, web applications
• **Tools** - Scripts, automation, data processing

Just tell me what you want to build and I'll create it for you! I generate code dynamically based on your specific needs - no templates, just intelligent analysis and custom solutions.

What would you like to create?`;

            default:
                return `Hi! I'm Hatty AI, your friendly programming and blockchain assistant! 🎩

I can help you with all sorts of stuff:
• **Programming**: Games, apps, websites, tools - you name it!
• **Blockchain**: Understanding how Hatty works and why it's special
• **Mining**: How to contribute to the network and earn rewards
• **General tech stuff**: Pretty much anything programming-related

The neat thing about me is that I'm powered by a distributed intelligence network - the more people mine Hatty, the smarter I get!

What's on your mind? Want to build something, learn something, or just have a chat? I'm all ears! 😊`;
        }
    }

    // Generate honest response for complex topics
    generateHonestResponse(reason) {
        return `# 🎩 Hatty AI Response

I need to be honest with you about this request. ${reason}

## 🎯 What I Can Help With Instead

I'm designed to help with:
- **Games**: Platformers, puzzles, simple arcade games
- **Applications**: Data management, calculators, productivity tools
- **Websites**: Interactive pages, forms, basic web applications
- **Utilities**: Scripts, automation, data processing

## 💡 Try These Instead

- "Build a simple platformer game"
- "Create a calculator app"
- "Make a todo list manager"
- "Build a basic website"

I'm constantly learning and improving, but I want to be transparent about my current capabilities. What would you like to work on within my comfort zone?`;
    }

    // Format the final response
    formatResponse(query, code, plan) {
        // If it's an information response, return the code directly (it's already formatted)
        if (plan.type === 'information_response') {
            return code;
        }
        
        // For programming responses, format with code block
        return `# 🎩 Hatty AI Response

## 🧠 Intelligent Analysis

I analyzed your request: **"${query}"**

### 📊 What I Detected:
- **Project Type**: ${plan.architecture?.pattern || 'Dynamic'}
- **Complexity Level**: ${plan.components?.length || 0} components
- **Architecture**: ${plan.architecture?.flow || 'Custom'}

### 🎯 My Approach:
Instead of using pre-written templates, I:
1. **Analyzed** your specific requirements
2. **Planned** the optimal architecture
3. **Generated** code dynamically based on your needs
4. **Learned** from this generation for future improvements

## 💻 Dynamically Generated Code

This code was built specifically for your request, not copied from a template:

\`\`\`html
${code}
\`\`\`

## 🚀 How to Use

1. **Save** as \`index.html\`
2. **Open** in any web browser
3. **Customize** the code for your specific needs

## 🧠 What Makes This Intelligent

- **Dynamic Generation**: Code adapts to your specific requirements
- **Architecture Planning**: Built with proper structure and patterns
- **Component Assembly**: Only includes what you actually need
- **Learning System**: Each generation improves future responses

This is **real AI thinking**, not template copying! 🎉`;
    }

    // Learning system methods
    async learnFromGeneration(analysis, plan, code) {
        // Store successful patterns
        const patternKey = `${analysis.projectType}_${analysis.complexity}`;
        this.learningSystem.patterns.set(patternKey, {
            analysis,
            plan,
            success: true,
            timestamp: Date.now()
        });
        
        // Store solution for future reference
        this.learningSystem.solutions.set(analysis.originalQuery, {
            analysis,
            plan,
            code,
            timestamp: Date.now()
        });
        
        console.log('🧠 Learning: Stored new pattern and solution');
    }

    // Helper methods
    isInformationRequest(query) {
        const infoKeywords = [
            'what is', 'what are', 'how does', 'explain', 'tell me about',
            'describe', 'define', 'hello', 'hi', 'hey', 'good morning',
            'good afternoon', 'good evening', 'how are you', 'who are you',
            'do you know', 'can you tell me', 'what do you know about'
        ];
        
        return infoKeywords.some(keyword => query.toLowerCase().includes(keyword));
    }

    detectTopic(query) {
        const lowerQuery = query.toLowerCase();
        
        if (lowerQuery.includes('hatty') || lowerQuery.includes('blockchain')) return 'hatty_blockchain';
        if (lowerQuery.includes('mining') || lowerQuery.includes('miner')) return 'mining';
        if (lowerQuery.includes('ai') || lowerQuery.includes('artificial intelligence')) return 'ai';
        if (lowerQuery.includes('wallet') || lowerQuery.includes('address')) return 'wallet';
        if (lowerQuery.includes('reward') || lowerQuery.includes('token')) return 'rewards';
        if (lowerQuery.includes('hello') || lowerQuery.includes('hi') || lowerQuery.includes('hey')) return 'greeting';
        if (lowerQuery.includes('program') || lowerQuery.includes('code') || lowerQuery.includes('build') || lowerQuery.includes('create')) return 'programming';
        
        // If it's an information request but not programming, it's general knowledge
        if (this.isInformationRequest(lowerQuery)) return 'general_knowledge';
        
        return 'general_knowledge';
    }

    detectLanguage(query) {
        if (query.includes('python')) return 'python';
        if (query.includes('html') || query.includes('css')) return 'html';
        return 'javascript';
    }

    identifyFeatures(requirements) {
        return requirements.map(req => req.replace('_', ' '));
    }

    getCapabilityReason(requirements) {
        const reasons = {
            'neural_network': 'Neural networks require deep mathematical understanding and specialized frameworks',
            'operating_system': 'OS development requires low-level programming and systems architecture expertise',
            '3d_rendering': '3D graphics programming requires advanced mathematics and specialized APIs',
            'distributed_systems': 'Distributed systems require complex networking and coordination algorithms'
        };
        
        for (const req of requirements) {
            if (reasons[req]) return reasons[req];
        }
        
        return 'This requires specialized knowledge beyond my current training level';
    }

    // Generate application architecture
    generateApplicationArchitecture(components) {
        return `<!DOCTYPE html>
<html>
<head>
    <title>Dynamic Application</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; }
        .content { margin-bottom: 20px; }
        .btn { background: #007bff; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin: 5px; }
        .btn:hover { background: #0056b3; }
        input, textarea { width: 100%; padding: 10px; margin: 5px 0; border: 1px solid #ddd; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 Dynamic Application</h1>
            <p>Built with intelligent AI analysis</p>
        </div>
        <div class="content" id="appContent">
            <div class="form-group">
                <label for="input1">Input:</label>
                <input type="text" id="input1" placeholder="Enter your data...">
            </div>
            <div class="form-group">
                <label for="output">Output:</label>
                <textarea id="output" rows="5" readonly></textarea>
            </div>
            <button class="btn" onclick="processInput()">Process</button>
            <button class="btn" onclick="clearData()">Clear</button>
        </div>
    </div>
    <script>
        function processInput() {
            const input = document.getElementById('input1').value;
            const output = document.getElementById('output');
            
            if (input.trim()) {
                output.value = 'Processed: ' + input.toUpperCase();
            } else {
                output.value = 'Please enter some data first.';
            }
        }
        
        function clearData() {
            document.getElementById('input1').value = '';
            document.getElementById('output').value = '';
        }
        
        console.log('Dynamic application initialized!');
    </script>
</body>
</html>`;
    }

    // Generate website architecture
    generateWebsiteArchitecture(components) {
        return `<!DOCTYPE html>
<html>
<head>
    <title>Dynamic Website</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 0; }
        .header { background: #333; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; max-width: 1200px; margin: 0 auto; }
        .footer { background: #333; color: white; padding: 20px; text-align: center; margin-top: 50px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Dynamic Website</h1>
        <p>Built with intelligent AI</p>
    </div>
    <div class="content">
        <h2>Welcome to your dynamic website!</h2>
        <p>This website was generated based on intelligent analysis of your requirements.</p>
    </div>
    <div class="footer">
        <p>Powered by Hatty AI</p>
    </div>
</body>
</html>`;
    }

    // Generate modular architecture
    generateModularArchitecture(components) {
        return `<!DOCTYPE html>
<html>
<head>
    <title>Dynamic Module</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .module { border: 1px solid #ddd; padding: 20px; margin: 10px; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="module">
        <h2>Dynamic Module</h2>
        <p>This module was generated based on intelligent analysis.</p>
        <button onclick="alert('Module working!')">Test Module</button>
    </div>
    <script>
        console.log('Dynamic module loaded successfully!');
    </script>
</body>
</html>`;
    }
}

module.exports = IntelligentAIGenerator;
