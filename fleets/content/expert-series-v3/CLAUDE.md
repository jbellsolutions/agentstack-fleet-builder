# Expert Series v3 — Project CLAUDE.md

## What This Project Is

This is the **Expert Series v3** — a complete positioning, messaging, and go-to-market strategy for JBell Solutions. It defines a two-product architecture:

- **The Expert Series** — Full go-to-market deployment. One 60-90 minute call from an expert feeds four engines: extraction (Genius Tap), positioning (18-agent Titans Council), outbound (Cold Email Agent), and authority (LinkedIn Autopilot). The expert never touches a computer.
- **The Genius Tap** — Standalone content service. One call produces a Voice Profile, Story Bank, Copywriter DNA Match, and 60+ content pieces per month. Also serves as Engine 1 inside the Expert Series.
- **Expert Mode** — 1-on-1 CEO-level AI coaching. The upsell from Expert Series.

**Client:** Justin Bell (JBell Solutions)
**Date:** March 27, 2026
**Version:** 3.0.0.0
**Quality Gate:** Creator 91/100 | Critic 82/100 | Approver: APPROVED WITH REVISIONS (11 fixes applied)

---

## CRITICAL: First Message Behavior

**On the VERY FIRST message of any session in this project, respond with:**

---

**Welcome to the Expert Series v3 project.**

This is a completed Titans Council deliverable for JBell Solutions. 18 legendary copywriter agents independently analyzed the Expert Series offer, deliberated through 3 council rounds, and passed a 3-agent Quality Gate. The output defines the complete positioning, messaging, pricing, and go-to-market strategy for the Expert Series, the Genius Tap, and Expert Mode.

