# Agent Proposals: Expert Series v3

**Project:** JBell Solutions / Expert Series v3
**Date:** March 27, 2026
**Skills analyzed:** 8 proposed (from SKILL-PROPOSALS.md)
**Existing skills:** 0 (proposals pending approval)

---

## Skill Inventory (Proposed)

| Skill | Purpose | Inputs | Outputs |
|-------|---------|--------|---------|
| setup | Walk user through project | User's first message | Route to correct next skill |
| run-pipeline | Full council pipeline | Brief / INPUT.md | 18 takes, 3 rounds, QG, README, ONE-PAGER |
| run-content-multiplier | Content production | QG-approved final + template selections | Up to 32 content pieces |
| customize | Pick content pieces / config | User preferences | Configuration for run-content-multiplier |
| review | Quality Gate on demand | Any deliverable file | Creator/Critic/Approver reviews |
| export | Package and publish | Complete project folder | Private GitHub repo + URL |
| add-client | Create client folder | Client name + project name | Empty project folder structure |
| rerun-council | Iterate on output | Previous deliverable + INPUT.md | New individual takes, rounds, QG |

---

## Dependency Matrix

```
               setup  pipeline  content  customize  review  export  add-client  rerun
setup            -      SOFT     SOFT     SOFT       NONE    NONE    SOFT        NONE
run-pipeline    NONE     -       SOFT     NONE       HARD    SOFT    HARD        NONE
run-content     NONE    HARD      -       SOFT       HARD    SOFT    NONE        NONE
customize       NONE    NONE     HARD      -         NONE    NONE    NONE        NONE
review          NONE    NONE     NONE     NONE        -      NONE    NONE        NONE
export          NONE    SOFT     SOFT     NONE       NONE     -      NONE        NONE
add-client      NONE    NONE     NONE     NONE       NONE    NONE     -          NONE
rerun-council   NONE    HARD     NONE     NONE       HARD    SOFT    NONE         -
```

**Key dependencies:**
- `run-content-multiplier` HARD depends on `run-pipeline` (needs QG-approved final)
- `customize` HARD depends on `run-content-multiplier` (its output configures the multiplier)
- `review` HARD depends on having a deliverable (from pipeline or content multiplier)
- `run-pipeline` HARD depends on `add-client` (needs the folder structure)
- `rerun-council` HARD depends on `run-pipeline` (needs a previous deliverable to iterate on)

---

## Agent Proposals

### 1. titans-orchestrator (Master Orchestrator)

**Type:** orchestrator
**Skills chained:** setup -> add-client -> run-pipeline -> review -> customize -> run-content-multiplier -> review -> export
**When to invoke:** "new project", "run the full thing", "start to finish", "/titans"
**Priority:** P0

**Pipeline:**

```
  +-------+     +-----------+     +--------------+     +--------+
  | setup | --> | add-client| --> | run-pipeline | --> | review |
  +-------+     +-----------+     +--------------+     +--------+
                                                           |
                                                      [QG pass?]
                                                       /       \
                                                     yes        no
                                                      |          |
                                                 +-----------+  +---------------+
                                                 | customize |  | rerun-council |
                                                 +-----------+  +---------------+
                                                      |               |
                                                      v               v
                                              +-------------------+   (loops back
                                              | run-content-mult  |    to review)
                                              +-------------------+
                                                      |
                                                 [QG pass?]
                                                  /       \
                                                yes        no
                                                 |          |
                                            +--------+   (fix + re-review)
                                            | export |
                                            +--------+
                                                 |
                                                 v
                                           [GitHub URL]
```

**What it does:** The master orchestrator that runs the entire Titans pipeline from "hello" to "here's your GitHub repo." It walks the user through setup, collects the brief, creates the project, runs all 18 agents, deliberates 3 rounds, runs the Quality Gate, asks about content production, runs the Content Multiplier if selected, and publishes to GitHub. One command, full delivery.

**Estimated savings:**
Without agent: 45-90 minutes of manual orchestration (reading CLAUDE.md, running steps manually, remembering the order)
With agent: 1 command. The user talks and the system does everything.

---

### 2. content-factory (Content Production Chain)

**Type:** orchestrator
**Skills chained:** customize -> run-content-multiplier -> review -> export
**When to invoke:** "run the content multiplier", "I want content pieces", "generate the 32 pieces"
**Priority:** P0

**Pipeline:**

```
  +-----------+     +-------------------+
  | customize | --> | run-content-mult  |
  +-----------+     +-------------------+
                           |
              +------------+------------+
              |            |            |
         [Project 1]  [Project 3]  [Project 10]
         Content Map   Email Course  Sales Page
              |            |            |
              v            v            v
         +--------+   +--------+   +--------+
         | review |   | review |   | review |
         +--------+   +--------+   +--------+
              |            |            |
              +------------+------------+
                           |
                           v
                      +--------+
                      | export |
                      +--------+
```

