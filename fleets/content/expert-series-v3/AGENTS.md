# Expert Series v3 — AGENTS.md (OpenAI Codex / Multi-Agent Context)

## Project Overview

This is the **Expert Series v3** — a complete positioning, messaging, and go-to-market strategy for JBell Solutions, produced by an 18-agent copywriter council (the Titans Council). This is a documentation and strategy repo, not a software codebase. All content is Markdown.

**Client:** Justin Bell (JBell Solutions)
**Version:** 3.0.0.0
**Quality Gate:** Creator 91/100 | Critic 82/100 | Approver: APPROVED WITH REVISIONS (11 fixes applied)

## Product Architecture

| Product | Role | Price |
|---------|------|-------|
| **The Expert Series** | Full GTM deployment via Four-Engine Method (extraction, positioning, outbound, authority) | $10,000 + $3,500/mo |
| **The Genius Tap** | Standalone content service; also Engine 1 of Expert Series | $500 entry |
| **Expert Mode** | 1-on-1 CEO-level AI coaching upsell | TBD |

## Master Mechanism

The **Four-Engine Method**. Primary tagline: "You talk. Everything happens."
Anti-category: "Stop creating content. Start extracting it."
Category owned: Expert Extraction and Deployment.

## Canonical Output

**Always reference:** `council/quality-gate/round-3-final-approved.md`
This is the post-Quality Gate version with 11 Approver revisions applied. Never treat `round-3-final.md` as the final output.

## Repo Structure

```
expert-series-v3/
  CLAUDE.md              — Primary operational guide and command reference
  AGENTS.md              — This file (multi-agent context)
  GEMINI.md              — Gemini CLI context
  README.md              — Client-facing front page
  ONE-PAGER.md           — Executive summary
  INPUT.md               — Original brief (v3 with Genius Tap context)
  ARCHITECTURE.md        — System architecture (Four-Engine Method, agent pipeline, data flow)
  ANALYSIS.md            — G-Stack repo analysis
  AUDIT.md               — G-Stack audit report card (38/100 raw, content A-)
  TODOS.md               — Prioritized action items (P0/P1/P2)
  ETHOS.md               — Builder philosophy
  CHANGELOG.md           — Version history
  VERSION                — 3.0.0.0
  features.json          — Feature status tracking
  llms.txt               — LLM-readable project summary
  claude-progress.txt    — Cross-session progress log
  council/
    round-1-v1.md        — Council Round 1 (synthesis, 7 disagreements surfaced)
    round-2-v2.md        — Council Round 2 (all 7 resolved, architecture locked)
    round-3-final.md     — Council Round 3 (production-ready, pre-QG)
    quality-gate/
      creator-review.md  — Creative completeness (91/100)
      critic-review.md   — Adversarial stress test (82/100)
      approver-decision.md — APPROVED WITH REVISIONS
      round-3-final-approved.md — THE CANONICAL OUTPUT (11 fixes applied)
  individual-takes/      — 18 copywriter agent individual takes
  content-multiplier/    — Content pieces (not yet run)
  skills/                — Operational skill definitions
  .claude/               — Self-healing, self-learning, and agent infrastructure
  .cursor/               — Cursor IDE rules
```

## The 18 Copywriter Agents

| Agent | Specialty |
|-------|-----------|
| Alex Hormozi | Offer Architect (Grand Slam stacks, value equations) |
| Bill Mueller | Story Sales Machine (narrative nurture sequences) |
| Brian Kurtz | Relationship Builder (Heritage Engine, Legend Dossier, LTV) |
| Dan Kennedy | No-BS Closer ($500 filter, anti-discount, direct response) |
| Eugene Schwartz | Market Awareness Master (sophistication analysis) |
| Fred Catona | Broadcast Specialist (Host-as-Client podcast play) |
| Gary Bencivenga | Headline Craftsman (emotional truth, Colleague Test) |
| Gordon Grossman | List Master (subscription economics, $110K-$130K LTV) |
| Greg Renker | Infomercial King (split-screen demo, Blind Test, VSL) |
| Jay Abraham | Strategy of Preeminence (partnerships, reframing) |
| Joe Sugarman | Story Seller ("You talk. Everything happens.") |
| Jon Buchan | Charm Offensive (irreverent cold email, pattern interrupts) |
| Ken McCarthy | Internet Pioneer (6-layer trust architecture) |
| Lead Gen Jay | Outbound Operator (pipeline math, "You talk. We deploy.") |
| Liam Ottley | AI Agency Builder (Certified partner program) |
| Perry Marshall | 80/20 Strategist ($200/hr qualifier, segmentation) |
| Todd Brown | Mechanism Master (mechanism hierarchy, E5 method) |
| Tom Bilyeu | Belief Shifter (identity arc, Super Saiyan metaphor) |

## Key Decisions (Locked)

| Decision | Value |
|----------|-------|
| Entry price | $500 (Genius Tap Session) |
| Premium price | $10,000 + $3,500/mo (Expert Series Command) |
| Category owned | Expert Extraction and Deployment |
| Anti-category line | "Stop creating content. Start extracting it." |
| Qualifying filter | "If you bill under $200/hour, this probably is not the right fit" |
| Scarcity | 4 new Expert Series clients per month |
| Anchor proof | Tony D'Agostino — 26-year Navy vet, 17 stories from one call |

## Working With This Repo

- This is a Markdown-only strategy repo. No code to build, test, or deploy.
- All content should credit which copywriter agent originated each idea.
- Every piece must pass the Colleague Test (no AI slop).
- The expert is always the hero. Every decision serves the expert, not the system.
- Content Multiplier is optional and user-initiated.
- Before modifying strategy documents, think through market positioning consistency and whether changes align with the council's deliberation output.

## Self-Healing Infrastructure

- `.claude/healing/patterns.json` — Known error patterns and automated fix strategies
- `.claude/healing/history.json` — Log of errors encountered and resolutions
- `.claude/learning/observations.json` — Patterns noticed across sessions
- `.claude/learning/insights.json` — Derived insights from observations
- `.claude/learning/evolution.json` — Track how the repo and processes evolve

## Agent Definitions

- `.claude/agents/security-reviewer.md` — Reviews for client data exposure, PII in strategy docs
- `.claude/agents/code-reviewer.md` — Document quality reviewer (adapted for Markdown strategy content)
