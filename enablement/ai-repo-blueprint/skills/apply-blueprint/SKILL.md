---
name: apply-blueprint
preamble-tier: 3
version: 1.0.0
description: |
  Auto-audit any repo and implement AI-tool best practices from the AI Repo Blueprint.
  Use when asked to "apply blueprint", "make this repo AI-ready", "add best practices",
  "AI-optimize this repo", or "apply ai-repo-blueprint".
  Proactively suggest when entering a repo that lacks CLAUDE.md or has minimal AI tooling setup.
  For research behind these practices, see /ai-repo-blueprint research docs.
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - AskUserQuestion
  - Agent
---

# /apply-blueprint

Auto-audit any repo and implement AI-tool best practices. Detects your stack, scores your current AI-readiness, and fills every gap.

**Iron Law:** NEVER OVERWRITE AN EXISTING FILE WITHOUT SHOWING THE DIFF AND GETTING APPROVAL. Enhance in-place. Detect what exists. Add what's missing. Touch nothing that works.

---

## Phase 1: Auto-Detect

Run all detection silently. No questions needed. Build a complete picture of the repo before touching anything.

### 1.1 Language and Framework

Check these files to determine primary language and framework:

| File | Indicates |
|------|-----------|
| `package.json` | Node.js -- check `dependencies` for React, Next.js, Vue, Svelte, Express, etc. |
| `requirements.txt`, `setup.py`, `pyproject.toml`, `Pipfile` | Python -- check for Django, Flask, FastAPI, etc. |
| `Cargo.toml` | Rust |
| `go.mod` | Go |
| `Makefile` | Could be anything -- look at targets for clues |
| `Gemfile` | Ruby |
| `build.gradle`, `pom.xml` | Java/Kotlin |
| `*.csproj`, `*.sln` | C#/.NET |
| `mix.exs` | Elixir |
| `deno.json` | Deno |

If multiple languages detected, use the one with the most source files as primary.

### 1.2 Package Manager

| Indicator | Package Manager |
|-----------|----------------|
| `yarn.lock` | yarn |
| `pnpm-lock.yaml` | pnpm |
| `package-lock.json` | npm |
| `bun.lockb` | bun |
| `Pipfile.lock` | pipenv |
| `poetry.lock` | poetry |
| `uv.lock` | uv |
| `Cargo.lock` | cargo |
| `go.sum` | go mod |

### 1.3 Test Framework

Check config files and test directories:

| Indicator | Test Framework |
|-----------|---------------|
| `jest.config.*`, `package.json[jest]` | Jest |
| `vitest.config.*` | Vitest |
| `pytest.ini`, `pyproject.toml[tool.pytest]`, `conftest.py` | pytest |
| `mocha` in package.json | Mocha |
| `.rspec` | RSpec |
| `test/`, `tests/`, `__tests__/`, `spec/` | Test directory present |

### 1.4 Linter and Formatter

| Indicator | Tool |
|-----------|------|
| `.eslintrc.*`, `eslint.config.*` | ESLint |
| `.prettierrc.*` | Prettier |
| `ruff.toml`, `pyproject.toml[tool.ruff]` | Ruff |
| `.flake8` | Flake8 |
| `pyproject.toml[tool.black]` | Black |
| `rustfmt.toml` | rustfmt |
| `.golangci.yml` | golangci-lint |
| `biome.json` | Biome |

### 1.5 CI/CD

| Indicator | Platform |
|-----------|----------|
| `.github/workflows/` | GitHub Actions |
| `.gitlab-ci.yml` | GitLab CI |
| `vercel.json`, `.vercel/` | Vercel |
| `netlify.toml` | Netlify |
| `Dockerfile`, `docker-compose.yml` | Docker |
| `fly.toml` | Fly.io |
| `.circleci/` | CircleCI |
| `Jenkinsfile` | Jenkins |

### 1.6 Existing AI Config

Check for any existing AI tool configuration:

