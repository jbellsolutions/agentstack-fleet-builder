#!/bin/bash
# Claude Cost Optimizer — Reset Script
# Undoes all optimizer changes
# Run: bash scripts/reset.sh

echo ""
echo "⚠️  Claude Cost Optimizer — Reset"
echo "This will remove all optimizer changes."
read -p "Continue? (y/N) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo "Aborted."
  exit 0
fi

echo ""

# Restore settings.json backup
if [ -f ~/.claude/settings.json.optimizer_backup ]; then
  cp ~/.claude/settings.json.optimizer_backup ~/.claude/settings.json
  echo "✅ settings.json restored from backup"
else
  echo "⚠️  No settings.json backup found — skipping"
fi

# Remove MCP servers
claude mcp remove jcodemunch 2>/dev/null && echo "✅ jcodemunch MCP removed" || echo "⚠️  jcodemunch not registered"
claude mcp remove claude-mem 2>/dev/null && echo "✅ claude-mem MCP removed" || echo "⚠️  claude-mem not registered"

# Uninstall RTK
npm uninstall -g @rtk-ai/rtk 2>/dev/null && echo "✅ RTK uninstalled" || echo "⚠️  RTK not installed via npm"

# Note about CLAUDE.md
echo ""
echo "ℹ️  ~/.claude/CLAUDE.md was NOT modified automatically."
echo "   Remove the optimizer sections manually if needed."
echo ""
echo "Reset complete."
