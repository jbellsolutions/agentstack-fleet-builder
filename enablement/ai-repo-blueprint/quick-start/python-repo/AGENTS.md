# {{Project Name}} -- Codex Agent Guide

## Setup
```bash
pip install -r requirements.txt
pip install ruff pytest
```

## Build & Test
```bash
# Run tests
pytest tests/ -v

# Lint
ruff check .

# Format
ruff format .

# Run the project
python main.py
```

## Code Conventions
- Python 3.10+
- Type hints on all public functions
- Docstrings on modules and classes
- ruff handles linting and formatting

## Project Structure
<!-- Describe your layout here -->
<!-- src/ -- core library code -->
<!-- tests/ -- test files, mirrors src/ structure -->
<!-- scripts/ -- CLI and utility scripts -->

## Task Workflow
1. Check `claude-progress.txt` for current state
2. Run `pytest tests/ -v` before making changes
3. Make changes in small, testable increments
4. Run tests after each change
5. Update `claude-progress.txt` when done

## What to preserve across sessions
- List of modified files
- Test results (pass/fail counts)
- Decisions made and why
- Open blockers
- Current task and acceptance criteria