- `CLAUDE.md` -- Claude Code project context
- `AGENTS.md` -- Multi-agent coordination
- `GEMINI.md` -- Gemini configuration
- `.cursor/rules/` -- Cursor rules
- `.cursor/` directory -- Any Cursor config
- `.claude/` directory -- Claude skills, agents, settings
- `.claude/settings.json` -- Claude permissions and hooks
- `.claude/agents/` -- Subagent definitions
- `.claude/skills/` -- Skill definitions
- `.github/copilot-instructions.md` -- Copilot instructions
- `llms.txt` -- LLM context file
- `features.json` -- Feature flags for AI

### 1.7 Score Current State

Use this rubric (100 points total):

| Practice | Points | Criteria |
|----------|--------|----------|
| CLAUDE.md exists | 10 | Has project overview, commands, conventions |
| CLAUDE.md quality | 5 | Has all recommended sections (tech stack, testing, errors, style) |
| AGENTS.md exists | 5 | Multi-tool agent instructions |
| GEMINI.md exists | 3 | Gemini-specific config |
| .cursor/rules/ exists | 5 | At least one rule file |
| Test commands documented | 8 | Clear test commands in any AI config file |
| Lint commands documented | 5 | Clear lint/format commands in any AI config file |
| Build commands documented | 5 | Clear build commands in any AI config file |
| Code conventions documented | 5 | Style guide or conventions in AI config |
| llms.txt exists | 3 | LLM context file present |
| .claude/settings.json | 5 | Permissions and hooks configured |
| .claude/agents/ | 5 | At least one subagent defined |
| .claude/skills/ | 5 | At least one skill defined |
| Init script exists | 3 | init.sh or setup script |
| Eval infrastructure | 5 | evals/ directory with test files |
| Session handoff | 3 | Progress tracking file or template |
| Context strategy | 3 | docs/context-strategy.md or equivalent |
| Security patterns | 5 | Hooks for linting, test gating |
| CI/CD integration | 7 | AI-aware CI/CD configuration |
| Documentation quality | 5 | README covers AI tooling setup |

### 1.8 Build Gap List

Compare detected state against all practices. Output a list:

```
Gap Analysis:
  [MISSING] CLAUDE.md -- No project context file found
  [PARTIAL] .cursor/rules/ -- Directory exists but no convention rules
  [EXISTS]  package.json -- Test and lint scripts present
  [MISSING] .claude/agents/ -- No subagent definitions
  ...
```

---

## Phase 2: Auto-Implement

Work through gaps in priority order. Use detected info to generate accurate content. Do not guess -- if a value cannot be determined, use a clear `{{PLACEHOLDER}}` with a comment explaining what goes there.

### 2.1 CLAUDE.md

If missing, create it. If exists but incomplete, add missing sections only (show diff first).

Generate from detected info:

```markdown
# {{PROJECT_NAME}}

## Overview
{{DESCRIPTION -- from package.json, README, or pyproject.toml}}

## Tech Stack
- Language: {{DETECTED_LANGUAGE}}
- Framework: {{DETECTED_FRAMEWORK}}
- Package Manager: {{DETECTED_PACKAGE_MANAGER}}
- Test Framework: {{DETECTED_TEST_FRAMEWORK}}
- Linter: {{DETECTED_LINTER}}

## Commands

### Development
{{DEV_COMMAND -- e.g., npm run dev, python manage.py runserver}}

### Testing
{{TEST_COMMAND -- e.g., npm test, pytest}}

### Linting
{{LINT_COMMAND -- e.g., npm run lint, ruff check .}}

### Building
{{BUILD_COMMAND -- e.g., npm run build, python -m build}}

## Code Conventions
- {{DETECTED_CONVENTIONS -- from existing config or sensible defaults}}

## Project Structure
{{AUTO-GENERATED from directory tree, max 3 levels deep}}

## Common Errors
- {{PLACEHOLDER: Add common errors and their fixes as you encounter them}}

## Deployment
{{DETECTED_DEPLOY_INFO or PLACEHOLDER}}
```

