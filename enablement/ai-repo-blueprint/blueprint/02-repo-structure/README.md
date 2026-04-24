# Practice 02: Repo Structure

## What This Is

A standard set of directories and files that make your repo navigable for AI agents. These additions give agents a consistent place to find tasks, track progress, and understand the project.

## Why This Matters

AI agents work best when they can find things predictably. A repo with scattered docs, no task tracker, and no progress log forces the agent to spend tokens figuring out the project layout instead of doing useful work.

Standard structure means:
- Agents know where to find tasks
- Session handoffs work without losing context
- Multiple tools (Claude, Codex, Gemini, Cursor) all work from the same layout
- New team members (human or AI) onboard faster

## Recommended Directory Tree

```
repo-root/
  .claude/
    agents/                # Subagent definitions (Practice 03)
      security-reviewer.md
      test-writer.md
      code-reviewer.md
    skills/                # Reusable workflows (Practice 03)
      fix-issue.md
      deploy.md
      review-pr.md
    settings.json          # Claude Code hooks and permissions (Practice 05)
  .cursor/
    rules/                 # Cursor rules (Practice 04)
      001-core-conventions.mdc
      100-typescript-patterns.mdc
  docs/
    progress.md            # Session handoff log
    architecture.md        # System design docs
    decisions/             # Architecture Decision Records (ADRs)
  evals/                   # Eval infrastructure (Practice 06)
    tasks/                 # Eval task definitions
    graders/               # Grading scripts
    results/               # Eval run output (gitignored)
  CLAUDE.md                # Claude Code context
  AGENTS.md                # Codex CLI context
  GEMINI.md                # Gemini CLI context
  llms.txt                 # LLM-friendly project overview
  features.json            # Machine-readable task tracker
  init.sh                  # Standardized setup script
```

## What Each Piece Does

### `.claude/agents/` and `.claude/skills/`

Subagent definitions and reusable workflows. Covered in detail in Practice 03.

### `docs/progress.md`

The session handoff log. AI agents update this at the end of every session so the next session knows where things left off. Tracks: what was done, what's in progress, known issues, and next priorities.

### `docs/decisions/`

Architecture Decision Records. Short documents that capture why a decision was made. Format: title, context, decision, consequences. Agents read these to avoid re-debating settled decisions.

### `evals/`

Eval infrastructure for measuring agent performance. Covered in Practice 06.

### `features.json`

Machine-readable task tracking. Agents can parse this to pick the next task, update status, and report progress. Easier for agents to work with than markdown task lists.

### `llms.txt`

A single file that gives any LLM a fast overview of your project. Purpose, key files, API endpoints, common operations. Like a README optimized for machines.

### `init.sh`

Setup script that gets the project running from a fresh clone. Detects package manager, installs dependencies, runs initial tests. Agents can run this to bootstrap their environment.

## Files in This Directory

| File | Purpose |
|------|---------|
| `init.sh.tmpl` | Setup script template |
| `features.json.tmpl` | Task tracker template |
| `llms.txt.tmpl` | LLM-friendly docs template |
| `claude-progress.txt.tmpl` | Session handoff log template |

## Setup Steps

1. Create the directories listed above
2. Copy template files and fill in placeholders
3. Add `evals/results/` to `.gitignore`
4. Run `init.sh` to verify it works
5. Commit everything
