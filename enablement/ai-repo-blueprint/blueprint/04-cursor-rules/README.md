# Practice 04: Cursor Rules

## What This Is

Cursor uses `.cursor/rules/` to hold rule files (`.mdc` format) that inject context into the AI based on what files are open, what the agent is doing, or always. This replaces the single `.cursorrules` file with something more targeted.

## Why This Matters

A single flat rules file either gets too long (wasting context) or too short (missing important guidance). The rules directory lets you:

- Load team conventions on every request
- Load Python rules only when editing Python files
- Let the agent pull in deployment rules only when deploying
- Keep rarely-used reference material available without constant loading

## The Four Activation Types

### 1. Always On

```yaml
alwaysApply: true
```

Loads on every conversation. Use for: coding standards, commit message format, error handling patterns, PR expectations. Keep these short -- they burn context on every request.

### 2. Auto-Attached

```yaml
globs:
  - "**/*.py"
```

Loads when the user opens or references matching files. Use for: language-specific patterns, framework conventions, module-specific rules.

### 3. Agent-Requested

```yaml
description: Deployment checklist and rollback procedures
```

The AI reads the description and decides whether to pull in the rule. The rule is NOT loaded unless the agent thinks it's relevant. Use for: deployment, database migrations, infrastructure changes.

### 4. Manual

```yaml
description: Legacy API v1 migration guide
```

Only loads when the user explicitly references it with `@rulename`. Use for: reference material, legacy documentation, rarely-needed guides.

## Numbered Prefix Convention

```
.cursor/rules/
  001-core-conventions.mdc      # Always-on
  002-git-workflow.mdc           # Always-on
  100-python-patterns.mdc        # Auto-attached *.py
  100-typescript-patterns.mdc    # Auto-attached *.ts, *.tsx
  101-react-patterns.mdc         # Auto-attached *.tsx, *.jsx
  200-deployment.mdc             # Agent-requested
  201-database-migrations.mdc    # Agent-requested
  300-legacy-api-v1.mdc          # Manual
```

- **001-099**: Always-on (team rules)
- **100-199**: Auto-attached (language/framework)
- **200-299**: Agent-requested (workflows)
- **300+**: Manual reference

## Rules vs Linters

If a linter or formatter can enforce it, don't put it in a rule. Rules are for things that require judgment.

**Rules:** Architecture patterns, naming conventions beyond syntax, framework usage patterns, workflow instructions, when to use which abstraction.

**Linters:** Formatting, import order, unused variables, missing semicolons, line length.

## Files in This Directory

| File | Activation | Purpose |
|------|-----------|---------|
| `001-core-conventions.mdc` | Always-on | Team-wide coding standards |
| `100-python-patterns.mdc` | Auto `*.py` | Python-specific patterns |
| `100-typescript-patterns.mdc` | Auto `*.ts,*.tsx` | TypeScript patterns |
| `200-deployment.mdc` | Agent-requested | Deployment checklist |

## Setup Steps

1. Create `.cursor/rules/` in your repo root
2. Copy these files and customize for your project
3. Add project-specific rules following the numbering convention
4. Commit to version control
