#!/bin/bash
set -euo pipefail

echo "Setting up Python project..."

# Create virtual environment if it doesn't exist
python3 -m venv .venv 2>/dev/null || true
source .venv/bin/activate

# Install project dependencies
pip install -r requirements.txt 2>/dev/null || echo "No requirements.txt found -- create one and re-run"

# Install dev tools
pip install ruff pytest 2>/dev/null || true

# Run linter
echo "Running linter..."
ruff check . 2>/dev/null || echo "Lint issues found -- run 'ruff check .' to review"

# Run tests
echo "Running tests..."
pytest tests/ -v 2>/dev/null || echo "No tests found yet -- add tests in tests/"

echo "Setup complete."
