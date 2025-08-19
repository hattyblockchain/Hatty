const express = require('express');
const chalk = require('chalk');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));





// Chat endpoint used by the chat UI
app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;
        const response = await generateAIResponse(message || '');
        res.json({ response });
    } catch (error) {
        res.status(500).json({ response: 'Sorry, I encountered an error.' });
    }
});

// Dashboard API endpoint
app.get('/api/dashboard', (req, res) => {
    try {
        const dashboardData = aiDashboard.getDashboardData();
        res.json(dashboardData);
    } catch (error) {
        console.error('❌ Error getting dashboard data:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to get dashboard data' 
        });
    }
});

// Blockchain reset API endpoint - ADMIN ONLY
// This endpoint is disabled for security reasons
// Use admin-reset-blockchain.js script instead
app.post('/api/reset-blockchain', (req, res) => {
    res.status(403).json({ 
        success: false, 
        error: 'Access denied. Blockchain reset is admin-only operation.' 
    });
});

// Network status API endpoint
app.get('/api/network-status', (req, res) => {
    try {
        const status = aiDashboard.getNetworkStatus();
        res.json(status);
    } catch (error) {
        console.error('❌ Error getting network status:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to get network status' 
        });
    }
});

        // Intelligent AI Response Generator
        const IntelligentAIGenerator = require('./intelligent-ai-generator.js');
        
        // Blockchain Reset Utility
        const BlockchainReset = require('./blockchain-reset.js');
        
        // AI Dashboard System
        const AIDashboard = require('./ai-dashboard.js');
        
        // Initialize the intelligent AI system
        const aiGenerator = new IntelligentAIGenerator();
        
        // Initialize blockchain reset utility
        const blockchainReset = new BlockchainReset();
        
        // Initialize AI dashboard
        const aiDashboard = new AIDashboard();

async function generateAIResponse(query) {
    try {
        // Use the intelligent AI generator to create dynamic responses
        const response = await aiGenerator.generateResponse(query);
        return response;
    } catch (error) {
        console.error('AI Generation Error:', error);
        
        // Fallback response if AI generation fails
        return `# 🤖 Hatty AI Response

## 🎯 I'm Here to Help!

I understand you're asking about "${query}". I'm designed to provide intelligent, dynamic responses to your programming and technical questions.

## 💡 What I Can Do

### 🎮 **Programming & Development**
- Generate custom code for any programming task
- Create games, applications, websites, and business tools
- Support multiple programming languages
- Provide real-time code adaptation

### 🔗 **Hatty Blockchain**
- Help with mining operations and wallet management
- Explain blockchain concepts and Hatty-specific features
- Assist with smart contract development
- Provide network status and data analysis

### 📚 **General Assistance**
- Technical explanations and tutorials
- Best practices and methodologies
- Troubleshooting and debugging help
- Learning resources and guidance

## 🚀 Try These Examples

- "Build me a Python calculator"
- "Create a responsive website"
- "Make a JavaScript game"
- "Develop a business application"
- "Help me understand blockchain mining"

I'm designed to be **intelligent and adaptive** - I generate responses based on your specific needs rather than using pre-written templates. What would you like to work on? 🎯`;
    }
}

// Main dashboard route - serve the modern Hatty website
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'hatty-website.html'));
});

