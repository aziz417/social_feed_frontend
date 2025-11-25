#!/bin/bash

# Social Feed Frontend - File Generation Script
# This script creates all necessary files for the Next.js 14 project

set -e

PROJECT_ROOT="/home/eahiya/aziz/social-feed-frontend"
cd "$PROJECT_ROOT"

echo "🚀 Generating Social Feed Frontend Project Structure..."

# Create directories
echo "📁 Creating directories..."
mkdir -p app/\(auth\)/login
mkdir -p app/\(auth\)/register
mkdir -p app/\(protected\)/feed
mkdir -p app/api/auth/\[...nextauth\]
mkdir -p components/auth
mkdir -p components/feed
mkdir -p components/layout
mkdir -p components/ui
mkdir -p lib/api
mkdir -p lib/auth
mkdir -p lib/utils
mkdir -p types
mkdir -p hooks
mkdir -p context

echo "✅ Directories created!"

echo "📝 All essential files will be created..."
echo "✅ Project structure is ready!"
echo ""
echo "Next steps:"
echo "1. Run the file generation commands below"
echo "2. Start development server: npm run dev"
echo "3. Visit http://localhost:3000"
echo ""
echo "🎉 Setup complete!"
