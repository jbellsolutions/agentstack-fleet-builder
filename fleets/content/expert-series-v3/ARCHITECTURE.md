# Expert Series v3 Architecture

This document explains **why** the Expert Series is built the way it is. Not how (the deliverable files cover that). Why.

If you are about to change a technical decision, read this first. If the reason still holds, do not change it. If the reason no longer holds, update this document and then change the system.

---

## The Core Idea

One conversation from an expert, processed by 18 legendary copywriter agents through 3 rounds of council deliberation and a 3-agent Quality Gate, produces a complete go-to-market deployment across content, positioning, cold email, and LinkedIn. The expert never touches a computer. The system does everything else.

Everything follows from this: one input, four engines, zero expert effort after the call.

---

## The Four-Engine Method

The Expert Series runs on four engines. Each engine is a separate system with its own repo, its own agent pipeline, and its own output. But they are not independent services bundled together. Data flows between them. Each one makes the others stronger.

### Engine 1: The Extraction Engine (The Genius Tap)

**Repo:** genius-tap-content-system
**What it does:** Extracts expertise from a 60-90 minute call, matches the expert's voice to copywriting DNA, and produces 60+ content pieces per month.
**Three layers:**
1. Guided Excavation — structured interview mining stories, frameworks, contrarian opinions
2. Copywriter DNA Match — voice analyzed against 5,716 real emails across 9 master copywriters
3. Quality Gauntlet — Creator > Critic > Approver, zero tolerance for AI slop

**Why this exists as its own system:** The extraction is the hardest part to get right. Voice matching is not a feature you bolt onto a content tool. It requires a dedicated pipeline with its own quality gate. The Genius Tap also sells standalone (starting at $500), which means it needs to work independently of the other three engines.

### Engine 2: The Positioning Engine (The Legend Lens)