// Legacy route for the old dashboard
app.get('/dashboard', (req, res) => {
    const dashboardHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>VYRON AI - Professional Interface</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            color: #333;
        }

        /* Top Navigation */
        .top-nav {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 60px;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-bottom: 1px solid rgba(255, 255, 255, 0.2);
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 24px;
            z-index: 1000;
            box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
        }

        .nav-brand {
            display: flex;
            align-items: center;
            gap: 12px;
        }

        .nav-logo {
            width: 40px;
            height: 40px;
            background: linear-gradient(135deg, #667eea, #764ba2);
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 18px;
        }

        .nav-title {
            font-size: 20px;
            font-weight: 700;
            color: #1a1a1a;
        }

        .nav-subtitle {
            font-size: 12px;
            color: #666;
            margin-top: -2px;
        }

        .nav-actions {
            display: flex;
            align-items: center;
            gap: 16px;
        }

        .nav-btn {
            padding: 8px 16px;
            border: none;
            border-radius: 8px;
            background: #f8f9fa;
            color: #495057;
            text-decoration: none;
            font-weight: 600;
            font-size: 14px;
            transition: all 0.2s ease;
            cursor: pointer;
        }

        .nav-btn:hover {
            background: #e9ecef;
            transform: translateY(-1px);
        }

        .nav-btn.primary {
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
        }

        .nav-btn.primary:hover {
            background: linear-gradient(135deg, #5a6fd8, #6a4190);
        }



        /* Main Container */
        .app-container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            min-height: 100vh;
            box-shadow: 0 0 50px rgba(0, 0, 0, 0.1);
        }

        .main-content {
            margin-top: 60px;
            display: flex;
            flex-direction: column;
            height: calc(100vh - 60px);
        }

        /* Chat Header */
        .chat-header {
            padding: 24px 32px;
            border-bottom: 1px solid #e9ecef;
            display: flex;
            align-items: center;
            gap: 16px;
            background: linear-gradient(135deg, #f8f9fa, #ffffff);
        }

        .ai-avatar {
            width: 48px;
            height: 48px;
            background: linear-gradient(135deg, #667eea, #764ba2);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 20px;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }

        .chat-info h2 {
            font-size: 24px;
            font-weight: 700;
            color: #1a1a1a;
            margin-bottom: 4px;
        }

        .chat-info p {
            color: #666;
            font-size: 14px;
        }

        /* Chat Area */
        .chat-area {
            flex: 1;
            padding: 24px 32px;
            overflow-y: auto;
            background: #fafbfc;
        }

        .message {
            display: flex;
            gap: 16px;
            margin-bottom: 24px;
            animation: fadeInUp 0.3s ease;
        }

        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(10px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .message-avatar {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 16px;
            flex-shrink: 0;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }

        .message-avatar.user {
            background: linear-gradient(135deg, #28a745, #20c997);
            color: white;
        }

        .message-avatar.ai {
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
        }

        .message-content {
            flex: 1;
            max-width: 80%;
            padding: 16px 20px;
            border-radius: 18px;
            background: white;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
            border: 1px solid #e9ecef;
            line-height: 1.6;
        }

        .message.user .message-content {
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            margin-left: auto;
        }

        .message.ai .message-content {
            background: white;
            color: #333;
        }

        /* Code Snippets */
        .message-content h1, .message-content h2, .message-content h3 {
            margin: 16px 0 8px 0;
            color: inherit;
        }

        .message-content code {
            background: #f8f9fa;
            padding: 2px 6px;
            border-radius: 4px;
            font-family: 'Courier New', monospace;
            font-size: 0.9em;
            color: #e83e8c;
        }

        .message-content pre {
            background: #2d3748;
            color: #e2e8f0;
            padding: 16px;
            border-radius: 8px;
            overflow-x: auto;
            margin: 12px 0;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            line-height: 1.5;
            border: 1px solid #4a5568;
        }

        .message-content pre code {
            background: none;
            padding: 0;
            color: inherit;
        }

        /* Input Area */
        .input-area {
            padding: 24px 32px;
            border-top: 1px solid #e9ecef;
            background: white;
            display: flex;
            gap: 12px;
            align-items: center;
        }

        .message-input {
            flex: 1;
            padding: 16px 20px;
            border: 2px solid #e9ecef;
            border-radius: 25px;
            font-size: 16px;
            outline: none;
            transition: all 0.2s ease;
            background: #f8f9fa;
        }

        .message-input:focus {
            border-color: #667eea;
            background: white;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .send-button {
            width: 50px;
            height: 50px;
            border: none;
            border-radius: 50%;
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
        }

        .send-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }

        .send-button:active {
            transform: translateY(0);
        }

        .brain-icon {
            width: 24px;
            height: 24px;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>') center/contain no-repeat;
        }



        /* Typing Indicator */
        .typing-indicator {
            display: flex;
            gap: 4px;
            padding: 8px 0;
        }

        .typing-dot {
            width: 8px;
            height: 8px;
            background: #667eea;
            border-radius: 50%;
            animation: typing 1.4s infinite ease-in-out;
        }

        .typing-dot:nth-child(1) { animation-delay: -0.32s; }
        .typing-dot:nth-child(2) { animation-delay: -0.16s; }

        @keyframes typing {
            0%, 80%, 100% {
                transform: scale(0.8);
                opacity: 0.5;
            }
            40% {
                transform: scale(1);
                opacity: 1;
            }
        }

        /* Responsive Design */
        @media (max-width: 768px) {
            .top-nav {
                padding: 0 16px;
            }
            
            .nav-title {
                font-size: 18px;
            }
            
            .chat-header {
                padding: 16px 20px;
            }
            
            .chat-area {
                padding: 16px 20px;
            }
            
            .input-area {
                padding: 16px 20px;
            }
            
            .quick-stats {
                position: static;
                margin: 16px;
                border-radius: 12px;
            }
            
            .mining-content {
                width: 95%;
                margin: 20px;
            }
            
            .mining-body {
                padding: 20px;
            }
            
            .mining-controls {
                flex-direction: column;
            }
        }
    </style>
</head>
<body>
    <!-- Top Navigation -->
    <div class="top-nav">
        <div class="nav-brand">
            <div class="nav-logo">V</div>
            <div>
                <div class="nav-title">VYRON AI</div>
                <div class="nav-subtitle">Distributed Intelligence Network</div>
            </div>
        </div>
        
        <div class="nav-actions">
            <a href="/vision" class="nav-btn">Vision & Download</a>
        </div>
    </div>

    <!-- Main Container -->
    <div class="app-container">
        <div class="main-content">
            <!-- Chat Header -->
            <div class="chat-header">
                <div class="ai-avatar">V</div>
                <div class="chat-info">
                    <h2>VYRON AI Assistant</h2>
                    <p>Distributed Intelligence Network • Online</p>
                </div>
            </div>

            <!-- Chat Area -->
            <div class="chat-area" id="chatArea">
                <!-- Messages will be added here -->
            </div>

            <!-- Input Area -->
            <div class="input-area">
                <input type="text" class="message-input" id="messageInput" placeholder="Ask me anything about programming, blockchain, or general knowledge..." />
                <button class="send-button" id="sendButton">
                    <div class="brain-icon"></div>
                </button>
            </div>
        </div>
    </div>



    <script>
        // Global variables
        let isTyping = false;

        // Initialize the application
        document.addEventListener('DOMContentLoaded', function() {
            setupEventListeners();
            
            // Add welcome message
            addMessage('ai', 'Hello! I\'m VYRON AI, your blockchain and programming assistant. I\'m powered by a distributed intelligence network and can help you with VYRON blockchain questions, programming tasks, and general knowledge. What would you like to know?');
        });

        // Setup event listeners
        function setupEventListeners() {
            // Enter key support for message input
            const messageInput = document.getElementById('messageInput');
            messageInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                }
            });

            // Send button click event
            const sendButton = document.getElementById('sendButton');
            if (sendButton) {
                sendButton.addEventListener('click', sendMessage);
            }


        }

        // Send message function
        async function sendMessage() {
            const messageInput = document.getElementById('messageInput');
            const message = messageInput.value.trim();
            
            if (!message || isTyping) return;
            
            // Add user message
            addMessage('user', message);
            messageInput.value = '';
            
            // Show typing indicator
            showTypingIndicator();
            
            try {
                const response = await fetch('/api/chat', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ message: message })
                });
                
                const data = await response.json();
                
                // Hide typing indicator
                hideTypingIndicator();
                
                // Add AI response
                addMessage('ai', data.response);
                
            } catch (error) {
                console.error('Error sending message:', error);
                hideTypingIndicator();
                addMessage('ai', 'Sorry, I encountered an error. Please try again.');
            }
        }

        // Add message to chat
        function addMessage(sender, content) {
            const chatArea = document.getElementById('chatArea');
            const messageDiv = document.createElement('div');
            messageDiv.className = \`message \${sender}\`;
            
            const avatar = sender === 'user' ? 'U' : 'V';
            const avatarClass = sender === 'user' ? 'user' : 'ai';
            
            messageDiv.innerHTML = \`
                <div class="message-avatar \${avatarClass}">\${avatar}</div>
                <div class="message-content">\${content}</div>
            \`;
            
            chatArea.appendChild(messageDiv);
            chatArea.scrollTop = chatArea.scrollHeight;
        }

        // Show typing indicator
        function showTypingIndicator() {
            const chatArea = document.getElementById('chatArea');
            const typingDiv = document.createElement('div');
            typingDiv.className = 'message ai';
            typingDiv.id = 'typingIndicator';
            
            typingDiv.innerHTML = \`
                <div class="message-avatar ai">V</div>
                <div class="message-content">
                    <div class="typing-indicator">
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                        <div class="typing-dot"></div>
                    </div>
                </div>
            \`;
            
            chatArea.appendChild(typingDiv);
            chatArea.scrollTop = chatArea.scrollHeight;
        }

        // Hide typing indicator
        function hideTypingIndicator() {
            const typingIndicator = document.getElementById('typingIndicator');
            if (typingIndicator) {
                typingIndicator.remove();
            }
        }


    </script>
</body>
</html>`;

    res.send(dashboardHTML);
});

