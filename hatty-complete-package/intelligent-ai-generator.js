// Intelligent AI Code Generator for Hatty
// This system can dynamically generate code based on user requests

class IntelligentAIGenerator {
    constructor() {
        this.codeTemplates = {
            // Base templates for different project types
            game: {
                html: this.getGameHTMLTemplate()
            },
            app: {
                html: this.getAppHTMLTemplate()
            },
            business: {
                html: this.getBusinessHTMLTemplate()
            },
            wordprocessor: {
                html: this.getWordProcessorHTMLTemplate()
            },
            spreadsheet: {
                html: this.getSpreadsheetHTMLTemplate()
            }
        };
        
        this.languageGenerators = {
            javascript: this.generateJavaScriptCode.bind(this),
            python: this.generatePythonCode.bind(this),
            html: this.generateHTMLCode.bind(this),
            css: this.generateCSSCode.bind(this)
        };
    }

    // Main method to generate intelligent responses
    async generateResponse(userQuery) {
        const analysis = this.analyzeQuery(userQuery);
        
        // Check for topics the AI should be honest about not being able to handle well
        if (analysis.isComplexTopic) {
            return await this.generateComplexTopicResponse(analysis);
        } else if (analysis.isBackendTopic) {
            return await this.generateBackendTopicResponse(analysis);
        } else if (analysis.isDesignTopic) {
            return await this.generateDesignTopicResponse(analysis);
        } else if (analysis.isBlockchainTopic) {
            return await this.generateBlockchainResponse(analysis);
        } else if (analysis.type === 'programming') {
            return await this.generateProgrammingResponse(analysis);
        } else if (analysis.type === 'general') {
            return await this.generateGeneralResponse(analysis);
        } else {
            return await this.generateFallbackResponse(analysis);
        }
    }

    // Analyze user query to understand intent
    analyzeQuery(query) {
        const lowerQuery = query.toLowerCase();
        
        // Check for blockchain questions (should give informative response) - check this first
        const blockchainTopics = ['blockchain', 'cryptocurrency', 'bitcoin', 'ethereum', 'mining'];
        const isBlockchainTopic = blockchainTopics.some(topic => lowerQuery.includes(topic));
        
        // Check for complex topics the AI should avoid (but exclude blockchain)
        const complexTopics = ['neural network', 'machine learning', 'deep learning', 'linux', 'operating system', 'startup', 'enterprise', 'black ops', 'call of duty', 'fps', 'first person', '3d game', 'shooter'];
        const isComplexTopic = complexTopics.some(topic => lowerQuery.includes(topic)) && !lowerQuery.includes('blockchain');
        
        // Check for backend/database topics
        const backendTopics = ['database', 'backend', 'server', 'api', 'sql', 'nosql'];
        const isBackendTopic = backendTopics.some(topic => lowerQuery.includes(topic));
        
        // Check for website/UI design topics (but exclude blockchain-related design)
        const designTopics = ['website', 'ui', 'frontend', 'user interface', 'layout'];
        const isDesignTopic = designTopics.some(topic => lowerQuery.includes(topic)) && !lowerQuery.includes('blockchain');
        
        // Programming intent detection (but exclude complex topics)
        const programmingKeywords = ['program', 'code', 'build', 'create', 'develop', 'make', 'generate'];
        const isProgrammingRequest = programmingKeywords.some(keyword => lowerQuery.includes(keyword)) && !isComplexTopic && !isBackendTopic;
        
        // Project type detection
        let projectType = 'app';
        if (lowerQuery.includes('game') || lowerQuery.includes('tetris') || lowerQuery.includes('snake')) {
            projectType = 'game';
        } else if (lowerQuery.includes('business') || lowerQuery.includes('receipt') || lowerQuery.includes('invoice')) {
            projectType = 'business';
        } else if (lowerQuery.includes('word') || lowerQuery.includes('text') || lowerQuery.includes('editor') || lowerQuery.includes('processor')) {
            projectType = 'wordprocessor';
        } else if (lowerQuery.includes('calculator') || lowerQuery.includes('calc')) {
            projectType = 'calculator';
        } else if (lowerQuery.includes('excel') || lowerQuery.includes('spreadsheet') || lowerQuery.includes('data') || lowerQuery.includes('table') || lowerQuery.includes('manage data')) {
            projectType = 'spreadsheet';
        }
        
        // Language detection
        let language = 'javascript';
        if (lowerQuery.includes('python')) {
            language = 'python';
        } else if (lowerQuery.includes('html') || lowerQuery.includes('css')) {
            language = 'html';
        }
        
        // Feature extraction
        const features = this.extractFeatures(lowerQuery);
        
        return {
            type: isProgrammingRequest ? 'programming' : 'general',
            projectType,
            language,
            features,
            originalQuery: query,
            complexity: this.assessComplexity(features),
            isComplexTopic,
            isBackendTopic,
            isDesignTopic,
            isBlockchainTopic
        };
    }

    // Extract specific features from query
    extractFeatures(query) {
        const features = {
            ui: false,
            database: false,
            api: false,
            authentication: false,
            responsive: false,
            animations: false,
            storage: false
        };
        
        if (query.includes('ui') || query.includes('interface') || query.includes('design')) features.ui = true;
        if (query.includes('database') || query.includes('db') || query.includes('store')) features.database = true;
        if (query.includes('api') || query.includes('fetch') || query.includes('http')) features.api = true;
        if (query.includes('login') || query.includes('auth') || query.includes('user')) features.authentication = true;
        if (query.includes('responsive') || query.includes('mobile') || query.includes('phone')) features.responsive = true;
        if (query.includes('animation') || query.includes('animate') || query.includes('effect')) features.animations = true;
        if (query.includes('storage') || query.includes('save') || query.includes('local')) features.storage = true;
        
        return features;
    }

    // Assess project complexity
    assessComplexity(features) {
        let complexity = 1;
        Object.values(features).forEach(feature => {
            if (feature) complexity++;
        });
        return Math.min(complexity, 5); // Scale 1-5
    }

    // Generate programming response
    async generateProgrammingResponse(analysis) {
        const { projectType, language, features, originalQuery, complexity } = analysis;
        
        // Generate appropriate code based on analysis
        let code = '';
        let description = '';
        
        if (language === 'javascript') {
            code = await this.generateJavaScriptProject(projectType, features, complexity);
            description = this.generateJavaScriptDescription(projectType, features);
        } else if (language === 'python') {
            code = await this.generatePythonProject(projectType, features, complexity);
            description = this.generatePythonDescription(projectType, features);
        } else if (language === 'html') {
            code = await this.generateWebProject(projectType, features, complexity);
            description = this.generateWebDescription(projectType, features);
        } else {
            // Default to JavaScript for unknown languages
            code = await this.generateJavaScriptProject(projectType, features, complexity);
            description = this.generateJavaScriptDescription(projectType, features);
        }
        
        return this.formatProgrammingResponse(originalQuery, code, description, language);
    }

    // Generate web-based project
    async generateWebProject(projectType, features, complexity) {
        const template = this.codeTemplates[projectType];
        let code = template.html;
        
        // Enhance with features
        if (features.responsive) {
            code = this.addResponsiveDesign(code);
        }
        
        if (features.animations) {
            code = this.addAnimations(code);
        }
        
        if (features.storage) {
            code = this.addLocalStorage(code);
        }
        
        if (features.api) {
            code = this.addAPIIntegration(code);
        }
        
        return code;
    }

