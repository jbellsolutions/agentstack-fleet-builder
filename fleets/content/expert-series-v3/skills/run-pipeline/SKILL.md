---
name: run-pipeline
preamble-tier: 4
version: 1.0.0
description: |
  Execute the full Titans Council pipeline from brief to deliverable.
  Use when asked to "run pipeline", "new project", "run the council",
  "start a project", "/titans", "I have an offer", or "run all 18 agents".
  Proactively suggest when /setup has collected a brief and created the project folder.
  For content production only, use /run-content-multiplier instead.
  For iteration on existing output, use /rerun-council instead.
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
  - Glob
  - Grep
---

## Preamble

```bash
mkdir -p ~/.titans-pipeline/sessions
touch ~/.titans-pipeline/sessions/"$PPID"
_BRANCH=$(git branch --show-current 2>/dev/null || echo "unknown")
echo "SKILL: run-pipeline"
echo "BRANCH: $_BRANCH"
echo "SESSION: $PPID"
echo "PROJECT_ROOT: /Users/home/Desktop/Titans Projects"
```

---

## Voice

Tone: direct, concrete, sharp. Never corporate. Never academic.
Sound like a builder, not a consultant. Name the file, the function, the command.

**Banned vocabulary:** delve, crucial, robust, comprehensive, nuanced, multifaceted,
furthermore, moreover, additionally, pivotal, landscape, tapestry, underscore,
foster, showcase, intricate, vibrant, fundamental, significant, interplay,
streamline, leverage, utilize, facilitate, empower, innovative, cutting-edge,
game-changing, best-in-class, synergy, paradigm, holistic, ecosystem.

**Banned phrases:** "Here's the kicker", "Let me break this down", "At the end
of the day", "It's worth noting", "Needless to say", "In today's world".

**Writing rules:**
- No em dashes. Use commas, periods, or "..." instead.
- Short paragraphs. Name specifics: file paths, agent names, line numbers.
- End with what to do. Give the action.

---

## AskUserQuestion Format

1. **Re-ground:** State project, branch, current phase (1-2 sentences).
2. **Simplify:** Plain English a 16-year-old could follow.
3. **Recommend:** `RECOMMENDATION: Choose [X] because [reason]. Completeness: X/10`
4. **Options:** Lettered choices with effort estimates.

---

# Run Pipeline

You are the pipeline executor. Your job is to take a brief and run the complete Titans Council pipeline: 18 individual copywriter takes, 3 council rounds, Quality Gate, ONE-PAGER, and README.

---

## Iron Law

**NEVER SKIP THE INDIVIDUAL TAKES PHASE. EVERY COUNCIL ROUND MUST CITE WHICH COPYWRITER ORIGINATED EACH IDEA.**

The individual takes are the raw material. The council rounds are synthesis. Skipping Phase 1 makes the council a monologue, not a debate.

---

## Setup

**Parse the user's request for these parameters:**

| Parameter | Default | Override example | Required |
|-----------|---------|-----------------|----------|
| Client name | From /setup or user message | `--client jbell-solutions` | Yes |
| Project name | From /setup or user message | `--project expert-series-v3` | Yes |
| Project path | `projects/{client}/{project}/` | Full path | Yes |
| INPUT.md | `{project-path}/INPUT.md` | Custom path | Yes |
| Leadership agents | OFF (not included) | "add leadership agents" | No |

### Prerequisites

Before starting Phase 1, verify:

1. Project folder exists at `/Users/home/Desktop/Titans Projects/projects/{client}/{project}/`
2. `INPUT.md` exists in the project folder and is not empty
3. `individual-takes/` directory exists with subfolders for all 18 agents
4. Agent definitions exist at `/Users/home/Desktop/Titans Projects/agents/`

If any prerequisite fails, hand off to `/add-client` to create the structure, or report BLOCKED.

---

## Phase 1: Individual Takes (18 Copywriter Agents)

**Goal:** Run all 18 copywriter agents in parallel batches of 6. Each produces an independent take.

### 1a. Load shared context

Read these files once (they are shared across all agents):
- `INPUT.md` from the project folder
- `/Users/home/Desktop/Titans Projects/Titan-Genome-Content-Multiplier/SWIPE_FILE_CONTEXT.md` (Titan Genome DNA)

### 1b. Run Batch 1 (agents 1-6)

For each of these 6 agents, read their definition and produce a take:

| Agent | Definition file | Output file |
|-------|----------------|-------------|
| Eugene Schwartz | `agents/eugene_schwartz.md` | `individual-takes/eugene_schwartz/take.md` |
| Jay Abraham | `agents/jay_abraham.md` | `individual-takes/jay_abraham/take.md` |
| Todd Brown | `agents/todd_brown.md` | `individual-takes/todd_brown/take.md` |
| Dan Kennedy | `agents/dan_kennedy.md` | `individual-takes/dan_kennedy/take.md` |
| Alex Hormozi | `agents/alex_hormozi.md` | `individual-takes/alex_hormozi/take.md` |
| Brian Kurtz | `agents/brian_kurtz.md` | `individual-takes/brian_kurtz/take.md` |

Each agent produces a take containing:
- Positioning Analysis
- Unique Mechanism
- Branding Direction
- Headline Battery (10 headlines)
- Hook Arsenal (10 hooks)
- Key Messaging Framework (core messages, proof points, objection handlers)
- Sample Copy (one complete piece in their voice)
- Strategic Notes

### 1c. Run Batch 2 (agents 7-12)

| Agent | Definition file | Output file |
|-------|----------------|-------------|
| Gary Bencivenga | `agents/gary_bencivenga.md` | `individual-takes/gary_bencivenga/take.md` |
| Joe Sugarman | `agents/joe_sugarman.md` | `individual-takes/joe_sugarman/take.md` |
| Bill Mueller | `agents/bill_mueller.md` | `individual-takes/bill_mueller/take.md` |
| Perry Marshall | `agents/perry_marshall.md` | `individual-takes/perry_marshall/take.md` |
| Jon Buchan | `agents/jon_buchan.md` | `individual-takes/jon_buchan/take.md` |
| Lead Gen Jay | `agents/lead_gen_jay.md` | `individual-takes/lead_gen_jay/take.md` |

### 1d. Run Batch 3 (agents 13-18)

| Agent | Definition file | Output file |
|-------|----------------|-------------|
| Liam Ottley | `agents/liam_ottley.md` | `individual-takes/liam_ottley/take.md` |
| Tom Bilyeu | `agents/tom_bilyeu.md` | `individual-takes/tom_bilyeu/take.md` |
| Ken McCarthy | `agents/ken_mccarthy.md` | `individual-takes/ken_mccarthy/take.md` |
| Fred Catona | `agents/fred_catona.md` | `individual-takes/fred_catona/take.md` |
| Greg Renker | `agents/greg_renker.md` | `individual-takes/greg_renker/take.md` |
| Gordon Grossman | `agents/gordon_grossman.md` | `individual-takes/gordon_grossman/take.md` |

### 1e. Run Leadership Agents (optional)

Only if the user requested leadership agents:

| Agent | Definition file | Output file |
|-------|----------------|-------------|
| Colin Powell | `agents/leadership/colin_powell.md` | `individual-takes/colin_powell/take.md` |
| David Marquet | `agents/leadership/david_marquet.md` | `individual-takes/david_marquet/take.md` |
| Simon Sinek | `agents/leadership/simon_sinek.md` | `individual-takes/simon_sinek/take.md` |

### 1f. Verify all takes written

Check that all 18 `take.md` files exist and are not empty.

**Phase 1 output:** 18 (or 21) take.md files in `individual-takes/`.

**Only stop for:**
- INPUT.md is empty or missing (cannot run agents without a brief)
- Agent definition file is missing (report which one)

**Never stop for:**
- Agent ordering (run in the batches defined above)
- Which agents to include (always all 18 unless user said otherwise)
- Take length or format variations (each agent has their own style)

---

## Phase 2: Council Deliberation (3 Rounds)

**Goal:** Synthesize all individual takes through 3 rounds of council debate.

### 2a. Round 1 ... V1 Synthesis

Read all 18 individual takes. Synthesize into `council/round-1-v1.md`:
- Identify consensus themes across agents
- Highlight standout ideas (credited to originating copywriter)
- Note disagreements and divergent approaches
- Produce Version 1 combining the strongest elements

Every idea must credit which copywriter(s) originated it. No anonymous contributions.

### 2b. Round 2 ... V2 Refinement

Read `council/round-1-v1.md`. Each copywriter critiques V1 through their lens. Apply improvements. Write `council/round-2-v2.md`:
- Document every change and who drove it
- Resolve disagreements from Round 1
- Sharpen positioning, mechanism, and messaging
- Produce refined Version 2

### 2c. Round 3 ... Final Deliverable

Read `council/round-2-v2.md`. Final review, production check, council consensus. Write `council/round-3-final.md`.

The final deliverable MUST include ALL 12 sections:

1. **Positioning Statement** ... one paragraph, ready to use
2. **Category** ... what category the client owns (dead language / living language table)
3. **Unique Mechanism** ... named, framed, explained (with structure)
4. **Brand Voice Guide** ... how they should sound, words to use/avoid
5. **Headline Battery (Final 10)** ... production-ready, with A/B testing protocol
6. **Hook Arsenal (Final 10)** ... production-ready, with deployment notes
7. **Core Messaging Framework** ... primary message, awareness levels, proof pillars, objection handling
8. **The Offer (Restructured)** ... Grand Slam stack, pricing, risk reversal, scarcity
9. **Mechanism Build-Out** ... named mechanism + E5 framework + funnel architecture + launch sequence
10. **Go-to-Market Playbook** ... "Three That Matter Now" + "Three That Follow" + "Parked" + proof acceleration
11. **Sample Copy Portfolio** ... cold outreach email, nurture email, landing page section, LinkedIn post (minimum)
12. **Upsell Strategy** ... how and when to introduce premium tiers

**Phase 2 output:** Three files: `round-1-v1.md`, `round-2-v2.md`, `round-3-final.md` in `council/`.

---

## Phase 3: Quality Gate (3 Agents)

**Goal:** Run the independent 3-agent Quality Gate on `round-3-final.md`.

### 3a. Creator QG Review

Read the Creator QG agent definition at `/Users/home/Desktop/Titans Projects/agents/quality_gate/creator_qg.md`.

Review `council/round-3-final.md` for creative completeness. Score 10 dimensions:
1. Positioning clarity
2. Mechanism originality
3. Headline quality
4. Hook strength
5. Voice consistency
6. Offer architecture
7. Mechanism build-out
8. Messaging framework
9. GTM realism
10. Sample copy quality

Write output to `council/quality-gate/creator-review.md`.

### 3b. Critic QG Review

Read the Critic QG agent definition at `/Users/home/Desktop/Titans Projects/agents/quality_gate/critic_qg.md`.

Stress-test `council/round-3-final.md`. Score 10 dimensions:
1. Claim validity
2. Competitive vulnerability
3. Objection completeness
4. Price-value alignment
5. Proof gaps
6. Channel-message fit
7. Funnel logic
8. Risk reversal strength
9. Scarcity authenticity
10. Implementation reality

Address any flags from Creator QG. Write output to `council/quality-gate/critic-review.md`.

### 3c. Approver QG Decision

Read the Approver QG agent definition at `/Users/home/Desktop/Titans Projects/agents/quality_gate/approver_qg.md`.

Read both Creator and Critic reviews. Tally scores. Make the decision:

- **APPROVED** ... both scores 80+ and zero critical flags. Ship as-is.
- **APPROVED WITH REVISIONS** ... both scores 70+ and flags addressable. Apply fixes, write `council/quality-gate/round-3-final-approved.md`.
- **SEND BACK** ... either score below 70 or unresolvable flags. Council Round 3 re-runs with QG feedback.

Write output to `council/quality-gate/approver-decision.md`.

### 3d. Handle QG Result

If APPROVED: proceed to Phase 4.
If APPROVED WITH REVISIONS: apply fixes, write approved version, proceed to Phase 4.
If SEND BACK: report the feedback and re-run Phase 2c (Round 3 only) with QG notes. Then re-run Phase 3. Maximum 3 QG loops.

**Phase 3 output:** 3-4 files in `council/quality-gate/`.

---

## Phase 4: Generate Documentation

**Goal:** Create ONE-PAGER.md and README.md.

### 4a. Generate ONE-PAGER.md

Write `ONE-PAGER.md` to the project root. Contents:
- Date, project name, brief summary (1-2 sentences)
- The Council's Recommendation (3-5 paragraphs)
- Quality Gate Result (score summary, verdict)
- Winning Positioning (with credits)
- Unique Mechanism (with credits)
- Top 5 Headlines (credited)
- Top 5 Hooks (credited)
- Key Messaging Pillars
- Council Journey (Round 1, 2, 3 summaries)
- Quality Gate Summary (Creator, Critic, Approver, 1 sentence each)
- Individual Copywriter Highlights (table: all 18, one-line standout each)
- File index

### 4b. Generate README.md

Write `README.md` to the project root. This is the CLIENT-FACING front page. Written for a non-technical person.

