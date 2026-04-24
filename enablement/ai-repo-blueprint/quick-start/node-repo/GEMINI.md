# {{Project Name}} -- Gemini CLI Guide

## Setup
```bash
npm install
```

## Commands
| Action | Command |
|--------|---------|
| Install deps | `npm install` |
| Run tests | `npm test` |
| Lint | `npx eslint .` |
| Format | `npx prettier --write .` |
| Build | `npm run build` |
| Dev server | `npm run dev` |

## Code Style
- TypeScript preferred, JavaScript accepted
- ESLint + Prettier for linting and formatting
- Named exports over default exports
- Async/await over raw promises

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