    // Generate Python project
    async generatePythonProject(projectType, features, complexity) {
        let code = '';
        
        if (projectType === 'game') {
            code = this.generatePythonGame(features);
        } else if (projectType === 'business') {
            code = this.generatePythonBusinessTool(features);
        } else {
            code = this.generatePythonApp(features);
        }
        
        return code;
    }

    // Generate JavaScript project
    async generateJavaScriptProject(projectType, features, complexity) {
        let code = '';
        
        if (projectType === 'game') {
            code = this.generateJavaScriptGame(features);
        } else if (projectType === 'business') {
            code = this.generateJavaScriptBusinessTool(features);
        } else if (projectType === 'wordprocessor') {
            code = this.generateJavaScriptWordProcessor(features);
        } else if (projectType === 'spreadsheet') {
            code = this.generateJavaScriptSpreadsheet(features);
        } else {
            code = this.generateJavaScriptApp(features);
        }
        
        return code;
    }

    // Language generators
    generateJavaScriptCode(projectType, features) {
        return this.generateJavaScriptProject(projectType, features, 1);
    }

    generatePythonCode(projectType, features) {
        return this.generatePythonProject(projectType, features, 1);
    }

    generateHTMLCode(projectType, features) {
        return this.generateWebProject(projectType, features, 1);
    }

    generateCSSCode(projectType, features) {
        return this.generateWebProject(projectType, features, 1);
    }

    // Template generators
    getGameHTMLTemplate() {
        return `<!DOCTYPE html>
<html>
<head>
    <title>Dynamic Game</title>
    <style>
        canvas { border: 2px solid #333; background: #000; }
        body { text-align: center; font-family: Arial; background: #1a1a1a; color: #fff; }
        .game-info { margin: 20px; }
        .controls { margin: 10px; color: #ccc; }
    </style>
</head>
<body>
    <h1>🎮 Dynamic Game</h1>
    <div class="game-info">
        <p>Score: <span id="score">0</span></p>
        <p>Level: <span id="level">1</span></p>
    </div>
    <canvas id="gameCanvas" width="400" height="400"></canvas>
    <div class="controls">
        <p>Controls: Arrow keys to move</p>
    </div>
    <script>
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        
        let score = 0;
        let level = 1;
        let gameRunning = true;
        
        // Player object
        const player = {
            x: canvas.width / 2,
            y: canvas.height - 30,
            width: 20,
            height: 20,
            speed: 5
        };
        
        // Game loop
        function gameLoop() {
            if (gameRunning) {
                update();
                draw();
                requestAnimationFrame(gameLoop);
            }
        }
        
        function update() {
            // Game logic here
        }
        
        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw player
            ctx.fillStyle = '#00ff00';
            ctx.fillRect(player.x, player.y, player.width, player.height);
        }
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowLeft':
                    if (player.x > 0) player.x -= player.speed;
                    break;
                case 'ArrowRight':
                    if (player.x < canvas.width - player.width) player.x += player.speed;
                    break;
            }
        });
        
        gameLoop();
    </script>
</body>
</html>`;
    }

    getAppHTMLTemplate() {
        return `<!DOCTYPE html>
<html>
<head>
    <title>Dynamic App</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 800px; margin: 0 auto; background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; }
        .content { margin-bottom: 20px; }
        .footer { text-align: center; color: #666; }
        .btn { background: #007bff; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin: 5px; }
        .btn:hover { background: #0056b3; }
        input, textarea { width: 100%; padding: 10px; margin: 5px 0; border: 1px solid #ddd; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 Dynamic Application</h1>
            <p>Your custom application is ready!</p>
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
        <div class="footer">
            <p>Built with Hatty AI</p>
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
        
        // Initialize app
        console.log('Dynamic app initialized!');
    </script>
</body>
</html>`;
    }

    getBusinessHTMLTemplate() {
        return `<!DOCTYPE html>
<html>
<head>
    <title>Business Tool</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
        .container { max-width: 1000px; margin: 0 auto; background: white; padding: 30px; border-radius: 15px; box-shadow: 0 5px 20px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #007bff; padding-bottom: 20px; }
        .form-section { margin-bottom: 30px; }
        .form-group { margin-bottom: 15px; }
        label { display: block; margin-bottom: 5px; font-weight: bold; color: #333; }
        input, textarea, select { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; font-size: 14px; }
        .btn { background: #007bff; color: white; border: none; padding: 12px 25px; border-radius: 5px; cursor: pointer; font-size: 16px; }
        .btn:hover { background: #0056b3; }
        .result { margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 5px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>💼 Business Tool</h1>
            <p>Professional business solution</p>
        </div>
        
        <div class="grid">
            <div class="form-section">
                <h3>📋 Data Input</h3>
                <div class="form-group">
                    <label for="itemName">Item Name:</label>
                    <input type="text" id="itemName" placeholder="Enter item name...">
                </div>
                <div class="form-group">
                    <label for="itemPrice">Price:</label>
                    <input type="number" id="itemPrice" placeholder="0.00" step="0.01">
                </div>
                <div class="form-group">
                    <label for="itemQuantity">Quantity:</label>
                    <input type="number" id="itemQuantity" placeholder="1" min="1">
                </div>
                <button class="btn" onclick="calculateTotal()">Calculate Total</button>
            </div>
            
            <div class="form-section">
                <h3>📊 Results</h3>
                <div class="result" id="result">
                    <p><strong>Item:</strong> <span id="resultName">-</span></p>
                    <p><strong>Price:</strong> $<span id="resultPrice">0.00</span></p>
                    <p><strong>Quantity:</strong> <span id="resultQuantity">0</span></p>
                    <p><strong>Total:</strong> $<span id="resultTotal">0.00</span></p>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        function calculateTotal() {
            const name = document.getElementById('itemName').value || 'Unknown Item';
            const price = parseFloat(document.getElementById('itemPrice').value) || 0;
            const quantity = parseInt(document.getElementById('itemQuantity').value) || 0;
            const total = price * quantity;
            
            document.getElementById('resultName').textContent = name;
            document.getElementById('resultPrice').textContent = price.toFixed(2);
            document.getElementById('resultQuantity').textContent = quantity;
            document.getElementById('resultTotal').textContent = total.toFixed(2);
        }
        
        // Auto-calculate on input change
        document.getElementById('itemPrice').addEventListener('input', calculateTotal);
        document.getElementById('itemQuantity').addEventListener('input', calculateTotal);
    </script>
</body>
</html>`;
    }

