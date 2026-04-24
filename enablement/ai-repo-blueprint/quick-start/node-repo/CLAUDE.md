# {{Project Name}}

## Commands
- Install: `npm install`
- Test: `npm test`
- Lint: `npx eslint .`
- Format: `npx prettier --write .`
- Build: `npm run build`
- Dev: `npm run dev`

## Code Style
- TypeScript preferred, JavaScript accepted
- ESLint + Prettier for linting and formatting
- Named exports over default exports
- Async/await over raw promises
- Explicit return types on exported functions

## Architecture
<!-- Describe your project's architecture here -->
<!-- Example: -->
<!-- src/ contains application code -->
<!-- src/lib/ shared utilities -->
<!-- src/routes/ or src/pages/ for frameworks -->
<!-- tests/ mirrors src/ structure -->

## Session Startup
1. Run `pwd` to confirm directory
2. Read `git log --oneline -10` for recent changes
3. Read `claude-progress.txt` if it exists
4. Pick the highest-priority incomplete task
5. Run `npm test` to establish baseline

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
