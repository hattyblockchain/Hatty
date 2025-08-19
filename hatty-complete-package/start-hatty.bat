@echo off
echo 🎩 Hatty Mining Manager
echo ======================
echo.
echo Choose your mining option:
echo.
echo 1. Start Mining Manager (JavaScript)
echo 2. Start Mining Manager (TypeScript)
echo 3. Start Background Mining
echo 4. Check Balance
echo 5. Check Mining Status
echo 6. Exit
echo.
set /p choice="Enter your choice (1-6): "

if "%choice%"=="1" (
    echo Starting JavaScript Mining Manager...
    node hatty-mining-manager.js
) else if "%choice%"=="2" (
    echo Starting TypeScript Mining Manager...
    ts-node hatty-mining-manager.ts
) else if "%choice%"=="3" (
    echo Starting Background Mining...
    node hatty-background-miner.js
) else if "%choice%"=="4" (
    echo Checking Balance...
    node check-balance.js
    pause
) else if "%choice%"=="5" (
    echo Checking Mining Status...
    node check-mining-status.js
    pause
) else if "%choice%"=="6" (
    echo Goodbye!
    exit
) else (
    echo Invalid choice. Please try again.
    pause
)