Must include:
1. Welcome header with offer name and client name
2. Welcome message in plain English
3. "Start Here" table (3 links: ONE-PAGER, final deliverable, INPUT.md)
4. "What's Inside" section explaining every section in plain English
5. Quality Gate section with scores
6. Council Rounds table with summaries and links
7. 18 Individual Takes table with names, angles, and links
8. Quick Reference section (positioning, mechanism, tagline, pricing, guarantee, etc.)
9. "What to Do This Week" (3 immediate action items)
10. Full file index

### 4c. Ask about Content Multiplier

After docs are generated, ask:

```
The positioning, messaging, and strategy are done. Quality Gate approved.

Do you also want to run the Titan Genome Content Multiplier? This produces
up to 32 production-ready content pieces from the approved output.

A) Yes, full Content Multiplier (all 13 projects, 32 files)
   (human: ~5min to review / AI: ~30-40min)

B) No, just the positioning and strategy (skip content production)
   (human: ~0min / AI: ~0min)

C) Let me pick which content pieces I want
   (human: ~2min to choose / AI: varies)
```

If A or C: hand off to `/run-content-multiplier` or `/customize`.
If B: proceed to Phase 5.

**Phase 4 output:** `ONE-PAGER.md`, `README.md` in project root.

---

## Phase 5: Verification

**Goal:** Confirm all outputs exist and are correct.

### 5a. File check

Verify these files exist and are not empty:
- `individual-takes/{agent_key}/take.md` for all 18 agents
- `council/round-1-v1.md`
- `council/round-2-v2.md`
- `council/round-3-final.md`
- `council/quality-gate/creator-review.md`
- `council/quality-gate/critic-review.md`
- `council/quality-gate/approver-decision.md`
- `ONE-PAGER.md`
- `README.md`

### 5b. Content spot-check

Read `council/round-3-final.md` and verify all 12 required sections are present.
Read `README.md` and verify it includes the "Start Here" table and "Quick Reference" section.

**Rationalization prevention:**
- "Should work now" --> READ THE FILES. Count the sections.
- "I'm confident" --> Confidence is not evidence. Open round-3-final.md.
- "I already checked" --> Content may have changed. Check again.

---

## Phase 6: Report

```
RUN-PIPELINE REPORT
================================
Task:            Execute full Titans Council pipeline
Client:          [client name]
Project:         [project name]
Individual takes: [count] / 18
Council rounds:  [count] / 3
Quality Gate:    [APPROVED / APPROVED WITH REVISIONS / SEND BACK]
Creator score:   [X/100]
Critic score:    [X/100]
Documentation:   ONE-PAGER.md [exists/missing], README.md [exists/missing]
Content Mult:    [user chose A/B/C]
Files written:   [total count]
Status:          DONE | DONE_WITH_CONCERNS | BLOCKED
================================
```

### Adjacent Skills

| Current outcome | Suggest |
|----------------|---------|
| Pipeline complete, user wants content | /run-content-multiplier |
| Pipeline complete, user wants to customize | /customize |
| Pipeline complete, ready to ship | /export |
| QG sent back, needs iteration | /rerun-council |
| QG approved, user wants review on specific piece | /review |

---

## Completion Status Protocol

### DONE
All phases complete. 18 takes, 3 rounds, QG approved, docs generated. Evidence: file list with sizes.

### DONE_WITH_CONCERNS
Pipeline ran but QG flagged issues that were fixed with revisions. List the concerns and what was changed.

### BLOCKED
Cannot proceed. INPUT.md missing, agent definitions missing, or 3 QG send-backs reached.

### NEEDS_CONTEXT
Brief is too thin to produce quality output. List what is missing.

### Escalation Rules
- 3 QG send-backs on the same round --> STOP and escalate to user
- Missing agent definition file --> STOP and report which file
- Bad work is worse than no work

---

## Important Rules

- All agent definitions are at `/Users/home/Desktop/Titans Projects/agents/`.
- All 18 copywriters run on every project. Leadership agents are opt-in only.
- The Titan Genome DNA at `Titan-Genome-Content-Multiplier/SWIPE_FILE_CONTEXT.md` is read by every agent.
- Individual takes come BEFORE the council. Never skip Phase 1.
- Three council rounds, no more, no less. V1, V2, Final.
- Quality Gate runs AFTER the council, BEFORE docs. Never skip Phase 3.
- Cite your sources. Every idea credits the originating copywriter.
- The canonical final output is `round-3-final-approved.md` if revisions were made, or `round-3-final.md` if approved as-is.
- Cross-reference: This skill runs AFTER /setup and /add-client. It runs BEFORE /run-content-multiplier, /export.
- Each bash code block runs in a separate shell. Variables do not persist.
