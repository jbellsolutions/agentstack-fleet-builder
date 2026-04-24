# Practice 05: Hooks and Permissions

## What This Is

Hooks are automated actions that run before or after Claude Code commands. Permissions control what operations the agent can do without asking. Together, they create guardrails that let the agent work fast on safe operations while requiring approval for dangerous ones.

## Why This Matters

Without hooks and permissions, you get two bad options:

1. **Too permissive**: The agent runs any command, edits any file, pushes to any branch. Fast but risky.
2. **Too restrictive**: The agent asks permission for everything. Safe but slow -- you spend half your time clicking "approve."

The right setup auto-approves safe operations (reading, linting, testing) and gates dangerous ones (shell commands with side effects, pushes, external API calls).

## Hook Patterns

Hooks run shell commands before or after specific Claude Code events.

### Common Hooks

**Auto-lint after file edit**: Run the linter automatically when a file is saved, so the agent sees lint errors immediately.

**Block protected directories**: Prevent writes to `dist/`, `node_modules/`, `.env`, or other files that shouldn't be agent-modified.

**Auto-format on save**: Run the formatter after writing a file, so the agent's output matches project style.

**Pre-commit checks**: Run tests and lint before allowing a git commit.

## Permission Tiers

See `permission-tiers.md` for the full classification. The three tiers:

- **Safe**: Auto-approve. Reading files, running linters, checking git status.
- **Medium**: Allow with notification. Editing files, running builds, git add/commit.
- **High-risk**: Require explicit approval. Shell commands with side effects, API calls, git push.

## Escalation Rules

To prevent the agent from getting stuck in a denial loop:

- 3 consecutive permission denials in the same category = pause and ask the human what to do
- 20 total denials in a session = stop and request a human review of the permission setup
- If the agent needs a high-risk operation to make progress, it should explain why and wait for approval

## Files in This Directory

| File | Purpose |
|------|---------|
| `settings.json.tmpl` | Claude Code settings with hook definitions |
| `permission-tiers.md` | Three-tier permission classification |

## Setup Steps

1. Copy `settings.json.tmpl` to `.claude/settings.json` in your repo
2. Customize the hooks for your project's linter, formatter, and protected paths
3. Review `permission-tiers.md` and adjust for your risk tolerance
4. Test the hooks by running Claude Code and triggering each one
5. Commit to version control