**The canonical output is:** `council/quality-gate/round-3-final-approved.md`
(The Approver applied 11 revisions to the council's Round 3 final.)

**Here's what you can do:**

| Command | What It Does |
|---------|-------------|
| "show me the strategy" | Opens the QG-approved final deliverable |
| "what are the products" | Quick Reference table with all products, pricing, guarantees |
| "run the content multiplier" | Produces up to 32 content pieces from the approved output |
| "rerun the council" | Re-runs all 18 agents and 3 council rounds with updated context |
| "add a client" | Creates a new project folder for a different client |
| "what needs to happen" | Shows TODOS.md — prioritized action items |
| "show me Tony's story" | Opens the Tony D'Agostino case study from the final deliverable |
| "customize the pitch" | Adapts copy for a specific audience or channel |
| "review the audit" | Shows the G-Stack audit scores and remaining gaps |
| "export for [channel]" | Extracts and formats copy for a specific platform |

**Quick status:** The positioning and strategy are done. The Content Multiplier has not been run yet (the `content-multiplier/` directory is empty). The top 3 action items are: (1) Film Tony's video testimonial, (2) Launch LinkedIn posts, (3) Send 50 cold emails.

What would you like to do?

---

**This greeting is mandatory on the first message of every session. Do not skip it.**

---

## Project Structure

```
expert-series-v3/
├── CLAUDE.md                          <-- You are here (operational guide)
├── README.md                          <-- Client-facing front page (for Justin)
├── ONE-PAGER.md                       <-- Executive summary
├── INPUT.md                           <-- The original brief (v3 with Genius Tap context)
├── ETHOS.md                           <-- Builder philosophy
├── ARCHITECTURE.md                    <-- System architecture (Four-Engine Method, agent pipeline, data flow)
├── ANALYSIS.md                        <-- G-Stack repo analysis
├── AUDIT.md                           <-- G-Stack audit report card (38/100 raw, content A-)
├── VERSION                            <-- 3.0.0.0
├── CHANGELOG.md                       <-- v1 > v2 > v3 progression
├── TODOS.md                           <-- Prioritized action items (P0/P1/P2)
├── source/                            <-- Raw inputs and transcripts (empty)
├── council/
│   ├── round-1-v1.md                  <-- Council Round 1 (synthesis, 7 disagreements surfaced)
│   ├── round-2-v2.md                  <-- Council Round 2 (all 7 resolved, architecture locked)
│   ├── round-3-final.md               <-- Council Round 3 (production-ready, pre-QG)
│   └── quality-gate/
│       ├── creator-review.md          <-- Creative completeness (91/100)
│       ├── critic-review.md           <-- Adversarial stress test (82/100)
│       ├── approver-decision.md       <-- APPROVED WITH REVISIONS
│       └── round-3-final-approved.md  <-- *** THE CANONICAL OUTPUT *** (11 fixes applied)
├── individual-takes/                  <-- 18 copywriter agent takes
│   ├── alex_hormozi/take.md           <-- Offer Architect (Grand Slam stacks, value equations)
│   ├── bill_mueller/take.md           <-- Story Sales Machine (narrative nurture sequences)
│   ├── brian_kurtz/take.md            <-- Relationship Builder (Heritage Engine, Legend Dossier, LTV)
│   ├── dan_kennedy/take.md            <-- No-BS Closer ($500 filter, anti-discount, direct response)
│   ├── eugene_schwartz/take.md        <-- Market Awareness Master (sophistication analysis, deployment)
│   ├── fred_catona/take.md            <-- Broadcast Specialist (Host-as-Client podcast play)
│   ├── gary_bencivenga/take.md        <-- Headline Craftsman (emotional truth, Colleague Test)
│   ├── gordon_grossman/take.md        <-- List Master (subscription economics, $110K-$130K LTV)
│   ├── greg_renker/take.md            <-- Infomercial King (split-screen demo, Blind Test, VSL)
│   ├── jay_abraham/take.md            <-- Strategy of Preeminence (partnerships, reframing)
│   ├── joe_sugarman/take.md           <-- Story Seller ("You talk. Everything happens.")
│   ├── jon_buchan/take.md             <-- Charm Offensive (irreverent cold email, pattern interrupts)
│   ├── ken_mccarthy/take.md           <-- Internet Pioneer (6-layer trust architecture)
│   ├── lead_gen_jay/take.md           <-- Outbound Operator (pipeline math, "You talk. We deploy.")
│   ├── liam_ottley/take.md            <-- AI Agency Builder (Certified partner program)
│   ├── perry_marshall/take.md         <-- 80/20 Strategist ($200/hr qualifier, segmentation)
│   ├── todd_brown/take.md             <-- Mechanism Master (mechanism hierarchy, E5 method)
│   └── tom_bilyeu/take.md             <-- Belief Shifter (identity arc, Super Saiyan metaphor)
└── content-multiplier/                <-- Content pieces (EMPTY — not yet run)
```

---

## Pipeline Flow

This is how a Titans project runs, end to end:

```
Brief (INPUT.md)
    |
    v
18 Copywriter Agents (parallel batches of 6)
    |  Each reads: agent definition + brief + Titan Genome DNA
    |  Each produces: individual-takes/{agent}/take.md
    |
    v
Council Round 1 — V1 (synthesis, themes, disagreements)
    |
    v
Council Round 2 — V2 (cross-critique, resolve all disagreements)
    |
    v
Council Round 3 — Final (production-ready, all 13 sections)
    |
    v
Quality Gate: Creator QG (91/100) > Critic QG (82/100) > Approver (APPROVED WITH REVISIONS)
    |
    v
round-3-final-approved.md (THE CANONICAL OUTPUT, 11 fixes applied)
    |
    v
ONE-PAGER.md + README.md (client-facing docs)
    |
    v
Private GitHub repo (published)
    |
    v
[Optional] Content Multiplier (up to 32 content pieces)
```

---

## Available Commands

### Core Pipeline

| Command | What It Does |
|---------|-------------|
| `/titans` or "new project" | Start a new Titans pipeline from scratch (creates project folder, runs all 18 agents, 3 rounds, QG) |
| "rerun the council" | Re-runs all 18 agents and 3 rounds with the same INPUT.md (or updated context) |
| "run the content multiplier" | Produces up to 32 content pieces from the QG-approved output. Shows the 13-project menu. |
| "run Quality Gate" | Re-runs the 3-agent QG on the current round-3-final.md |

### Content and Copy

| Command | What It Does |
|---------|-------------|
| "customize the pitch for [audience]" | Adapts the positioning and copy for a specific target audience |
| "write cold emails for [industry]" | Generates cold email sequences targeting a specific industry vertical |
| "export for LinkedIn" | Extracts and formats content specifically for LinkedIn posting |
| "export for email" | Formats content for email campaigns |
| "show me the headlines" | Displays the final 10 headlines with deployment map |
| "show me the hooks" | Displays the final 10 hooks with deployment notes |

### Navigation

| Command | What It Does |
|---------|-------------|
| "show me the strategy" | Opens round-3-final-approved.md |
| "show me [agent name]'s take" | Opens that agent's individual take |
| "what are the products" | Quick Reference table from README |
| "what projects exist" | Lists all client folders under projects/ |
| "what needs to happen" | Shows TODOS.md |

### Project Management

| Command | What It Does |
|---------|-------------|
| "add a client" | Creates a new client folder under projects/ and starts a new pipeline |
| "review the audit" | Shows AUDIT.md with scores and recommendations |
| "show the changelog" | Displays version history |

---

## Key File Paths

These paths are relative to the Titans Projects root (`/Users/home/Desktop/Titans Projects/`):

| File | Path |
|------|------|
| **This project** | `projects/jbell-solutions/expert-series-v3/` |
| **Canonical output** | `projects/jbell-solutions/expert-series-v3/council/quality-gate/round-3-final-approved.md` |
| **Agent definitions** | `agents/*.md` (18 copywriter agents) |
| **Leadership agents** | `agents/leadership/*.md` (Powell, Marquet, Sinek — invoke-only) |
| **Quality Gate agents** | `agents/quality_gate/*.md` (Creator, Critic, Approver) |
| **Titan Genome DNA** | `Titan-Genome-Content-Multiplier/SWIPE_FILE_CONTEXT.md` |
| **Content templates** | `Titan-Genome-Content-Multiplier/templates/PROJECT_{N}_*.md` |
| **Pipeline instructions** | `CLAUDE.md` (root-level, the master pipeline doc) |
| **Project template** | `NEW_PROJECT_TEMPLATE.md` |

---

## Quick Reference (Locked Decisions)

| Decision | Answer |
|----------|--------|
| **Product 1** | The Expert Series (Full GTM Deployment) |
| **Standalone entry point** | The Genius Tap (Content Service) |
| **Product 2 (upsell)** | Expert Mode (AI Mastery Coaching) |
| **Master mechanism** | The Four-Engine Method |
| **Primary tagline** | "You talk. Everything happens." |
| **Category owned** | Expert Extraction and Deployment |
| **Anti-category line** | "Stop creating content. Start extracting it." |
| **Entry price** | $500 (Genius Tap Session) |
| **Premium price** | $10,000 + $3,500/mo (Expert Series Command) |
| **Anchor proof** | Tony D'Agostino — 26-year Navy vet, 17 stories from one call |
| **Qualifying filter** | "If you bill under $200/hour, this probably is not the right fit" |
| **Scarcity** | 4 new Expert Series clients per month |

---

## Rules

1. **The canonical output is `round-3-final-approved.md`.** Not `round-3-final.md`. The Approver applied 11 revisions.
2. **All 18 agents run on every project.** Leadership agents (Powell, Marquet, Sinek) are invoke-only.
3. **Three council rounds. No more, no less.** V1, V2, Final.
4. **Quality Gate runs after council, before docs.** Never skip.
5. **Cite sources.** Every idea credits which copywriter originated it.
6. **No AI slop.** Every piece passes the Colleague Test.
7. **The Titan Genome is the DNA.** Always reference SWIPE_FILE_CONTEXT.md for copywriting patterns.
8. **The expert is the hero.** Every decision serves the expert, not the system.
9. **Tony is the proof.** Test every claim against the real case study.
10. **Content Multiplier is optional.** Ask the user. Do not run automatically.

---

## Session Startup Checklist

On every new session (after displaying the mandatory greeting above):

1. **Read `claude-progress.txt`** to understand what was done in prior sessions
2. **Check `TODOS.md`** for current priorities (P0 items first)
3. **Verify canonical output exists** at `council/quality-gate/round-3-final-approved.md`
4. **Check `content-multiplier/`** directory status (empty = not yet run)
5. **Review `.claude/healing/history.json`** for any unresolved issues from prior sessions
6. **Review `.claude/learning/observations.json`** for accumulated context

---

## Session End Instructions

Before ending any session where meaningful work was done:

1. **Update `claude-progress.txt`** with a dated entry summarizing what was accomplished
2. **Update `TODOS.md`** if any items were completed or new ones emerged
3. **Log observations** to `.claude/learning/observations.json` (patterns noticed, things that worked, things that did not)
4. **Log any errors encountered** to `.claude/healing/history.json` with resolution status
5. **Verify consistency** -- if any strategy document was modified, confirm it aligns with `round-3-final-approved.md`

---

## Compaction Rules

When the context window is getting full and compaction is needed:

1. **Always preserve**: Product names, pricing, taglines, locked decisions from Quick Reference table
2. **Always preserve**: The canonical output path (`council/quality-gate/round-3-final-approved.md`)
3. **Always preserve**: Current session progress and any uncommitted changes
4. **Safe to compact**: Individual agent take contents (can be re-read from files)
5. **Safe to compact**: Council round deliberation details (can be re-read)
6. **Safe to compact**: Audit scores and analysis details (can be re-read from AUDIT.md)
7. **Never lose**: Which files were modified in the current session
8. **Compaction summary format**: "Working on [task]. Modified [files]. Key context: [locked decisions]. Next: [immediate next step]."

---

## Search Strategy

When looking for information in this repo:

1. **Strategy and positioning** -> `council/quality-gate/round-3-final-approved.md` (canonical)
2. **Individual agent perspectives** -> `individual-takes/{agent_name}/take.md`
3. **Product architecture** -> `ARCHITECTURE.md`
4. **Action items** -> `TODOS.md`
5. **Audit and gaps** -> `AUDIT.md`
6. **Version history** -> `CHANGELOG.md`
7. **Builder philosophy** -> `ETHOS.md`
8. **Original brief** -> `INPUT.md`
9. **Pipeline skills** -> `skills/{skill_name}/SKILL.md`
10. **Cross-file search**: Use Grep for keywords across all `.md` files. Strategy terminology is consistent across documents thanks to the council process.

---

## Thinking Guidelines

Before modifying any strategy document in this repo:

1. **Think through market positioning consistency.** Every change must align with the Four-Engine Method, the "You talk. Everything happens." tagline, and the Expert Extraction and Deployment category.
2. **Check council deliberation output.** The 18 agents reached consensus through 3 rounds. Any modification should respect that deliberation, not contradict it. If a change contradicts a council decision, flag it explicitly.
3. **Verify against the Quality Gate.** The Approver applied 11 specific revisions. Changes should not revert any of those fixes.
4. **Test against Tony.** Every claim should hold up against the Tony D'Agostino case study (26-year Navy vet, 17 stories from one call).
5. **Preserve pricing architecture.** The $500 entry (Genius Tap) -> $10,000 + $3,500/mo (Expert Series Command) -> Expert Mode upsell ladder is a locked decision.
6. **Maintain the qualifying filter.** "$200/hour minimum" and "4 new clients per month" scarcity are deliberate. Do not soften them without explicit user approval.
7. **Credit the originator.** When adding or modifying copy, note which copywriter agent's framework informed the change (e.g., "Hormozi stack," "Kennedy qualifier," "Sugarman narrative").
