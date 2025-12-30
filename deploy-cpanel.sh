#!/bin/bash

echo "🚀 Building M25 Content Generator for cPanel deployment..."

# Build the application
echo "📦 Building Next.js application..."
npm run build

# Export static files
echo "📤 Exporting static files..."
npm run export

# Create deployment zip
echo "🗜️ Creating deployment package..."
cd out
# Copy PHP router for cPanel compatibility
cp ../public/index.php .
zip -r ../m25-generator-cpanel.zip .
cd ..

echo "✅ Deployment package created: m25-generator-cpanel.zip"
echo ""
echo "📋 Deployment Instructions:"
echo "1. Upload m25-generator-cpanel.zip to your cPanel File Manager"
echo "2. Extract the zip file to your public_html folder (or subdomain folder)"
echo "3. Visit your domain to access the application"
echo "4. Users will need to enter their own Gemini API key"
echo ""
echo "🔗 Available Pages:"
echo "• / - Main Generator"
echo "• /history - Generation History"
echo "• /templates - Content Templates & WordPress Publisher Preview"
echo ""
echo "🔑 Get a free Gemini API key at: https://aistudio.google.com/"
echo ""
echo "🎉 Your M25 Content Generator is ready for cPanel hosting!"
