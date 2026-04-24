#!/bin/bash
# Claude Cost Optimizer — Verification Script
# Run: bash scripts/verify.sh

echo ""
echo "🔍 Claude Code Cost Optimizer — Status Check"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

PASS="✅"
FAIL="❌"
WARN="⚠️ "

# Phase 1 checks
echo "PHASE 1 — Config"
echo ""

# settings.json
if [ -f ~/.claude/settings.json ]; then
  MODEL=$(python3 -c "import json; d=json.load(open('$HOME/.claude/settings.json')); print(d.get('model','not set'))" 2>/dev/null)
  THINKING=$(python3 -c "import json; d=json.load(open('$HOME/.claude/settings.json')); print(d.get('env',{}).get('MAX_THINKING_TOKENS','not set'))" 2>/dev/null)
  SUBAGENT=$(python3 -c "import json; d=json.load(open('$HOME/.claude/settings.json')); print(d.get('env',{}).get('CLAUDE_CODE_SUBAGENT_MODEL','not set'))" 2>/dev/null)
  
  [ "$MODEL" = "sonnet" ] && echo "$PASS model = sonnet" || echo "$FAIL model = $MODEL (should be sonnet)"
  [ "$THINKING" = "10000" ] && echo "$PASS MAX_THINKING_TOKENS = 10000" || echo "$WARN MAX_THINKING_TOKENS = $THINKING (recommend 10000)"
  [ "$SUBAGENT" = "haiku" ] && echo "$PASS CLAUDE_CODE_SUBAGENT_MODEL = haiku" || echo "$WARN CLAUDE_CODE_SUBAGENT_MODEL = $SUBAGENT (recommend haiku)"
else
  echo "$FAIL ~/.claude/settings.json not found"
fi

# .claudeignore
if [ -f .claudeignore ]; then
  echo "$PASS .claudeignore exists"
else
  echo "$WARN .claudeignore not found in current directory"
fi

echo ""
echo "PHASE 2 — MCP Tools"
echo ""

# jCodeMunch
if command -v jcodemunch-mcp &>/dev/null; then
  echo "$PASS jcodemunch-mcp installed"
else
  echo "$FAIL jcodemunch-mcp not installed — run: pip install jcodemunch-mcp"
fi

# RTK
if command -v rtk &>/dev/null; then
  echo "$PASS RTK installed"
else
  echo "$WARN RTK not installed (optional)"
fi

# claude-mem (check via MCP list)
if claude mcp list 2>/dev/null | grep -q "claude-mem"; then
  echo "$PASS claude-mem MCP registered"
else
  echo "$FAIL claude-mem not registered — run: claude mcp add claude-mem npx @thedotmack/claude-mem-mcp"
fi

# jcodemunch MCP
if claude mcp list 2>/dev/null | grep -q "jcodemunch"; then
  echo "$PASS jcodemunch MCP registered"
else
  echo "$FAIL jcodemunch not registered — run: claude mcp add jcodemunch uvx jcodemunch-mcp"
fi

echo ""
echo "PHASE 3 — Advanced"
echo ""

# Global CLAUDE.md
if [ -f ~/.claude/CLAUDE.md ]; then
  TOKENS=$(( $(wc -c < ~/.claude/CLAUDE.md) / 4 ))
  echo "$PASS ~/.claude/CLAUDE.md exists (~$TOKENS tokens)"
  grep -q "jcodemunch" ~/.claude/CLAUDE.md && echo "$PASS  Code Retrieval Policy present" || echo "$WARN  Code Retrieval Policy missing"
  grep -q "claude-mem\|Memory Policy" ~/.claude/CLAUDE.md && echo "$PASS  Memory Policy present" || echo "$WARN  Memory Policy missing"
  grep -q "Output Efficiency\|verbosity" ~/.claude/CLAUDE.md && echo "$PASS  Output Efficiency Rules present" || echo "$WARN  Output Efficiency Rules missing"
else
  echo "$WARN ~/.claude/CLAUDE.md not found"
fi

# Superpowers
if [ -d ~/.claude/superpowers ]; then
  echo "$PASS Superpowers installed"
else
  echo "$WARN Superpowers not installed (optional)"
fi

# ccusage
if command -v ccusage &>/dev/null || npx ccusage --version &>/dev/null 2>&1; then
  echo "$PASS ccusage available"
else
  echo "$WARN ccusage not installed — run: npm install -g ccusage"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Run 'npx ccusage' to see current token usage"
echo "Say 'start' in Claude Code to run setup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
