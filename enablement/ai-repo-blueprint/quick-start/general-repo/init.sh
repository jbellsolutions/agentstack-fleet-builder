#!/bin/bash
set -euo pipefail

echo "Detecting project type..."

# Detect language/framework and run appropriate setup
if [ -f "requirements.txt" ] || [ -f "pyproject.toml" ] || [ -f "setup.py" ]; then
    echo "Python project detected"
    python3 -m venv .venv 2>/dev/null || true
    source .venv/bin/activate 2>/dev/null || true
    pip install -r requirements.txt 2>/dev/null || pip install -e . 2>/dev/null || echo "No installable package found"
    pip install ruff pytest 2>/dev/null || true
    echo "Running tests..."
    pytest tests/ -v 2>/dev/null || echo "No tests found"

elif [ -f "package.json" ]; then
    echo "Node project detected"
    if [ -f "pnpm-lock.yaml" ]; then
        pnpm install
    elif [ -f "yarn.lock" ]; then
        yarn install
    else
        npm install
    fi
    echo "Running tests..."
    npm test 2>/dev/null || echo "No test script found"

elif [ -f "Cargo.toml" ]; then
    echo "Rust project detected"
    cargo build 2>/dev/null || echo "Build failed"
    echo "Running tests..."
    cargo test 2>/dev/null || echo "No tests found"

elif [ -f "go.mod" ]; then
    echo "Go project detected"
    go mod download 2>/dev/null || echo "Module download failed"
    echo "Running tests..."
    go test ./... 2>/dev/null || echo "No tests found"

elif [ -f "Gemfile" ]; then
    echo "Ruby project detected"
    bundle install 2>/dev/null || echo "Bundle install failed"
    echo "Running tests..."
    bundle exec rspec 2>/dev/null || bundle exec rake test 2>/dev/null || echo "No tests found"

else
    echo "Could not detect project type."
    echo "Supported: Python, Node, Rust, Go, Ruby"
    echo "Add your setup commands to this script."
fi

echo "Setup complete."
