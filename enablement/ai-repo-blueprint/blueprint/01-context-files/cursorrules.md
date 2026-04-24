# Setting Up .cursor/rules/

## How Cursor Rules Work

Cursor uses `.cursor/rules/` as a directory of rule files (`.mdc` format) that get injected into the AI's context. Each rule file has frontmatter that controls when it activates.

This is different from a single `.cursorrules` file at the repo root. The directory approach gives you fine-grained control over which rules load for which files.

## The Four Activation Types

### 1. Always On (`alwaysApply: true`)

Loads into every conversation regardless of which files are open. Use for team-wide conventions, commit message formats, and error handling patterns.

```yaml
---
description: Core team conventions
alwaysApply: true
---
```

### 2. Auto-Attached (glob patterns)

Loads automatically when the user opens or references files matching the glob. Use for language-specific patterns.

```yaml
---
description: Python coding patterns
globs:
  - "**/*.py"
  - "**/pytest.ini"
---
```

### 3. Agent-Requested (description only)

Not auto-loaded. The AI reads the `description` field and pulls in the rule when it decides it's relevant. Use for specialized workflows like deployment or database migrations.

```yaml
---
description: Deployment checklist and rollback procedures for production releases
---
```

### 4. Manual (referenced by user)

Loaded only when a user explicitly mentions or references the rule with `@rulename`. Use for rarely-needed reference material.

```yaml
---
description: Legacy API migration guide
---
```

## Numbered Prefix Convention

Number your rule files to control load order and group related rules:

```
.cursor/rules/
  001-core-conventions.mdc      # Always-on, loads first
  002-git-workflow.mdc           # Always-on
  100-python-patterns.mdc        # Auto-attached for *.py
  100-typescript-patterns.mdc    # Auto-attached for *.ts, *.tsx
  101-react-patterns.mdc         # Auto-attached for *.tsx, *.jsx
  200-deployment.mdc             # Agent-requested
  201-database-migrations.mdc    # Agent-requested
  300-legacy-api.mdc             # Manual reference
```

Numbering bands:
- **001-099**: Always-on rules (team conventions, style guides)
- **100-199**: Auto-attached rules (language/framework patterns)
- **200-299**: Agent-requested rules (workflows, deployment, ops)
- **300+**: Manual reference rules

## What Goes in Rules vs Linters

**Put in rules:**
- Architectural patterns ("all API routes go through middleware")
- Naming conventions the linter can't enforce
- Framework-specific patterns ("use server components by default")
- Workflow instructions ("run tests before committing")
- Error handling patterns

**Put in linters instead:**
- Formatting (use Prettier, Black, gofmt)
- Import ordering (use isort, eslint-plugin-import)
- Unused variables (use the language's linter)
- Syntax rules that have a linter equivalent

The rule of thumb: if a machine can check it automatically, use a linter. If it requires judgment, put it in a rule.

## Example .mdc File

```markdown
---
description: TypeScript conventions for the web frontend
globs:
  - "packages/web/**/*.ts"
  - "packages/web/**/*.tsx"
alwaysApply: false
---

# TypeScript Frontend Conventions

## Component Structure

- Use function components with hooks
- Props interfaces go directly above the component
- Export components as named exports, not default exports

## State Management

- Local state: useState/useReducer
- Server state: React Query
- Global state: Zustand stores in `stores/` directory

## File Naming

- Components: PascalCase (`UserProfile.tsx`)
- Hooks: camelCase with `use` prefix (`useAuth.ts`)
- Utilities: camelCase (`formatDate.ts`)
- Test files: same name with `.test.ts` suffix
```

## Getting Started

1. Create `.cursor/rules/` in your repo root
2. Add a `001-core-conventions.mdc` with `alwaysApply: true`
3. Add language-specific rules with glob patterns
4. Add workflow rules with descriptions for agent discovery
5. Commit to version control