// Vision & Download page
app.get('/vision', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>VYRON Vision & Download</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
                .container { max-width: 1200px; margin: 0 auto; background: rgba(255,255,255,0.1); padding: 30px; border-radius: 15px; backdrop-filter: blur(10px); }
                h1 { text-align: center; margin-bottom: 30px; }
                .section { margin-bottom: 40px; }
                .download-btn { display: inline-block; background: #4CAF50; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 10px 0; }
                .download-btn:hover { background: #45a049; }
                .feature { background: rgba(255,255,255,0.1); padding: 15px; margin: 10px 0; border-radius: 8px; }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🚀 VYRON Vision & Download</h1>
                
                <div class="section">
                    <h2>🎯 Our Vision</h2>
                    <p>VYRON is revolutionizing AI and blockchain by creating a distributed intelligence network where miners contribute to AI training through Proof-of-Useful-Work (POUW).</p>
                    
                    <div class="feature">
                        <h3>🤖 Distributed AI Training</h3>
                        <p>Every miner contributes to training the global AI model, making it smarter with each block mined.</p>
                    </div>
                    
                    <div class="feature">
                        <h3>⛏️ Proof-of-Useful-Work</h3>
                        <p>Instead of wasting energy on meaningless calculations, miners contribute to real AI development.</p>
                    </div>
                    
                    <div class="feature">
                        <h3>🌐 Scalable Network</h3>
                        <p>From 3B parameters with 10 miners to 1T+ parameters with 1M+ miners.</p>
                    </div>
                </div>
                
                <div class="section">
                    <h2>💻 Download VYRON Miner</h2>
                    <p>Join the revolution! Download our Windows installer to get started with VYRON mining.</p>
                    
                    <a href="/download/installer.ps1" class="download-btn">📥 Download Windows Installer</a>
                    
                    <h3>What's Included:</h3>
                    <ul>
                        <li>Node.js LTS and Git installation</li>
                        <li>PM2 process manager for background mining</li>
                        <li>VYRON mining scripts and configuration</li>
                        <li>Mining manager with easy controls</li>
                        <li>Automatic wallet setup and management</li>
                    </ul>
                </div>
                
                <div class="section">
                    <h2>🔧 System Requirements</h2>
                    <ul>
                        <li>Windows 10/11</li>
                        <li>4GB RAM minimum (8GB recommended)</li>
                        <li>2GB free disk space</li>
                        <li>Internet connection for mining</li>
                    </ul>
                </div>
                
                <div class="section">
                    <h2>📞 Support</h2>
                    <p>Need help? The VYRON community is here to support you!</p>
                    <p>Return to <a href="/" style="color: #4CAF50;">Main Dashboard</a></p>
                </div>
            </div>
        </body>
        </html>
    `);
});

// Chat test page
app.get('/test', (req, res) => {
    res.sendFile(path.join(__dirname, 'test-chat.html'));
});

// Debug chat page
app.get('/debug', (req, res) => {
    res.sendFile(path.join(__dirname, 'debug-chat.html'));
});

// Simple working chat page
app.get('/simple', (req, res) => {
    res.sendFile(path.join(__dirname, 'simple-chat.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(chalk.green.bold('🚀 VYRON Dashboard started on http://localhost:' + PORT));
    console.log(chalk.blue('📱 Professional chat interface with top navigation'));
    console.log(chalk.yellow('💡 Features: AI Chat, Mining Modal, Vision & Download page'));
});