Fill in every `{{DETECTED_*}}` value from Phase 1 data. Leave `{{PLACEHOLDER:...}}` entries with instructions for what belongs there.

### 2.2 AGENTS.md

If missing, create from detected info:

```markdown
# AGENTS.md

Instructions for AI coding agents working on this project.

## Project Context
This is a {{LANGUAGE}} project using {{FRAMEWORK}}.

## Setup
{{INSTALL_COMMAND}}

## Testing
Always run tests before committing: {{TEST_COMMAND}}

## Code Style
Follow existing patterns. Run {{LINT_COMMAND}} before committing.

## Key Directories
{{AUTO-GENERATED directory summary}}
```

### 2.3 GEMINI.md

If missing, create with detected info following the same pattern as AGENTS.md but tailored for Gemini's context format.

### 2.4 .cursor/rules/

If missing, create `.cursor/rules/core-conventions.mdc`:

```
---
description: Core project conventions
globs: **/*
---

# Project Conventions

- Language: {{LANGUAGE}}
- Framework: {{FRAMEWORK}}
- Test with: {{TEST_COMMAND}}
- Lint with: {{LINT_COMMAND}}
- Follow existing code patterns
- Write tests for new functionality
- Keep functions focused and small
```

### 2.5 .claude/agents/

If missing, create two starter agents:

**`.claude/agents/security-reviewer.md`:**
```markdown
# Security Reviewer

Review code changes for security issues.

## Focus Areas
- Input validation and sanitization
- Authentication and authorization checks
- Secrets and credentials in code
- SQL injection, XSS, CSRF patterns
- Dependency vulnerabilities
- File system access patterns

## Process
1. Read the diff or changed files
2. Check each file against focus areas
3. Report findings with severity (critical/high/medium/low)
4. Suggest specific fixes for each finding
```

**`.claude/agents/code-reviewer.md`:**
```markdown
# Code Reviewer

Review code for quality, correctness, and maintainability.

## Focus Areas
- Logic errors and edge cases
- Error handling completeness
- Test coverage for changes
- Performance implications
- API contract changes
- Code duplication

## Process
1. Understand the intent of the change
2. Check logic correctness
3. Verify error handling
4. Confirm test coverage
5. Flag any breaking changes
```

### 2.6 .claude/skills/

If missing, create two starter skills:

**`.claude/skills/fix-issue/SKILL.md`:**
```markdown
---
name: fix-issue
description: Fix a GitHub issue end-to-end. Reads the issue, implements the fix, writes tests, runs them.
---

# Fix Issue

1. Read the issue (number or URL provided as argument)
2. Understand the root cause
3. Implement the fix in the smallest diff possible
4. Write or update tests to cover the fix
5. Run the test suite: {{TEST_COMMAND}}
6. Run the linter: {{LINT_COMMAND}}
7. Summarize what was changed and why
```

**`.claude/skills/review-pr/SKILL.md`:**
```markdown
---
name: review-pr
description: Review a pull request for correctness, style, tests, and security.
---

# Review PR

1. Read the PR diff
2. Check for logic errors and edge cases
3. Verify test coverage for changes
4. Run security review (check for secrets, injection, auth issues)
5. Check code style against project conventions
6. Provide structured feedback: approve, request changes, or comment
```

### 2.7 init.sh

If missing, create a setup script from detected info:

```bash
#!/bin/bash
# Project setup script
set -euo pipefail

echo "Setting up {{PROJECT_NAME}}..."

# Install dependencies
{{INSTALL_COMMAND}}

# Verify setup
{{TEST_COMMAND}} || echo "Tests not passing -- check setup"

echo "Setup complete."
```

### 2.8 features.json

If missing, create a starter template:

```json
{
  "description": "Feature flags and AI tool configuration",
  "features": {}
}
```

### 2.9 llms.txt

If missing, generate from project structure:

```
# {{PROJECT_NAME}}

## What This Project Does
{{DESCRIPTION}}

## Tech Stack
{{LANGUAGE}}, {{FRAMEWORK}}

## Key Files
{{TOP-LEVEL FILES}}

## Directory Structure
{{AUTO-GENERATED, max 2 levels}}
```