**Repo:** titans-sells-itself (this pipeline's parent)
**What it does:** 18 legendary copywriter agents independently analyze the offer, then deliberate through 3 rounds to produce positioning, mechanism, messaging, and a go-to-market playbook.
**Pipeline:** 18 individual takes > Round 1 (synthesis) > Round 2 (cross-critique, disagreement resolution) > Round 3 (production-ready final) > Quality Gate (Creator 91/100, Critic 82/100, Approver)

**Why 18 agents, not 5 or 50:** 18 covers the major schools of direct response copywriting without producing noise. Schwartz gives market sophistication. Brown gives mechanism architecture. Kennedy gives qualifying. Hormozi gives offer stacking. Bencivenga gives emotional truth. Grossman gives subscription economics. Each agent adds a lens that the others miss. Below 10, you lose coverage. Above 25, the council rounds become unwieldy and the signal-to-noise ratio drops.

### Engine 3: The Outbound Engine (The Outbound Ghost)

**Repo:** cold-email-a
**What it does:** Autonomous cold email system. Finds prospects, researches them, writes personalized emails in the expert's voice, sends, follows up, books meetings.
**Pipeline:** 16 agents, 6-stage pipeline, 15 templates, auto-responder

**Why autonomous outbound, not manual:** Experts billing $200+/hour do not have time to write cold emails. The system writes in their voice (using data from Engine 1), targets the right prospects (using positioning from Engine 2), and books meetings on their calendar. The expert's only job is to show up.

### Engine 4: The Authority Engine (LinkedIn Autopilot)

**Repo:** linkedin-autopilot-v2
**What it does:** Self-optimizing LinkedIn deployment. Content publishing, engagement management, lead detection.
**Pipeline:** 40+ agents, 5 teams, 8 industry presets

**Why LinkedIn specifically:** For experts billing $200+/hour, LinkedIn is where their buyers already are. It is also the platform where voice authenticity matters most. Generic AI content gets ignored. Voice-matched content (from Engine 1) passes the Colleague Test and builds authority.

---

## How the 18 Agents Work

### Agent Definitions

Each of the 18 copywriter agents has a definition file at `agents/{agent_key}.md` in the parent Titans Projects repo. The definition includes:
- The copywriter's philosophy and approach
- Their analytical lens (what they look for in an offer)
- Their voice and style patterns
- Their output format requirements

### Parallel Execution

Agents run in parallel batches of 6. This is a Claude Code concurrency constraint, not an architectural choice. If the constraint lifts, all 18 could run simultaneously.

**Batch 1:** Schwartz, Abraham, Brown, Kennedy, Hormozi, Kurtz
**Batch 2:** Bencivenga, Sugarman, Mueller, Marshall, Buchan, Lead Gen Jay
**Batch 3:** Ottley, Bilyeu, McCarthy, Catona, Renker, Grossman

Each agent reads three things:
1. Their agent definition (`agents/{agent_key}.md`)
2. The project brief (`INPUT.md`)
3. The Titan Genome DNA (`Titan-Genome-Content-Multiplier/SWIPE_FILE_CONTEXT.md`)

Each agent produces a complete independent take saved to `individual-takes/{agent_key}/take.md`.

### The Titan Genome DNA

The Titan Genome (`SWIPE_FILE_CONTEXT.md`) is a decoded library of copywriting patterns extracted from 5,716 real emails across 9 master copywriters. It is the DNA that shapes every agent's output. Without it, the agents produce generic strategy. With it, they produce copy that sounds like it came from someone who has written thousands of pieces.

---

## The 3-Round Council Deliberation

### Why 3 Rounds (Not 2, Not 5)

Three rounds is the minimum for convergence with quality.

- **Round 1 (V1):** Synthesis. Read all 18 takes. Identify themes, standout ideas, and disagreements. Produce Version 1 combining the best elements. In v3, Round 1 surfaced 7 disagreements.
- **Round 2 (V2):** Resolution. Each copywriter critiques V1 through their lens. Resolve every disagreement with a credited ruling. Document every change and who drove it. In v3, Round 2 resolved all 7 disagreements and locked the two-product architecture.
- **Round 3 (Final):** Production. Final review, production check, council consensus. The output must be deployable without editing. In v3, Round 3 produced 1,423 lines across 13 sections.

Two rounds is not enough because disagreements surface in Round 1 but are not resolved until Round 2. Four or five rounds produce diminishing returns and risk over-polishing.

---

## The Quality Gate

### Why 3 Separate Review Agents (Not the Council)

The council produced the output. The council cannot objectively review its own work. The Quality Gate is three independent agents with distinct mandates:

**Creator QG** — Reviews creative completeness. Scores 10 dimensions: positioning clarity, mechanism originality, headline quality, hook strength, voice consistency, offer architecture, mechanism build-out, messaging framework, GTM realism, sample copy quality. In v3: 91/100.

**Critic QG** — Adversarial stress test. Scores 10 dimensions: claim validity, competitive vulnerability, objection completeness, price-value alignment, proof gaps, channel-message fit, funnel logic, risk reversal strength, scarcity authenticity, implementation reality. In v3: 82/100. Found 2 critical flags (no deployment proof beyond Tony, Justin as bottleneck) and 5 warnings.

**Approver QG** — Final authority. Reads both reviews, tallies scores, makes the decision:
- APPROVED: Ship as-is (both 80+ and zero critical flags)
- APPROVED WITH REVISIONS: Apply fixes and ship (both 70+ and flags addressable)
- SEND BACK: Council Round 3 re-runs with QG feedback (either score below 70)

In v3: APPROVED WITH REVISIONS. 11 fixes applied. `round-3-final-approved.md` produced as the canonical output.

### The Canonical Output Path

```
council/round-3-final.md              <-- Council's raw final output
council/quality-gate/creator-review.md   <-- Creative completeness (91/100)
council/quality-gate/critic-review.md    <-- Adversarial stress test (82/100)
council/quality-gate/approver-decision.md <-- APPROVED WITH REVISIONS
council/quality-gate/round-3-final-approved.md  <-- THE CANONICAL OUTPUT (11 fixes applied)
```

Always reference `round-3-final-approved.md` as the deliverable. The unapproved `round-3-final.md` is the pre-QG version.

---

## The Content Multiplier

### 13 Templates, Creator-Critic-Approver Pipeline

The Content Multiplier takes the QG-approved council output and produces up to 32 content pieces across 13 project types:

| # | Template | Output |
|---|----------|--------|
| 1 | Content Map | Master blueprint (REQUIRED dependency for all others) |
| 2 | Full Course | Modules, lessons, exercises |
| 3 | Email Course | 9-email drip (Day 0-8) |
| 4 | Client Lead Magnet | PDF + landing page + 5 follow-up emails |
| 5 | Practitioner Lead Magnet | Playbook + sales page + 5 follow-ups |
| 6 | Newsletters | 10-12 standalone emails per audience |
| 7 | Social + Challenge | Two 30-day calendars + 5-day challenge |
| 8 | Video Plans | 14-18 video content plans per persona |
| 9 | Community Content | 14-day calendar + club structure |
| 10 | Sales Page | Full long-form (11 sections) |
| 11 | Operations Hub | Setup guide + sales copy + integration checklist |
| 12 | Handouts | Resource guide + setup checklist + quick reference |
| 13 | Case Study | Written + video script + interview Qs + social |

Each content piece runs through its own Creator > Critic > Approver pipeline. Templates live at `Titan-Genome-Content-Multiplier/templates/PROJECT_{N}_*.md`.

### Why the Content Map is a Hard Dependency

Project 1 (Content Map) must run before any other content project. It analyzes the council output and produces a master blueprint that maps which stories, frameworks, and proof points feed into which content pieces. Without it, the other projects duplicate material or miss key stories.

---

## How the Four Repos Connect

```
                          Expert's 60-90 min call
                                    |
                                    v
                    +-------------------------------+
                    |   ENGINE 1: GENIUS TAP         |
                    |   (genius-tap-content-system)  |
                    |                               |
                    |   Voice Profile + Story Bank  |
                    |   + Copywriter DNA Match      |
                    |   + 60+ pieces/month          |
                    +-------------------------------+
                          |                    |
                Voice + Stories            Voice + Stories
                          |                    |
                          v                    v
        +-------------------+    +----------------------------+
        | ENGINE 2: LEGEND  |    | ENGINE 3: OUTBOUND GHOST   |
        | LENS (Titans      |    | (cold-email-a)             |
        | Council pipeline) |    |                            |
        |                   |    | Cold emails in expert's    |
        | Positioning,      |    | voice, auto-prospecting,   |
        | mechanism,        |    | auto-follow-up             |
        | messaging, GTM    |    +----------------------------+
        +-------------------+               |
                |                    Meetings booked
                |                           |
          Positioning +                     v
          Brand Voice              +----------------------------+
                |                  | ENGINE 4: AUTHORITY ENGINE  |
                +----------------->| (linkedin-autopilot-v2)    |
                                   |                            |
                                   | Content publishing,        |
                                   | engagement, lead detection |
                                   +----------------------------+
```

**Data flows:**
- Engine 1 feeds voice data and stories to Engines 3 and 4 (so outbound and LinkedIn sound like the expert)
- Engine 2 feeds positioning and brand voice to Engines 3 and 4 (so all channels use the same messaging)
- Engine 3 books meetings that Engine 4's content warms up (LinkedIn authority makes cold emails convert better)
- Engine 4 detects leads that Engine 3 can target (LinkedIn engagement signals feed the prospect list)

The engines are not four tools sold as a bundle. They are four systems that share data and compound over time. Month 12 is categorically better than Month 1 because the Voice Profile refines, the content library grows, the prospect targeting sharpens, and the authority compounds.

---

## What's Intentionally Not Here

- **No web app or dashboard.** The Expert Series is a service, not a SaaS product. The expert never logs in. They talk once and receive output. A dashboard would add complexity the expert does not want.
- **No API between repos.** The four repos share data through files and context passed via Claude Code sessions, not REST APIs. This is intentional. The throughput is 4 new clients per month. At that scale, API infrastructure is overhead with no benefit.
- **No community or course.** Expert Mode is 1-on-1 coaching, not a group program. The council deliberately rejected community and course models in Round 2 as premature. Parked, not killed.
- **No free tier.** Kennedy and Marshall's insight: experts who will not invest $500 to test the system are not experts. The $500 Genius Tap Session is the qualifying filter.
- **No automation for the extraction call.** The Guided Excavation is with Justin personally. That is the bottleneck (Critic QG flagged it) and the moat (it is why the extraction works). Do not automate it until there are trained extractors.

---

## Revision History

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-03-25 | v1: Initial council run | First-ever Titans Council run on the JBell offer. Extended format (6 rounds). |
| 2026-03-26 | v2: Two-product architecture | Expanded to Expert Series + Expert Mode. 18 agents, strong creative, no Genius Tap integration. |
| 2026-03-27 | v3: Genius Tap integration + G-Stack | Full rerun with all 4 systems as context. Genius Tap becomes Engine 1. Quality Gate catches 11 issues. G-Stack framework applied. |
| 2026-03-27 | Four-Engine Method locked as master mechanism | Council Round 2 resolved: the Four-Engine Method is the Expert Series mechanism, Expert Extraction Method is nested as Engine 1. |
| 2026-03-27 | "Genius Hour" killed, "Genius Tap" wins | The built product name wins over the conceptual name. Council Round 2 unanimous. |
| 2026-03-27 | Standalone Genius Tap pricing preserved | The Genius Tap sells independently at $500 / $2K+$750/mo / $5K+$1.5K/mo. It is also Engine 1 inside Expert Series. Dual role locked. |