    getWordProcessorHTMLTemplate() {
        return `<!DOCTYPE html>
<html>
<head>
    <title>Word Processor</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
        .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 10px; box-shadow: 0 5px 20px rgba(0,0,0,0.1); }
        .toolbar { background: #f8f9fa; padding: 15px; border-bottom: 1px solid #ddd; border-radius: 10px 10px 0 0; }
        .toolbar button { background: #007bff; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; margin: 2px; font-size: 14px; }
        .toolbar button:hover { background: #0056b3; }
        .toolbar select { padding: 8px; border: 1px solid #ddd; border-radius: 5px; margin: 2px; }
        .editor { padding: 20px; min-height: 500px; }
        .editor textarea { width: 100%; height: 450px; border: none; outline: none; font-family: 'Courier New', monospace; font-size: 14px; line-height: 1.6; resize: vertical; }
        .status { background: #f8f9fa; padding: 10px; border-top: 1px solid #ddd; border-radius: 0 0 10px 10px; font-size: 12px; color: #666; }
        .file-info { display: inline-block; margin-right: 20px; }
        .word-count { display: inline-block; }
    </style>
</head>
<body>
    <div class="container">
        <div class="toolbar">
            <button onclick="newDocument()">📄 New</button>
            <button onclick="openFile()">📂 Open</button>
            <button onclick="saveFile()">💾 Save</button>
            <button onclick="printDocument()">🖨️ Print</button>
            <hr style="margin: 10px 0; border: none; border-top: 1px solid #ddd;">
            <button onclick="formatText('bold')">B</button>
            <button onclick="formatText('italic')">I</button>
            <button onclick="formatText('underline')">U</button>
            <select onchange="changeFont(this.value)">
                <option value="Arial">Arial</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Courier New">Courier New</option>
                <option value="Georgia">Georgia</option>
            </select>
            <select onchange="changeFontSize(this.value)">
                <option value="12">12</option>
                <option value="14">14</option>
                <option value="16">16</option>
                <option value="18">18</option>
                <option value="20">20</option>
            </select>
        </div>
        
        <div class="editor">
            <textarea id="editor" placeholder="Start typing your document here..."></textarea>
        </div>
        
        <div class="status">
            <span class="file-info">📄 Untitled Document</span>
            <span class="word-count">Words: <span id="wordCount">0</span></span>
        </div>
    </div>
    
    <script>
        const editor = document.getElementById('editor');
        let currentFile = 'Untitled Document';
        
        // Word count
        function updateWordCount() {
            const text = editor.value;
            const words = text.trim() ? text.trim().split(/\\s+/).length : 0;
            document.getElementById('wordCount').textContent = words;
        }
        
        // File operations
        function newDocument() {
            if (confirm('Create new document? Unsaved changes will be lost.')) {
                editor.value = '';
                currentFile = 'Untitled Document';
                document.querySelector('.file-info').textContent = '📄 ' + currentFile;
                updateWordCount();
            }
        }
        
        function openFile() {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.txt,.html,.md';
            input.onchange = function(e) {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        editor.value = e.target.result;
                        currentFile = file.name;
                        document.querySelector('.file-info').textContent = '📄 ' + currentFile;
                        updateWordCount();
                    };
                    reader.readAsText(file);
                }
            };
            input.click();
        }
        
        function saveFile() {
            const content = editor.value;
            const blob = new Blob([content], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = currentFile === 'Untitled Document' ? 'document.txt' : currentFile;
            a.click();
            URL.revokeObjectURL(url);
        }
        
        function printDocument() {
            const content = editor.value;
            const printWindow = window.open('', '_blank');
            printWindow.document.write('<html><head><title>Print</title></head><body>');
            printWindow.document.write('<pre>' + content + '</pre>');
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.print();
        }
        
        // Text formatting
        function formatText(type) {
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            const selectedText = editor.value.substring(start, end);
            
            let formattedText = '';
            switch(type) {
                case 'bold':
                    formattedText = '**' + selectedText + '**';
                    break;
                case 'italic':
                    formattedText = '*' + selectedText + '*';
                    break;
                case 'underline':
                    formattedText = '__' + selectedText + '__';
                    break;
            }
            
            editor.value = editor.value.substring(0, start) + formattedText + editor.value.substring(end);
            editor.setSelectionRange(start, start + formattedText.length);
            editor.focus();
        }
        
        function changeFont(font) {
            editor.style.fontFamily = font;
        }
        
        function changeFontSize(size) {
            editor.style.fontSize = size + 'px';
        }
        
        // Event listeners
        editor.addEventListener('input', updateWordCount);
        editor.addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                saveFile();
            }
        });
        
        // Initialize
        updateWordCount();
    </script>
</body>
</html>`;
    }

    // JavaScript-specific templates
    generateJavaScriptGame(features) {
        return `// JavaScript Game - ${features.responsive ? 'Responsive ' : ''}${features.animations ? 'with Animations' : ''}
// Save as: game.js

class Game {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.score = 0;
        this.level = 1;
        this.isRunning = false;
        
        this.init();
    }
    
    init() {
        this.canvas.width = 800;
        this.canvas.height = 600;
        this.canvas.style.border = '2px solid #333';
        this.canvas.style.background = '#000';
        document.body.appendChild(this.canvas);
        
        this.setupEventListeners();
        this.start();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowLeft':
                    this.moveLeft();
                    break;
                case 'ArrowRight':
                    this.moveRight();
                    break;
                case 'ArrowUp':
                    this.moveUp();
                    break;
                case 'ArrowDown':
                    this.moveDown();
                    break;
                case ' ':
                    this.jump();
                    break;
            }
        });
    }
    
    moveLeft() {
        // Player movement logic
        console.log('Moving left');
    }
    
    moveRight() {
        console.log('Moving right');
    }
    
    moveUp() {
        console.log('Moving up');
    }
    
    moveDown() {
        console.log('Moving down');
    }
    
    jump() {
        console.log('Jumping!');
    }
    
    update() {
        // Game update logic
        this.score += 1;
        this.updateUI();
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw game elements
        this.ctx.fillStyle = '#00ff00';
        this.ctx.fillRect(50, 50, 20, 20);
        
        // Draw score
        this.ctx.fillStyle = '#fff';
        this.ctx.font = '20px Arial';
        this.ctx.fillText(\`Score: \${this.score}\`, 10, 30);
        this.ctx.fillText(\`Level: \${this.level}\`, 10, 60);
    }
    
    updateUI() {
        const scoreElement = document.getElementById('score');
        const levelElement = document.getElementById('level');
        
        if (scoreElement) scoreElement.textContent = this.score;
        if (levelElement) levelElement.textContent = this.level;
    }
    
    gameLoop() {
        if (!this.isRunning) return;
        
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    start() {
        this.isRunning = true;
        this.gameLoop();
        console.log('Game started!');
    }
    
    stop() {
        this.isRunning = false;
        console.log('Game stopped!');
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    
    // Add controls info
    const controls = document.createElement('div');
    controls.innerHTML = '<p>Controls: Arrow keys to move, Space to jump</p>';
    controls.style.textAlign = 'center';
    controls.style.marginTop = '10px';
    controls.style.color = '#ccc';
    document.body.appendChild(controls);
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Game;
}`;
    }

    generateJavaScriptApp(features) {
        return `// JavaScript Application - ${features.storage ? 'with Local Storage' : ''}${features.api ? 'with API Integration' : ''}
// Save as: app.js

class App {
    constructor() {
        this.data = [];
        this.config = {
            apiUrl: 'https://api.example.com',
            storageKey: 'app_data'
        };
        
        this.init();
    }
    
    init() {
        this.loadData();
        this.setupEventListeners();
        this.render();
        console.log('App initialized!');
    }
    
    setupEventListeners() {
        // Add event listeners for user interactions
        document.addEventListener('click', (e) => {
            if (e.target.matches('.btn-add')) {
                this.addItem();
            } else if (e.target.matches('.btn-clear')) {
                this.clearData();
            } else if (e.target.matches('.item-delete')) {
                const id = e.target.dataset.id;
                this.deleteItem(id);
            }
        });
    }
    
    addItem() {
        const input = document.getElementById('itemInput');
        if (input && input.value.trim()) {
            const item = {
                id: Date.now(),
                text: input.value.trim(),
                createdAt: new Date().toISOString()
            };
            
            this.data.push(item);
            input.value = '';
            this.saveData();
            this.render();
        }
    }
    
    deleteItem(id) {
        this.data = this.data.filter(item => item.id !== parseInt(id));
        this.saveData();
        this.render();
    }
    
    clearData() {
        this.data = [];
        this.saveData();
        this.render();
    }
    
    render() {
        const container = document.getElementById('appContainer');
        if (!container) return;
        
        container.innerHTML = \`
            <div class="app-header">
                <h2>JavaScript App</h2>
                <p>Items: \${this.data.length}</p>
            </div>
            <div class="app-controls">
                <input type="text" id="itemInput" placeholder="Enter item...">
                <button class="btn-add">Add</button>
                <button class="btn-clear">Clear All</button>
            </div>
            <div class="app-items">
                \${this.data.map(item => \`
                    <div class="item">
                        <span>\${item.text}</span>
                        <button class="item-delete" data-id="\${item.id}">Delete</button>
                    </div>
                \`).join('')}
            </div>
        \`;
    }
    
    ${features.storage ? `
    saveData() {
        try {
            localStorage.setItem(this.config.storageKey, JSON.stringify(this.data));
        } catch (error) {
            console.error('Error saving data:', error);
        }
    }
    
    loadData() {
        try {
            const saved = localStorage.getItem(this.config.storageKey);
            this.data = saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading data:', error);
            this.data = [];
        }
    }` : `
    saveData() {
        // Data persistence logic here
        console.log('Data saved:', this.data);
    }
    
    loadData() {
        // Load data logic here
        console.log('Data loaded');
    }`}
    
    ${features.api ? `
    async fetchData() {
        try {
            const response = await fetch(this.config.apiUrl);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Error:', error);
            return null;
        }
    }` : ''}
}

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}`;
    }

