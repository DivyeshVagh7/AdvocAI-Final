#!/bin/bash

# AdvocAI AWS Deployment Script
# This script helps deploy the application to AWS EC2

echo "🚀 AdvocAI AWS Deployment Script"
echo "=================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env file exists
if [ ! -f "backend/.env" ]; then
    echo -e "${RED}❌ Error: backend/.env file not found!${NC}"
    echo "Please create backend/.env file with your environment variables."
    echo "You can use backend/.env.example as a template."
    exit 1
fi

echo -e "${GREEN}✅ Environment file found${NC}"
echo ""

# Build and start containers
echo "📦 Building Docker containers..."
docker-compose down
docker-compose build --no-cache

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Docker build failed!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker build successful${NC}"
echo ""

# Start containers
echo "🔄 Starting containers..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to start containers!${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Containers started${NC}"
echo ""

# Wait for backend to be ready
echo "⏳ Waiting for backend to be ready..."
sleep 10

# Run migrations
echo "🔄 Running database migrations..."
docker-compose exec -T backend python manage.py migrate

if [ $? -ne 0 ]; then
    echo -e "${YELLOW}⚠️  Migrations failed or already applied${NC}"
fi

# Collect static files
echo "📁 Collecting static files..."
docker-compose exec -T backend python manage.py collectstatic --noinput

if [ $? -ne 0 ]; then
    echo -e "${YELLOW}⚠️  Static files collection failed${NC}"
fi

echo ""
echo -e "${GREEN}✅ Deployment complete!${NC}"
echo ""
echo "📱 Your application should now be accessible at:"
echo "   Frontend: http://16.171.66.4"
echo "   Backend API: http://16.171.66.4:8000"
echo "   Admin Panel: http://16.171.66.4:8000/admin"
echo ""
echo "📊 To view logs, run:"
echo "   docker-compose logs -f"
echo ""
echo "🛑 To stop the application, run:"
echo "   docker-compose down"
echo ""
