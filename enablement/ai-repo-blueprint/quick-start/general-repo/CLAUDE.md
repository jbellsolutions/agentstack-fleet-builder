# {{Project Name}}

## Commands
<!-- Replace these with your actual commands -->
- Install: `{{install command}}`
- Test: `{{test command}}`
- Lint: `{{lint command}}`
- Format: `{{format command}}`
- Build: `{{build command}}`
- Run: `{{run command}}`

## Code Style
<!-- Define your standards here. Examples: -->
<!-- - Language version and minimum requirements -->
<!-- - Naming conventions (snake_case, camelCase, etc.) -->
<!-- - Documentation requirements (docstrings, JSDoc, etc.) -->
<!-- - Import ordering rules -->

## Architecture
<!-- Describe your project's layout and key design decisions -->
<!-- What goes where? How do components talk to each other? -->
<!-- What patterns does the codebase follow? -->

## Session Startup
1. Run `pwd` to confirm directory
2. Read `git log --oneline -10` for recent changes
3. Read `claude-progress.txt` if it exists
4. Pick the highest-priority incomplete task
5. Run the test suite to establish baseline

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
