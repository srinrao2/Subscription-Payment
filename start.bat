@echo off
echo ========================================
echo Unblock Payment Gateway - Quick Start
echo ========================================
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js is not installed!
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version
echo.

:: Check if .env.local exists
if not exist .env.local (
    echo .env.local not found. Creating from template...
    copy .env.local.example .env.local
    echo.
    echo Please edit .env.local and add your merchant token:
    echo NEXT_PUBLIC_MERCHANT_TOKEN=YOUR_ACTUAL_TOKEN
    echo.
    pause
)

:: Check if node_modules exists
if not exist node_modules (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Setup complete!
echo.
echo Starting development server...
echo URL: http://localhost:3000
echo.
echo Test Card Information:
echo Card: 4111111111111111
echo Exp:  12/28
echo CVV:  123
echo.

:: Start the development server
call npm run dev
