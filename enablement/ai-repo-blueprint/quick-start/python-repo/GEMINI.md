# {{Project Name}} -- Gemini CLI Guide

## Setup
```bash
pip install -r requirements.txt
pip install ruff pytest
```

## Commands
| Action | Command |
|--------|---------|
| Install deps | `pip install -r requirements.txt` |
| Run tests | `pytest tests/ -v` |
| Lint | `ruff check .` |
| Format | `ruff format .` |
| Run | `python main.py` |

## Code Style
- Python 3.10+
- Type hints on all public functions
- Docstrings on modules and classes
- ruff for linting and formatting

## Architecture
<!-- Describe your project layout here -->

## Workflow
1. Read `claude-progress.txt` for current state (shared across tools)
2. Run tests to establish baseline
3. Work in small increments, test after each change
4. Update `claude-progress.txt` when done

## Context Preservation
When summarizing or compacting, keep:
- Modified file paths
- Test results
- Architectural decisions
- Blockers and open questions
- Current task details
