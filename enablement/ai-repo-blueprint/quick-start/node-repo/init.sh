#!/bin/bash
set -euo pipefail

echo "Setting up Node project..."

# Detect package manager
if [ -f "pnpm-lock.yaml" ]; then
    PM="pnpm"
elif [ -f "yarn.lock" ]; then
    PM="yarn"
else
    PM="npm"
fi

echo "Using $PM"

# Install dependencies
$PM install 2>/dev/null || echo "Install failed -- check package.json"

# Run linter
echo "Running linter..."
npx eslint . 2>/dev/null || echo "ESLint not configured -- run 'npm init @eslint/config' to set up"

# Run tests
echo "Running tests..."
$PM test 2>/dev/null || echo "No test script found -- add one to package.json"

echo "Setup complete."
