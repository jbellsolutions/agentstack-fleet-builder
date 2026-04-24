# Expert Series v3 — GEMINI.md (Gemini CLI Context)

## Project Identity

Expert Series v3 is a go-to-market strategy and positioning deliverable for JBell Solutions. It was produced by the Titans Council — 18 legendary copywriter agents who independently analyzed the Expert Series offer, deliberated through 3 council rounds, and passed a 3-agent Quality Gate (Creator 91/100, Critic 82/100, Approver: APPROVED WITH REVISIONS with 11 fixes applied).

This is a documentation and strategy repo composed entirely of Markdown files. There is no application code, no build system, and no tests to run.

## What to Read First

1. `CLAUDE.md` — The operational guide with commands, pipeline flow, project rules, and session protocols
2. `council/quality-gate/round-3-final-approved.md` — The canonical output (always reference this, not round-3-final.md)
3. `README.md` — Client-facing summary
4. `ONE-PAGER.md` — Executive summary
5. `ARCHITECTURE.md` — Four-Engine Method system architecture

## Products Defined Here

| Product | Description | Price |
|---------|-------------|-------|
| **The Expert Series** | Full GTM deployment. Four-Engine Method: extraction, positioning, outbound, authority. | $10,000 + $3,500/mo |
| **The Genius Tap** | Standalone content service and Engine 1 of the Expert Series. One call produces Voice Profile, Story Bank, DNA Match, 60+ pieces/mo. | $500 entry |
| **Expert Mode** | 1-on-1 CEO-level AI coaching upsell. | TBD |

## Core Messaging

- **Master mechanism:** The Four-Engine Method
- **Tagline:** "You talk. Everything happens."
- **Anti-category:** "Stop creating content. Start extracting it."
- **Category:** Expert Extraction and Deployment
- **Proof anchor:** Tony D'Agostino (26-year Navy vet, 17 stories from one call)
- **Qualifier:** "If you bill under $200/hour, this probably is not the right fit"
- **Scarcity:** 4 new clients per month

## Repo Layout

```
council/               — 3 rounds of council deliberation plus quality gate
individual-takes/      — 18 agent takes (one per copywriter persona)
content-multiplier/    — Output directory for content pieces (empty, not yet run)
skills/                — Operational skill definitions for pipeline commands
.claude/               — Self-healing patterns, learning logs, agent definitions
.cursor/               — Cursor IDE conventions
Root .md files         — Strategy docs, audit, architecture, changelog, todos
```

## Rules for Working in This Repo

1. The canonical output is always `round-3-final-approved.md` (post-QG, 11 fixes applied)
2. All 18 agents run on every project. Leadership agents are invoke-only.
3. Three council rounds exactly: V1, V2, Final
4. Quality Gate runs after council, before client docs. Never skip.
5. Cite which copywriter originated each idea
6. No AI slop — everything passes the Colleague Test
7. The expert is the hero, not the system
8. Tony D'Agostino is the proof case for every claim
9. Content Multiplier is optional and user-initiated
10. Before modifying strategy documents, think through market positioning consistency and verify alignment with the council's deliberation output

## Thinking Guidelines

When modifying any strategy content:
- Verify changes align with the Four-Engine Method and the locked pricing architecture
- Check that modifications do not contradict council consensus from rounds 1-3
- Do not revert any of the 11 Approver revisions without explicit user direction
- Credit the originating copywriter agent for any new ideas

## Session Management

- Read `claude-progress.txt` at session start for prior session context
- Update `claude-progress.txt` at session end with what was accomplished
- Log observations to `.claude/learning/observations.json`
- Log errors to `.claude/healing/history.json`
