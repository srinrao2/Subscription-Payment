#!/bin/bash

echo "🚀 Unblock Payment Gateway - Quick Start"
echo "========================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "⚠️  .env.local not found. Creating from template..."
    cp .env.local.example .env.local
    echo "📝 Please edit .env.local and add your merchant token:"
    echo "   NEXT_PUBLIC_MERCHANT_TOKEN=YOUR_ACTUAL_TOKEN"
    echo ""
    read -p "Press Enter to continue once you've updated .env.local..."
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

echo "✅ Setup complete!"
echo ""
echo "🎯 Starting development server..."
echo "   URL: http://localhost:3000"
echo ""
echo "💳 Test Card Information:"
echo "   Card: 4111111111111111"
echo "   Exp:  12/28"
echo "   CVV:  123"
echo ""

# Start the development server
npm run dev
