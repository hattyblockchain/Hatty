@echo off
echo ========================================
echo    HATTY COMPLETE MINING PACKAGE
echo ========================================
echo.
echo Installing Hatty blockchain mining system...
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Choose the LTS version (recommended)
    echo.
    pause
    exit /b 1
)

:: Check if Git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Git is not installed!
    echo.
    echo Please install Git from: https://git-scm.com/
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js and Git are installed
echo.

:: Install PM2 globally for process management
echo Installing PM2 (Process Manager)...
npm install -g pm2
if %errorlevel% neq 0 (
    echo ❌ Failed to install PM2
    pause
    exit /b 1
)

echo ✅ PM2 installed successfully
echo.

:: Install local dependencies
echo Installing Hatty mining dependencies...
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully
echo.

:: Create necessary directories
echo Creating data directories...
if not exist "data" mkdir data
if not exist "logs" mkdir logs
if not exist "backup" mkdir backup

echo ✅ Directories created
echo.

:: Set up wallet if not exists
if not exist "data\wallet.json" (
    echo.
    echo ========================================
    echo    WALLET SETUP
    echo ========================================
    echo.
    echo You need to set up your mining wallet.
    echo.
    set /p wallet_address="Enter your Hatty wallet address: "
    echo {"address": "%wallet_address%", "created": "%date% %time%"} > data\wallet.json
    echo.
    echo ✅ Wallet configured: %wallet_address%
    echo.
)

:: Create mining configuration
if not exist "data\mining-config.json" (
    echo Creating mining configuration...
    copy mining-config.json data\mining-config.json
    echo ✅ Mining configuration created
    echo.
)

echo ========================================
echo    INSTALLATION COMPLETE!
echo ========================================
echo.
echo 🎉 Hatty mining system is ready!
echo.
echo 📁 Package Contents:
echo    • Hatty Mining Manager (JavaScript & TypeScript)
echo    • Background Mining System
echo    • Interactive Mining Scripts
echo    • Wallet Management Tools
echo    • Balance & Status Monitoring
echo    • AI Training Integration
echo    • Reward Distribution System
echo    • Project Valuation Tools
echo    • Comprehensive Documentation
echo.
echo 🚀 To start mining:
echo    1. Run: start-mining-manager.bat
echo    2. Or run: start-mining-manager-ts.bat (TypeScript version)
echo.
echo 📖 For more information, read: README.md
echo.
pause