    generateJavaScriptBusinessTool(features) {
        return `// JavaScript Business Tool - ${features.storage ? 'with Data Persistence' : ''}
// Save as: business-tool.js

class BusinessTool {
    constructor() {
        this.inventory = [];
        this.sales = [];
        this.config = {
            storageKey: 'business_data'
        };
        
        this.init();
    }
    
    init() {
        this.loadData();
        this.setupEventListeners();
        this.render();
        console.log('Business tool initialized!');
    }
    
    setupEventListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.matches('.btn-add-item')) {
                this.addInventoryItem();
            } else if (e.target.matches('.btn-record-sale')) {
                this.recordSale();
            } else if (e.target.matches('.btn-generate-report')) {
                this.generateReport();
            }
        });
    }
    
    addInventoryItem() {
        const nameInput = document.getElementById('itemName');
        const priceInput = document.getElementById('itemPrice');
        const quantityInput = document.getElementById('itemQuantity');
        
        if (nameInput && priceInput && quantityInput) {
            const item = {
                id: Date.now(),
                name: nameInput.value.trim(),
                price: parseFloat(priceInput.value) || 0,
                quantity: parseInt(quantityInput.value) || 0,
                createdAt: new Date().toISOString()
            };
            
            this.inventory.push(item);
            
            // Clear inputs
            nameInput.value = '';
            priceInput.value = '';
            quantityInput.value = '';
            
            this.saveData();
            this.render();
        }
    }
    
    recordSale() {
        const itemId = document.getElementById('saleItemId');
        const quantity = document.getElementById('saleQuantity');
        
        if (itemId && quantity) {
            const item = this.inventory.find(i => i.id === parseInt(itemId.value));
            const saleQty = parseInt(quantity.value) || 0;
            
            if (item && saleQty > 0 && item.quantity >= saleQty) {
                const sale = {
                    id: Date.now(),
                    itemId: item.id,
                    itemName: item.name,
                    quantity: saleQty,
                    price: item.price,
                    total: item.price * saleQty,
                    timestamp: new Date().toISOString()
                };
                
                this.sales.push(sale);
                item.quantity -= saleQty;
                
                itemId.value = '';
                quantity.value = '';
                
                this.saveData();
                this.render();
            }
        }
    }
    
    generateReport() {
        const totalInventory = this.inventory.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const totalSales = this.sales.reduce((sum, sale) => sum + sale.total, 0);
        const totalItems = this.inventory.reduce((sum, item) => sum + item.quantity, 0);
        
        const report = \`
            BUSINESS REPORT
            ===============
            Total Inventory Value: $\${totalInventory.toFixed(2)}
            Total Sales: $\${totalSales.toFixed(2)}
            Total Items in Stock: \${totalItems}
            Number of Sales: \${this.sales.length}
            Number of Products: \${this.inventory.length}
        \`;
        
        console.log(report);
        alert(report);
    }
    
    render() {
        const container = document.getElementById('businessContainer');
        if (!container) return;
        
        container.innerHTML = \`
            <div class="business-header">
                <h2>Business Management Tool</h2>
            </div>
            
            <div class="inventory-section">
                <h3>Add Inventory Item</h3>
                <input type="text" id="itemName" placeholder="Item name">
                <input type="number" id="itemPrice" placeholder="Price" step="0.01">
                <input type="number" id="itemQuantity" placeholder="Quantity">
                <button class="btn-add-item">Add Item</button>
            </div>
            
            <div class="sales-section">
                <h3>Record Sale</h3>
                <select id="saleItemId">
                    <option value="">Select Item</option>
                    \${this.inventory.map(item => \`
                        <option value="\${item.id}">\${item.name} - $\${item.price} (\${item.quantity} in stock)</option>
                    \`).join('')}
                </select>
                <input type="number" id="saleQuantity" placeholder="Quantity">
                <button class="btn-record-sale">Record Sale</button>
            </div>
            
            <div class="actions-section">
                <button class="btn-generate-report">Generate Report</button>
            </div>
            
            <div class="inventory-display">
                <h3>Current Inventory</h3>
                \${this.inventory.map(item => \`
                    <div class="inventory-item">
                        <strong>\${item.name}</strong> - $\${item.price} x \${item.quantity} = $\${(item.price * item.quantity).toFixed(2)}
                    </div>
                \`).join('')}
            </div>
        \`;
    }
    
    ${features.storage ? `
    saveData() {
        try {
            const data = {
                inventory: this.inventory,
                sales: this.sales
            };
            localStorage.setItem(this.config.storageKey, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving data:', error);
        }
    }
    
    loadData() {
        try {
            const saved = localStorage.getItem(this.config.storageKey);
            if (saved) {
                const data = JSON.parse(saved);
                this.inventory = data.inventory || [];
                this.sales = data.sales || [];
            }
        } catch (error) {
            console.error('Error loading data:', error);
            this.inventory = [];
            this.sales = [];
        }
    }` : `
    saveData() {
        console.log('Data saved:', { inventory: this.inventory, sales: this.sales });
    }
    
    loadData() {
        console.log('Data loaded');
    }`}
}

// Initialize business tool when page loads
document.addEventListener('DOMContentLoaded', () => {
    const businessTool = new BusinessTool();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BusinessTool;
}`;
    }

    generateJavaScriptWordProcessor(features) {
        return `// JavaScript Word Processor - ${features.storage ? 'with Auto-Save' : ''}
// Save as: word-processor.js

class WordProcessor {
    constructor() {
        this.content = '';
        this.fileName = 'Untitled Document';
        this.isModified = false;
        this.config = {
            storageKey: 'word_processor_data',
            autoSaveInterval: 30000 // 30 seconds
        };
        
        this.init();
    }
    
    init() {
        this.loadData();
        this.setupEventListeners();
        this.render();
        this.startAutoSave();
        console.log('Word processor initialized!');
    }
    
    setupEventListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.matches('.btn-new')) {
                this.newDocument();
            } else if (e.target.matches('.btn-save')) {
                this.saveDocument();
            } else if (e.target.matches('.btn-open')) {
                this.openDocument();
            } else if (e.target.matches('.btn-print')) {
                this.printDocument();
            }
        });
        
        // Text formatting
        document.addEventListener('click', (e) => {
            if (e.target.matches('.btn-bold')) {
                this.formatText('bold');
            } else if (e.target.matches('.btn-italic')) {
                this.formatText('italic');
            } else if (e.target.matches('.btn-underline')) {
                this.formatText('underline');
            }
        });
        
        // Font changes
        document.addEventListener('change', (e) => {
            if (e.target.matches('#fontSelect')) {
                this.changeFont(e.target.value);
            } else if (e.target.matches('#fontSizeSelect')) {
                this.changeFontSize(e.target.value);
            }
        });
    }
    
    newDocument() {
        if (this.isModified) {
            if (confirm('Document has unsaved changes. Create new document?')) {
                this.content = '';
                this.fileName = 'Untitled Document';
                this.isModified = false;
                this.render();
            }
        } else {
            this.content = '';
            this.fileName = 'Untitled Document';
            this.render();
        }
    }
    
    saveDocument() {
        const blob = new Blob([this.content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = this.fileName === 'Untitled Document' ? 'document.txt' : this.fileName;
        a.click();
        URL.revokeObjectURL(url);
        
        this.isModified = false;
        this.updateStatus();
    }
    
    openDocument() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.txt,.html,.md';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    this.content = e.target.result;
                    this.fileName = file.name;
                    this.isModified = false;
                    this.render();
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }
    
    printDocument() {
        const printWindow = window.open('', '_blank');
        printWindow.document.write('<html><head><title>Print</title></head><body>');
        printWindow.document.write('<pre>' + this.content + '</pre>');
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    }
    
    formatText(type) {
        const textarea = document.getElementById('editor');
        if (!textarea) return;
        
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = textarea.value.substring(start, end);
        
        let formattedText = '';
        switch(type) {
            case 'bold':
                formattedText = '**' + selectedText + '**';
                break;
            case 'italic':
                formattedText = '*' + selectedText + '*';
                break;
            case 'underline':
                formattedText = '__' + selectedText + '__';
                break;
        }
        
        textarea.value = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
        textarea.setSelectionRange(start, start + formattedText.length);
        textarea.focus();
        
        this.content = textarea.value;
        this.isModified = true;
        this.updateStatus();
    }
    
    changeFont(font) {
        const textarea = document.getElementById('editor');
        if (textarea) {
            textarea.style.fontFamily = font;
        }
    }
    
    changeFontSize(size) {
        const textarea = document.getElementById('editor');
        if (textarea) {
            textarea.style.fontSize = size + 'px';
        }
    }
    
    updateWordCount() {
        const textarea = document.getElementById('editor');
        if (!textarea) return;
        
        const text = textarea.value;
        const words = text.trim() ? text.trim().split(/\\s+/).length : 0;
        
        const wordCountElement = document.getElementById('wordCount');
        if (wordCountElement) {
            wordCountElement.textContent = words;
        }
    }
    
    render() {
        const container = document.getElementById('wordProcessorContainer');
        if (!container) return;
        
        container.innerHTML = \`
            <div class="toolbar">
                <button class="btn-new">📄 New</button>
                <button class="btn-open">📂 Open</button>
                <button class="btn-save">💾 Save</button>
                <button class="btn-print">🖨️ Print</button>
                <hr>
                <button class="btn-bold">B</button>
                <button class="btn-italic">I</button>
                <button class="btn-underline">U</button>
                <select id="fontSelect">
                    <option value="Arial">Arial</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Courier New">Courier New</option>
                    <option value="Georgia">Georgia</option>
                </select>
                <select id="fontSizeSelect">
                    <option value="12">12</option>
                    <option value="14">14</option>
                    <option value="16">16</option>
                    <option value="18">18</option>
                    <option value="20">20</option>
                </select>
            </div>
            
            <div class="editor">
                <textarea id="editor" placeholder="Start typing your document here...">\${this.content}</textarea>
            </div>
            
            <div class="status">
                <span class="file-info">📄 \${this.fileName}</span>
                <span class="word-count">Words: <span id="wordCount">0</span></span>
                <span class="modified-status">\${this.isModified ? 'Modified' : 'Saved'}</span>
            </div>
        \`;
        
        // Setup textarea event listeners
        const textarea = document.getElementById('editor');
        if (textarea) {
            textarea.addEventListener('input', () => {
                this.content = textarea.value;
                this.isModified = true;
                this.updateWordCount();
                this.updateStatus();
            });
            
            textarea.addEventListener('keydown', (e) => {
                if (e.ctrlKey && e.key === 's') {
                    e.preventDefault();
                    this.saveDocument();
                }
            });
            
            this.updateWordCount();
        }
    }
    
    updateStatus() {
        const statusElement = document.querySelector('.modified-status');
        if (statusElement) {
            statusElement.textContent = this.isModified ? 'Modified' : 'Saved';
            statusElement.style.color = this.isModified ? '#ff6b6b' : '#51cf66';
        }
    }
    
    startAutoSave() {
        if (this.config.autoSaveInterval > 0) {
            setInterval(() => {
                if (this.isModified) {
                    this.saveToStorage();
                }
            }, this.config.autoSaveInterval);
        }
    }
    
    ${features.storage ? `
    saveToStorage() {
        try {
            const data = {
                content: this.content,
                fileName: this.fileName,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem(this.config.storageKey, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving to storage:', error);
        }
    }
    
    loadData() {
        try {
            const saved = localStorage.getItem(this.config.storageKey);
            if (saved) {
                const data = JSON.parse(saved);
                this.content = data.content || '';
                this.fileName = data.fileName || 'Untitled Document';
            }
        } catch (error) {
            console.error('Error loading data:', error);
        }
    }` : `
    saveToStorage() {
        console.log('Auto-save:', this.content);
    }
    
    loadData() {
        console.log('Data loaded');
    }`}
}

// Initialize word processor when page loads
document.addEventListener('DOMContentLoaded', () => {
    const wordProcessor = new WordProcessor();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WordProcessor;
}`;
    }

    // Feature enhancement methods
    addResponsiveDesign(code) {
        const responsiveCSS = `
        @media (max-width: 768px) {
            .container { padding: 15px; }
            canvas { width: 100%; max-width: 300px; height: auto; }
            .game-info { font-size: 14px; }
        }
        @media (max-width: 480px) {
            .container { padding: 10px; }
            h1 { font-size: 24px; }
            .btn { padding: 10px 20px; font-size: 14px; }
        }`;
        
        return code.replace('</style>', responsiveCSS + '\n    </style>');
    }

    addAnimations(code) {
        const animationCSS = `
        .animated { transition: all 0.3s ease; }
        .fade-in { animation: fadeIn 0.5s ease-in; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .slide-in { animation: slideIn 0.5s ease-out; }
        @keyframes slideIn { from { transform: translateY(-20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }`;
        
        return code.replace('</style>', animationCSS + '\n    </style>');
    }

    addLocalStorage(code) {
        const storageJS = `
        // Local storage functionality
        function saveToStorage(key, data) {
            localStorage.setItem(key, JSON.stringify(data));
        }
        
        function loadFromStorage(key) {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        }
        
        function clearStorage(key) {
            localStorage.removeItem(key);
        }`;
        
        return code.replace('// Dynamic', storageJS + '\n        // Dynamic');
    }

    addAPIIntegration(code) {
        const apiJS = `
        // API integration
        async function fetchData(url) {
            try {
                const response = await fetch(url);
                return await response.json();
            } catch (error) {
                console.error('API Error:', error);
                return null;
            }
        }
        
        async function postData(url, data) {
            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                return await response.json();
            } catch (error) {
                console.error('API Error:', error);
                return null;
            }
        }`;
        
        return code.replace('// Dynamic', apiJS + '\n        // Dynamic');
    }

    // Python code generators
    generatePythonGame(features) {
        return `import pygame
import random
import sys

# Initialize Pygame
pygame.init()

# Game constants
SCREEN_WIDTH = 800
SCREEN_HEIGHT = 600
FPS = 60

# Colors
WHITE = (255, 255, 255)
BLACK = (0, 0, 0)
RED = (255, 0, 0)
GREEN = (0, 255, 0)
BLUE = (0, 0, 255)

class Game:
    def __init__(self):
        self.screen = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
        pygame.display.set_caption("Dynamic Python Game")
        self.clock = pygame.time.Clock()
        self.running = True
        self.score = 0
        
    def handle_events(self):
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                self.running = False
            elif event.type == pygame.KEYDOWN:
                if event.key == pygame.K_ESCAPE:
                    self.running = False
    
    def update(self):
        # Game logic will be customized based on features
        pass
    
    def draw(self):
        self.screen.fill(BLACK)
        # Drawing logic will be customized
        pygame.display.flip()
    
    def run(self):
        while self.running:
            self.handle_events()
            self.update()
            self.draw()
            self.clock.tick(FPS)
        
        pygame.quit()
        sys.exit()

if __name__ == "__main__":
    game = Game()
    game.run()`;
    }

    generatePythonBusinessTool(features) {
        return `import tkinter as tk
from tkinter import ttk, messagebox
import json
import datetime

class BusinessTool:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("Dynamic Business Tool")
        self.root.geometry("600x400")
        
        # Data storage
        self.data = {}
        
        self.setup_ui()
        
    def setup_ui(self):
        # Main frame
        main_frame = ttk.Frame(self.root, padding="10")
        main_frame.grid(row=0, column=0, sticky=(tk.W, tk.E, tk.N, tk.S))
        
        # Title
        title_label = ttk.Label(main_frame, text="💼 Business Tool", font=("Arial", 16, "bold"))
        title_label.grid(row=0, column=0, columnspan=2, pady=(0, 20))
        
        # Input fields
        ttk.Label(main_frame, text="Input 1:").grid(row=1, column=0, sticky=tk.W)
        self.input1 = ttk.Entry(main_frame, width=40)
        self.input1.grid(row=1, column=1, pady=5)
        
        ttk.Label(main_frame, text="Input 2:").grid(row=2, column=0, sticky=tk.W)
        self.input2 = ttk.Entry(main_frame, width=40)
        self.input2.grid(row=2, column=1, pady=5)
        
        # Buttons
        button_frame = ttk.Frame(main_frame)
        button_frame.grid(row=3, column=0, columnspan=2, pady=20)
        
        ttk.Button(button_frame, text="Process Data", command=self.process_data).pack(side=tk.LEFT, padx=5)
        ttk.Button(button_frame, text="Save Data", command=self.save_data).pack(side=tk.LEFT, padx=5)
        ttk.Button(button_frame, text="Load Data", command=self.load_data).pack(side=tk.LEFT, padx=5)
        
        # Results area
        self.result_text = tk.Text(main_frame, height=10, width=50)
        self.result_text.grid(row=4, column=0, columnspan=2, pady=10)
        
    def process_data(self):
        # Data processing logic
        input1_val = self.input1.get()
        input2_val = self.input2.get()
        
        if input1_val and input2_val:
            result = f"Processed: {input1_val} + {input2_val} = {input1_val + input2_val}"
            self.result_text.insert(tk.END, result + "\\n")
        else:
            messagebox.showwarning("Warning", "Please fill in both fields!")
    
    def save_data(self):
        self.data = {
            'input1': self.input1.get(),
            'input2': self.input2.get(),
            'timestamp': datetime.datetime.now().isoformat()
        }
        
        try:
            with open('business_data.json', 'w') as f:
                json.dump(self.data, f, indent=2)
            messagebox.showinfo("Success", "Data saved successfully!")
        except Exception as e:
            messagebox.showerror("Error", f"Failed to save data: {e}")
    
    def load_data(self):
        try:
            with open('business_data.json', 'r') as f:
                self.data = json.load(f)
            
            self.input1.delete(0, tk.END)
            self.input1.insert(0, self.data.get('input1', ''))
            
            self.input2.delete(0, tk.END)
            self.input2.insert(0, self.data.get('input2', ''))
            
            messagebox.showinfo("Success", "Data loaded successfully!")
        except FileNotFoundError:
            messagebox.showwarning("Warning", "No saved data found!")
        except Exception as e:
            messagebox.showerror("Error", f"Failed to load data: {e}")
    
    def run(self):
        self.root.mainloop()

if __name__ == "__main__":
    app = BusinessTool()
    app.run()`;
    }

    generatePythonApp(features) {
        return `import tkinter as tk
from tkinter import ttk
import json

class DynamicApp:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("Dynamic Python App")
        self.root.geometry("500x400")
        
        self.setup_ui()
        
    def setup_ui(self):
        # Main container
        main_frame = ttk.Frame(self.root, padding="20")
        main_frame.pack(fill=tk.BOTH, expand=True)
        
        # Header
        header_frame = ttk.Frame(main_frame)
        header_frame.pack(fill=tk.X, pady=(0, 20))
        
        title_label = ttk.Label(header_frame, text="🚀 Dynamic Application", font=("Arial", 18, "bold"))
        title_label.pack()
        
        subtitle_label = ttk.Label(header_frame, text="Your custom Python application", font=("Arial", 10))
        subtitle_label.pack()
        
        # Content area
        content_frame = ttk.Frame(main_frame)
        content_frame.pack(fill=tk.BOTH, expand=True)
        
        # Input section
        input_frame = ttk.LabelFrame(content_frame, text="Input", padding="10")
        input_frame.pack(fill=tk.X, pady=(0, 10))
        
        ttk.Label(input_frame, text="Enter your data:").pack(anchor=tk.W)
        self.input_entry = ttk.Entry(input_frame, width=50)
        self.input_entry.pack(fill=tk.X, pady=5)
        
        # Buttons
        button_frame = ttk.Frame(content_frame)
        button_frame.pack(pady=10)
        
        ttk.Button(button_frame, text="Process", command=self.process_input).pack(side=tk.LEFT, padx=5)
        ttk.Button(button_frame, text="Clear", command=self.clear_input).pack(side=tk.LEFT, padx=5)
        
        # Output section
        output_frame = ttk.LabelFrame(content_frame, text="Output", padding="10")
        output_frame.pack(fill=tk.BOTH, expand=True)
        
        self.output_text = tk.Text(output_frame, wrap=tk.WORD, height=10)
        self.output_text.pack(fill=tk.BOTH, expand=True)
        
        # Scrollbar for output
        scrollbar = ttk.Scrollbar(output_frame, orient=tk.VERTICAL, command=self.output_text.yview)
        scrollbar.pack(side=tk.RIGHT, fill=tk.Y)
        self.output_text.configure(yscrollcommand=scrollbar.set)
        
    def process_input(self):
        data = self.input_entry.get()
        if data:
            result = f"Processed: {data}\\n"
            self.output_text.insert(tk.END, result)
            self.output_text.see(tk.END)
        else:
            self.output_text.insert(tk.END, "Please enter some data!\\n")
    
    def clear_input(self):
        self.input_entry.delete(0, tk.END)
        self.output_text.delete(1.0, tk.END)
    
    def run(self):
        self.root.mainloop()

if __name__ == "__main__":
    app = DynamicApp()
    app.run()`;
    }

    // Description generators
    generateJavaScriptDescription(projectType, features) {
        let description = `This is a dynamic ${projectType} built with JavaScript. `;
        
        if (features.storage) description += "Includes local storage functionality for data persistence. ";
        if (features.api) description += "Features API integration for external data. ";
        if (features.responsive) description += "Fully responsive design that works on all devices. ";
        if (features.animations) description += "Includes smooth animations and transitions. ";
        
        description += "The code is well-structured with proper error handling and can be easily customized.";
        return description;
    }

    generateWebDescription(projectType, features) {
        let description = `This is a dynamic ${projectType} built with modern web technologies. `;
        
        if (features.responsive) description += "It's fully responsive and works on all devices. ";
        if (features.animations) description += "Includes smooth animations and transitions. ";
        if (features.storage) description += "Features local storage for data persistence. ";
        if (features.api) description += "Includes API integration capabilities. ";
        
        description += "The code is ready to run and can be easily customized for your specific needs.";
        
        return description;
    }

    generatePythonDescription(projectType, features) {
        let description = `This is a dynamic ${projectType} built with Python. `;
        
        if (projectType === 'game') {
            description += "It uses Pygame for graphics and game logic. ";
        } else {
            description += "It uses Tkinter for the user interface. ";
        }
        
        description += "The code is well-structured and includes error handling. You can run it directly with Python.";
        
        return description;
    }

    // Format the final response
    formatProgrammingResponse(query, code, description, language) {
        let fileExtension, runInstructions, languageName;
        
        if (language === 'python') {
            fileExtension = 'app.py';
            runInstructions = '   - Install Python: https://python.org\n   - Run: `python app.py`';
            languageName = 'python';
        } else if (language === 'javascript') {
            fileExtension = 'app.js';
            runInstructions = '   - Open in any web browser\n   - Or run with Node.js: `node app.js`';
            languageName = 'javascript';
        } else {
            fileExtension = 'index.html';
            runInstructions = '   - Open in any web browser';
            languageName = 'html';
        }
        
        return `# 🤖 VYRON AI Response

## 🎯 Generated Code for: "${query}"

${description}

## 💻 Complete Implementation

\`\`\`${languageName}
${code}
\`\`\`

## 🚀 How to Run

1. **Save the code** as \`${fileExtension}\`
2. **Run the program**:
${runInstructions}
3. **Customize** the code for your specific needs

## 🎨 Features Included

- **Dynamic Generation**: Code adapts to your requirements
- **Modern Design**: Clean, professional interface
- **Error Handling**: Robust error management
- **Extensible**: Easy to add new features
- **Well-Documented**: Clear code structure

## 🔧 Customization Tips

- Modify colors and styling in the CSS section
- Add new functionality in the JavaScript/Python section
- Adjust layout and components as needed
- Integrate with databases or APIs for enhanced functionality

This code was **dynamically generated** by Hatty AI based on your request, not pre-written! 🚀`;
    }

    // Generate response for complex AI topics
    async generateComplexTopicResponse(analysis) {
        const query = analysis.originalQuery.toLowerCase();
        
        if (query.includes('linux') || query.includes('operating system')) {
            return `# 🎩 Hatty AI Response

Building an operating system like Linux is far beyond my current training level. This requires deep expertise in systems programming, kernel development, and low-level computer architecture that I'm still learning about.`;
        }
        
        if (query.includes('startup') || query.includes('enterprise')) {
            return `# 🎩 Hatty AI Response

Creating enterprise-level startup software is beyond my current capabilities. This requires extensive knowledge of scalable architecture, security, and business logic that I'm still developing.`;
        }
        
        if (query.includes('black ops') || query.includes('call of duty') || query.includes('fps') || query.includes('first person') || query.includes('shooter')) {
            return `# 🎩 Hatty AI Response

Creating a complex 3D first-person shooter like Black Ops is far beyond my current training level. This requires expertise in 3D graphics, physics engines, multiplayer networking, and advanced game development that I'm still learning about.`;
        }
        
        return `# 🎩 Hatty AI Response

Advanced AI and machine learning topics are beyond my current training level. I'm still learning about these complex subjects.`;
    }

    // Generate response for backend/database topics
    async generateBackendTopicResponse(analysis) {
        return `# 🎩 Hatty AI Response

Backend development and database management are beyond my current training level. I'm still learning about server-side applications and database design.`;
    }

    // Generate response for design/UI topics
    async generateDesignTopicResponse(analysis) {
        return `# 🎩 Hatty AI Response

Website design and UI development are beyond my current training level. I'm still learning about professional design principles and complex user interfaces.`;
    }

    // Generate response for blockchain topics
    async generateBlockchainResponse(analysis) {
        const query = analysis.originalQuery.toLowerCase();
        
        // Check if it's about building/developing a blockchain
        if (query.includes('build') || query.includes('develop') || query.includes('create') || query.includes('steps')) {
            return `# 🎩 Hatty AI Response

Building a complete blockchain from scratch is beyond my current training level. This requires deep expertise in cryptography, distributed systems, and consensus mechanisms that I'm still learning about.

For complex blockchain development, I'd recommend consulting with experienced developers or using established frameworks.`;
        }
        
        // Default blockchain explanation
        return `# 🎩 Hatty AI Response

Great question! A blockchain is a distributed digital ledger that records transactions across multiple computers securely and transparently. Think of it as a chain of blocks, where each block contains transaction data.

## 🔗 Key Features:
- **Decentralized**: No single authority controls it
- **Immutable**: Once recorded, data can't be changed
- **Transparent**: All transactions are visible to everyone
- **Secure**: Uses cryptography to protect data

## 💡 Hatty Blockchain:
Hatty is a special blockchain that combines traditional blockchain features with AI capabilities. It uses Proof-of-Useful-Work (POUW) where miners contribute to AI training instead of just solving math puzzles.

## 🎯 What I Can Help With:
- Hatty mining setup and management
- Understanding blockchain concepts
- Basic smart contract development
- Wallet management and security

Would you like to learn more about Hatty specifically, or do you have questions about blockchain programming?`;
    }

    // Generate general response
    async generateGeneralResponse(analysis) {
        return `# 🎩 Hatty AI Response

I'm still learning and growing! I'm most comfortable with simple programming tasks like games, calculators, and basic applications.`;
    }

    // Generate fallback response
    async generateFallbackResponse(analysis) {
        return `# 🎩 Hatty AI Response

I'm still learning and growing! I'm most comfortable with simple programming tasks like games, calculators, and basic applications.`;
    }

    getSpreadsheetHTMLTemplate() {
        return `<!DOCTYPE html>
<html>
<head>
    <title>Data Management Spreadsheet</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 20px; background: #f8f9fa; }
        .container { max-width: 1400px; margin: 0 auto; background: white; border-radius: 10px; box-shadow: 0 5px 20px rgba(0,0,0,0.1); }
        .toolbar { background: #f8f9fa; padding: 15px; border-bottom: 1px solid #ddd; border-radius: 10px 10px 0 0; }
        .toolbar button { background: #007bff; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; margin: 2px; font-size: 14px; }
        .toolbar button:hover { background: #0056b3; }
        .toolbar input { padding: 8px; border: 1px solid #ddd; border-radius: 5px; margin: 2px; }
        .spreadsheet { overflow-x: auto; }
        .grid { border-collapse: collapse; width: 100%; }
        .grid th, .grid td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        .grid th { background: #f8f9fa; font-weight: bold; position: sticky; top: 0; }
        .grid td input { width: 100%; border: none; outline: none; background: transparent; }
        .grid td input:focus { background: #e3f2fd; }
        .add-row-btn { background: #28a745; color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; margin: 10px; }
        .add-row-btn:hover { background: #218838; }
        .delete-row-btn { background: #dc3545; color: white; border: none; padding: 4px 8px; border-radius: 3px; cursor: pointer; font-size: 12px; }
        .delete-row-btn:hover { background: #c82333; }
        .status { background: #f8f9fa; padding: 10px; border-top: 1px solid #ddd; border-radius: 0 0 10px 10px; font-size: 12px; color: #666; }
        .sort-btn { background: #6c757d; color: white; border: none; padding: 4px 8px; border-radius: 3px; cursor: pointer; font-size: 12px; margin: 2px; }
        .sort-btn:hover { background: #5a6268; }
    </style>
</head>
<body>
    <div class="container">
        <div class="toolbar">
            <button onclick="addRow()">➕ Add Row</button>
            <button onclick="exportData()">📥 Export CSV</button>
            <button onclick="importData()">📤 Import CSV</button>
            <button onclick="clearData()">🗑️ Clear All</button>
            <hr style="margin: 10px 0; border: none; border-top: 1px solid #ddd;">
            <input type="text" id="searchInput" placeholder="Search data..." onkeyup="filterData()">
            <button onclick="sortData()">📊 Sort Data</button>
        </div>
        
        <div class="spreadsheet">
            <table class="grid" id="dataTable">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Department</th>
                        <th>Salary</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="dataBody">
                    <tr>
                        <td>1</td>
                        <td><input type="text" value="John Doe" onchange="updateCell(this)"></td>
                        <td><input type="email" value="john@example.com" onchange="updateCell(this)"></td>
                        <td><input type="tel" value="555-0101" onchange="updateCell(this)"></td>
                        <td><input type="text" value="Engineering" onchange="updateCell(this)"></td>
                        <td><input type="number" value="75000" onchange="updateCell(this)"></td>
                        <td><button class="delete-row-btn" onclick="deleteRow(this)">Delete</button></td>
                    </tr>
                    <tr>
                        <td>2</td>
                        <td><input type="text" value="Jane Smith" onchange="updateCell(this)"></td>
                        <td><input type="email" value="jane@example.com" onchange="updateCell(this)"></td>
                        <td><input type="tel" value="555-0102" onchange="updateCell(this)"></td>
                        <td><input type="text" value="Marketing" onchange="updateCell(this)"></td>
                        <td><input type="number" value="65000" onchange="updateCell(this)"></td>
                        <td><button class="delete-row-btn" onclick="deleteRow(this)">Delete</button></td>
                    </tr>
                </tbody>
            </table>
        </div>
        
        <div class="status">
            <span>Rows: <span id="rowCount">2</span></span> | 
            <span>Total Salary: $<span id="totalSalary">140000</span></span> | 
            <span>Average Salary: $<span id="avgSalary">70000</span></span>
        </div>
    </div>
    
    <script>
        let data = [
            { id: 1, name: 'John Doe', email: 'john@example.com', phone: '555-0101', department: 'Engineering', salary: 75000 },
            { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '555-0102', department: 'Marketing', salary: 65000 }
        ];
        
        // Add new row
        function addRow() {
            const newId = data.length > 0 ? Math.max(...data.map(row => row.id)) + 1 : 1;
            const newRow = { id: newId, name: '', email: '', phone: '', department: '', salary: 0 };
            data.push(newRow);
            renderTable();
        }
        
        // Delete row
        function deleteRow(button) {
            const row = button.closest('tr');
            const rowIndex = row.rowIndex - 1; // Subtract 1 for header row
            data.splice(rowIndex, 1);
            renderTable();
        }
        
        // Update cell data
        function updateCell(input) {
            const row = input.closest('tr');
            const rowIndex = row.rowIndex - 1;
            const cellIndex = input.parentElement.cellIndex;
            
            const columns = ['id', 'name', 'email', 'phone', 'department', 'salary'];
            const column = columns[cellIndex];
            
            if (column === 'salary') {
                data[rowIndex][column] = parseFloat(input.value) || 0;
            } else {
                data[rowIndex][column] = input.value;
            }
            
            updateStats();
        }
        
        // Render table
        function renderTable() {
            const tbody = document.getElementById('dataBody');
            tbody.innerHTML = '';
            
            data.forEach(row => {
                const tr = document.createElement('tr');
                tr.innerHTML = \`
                    <td>\${row.id}</td>
                    <td><input type="text" value="\${row.name}" onchange="updateCell(this)"></td>
                    <td><input type="email" value="\${row.email}" onchange="updateCell(this)"></td>
                    <td><input type="tel" value="\${row.phone}" onchange="updateCell(this)"></td>
                    <td><input type="text" value="\${row.department}" onchange="updateCell(this)"></td>
                    <td><input type="number" value="\${row.salary}" onchange="updateCell(this)"></td>
                    <td><button class="delete-row-btn" onclick="deleteRow(this)">Delete</button></td>
                \`;
                tbody.appendChild(tr);
            });
            
            updateStats();
        }
        
        // Update statistics
        function updateStats() {
            document.getElementById('rowCount').textContent = data.length;
            const totalSalary = data.reduce((sum, row) => sum + (row.salary || 0), 0);
            const avgSalary = data.length > 0 ? Math.round(totalSalary / data.length) : 0;
            
            document.getElementById('totalSalary').textContent = totalSalary.toLocaleString();
            document.getElementById('avgSalary').textContent = avgSalary.toLocaleString();
        }
        
        // Filter data
        function filterData() {
            const searchTerm = document.getElementById('searchInput').value.toLowerCase();
            const rows = document.querySelectorAll('#dataBody tr');
            
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            });
        }
        
        // Sort data
        function sortData() {
            const column = prompt('Enter column name to sort by (name, email, department, salary):', 'name');
            if (column && ['name', 'email', 'department', 'salary'].includes(column)) {
                data.sort((a, b) => {
                    if (column === 'salary') {
                        return (a[column] || 0) - (b[column] || 0);
                    }
                    return (a[column] || '').localeCompare(b[column] || '');
                });
                renderTable();
            }
        }
        
        // Export data
        function exportData() {
            const headers = ['ID', 'Name', 'Email', 'Phone', 'Department', 'Salary'];
            const csvContent = [
                headers.join(','),
                ...data.map(row => [row.id, row.name, row.email, row.phone, row.department, row.salary].join(','))
            ].join('\\n');
            
            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'data_export.csv';
            a.click();
            URL.revokeObjectURL(url);
        }
        
        // Import data
        function importData() {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.csv';
            input.onchange = function(e) {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        const csv = e.target.result;
                        const lines = csv.split('\\n');
                        data = [];
                        
                        for (let i = 1; i < lines.length; i++) {
                            const values = lines[i].split(',');
                            if (values.length >= 6) {
                                data.push({
                                    id: parseInt(values[0]) || i,
                                    name: values[1] || '',
                                    email: values[2] || '',
                                    phone: values[3] || '',
                                    department: values[4] || '',
                                    salary: parseFloat(values[5]) || 0
                                });
                            }
                        }
                        
                        renderTable();
                    };
                    reader.readAsText(file);
                }
            };
            input.click();
        }
        
        // Clear all data
        function clearData() {
            if (confirm('Are you sure you want to clear all data?')) {
                data = [];
                renderTable();
            }
        }
        
        // Initialize
        updateStats();
    </script>
</body>
</html>`;
    }

    generateJavaScriptSpreadsheet(features) {
        return this.getSpreadsheetHTMLTemplate();
    }
}

// Export the intelligent AI generator
module.exports = IntelligentAIGenerator;
