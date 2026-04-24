# Troubleshooting Guide

## jCodeMunch won't install

**Error: `pip: command not found`**
```bash
# Use uvx instead
uvx jcodemunch-mcp
claude mcp add jcodemunch uvx jcodemunch-mcp
```

**Error: Permission denied**
```bash
pip install --user jcodemunch-mcp
```

**Error: MCP not showing in `claude mcp list`**
```bash
# Verify Claude Code version supports MCP
claude --version
# Re-add manually
claude mcp add jcodemunch uvx jcodemunch-mcp
```

---

## claude-mem won't install

**Error: npx not found**
```bash
# Install Node.js first: https://nodejs.org
node --version
npm --version
npx --version
```

**Memory not persisting between sessions**
- Ensure MCP server is running: `claude mcp list`
- Check that CLAUDE.md includes the Memory Policy section
- Memories are stored locally at `~/.claude-mem/` by default

---

## RTK issues

**RTK causing too many problems / breaking output**
This is a known community issue for some setups. Skip RTK and use AFD instead, but NOT both.
```bash
npm uninstall -g @rtk-ai/rtk
```

**RTK not found after install**
```bash
# Try Rust version
cargo install rtk
```

---

## settings.json not taking effect

Claude Code reads settings.json on startup. After changing it:
1. Exit Claude Code completely
2. Reopen Claude Code
3. Verify with: read the file at `~/.claude/settings.json`

**Conflict with project-level settings**
Project `.claude/settings.json` overrides global `~/.claude/settings.json`. Check both locations.

---

## Model still showing as Opus

1. Confirm `"model": "sonnet"` is in `~/.claude/settings.json`
2. Confirm no project-level settings.json overriding it
3. Use `/model` command in Claude Code to check active model
4. Hard exit and restart Claude Code

---

## jCodeMunch index is stale

```bash
# Re-index the project
jcodemunch-mcp index . --force

# Or set up watch mode (auto-reindex on file changes)
jcodemunch-mcp watch .
```

---

## ccusage not showing data

ccusage reads from `~/.claude/projects/` — Claude Code's local log directory.
- Confirm Claude Code has been used (logs exist)
- Run: `ls ~/.claude/projects/`
- If empty, Claude Code hasn't generated any logs yet

---

## Superpowers loading too many tokens at startup

Default superpowers loads all 14 skills (~22K tokens). To fix:
```bash
# Edit superpowers config to enable progressive loading
# See: https://github.com/obra/superpowers/blob/main/docs/configuration.md
```
Only load skills on-demand using `/skill <name>` instead of preloading all.

---

## Phase failing mid-execution

If a phase fails partway through:
1. Say `status` — the agent will check what's installed
2. Say `phase 2` (or whichever phase failed) — the agent reruns just that phase
3. Already-completed steps within a phase are idempotent — re-running them won't cause duplicates

---

## Reset everything

Say `reset` to the agent, or manually:

```bash
# Remove settings changes (restore backup if agent created one)
cp ~/.claude/settings.json.backup ~/.claude/settings.json

# Remove MCP servers
claude mcp remove jcodemunch
claude mcp remove claude-mem

# Remove RTK
npm uninstall -g @rtk-ai/rtk

# Remove global CLAUDE.md additions
# (Edit ~/.claude/CLAUDE.md manually to remove optimizer sections)
```