**What it does:** Runs after the council pipeline is done. Asks what content the user wants (or takes a pre-selected list). Runs Project 1 (Content Map) first as the hard dependency. Then runs selected projects in parallel batches. Each project goes through its own Creator > Critic > Approver review. Packages everything and exports.

**Estimated savings:**
Without agent: 20-30 minutes per content project (reading template, feeding context, running QG). For 13 projects: 4-6 hours.
With agent: 1 command. Select what you want. Wait. Done.

---

### 3. quality-loop (Iterative Quality Gate)

**Type:** loop
**Skills chained:** review -> (fix) -> review (repeat until pass)
**When to invoke:** "review this", "quality check", "is this ready to ship"
**Priority:** P1

**Pipeline:**

```
  +-------------+     +--------+     +-----------+
  | deliverable | --> | review | --> | Approver  |
  +-------------+     +--------+     +-----------+
                                          |
                                     [decision?]
                                      /    |    \
                                  APPROVED  |   SEND BACK
                                    |     REVISE    |
                                    v       |       v
                                  [ship]    v    [flag for
                                         [apply    council
                                          fixes]   rerun]
                                            |
                                            v
                                       (loop back
                                        to review)
```

**What it does:** Takes any deliverable and runs the full Quality Gate. If APPROVED, ships it. If APPROVED WITH REVISIONS, applies fixes and re-reviews. If SEND BACK, flags it for a council rerun and provides the specific feedback. The loop continues until the Approver approves or 3 iterations are reached (circuit breaker).

**Estimated savings:**
Without agent: 10-15 minutes per QG cycle (read 3 agent files, run each agent, interpret results, apply fixes manually).
With agent: 1 command. Pass/fail with automatic fix attempts.

---

### 4. iteration-engine (Council Rerun Chain)

**Type:** orchestrator
**Skills chained:** rerun-council -> review -> (customize -> run-content-multiplier -> review) -> export
**When to invoke:** "run it again", "iterate", "refine", "v4", "another pass"
**Priority:** P1

**Pipeline:**

```
  +------------------+     +--------------+     +--------+
  | previous output  | --> | rerun-council| --> | review |
  | + original brief |     +--------------+     +--------+
  +------------------+                              |
                                               [QG pass?]
                                                /       \
                                              yes        no
                                               |          |
                                          [ask: content?] (loop)
                                           /         \
                                         yes          no
                                          |            |
                                    +-----------+  +--------+
                                    | content-  |  | export |
                                    | factory   |  +--------+
                                    +-----------+
                                          |
                                          v
                                     +--------+
                                     | export |
                                     +--------+
```

**What it does:** Feeds an existing deliverable back through the full council as context. This is exactly how expert-series-v3 was created from v2. The 18 agents get both the original brief AND the previous output, producing refined takes that build on what worked. New council rounds produce an improved deliverable. QG reviews. Optionally runs the Content Multiplier on the refined output. Exports.

**Estimated savings:**
Without agent: The v2-to-v3 iteration required manually assembling the "BEST IDEAS FROM V2" section in INPUT.md, re-running all agents, etc. 60-90 minutes of orchestration.
With agent: 1 command. "Iterate on v3." The agent handles context assembly and the full pipeline.

---

### 5. parallel-agents (Fan-out Agent Runner)

**Type:** parallel-runner
**Skills chained:** 18 copywriter agents (fan-out) -> merge results
**When to invoke:** Internal only ... called by run-pipeline and rerun-council
**Priority:** P1

**Pipeline:**

```
  +----------+
  | INPUT.md |
  +----------+
       |
       v
  +---------+---------+---------+---------+---------+---------+
  |Schwartz |Abraham  |Brown    |Kennedy  |Hormozi  |Kurtz    |
  +---------+---------+---------+---------+---------+---------+
  |Bencivenga|Sugarman|Mueller  |Marshall |Buchan   |LeadGen  |
  +---------+---------+---------+---------+---------+---------+
  |Ottley   |Bilyeu  |McCarthy |Catona   |Renker   |Grossman |
  +---------+---------+---------+---------+---------+---------+
       |         |         |         |         |         |
       +----+----+----+----+----+----+----+----+----+----+
            |
            v
    +----------------+
    | 18 take.md     |
    | files written  |
    +----------------+
```

**What it does:** Runs all 18 copywriter agents in parallel batches of 6 (3 batches). Each agent reads its definition file from `agents/`, the project brief, and the Titan Genome DNA. Each produces an independent take saved to `individual-takes/{agent_key}/take.md`. This is the fan-out phase that precedes council deliberation.

**Estimated savings:**
Sequential: 18 agents x ~2-3 min each = 36-54 minutes.
Parallel (3 batches of 6): ~6-9 minutes. Savings: 30-45 minutes per pipeline run.

---

### 6. onboard-router (Smart Router)

**Type:** gate
**Skills chained:** setup -> (routes to one of: run-pipeline, run-content-multiplier, customize, review, export, rerun-council)
**When to invoke:** Any first message, "help", "what can I do", "get started"
**Priority:** P2

**Pipeline:**

