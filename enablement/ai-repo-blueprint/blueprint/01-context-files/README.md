# Practice 01: Context Files

## What This Is

Context files are instruction documents that live in your repo and tell AI coding tools how your project works. Each tool reads its own file format:

- **CLAUDE.md** -- Claude Code (Anthropic)
- **AGENTS.md** -- Codex CLI (OpenAI)
- **GEMINI.md** -- Gemini CLI (Google)
- **.cursor/rules/*.mdc** -- Cursor editor

These files replace the "explain the project to the AI every session" problem. The AI reads them automatically at session start.

## Why This Matters

Without context files, every AI session starts from zero. The agent doesn't know your build commands, code style, architecture patterns, or what you're working on. You waste the first 10 minutes of every session re-explaining the same things.

With context files, the AI starts every session already knowing:
- How to build, test, lint, and run the project
- What coding patterns to follow
- What architecture decisions have been made
- What to do at session start and end
- How to handle context window limits

## What to Include

**Always include:**
- Project name and purpose (one sentence)
- Tech stack and major dependencies
- Build, test, lint, and dev server commands
- Code style rules (naming, formatting, patterns)
- Architecture overview (where things live, how they connect)
- Session startup checklist
- Session end instructions

**Include when relevant:**
- Environment variable names (not values)
- Database schema overview
- API endpoint patterns
- Deployment process
- Common gotchas and workarounds

**Never include:**
- Secrets, API keys, or credentials
- Personal information
- Lengthy tutorials or explanations
- Content that belongs in code comments instead

## Hierarchical Placement

Context files can be placed at multiple levels. Tools merge them top-down:

```
repo-root/
  CLAUDE.md              # Project-wide rules
  packages/
    api/
      CLAUDE.md           # API-specific rules (inherits from root)
    web/
      CLAUDE.md           # Web-specific rules (inherits from root)
```

Use subdirectory context files when a subfolder has different conventions (different language, different framework, different test runner).

## Files in This Directory

| File | Purpose |
|------|---------|
| `CLAUDE.md.tmpl` | Template for Claude Code |
| `AGENTS.md.tmpl` | Template for OpenAI Codex CLI |
| `GEMINI.md.tmpl` | Template for Gemini CLI |
| `cursorrules.md` | Guide for setting up .cursor/rules/ |

## Setup Steps

1. Copy the template for each tool your team uses
2. Fill in all `{{PLACEHOLDER}}` values
3. Place at repo root
4. Add subdirectory overrides where needed
5. Commit to version control -- these files are part of the repo