### 2.10 .claude/settings.json

If missing, create with detected linter as pre-commit hook:

```json
{
  "permissions": {
    "allow": [
      "{{PACKAGE_MANAGER}} test",
      "{{PACKAGE_MANAGER}} run lint",
      "{{PACKAGE_MANAGER}} run build"
    ]
  },
  "hooks": {
    "preCommit": ["{{LINT_COMMAND}}"]
  }
}
```

### 2.11 evals/

If missing, create starter eval infrastructure:

**`evals/README.md`:**
```markdown
# Evals

Test cases for verifying AI agent behavior on this project.

## Running Evals
{{PLACEHOLDER: Add eval runner command}}

## Adding Evals
1. Create a new file in this directory
2. Define input, expected behavior, and pass/fail criteria
3. Run the eval to verify
```

### 2.12 Session Handoff

If no progress tracking exists, create `claude-progress.md`:

```markdown
# Session Progress

## Current State
- Working on: {{PLACEHOLDER}}
- Last completed: {{PLACEHOLDER}}
- Blocked on: {{PLACEHOLDER}}

## Open Questions
- {{PLACEHOLDER}}

## Files Modified This Session
- {{PLACEHOLDER}}
```

### 2.13 Context Strategy

If no context strategy exists, create `docs/context-strategy.md`:

```markdown
# Context Strategy

How AI tools should load context for this project.

## Always Include
- CLAUDE.md (project overview and commands)
- The file being edited + its test file

## Include When Relevant
- Related files in the same module
- API contracts and type definitions
- Database schema files

## Exclude
- node_modules/, venv/, .git/
- Build artifacts
- Binary files
```

### Decision Protocol

Only ask the user if:
- Cannot determine primary language (multiple competing indicators with equal weight)
- Existing file has conflicting info that needs resolution
- A high-risk action is needed (modifying CI/CD config, changing test configuration)

Never ask about:
- Missing test framework (create basic structure anyway)
- No existing AI config (that's the whole point -- create it)
- File already exists with partial info (enhance in place, show diff first)

---

## Phase 3: Verify

### 3.1 Re-Score

Run the same scoring rubric from Phase 1. The score should be 75+ after implementation.

### 3.2 Validate Files

- Check all created files for valid syntax (JSON files parse, YAML files parse, markdown renders)
- Run the linter if one exists and is configured
- Verify no new linting errors were introduced

### 3.3 Report

Output a summary:

```
AI Readiness Report
===================
Before: {{BEFORE_SCORE}}/100
After:  {{AFTER_SCORE}}/100

Files Created ({{COUNT}}):
  + CLAUDE.md
  + .cursor/rules/core-conventions.mdc
  + .claude/agents/security-reviewer.md
  ...

Files Enhanced ({{COUNT}}):
  ~ CLAUDE.md (added: testing section, conventions section)
  ...

Files Skipped ({{COUNT}}):
  = package.json (already has test and lint scripts)
  ...

Remaining Gaps:
  - CI/CD integration (no GitHub Actions detected, skipped)
  - {{any other gaps that couldn't be filled}}
```

---

## Stop Conditions

**Stop and ask the user:**
- Cannot determine language/framework after checking all indicators
- Existing files have conflicting information requiring human judgment
- Would need to modify CI/CD or deployment config

**Never stop for:**
- Missing test framework (create basic structure anyway)
- No existing AI config (that's why we're here)
- File already exists with partial info (enhance in place)

## Completion Status

Report one of:
- **DONE** -- All practices implemented, score 75+
- **DONE_WITH_CONCERNS** -- Implemented but some areas need manual attention (list them)
- **BLOCKED** -- Cannot proceed (explain why, what was tried)
- **NEEDS_CONTEXT** -- Missing specific info (state exactly what is needed)

## Escalation

3 failed attempts at any single practice: skip it, note it in the report, continue with the rest. Don't let one stubborn practice block everything else.
