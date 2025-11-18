#!/bin/bash

# Reset database script

set -e

echo "⚠️  This will delete all data and reset the database!"
read -p "Are you sure? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Aborted"
    exit 1
fi

echo "🔄 Resetting database..."

# Push schema (will recreate tables)
echo "📊 Pushing schema..."
npm run db:push -- --force-reset

# Seed database
echo "🌱 Seeding database..."
npm run db:seed

echo "✅ Database reset complete!"
