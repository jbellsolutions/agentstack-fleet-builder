# Codex Supercharged Skill Pack

This repo packages the video's harness-analysis skill as a Codex-native skill set, then extends it into the operating patterns that make Claude Code effective in practice.

The pack is adapted to Codex rather than copied from Claude. That means the skills keep the useful ideas from the leak and Boris Cherny material, but they stay aligned with Codex's actual behavior, tool rules, and collaboration model.

## Skills

- `agentic-harness`: design or audit an agent harness using the 12 infrastructure primitives.
- `plan-first-execution`: turn complex work into a plan, execution path, and re-plan loop.
- `verification-ratchet`: choose the strongest proof of correctness and report evidence cleanly.
- `project-memory-ratchet`: build durable repo memory like `CODEX.md` or `CLAUDE.md`.
- `parallel-worktree-dispatch`: split work safely across isolated tracks and worktrees.
- `permission-safety-audit`: design approval tiers, allowlists, deny rules, and audit trails.
- `mcp-integration-blueprint`: plan external service access with scoped auth and fallback behavior.
- `code-review-evidence`: produce findings-first review output focused on real bugs.
- `long-running-task-operator`: design resumable workflows with checkpoints and retry rules.

## Sources

The pack was built from the supplied transcript plus these repos:

- `https://github.com/jbellsolutions/Claude-Code-framework-original`
- `https://github.com/jbellsolutions/claude-code-reverse-engineering`
- `https://github.com/jbellsolutions/codex-claude-code-ecosystem-thesis-framework`
- `https://github.com/jbellsolutions/claude-in-15-minutes-lead-magnet`
- `https://github.com/jbellsolutions/boris-cherny-claude-code`

## Install

Install into your Codex skill directory:

```bash
./scripts/install-pack.sh
```

Install into a custom location:

```bash
./scripts/install-pack.sh /path/to/skills
```

Overwrite existing copies in the target:

```bash
./scripts/install-pack.sh --force
```

## Validate

Run structural validation for every skill:

```bash
./scripts/validate-all.sh
```
