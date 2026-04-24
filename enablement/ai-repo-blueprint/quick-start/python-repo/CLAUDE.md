# {{Project Name}}

## Commands
- Install: `pip install -r requirements.txt`
- Test: `pytest tests/ -v`
- Lint: `ruff check .`
- Format: `ruff format .`
- Run: `python main.py`

## Code Style
- Python 3.10+
- Type hints on all public functions
- Docstrings on modules and classes
- Use ruff for linting and formatting

## Architecture
<!-- Describe your project's architecture here -->
<!-- Example: -->
<!-- src/ contains the core library -->
<!-- tests/ mirrors src/ structure -->
<!-- scripts/ has CLI entry points -->

## Session Startup
1. Run `pwd` to confirm directory
2. Read `git log --oneline -10` for recent changes
3. Read `claude-progress.txt` if it exists
4. Pick the highest-priority incomplete task
5. Run `pytest tests/ -v` to establish baseline

## Session End
1. Commit with descriptive message
2. Update `claude-progress.txt` with what was done and what's next
3. Note any blockers or open questions

## Compaction Rules
IMPORTANT: When compacting context, preserve:
- Full list of modified files
- All test commands and their results
- Architectural decisions made this session
- Unresolved issues or blockers
- The current task and its acceptance criteria

## Search Strategy
Start with broad, short search queries. Evaluate results. Then narrow with specific terms. Do NOT guess file locations -- use Glob and Grep to find them.
