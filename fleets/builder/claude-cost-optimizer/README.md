# 🚀 Claude Code Cost Optimizer

> **Drop this repo into Claude Code, say "start", and watch your costs drop 80–95% automatically.**

No manual configuration. No expert knowledge required. Claude reads `CLAUDE.md` and runs four optimization phases autonomously — reporting progress and savings in real time.

---

## ⚡ Quick Start

```bash
# 1. Clone this repo
git clone https://github.com/YOUR_USERNAME/claude-cost-optimizer.git

# 2. Open Claude Code in this directory
cd claude-cost-optimizer
claude .

# 3. Say one word:
start
```

That's it. The agent takes over and completes all four phases (~45 min total).

---

## What Happens Automatically

| Phase | What It Does | Savings |
|-------|-------------|---------|
| **Phase 1** — Config | `settings.json` + `.claudeignore` + CLAUDE.md audit | 60–70% |
| **Phase 2** — Core Tools | jCodeMunch MCP + claude-mem + lean routing + RTK | 85–90% cumul. |
| **Phase 3** — Advanced | Model hook + verbosity rules + monitoring + Superpowers | 90–95% cumul. |
| **Phase 4** — Validate | Baseline comparison + savings report + health check | Confirmed |

---

## What Gets Installed

### Phase 1 — Free Config Changes (5 min)
- **`~/.claude/settings.json`** — `model: sonnet`, `MAX_THINKING_TOKENS: 10000`, `CLAUDE_CODE_SUBAGENT_MODEL: haiku`
- **`.claudeignore`** — Strips lock files, build dirs, logs, binaries from context
- **CLAUDE.md audit** — Reports token waste in your existing config (read-only, no changes made)

### Phase 2 — Core MCP Tools (15 min)
- **[jCodeMunch MCP](https://github.com/jgravelle/jcodemunch-mcp)** — Symbol-level code retrieval. 95%+ reduction on code-reading tokens.
- **[claude-mem](https://github.com/thedotmack/claude-mem)** — Persistent session memory. Eliminates re-exploring the same codebase every session.
- **[claude-lean-skill](https://github.com/civillizard/claude-lean-skill)** — Routes tasks to Haiku/Sonnet/Opus by complexity.
- **[RTK](https://github.com/rtk-ai/rtk)** — CLI output compression. 89% reduction on `cargo test`, `git log`, etc.

### Phase 3 — Advanced (15 min)
- **model-matchmaker hook** — SessionStart hook that injects model-routing rules automatically
- **Output verbosity rules** — ~63% reduction on output tokens (no sycophancy, no preambles)
- **[ccusage](https://github.com/ryoppippi/ccusage)** — Live token/cost monitoring dashboard
- **[Superpowers](https://github.com/obra/superpowers)** — Plan-first discipline that prevents expensive trial-and-error cycles

### Phase 4 — Validation (10 min)
- Before/after ccusage comparison
- MCP server health check
- `COST_OPTIMIZER_REPORT.md` saved to your project

---

## Control Commands

Use these at any time inside Claude Code:

| Say... | Agent does... |
|--------|--------------|
| `start` | Runs all 4 phases from the beginning |
| `phase 1` / `phase 2` / `phase 3` / `phase 4` | Runs a single phase only |
| `status` | Shows what's installed vs. missing |
| `verify` | Re-runs Phase 4 validation checks |
| `monitor` | Opens ccusage live dashboard |
| `reset` | Undoes all optimizer changes |

Or run the bash verify script directly:
```bash
bash scripts/verify.sh
```

---

## The Science

Token waste comes from **mechanical overhead**, not reasoning tasks:

| Problem | Root Cause | Fix | Savings |
|---------|-----------|-----|---------|
| Brute-force file reads | Claude opens 700-line files to find 1 function | jCodeMunch symbol retrieval | 95%+ |
| Session amnesia | Every session re-explores same architecture | claude-mem persistent memory | 40–60%/session |
| Over-powered model | `git status` running on Opus (20x Haiku cost) | settings.json + lean skill | 60–70% |
| Context bloat | Lock files, build dirs, logs in context | .claudeignore | 30–40% |
| CLI noise | `cargo test` → 155 lines of compiler output | RTK compression | 89% |
| Verbose output | Sycophantic openers, unsolicited summaries | Verbosity CLAUDE.md rules | ~63% output |

Stack all six and you get 90–95% cost reduction with zero output quality loss.

---

## Benchmark Sources

| Tool | Claimed Savings | Validation |
|------|----------------|------------|
| jCodeMunch | 95.0% code-reading reduction | Reproducible benchmark: expressjs, fastapi, gin |
| claude-mem | Up to 95%/session | 18K+ GitHub stars, community-validated |
| RTK | 89.2% total reduction | 2-week measured: 10.2M tokens saved |
| settings.json | 60–70% | everything-claude-code framework (100K+ stars) |
| .claudeignore | 30–40% | Multiple community sources |
| Verbosity rules | ~63% output tokens | drona23 BENCHMARK.md |

---

## Important Notes

**jCodeMunch commercial license**: Free for personal use. Business use requires a paid license ($79 Builder / $349 Studio). The agent flags this during Phase 2.

**Conflict warning**: Do NOT install both RTK and AFD (Autonomous File Daemon) — they both intercept output. This optimizer installs RTK. If you already have AFD, skip Step 2.4.

**Superpowers startup tokens**: Default superpowers loads all 14 skills (~22K tokens at startup). The agent configures progressive loading only.

**MAX_THINKING_TOKENS**: Set to 10,000 by default. For deep architectural planning sessions, the agent can temporarily increase this to 31,999 — just ask.

---

## Troubleshooting

See [`docs/troubleshooting.md`](docs/troubleshooting.md) for:
- jCodeMunch install failures
- MCP registration issues
- RTK compatibility problems
- Settings not taking effect
- How to reset everything

---

## File Structure

```
claude-cost-optimizer/
├── CLAUDE.md              ← The autonomous agent brain (Claude reads this)
├── README.md              ← This file
├── .claudeignore          ← Template .claudeignore for your projects
├── .gitignore
├── scripts/
│   ├── verify.sh          ← Health check: what's installed vs. missing
│   └── reset.sh           ← Undo all optimizer changes
└── docs/
    └── troubleshooting.md ← Manual fallbacks for failed installs
```

---

## Stay Current

New optimization tools emerge weekly. After setup:
- **[awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code)** — Canonical curated list of Claude Code tools
- **[r/ClaudeCode](https://reddit.com/r/ClaudeCode)** — Community discoveries

---

## License

MIT — free to use, modify, and redistribute.

Research sourced from the Claude Code open-source community.