```
  +-------+     +---------------+
  | setup | --> | detect intent |
  +-------+     +---------------+
                       |
          +-----+-----+-----+-----+-----+
          |     |     |     |     |     |
          v     v     v     v     v     v
       pipeline content custom review export rerun
```

**What it does:** The smart front door. Reads the project state (what files exist, what's been produced). Detects user intent from their first message. Routes to the correct skill. If the project is fresh (no takes yet), routes to run-pipeline. If the council is done but no content, suggests run-content-multiplier. If everything is done, suggests export. Handles "what is this" and "what projects exist" queries.

**Estimated savings:**
Without agent: User reads CLAUDE.md, figures out what step they are on, decides what to do next.
With agent: User says anything. Agent figures out where they are and what to do.

---

## Parallel Opportunities

| Group | Skills | Can Parallelize? | Time Savings |
|-------|--------|-------------------|-------------|
| 18 copywriter agents | parallel-agents | Yes. No shared state between agents. Each reads its own definition + shared INPUT.md (read-only). | 30-45 min per run |
| Content Multiplier projects 2-13 | run-content-multiplier (internal) | Yes, after Project 1 completes. Projects 2-13 are independent of each other. | 20-40 min per run |
| Creator + Critic QG | review (internal) | Partially. Creator runs first, Critic reads Creator output. But Critic's own analysis is independent. Run Creator, then Critic + Approver sequentially. | Minimal (QG is fast) |

---

## Cross-Model Opportunities

| Opportunity | Skills Involved | Second Model Value | Cost Justified? |
|-------------|----------------|-------------------|-----------------|
| QG adversarial review | review | A different model running the Critic agent would catch blind spots the primary model misses. | Yes, for high-value deliverables. The Critic's job is literally adversarial. |
| Council diversity | parallel-agents | Different models producing different copywriter takes would increase genuine perspective diversity. | Maybe. High cost (18 agents x model cost). Worth testing on 2-3 agents first. |

---

## Master Orchestrator Flow

This is the complete flow when someone says "new project" or "/titans":

```
USER: "new project" or "/titans"
         |
         v
    +-------+
    | setup |  "What's the offer? Who's it for?"
    +-------+
         |
         v
    +-----------+
    | add-client|  Create folders, write INPUT.md
    +-----------+
         |
         v
    +-----------------+
    | parallel-agents |  18 copywriters, 3 batches of 6
    +-----------------+
         |
         v
    +--------------+
    | run-pipeline |  Council Round 1 -> 2 -> 3
    +--------------+
         |
         v
    +--------------+
    | quality-loop |  Creator -> Critic -> Approver
    +--------------+
         |
    [APPROVED?]
     /        \
   yes         no
    |           |
    |      +---------------+
    |      | rerun-council |  (with QG feedback)
    |      +---------------+
    |           |
    |           v
    |      (loops back to quality-loop)
    |
    v
    "Do you want content pieces?"
     /              \
   yes               no
    |                 |
    v                 v
+-----------+    +--------+
| customize |    | export |
+-----------+    +--------+
    |                 |
    v                 v
+-------------------+ [GitHub URL]
| content-factory   |
+-------------------+
    |
    v
+--------+
| export |
+--------+
    |
    v
[GitHub URL + summary]
```

---

## Chaining Summary

| Chain | Skills (in order) | Type | Trigger |
|-------|-------------------|------|---------|
| Full pipeline | setup -> add-client -> parallel-agents -> run-pipeline -> quality-loop -> (customize -> content-factory) -> export | Sequential + parallel | "new project", "/titans" |
| Content only | customize -> run-content-multiplier -> review -> export | Sequential | "run content multiplier" |
| Iterate | rerun-council -> quality-loop -> (content-factory) -> export | Sequential | "iterate", "refine", "v4" |
| QG only | review (loops) | Loop | "review this", "quality gate" |
| Quick start | setup -> onboard-router -> (any skill) | Gate | First message of any session |

---

## Recommendation

Create these agents in this order:

1. **titans-orchestrator** (P0) ... the master flow. This is the product.
2. **content-factory** (P0) ... the revenue multiplier. 32 pieces from one deliverable.
3. **parallel-agents** (P1) ... the performance win. 30-45 minutes saved per pipeline run.
4. **quality-loop** (P1) ... reusable QG with auto-fix. Catches bad output before it ships.
5. **iteration-engine** (P1) ... the refinement loop. How v3 was made from v2.
6. **onboard-router** (P2) ... the smart front door. Nice to have but setup handles most of this.

---

```
REPORT
================================
Task:            Find agents for expert-series-v3
Skills analyzed: 8 proposed
Dependencies:    5 hard, 8 soft
Agents proposed: 6
  Orchestrators: 3 (titans-orchestrator, content-factory, iteration-engine)
  Parallel:      1 (parallel-agents)
  Gates:         1 (onboard-router)
  Loops:         1 (quality-loop)
  Cross-model:   0 (2 identified but not proposed as agents)
Top 3:           titans-orchestrator, content-factory, parallel-agents
Status:          DONE
================================
```
