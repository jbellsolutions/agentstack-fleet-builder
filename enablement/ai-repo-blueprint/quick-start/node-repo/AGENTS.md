# {{Project Name}} -- Codex Agent Guide

## Setup
```bash
npm install
```

## Build & Test
```bash
# Run tests
npm test

# Lint
npx eslint .

# Format
npx prettier --write .

# Build
npm run build

# Dev server
npm run dev
```

## Code Conventions
- TypeScript preferred, JavaScript accepted
- ESLint + Prettier for linting and formatting
- Named exports over default exports
- Async/await over raw promises
- Explicit return types on exported functions

## Project Structure
<!-- Describe your layout here -->
<!-- src/ -- application code -->
<!-- src/lib/ -- shared utilities -->
<!-- tests/ -- test files -->
<!-- package.json -- dependencies and scripts -->

## Task Workflow
1. Check `claude-progress.txt` for current state
2. Run `npm test` before making changes
3. Make changes in small, testable increments
4. Run tests after each change
5. Update `claude-progress.txt` when done

## What to preserve across sessions
- List of modified files
- Test results (pass/fail counts)
- Decisions made and why
- Open blockers
- Current task and acceptance criteria
