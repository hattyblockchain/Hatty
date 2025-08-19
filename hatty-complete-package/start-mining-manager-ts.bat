@echo off
title Hatty Mining Manager (TypeScript)
echo.
echo ⛏️ Starting Hatty Mining Manager (TypeScript Version)...
echo.
echo This is the advanced TypeScript management interface for Hatty mining operations.
echo Features: Wallet management, Start/Stop mining, Status monitoring, Logs
echo.
echo Checking if TypeScript version is compiled...
if exist "dist\hatty-mining-manager.js" (
    echo TypeScript version found. Starting...
    echo.
    echo Press any key to continue...
    pause >nul
    cls
    node dist\hatty-mining-manager.js
) else (
    echo TypeScript version not compiled. Building...
    echo.
    npm run build
    if exist "dist\hatty-mining-manager.js" (
        echo Build successful. Starting TypeScript version...
        echo.
        echo Press any key to continue...
        pause >nul
        cls
        node dist\hatty-mining-manager.js
    ) else (
        echo Build failed. Falling back to JavaScript version...
        echo.
        echo Press any key to continue...
        pause >nul
        cls
        node hatty-mining-manager.js
    )
)
pause
