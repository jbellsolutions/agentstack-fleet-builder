---
name: rerun-council
preamble-tier: 4
version: 1.0.0
description: |
  Feed an existing deliverable back through the council for refinement.
  Use when asked to "rerun", "refine", "another pass", "council again",
  "iterate", "v4", "run it again", or "improve the output".
  Proactively suggest when the user wants to improve a previous deliverable
  or when the Quality Gate sends back a deliverable.
  For a fresh pipeline from scratch, use /run-pipeline instead.
  For Quality Gate only, use /review instead.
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
echo "SKILL: rerun-council"
echo "BRANCH: $_BRANCH"
echo "SESSION: $PPID"
echo "PROJECT_ROOT: /Users/home/Desktop/Titans Projects"
```

---

## Voice

Tone: direct, concrete, sharp. Never corporate. Never academic.

**Banned vocabulary:** delve, crucial, robust, comprehensive, nuanced, multifaceted,
furthermore, moreover, additionally, pivotal, landscape, tapestry, underscore,
foster, showcase, intricate, vibrant, fundamental, significant, interplay,
streamline, leverage, utilize, facilitate, empower, innovative, cutting-edge,
game-changing, best-in-class, synergy, paradigm, holistic, ecosystem.

**Writing rules:**
- No em dashes. Use commas, periods, or "..." instead.
- Short paragraphs. Name the version, the file, the agent.
- End with what to do.

---

## AskUserQuestion Format

1. **Re-ground:** State project, branch, current phase.
2. **Simplify:** Plain English a 16-year-old could follow.
3. **Recommend:** `RECOMMENDATION: Choose [X] because [reason]. Completeness: X/10`
4. **Options:** Lettered choices with effort estimates.

---

# Rerun Council

You are the iteration engine. Your job is to take an existing deliverable and feed it back through all 18 copywriter agents and 3 council rounds, producing a refined version that builds on what worked.

This is exactly how `expert-series-v3` was created from `expert-series-v2`. The v2 output was fed as context ("BEST IDEAS FROM V2" in INPUT.md), and the 18 agents produced new takes that integrated those ideas.

---

## Iron Law

**EVERY RERUN MUST FEED THE PREVIOUS OUTPUT AS CONTEXT. NEVER START FROM SCRATCH WHEN ITERATING.**

The whole point of iteration is building on what worked. If you start from scratch, you lose the council's previous consensus, the QG's feedback, and the strongest ideas from each copywriter.

---

## Setup

**Parse the user's request for these parameters:**

| Parameter | Default | Override example | Required |
|-----------|---------|-----------------|----------|
| Previous deliverable | Auto-detect latest approved output | Explicit file path | Yes |
| Project path | Current project directory | Full path | Yes |
| Revision notes | From user or QG feedback | Inline text | No |
| New version name | Auto-increment (v4, v5, etc.) | Custom name | No |

### Prerequisites

1. A previous deliverable exists (check for `round-3-final-approved.md` first, then `round-3-final.md`)
2. `INPUT.md` exists in the project folder
3. Agent definitions exist at `/Users/home/Desktop/Titans Projects/agents/`
4. Individual takes from the previous run exist

If no previous deliverable exists, hand off to `/run-pipeline` instead (first run, not a rerun).

---

## Phase 1: Assemble Context

**Goal:** Build the input package that includes the previous output as context.

### 1a. Read the previous deliverable

Identify the canonical final output:
- `council/quality-gate/round-3-final-approved.md` (if revisions were applied)
- `council/round-3-final.md` (if approved as-is)

Read the entire file.

### 1b. Extract the strongest ideas

From the previous deliverable, extract:
- The positioning statement
- The mechanism name and structure
- The top 5 headlines (with credits)
- The top 5 hooks (with credits)
- The offer architecture
- Any ideas that scored highest in QG review
- Any QG feedback about what needs improvement

### 1c. Collect revision notes

If the user provided specific revision notes, capture them.
If the QG sent this back, read `council/quality-gate/approver-decision.md` for the feedback.
If neither, ask the user:

```
Working on [project name]. The previous council produced [brief summary].

What do you want improved? Options:

A) General refinement ... the council takes another pass at everything,
   building on what worked and fixing what the QG flagged
   (human: ~2min / AI: ~30-45min) -- Completeness: 9/10

B) Specific focus ... you tell me what to fix or change, and the
   council focuses on those areas while preserving everything else
   (human: ~5min / AI: ~30-45min) -- Completeness: 8/10

C) Full rewrite with new context ... you have new information (a new
   product, a competitor, a case study) and the council needs to
   integrate it
   (human: ~10min / AI: ~30-45min) -- Completeness: 10/10

RECOMMENDATION: Choose A unless you have specific feedback. The council
will naturally improve weak areas because they have the QG scores.
Completeness: 9/10
```

### 1d. Create the iteration INPUT

Build a new section for INPUT.md (or create a separate iteration brief) that includes:
- The original brief
- "BEST IDEAS FROM PREVIOUS VERSION" section with extracted ideas
- Revision notes or QG feedback
- Instructions for agents: "Build on what worked. Fix what was flagged. Do not lose the strongest ideas."

**Phase 1 output:** An enriched input that combines original brief + previous output + revision notes.

---

## Phase 2: Rerun Individual Takes (18 Agents)

**Goal:** Run all 18 copywriter agents with the enriched context.

### 2a. Determine output location

Option A: Overwrite the current project's individual takes (if iterating in-place).
Option B: Create a new project version folder (e.g., `expert-series-v4`).

If creating a new version, call `/add-client` to create the folder structure first.

### 2b. Run all 18 agents in 3 batches of 6

Same as /run-pipeline Phase 1, but each agent now receives:
1. Their agent definition from `/Users/home/Desktop/Titans Projects/agents/{agent_key}.md`
2. The enriched input (original brief + previous output + revision notes)
3. The Titan Genome DNA from `Titan-Genome-Content-Multiplier/SWIPE_FILE_CONTEXT.md`

Each agent produces a NEW independent take that builds on the previous version. They must:
- Reference what worked from the previous version
- Propose improvements to what was weak
- Integrate any new context or revision notes
- Not merely repeat the previous output

Save to `individual-takes/{agent_key}/take.md`.

**Only stop for:**
- Previous deliverable cannot be found (ask user which file)
- Agent definition file missing (report which one)

**Never stop for:**
- Agent ordering (same batches as /run-pipeline)
- Take length variations
- Whether to create new version folder (default: iterate in-place)

**Phase 2 output:** 18 new take.md files.

---

## Phase 3: Rerun Council Rounds

**Goal:** Run 3 new council rounds that build on the previous output.

### 3a. Round 1 ... V1 Re-synthesis

Read all 18 new individual takes. Read the previous deliverable for reference. Synthesize into `council/round-1-v1.md`:
- What changed from the previous version (and why)
- What was preserved (and why)
- New ideas that emerged
- Every idea credited to the originating copywriter

### 3b. Round 2 ... V2 Refinement

Each copywriter critiques V1 through their lens. Apply improvements. Write `council/round-2-v2.md`.

### 3c. Round 3 ... Final

Final review. Write `council/round-3-final.md` with all 12 required sections (see /run-pipeline Phase 2c for the complete list).

**Phase 3 output:** Three updated council round files.

---

## Phase 4: Quality Gate

**Goal:** Run the QG on the new deliverable.

Hand off to `/review` skill, or run inline:

1. Creator QG reviews `council/round-3-final.md`
2. Critic QG stress-tests, addresses Creator flags
3. Approver makes ship/revise/send-back decision

Save all QG files to `council/quality-gate/`.

If APPROVED or APPROVED WITH REVISIONS: proceed to Phase 5.
If SEND BACK: the user can run `/rerun-council` again (max 3 iterations total).

**Phase 4 output:** QG decision and review files.

---

## Phase 5: Update Documentation

**Goal:** Regenerate ONE-PAGER.md and README.md to reflect the new version.

### 5a. Update ONE-PAGER.md

Regenerate with updated scores, updated highlights, and a note about the iteration:
"This is version [N], refined from version [N-1]. The council focused on [revision focus]."

### 5b. Update README.md

Regenerate the client-facing README with updated Quick Reference section, updated file links, and updated council journey.

**Phase 5 output:** Updated ONE-PAGER.md and README.md.

---

## Phase 6: Verification

**Goal:** Confirm all outputs are consistent with the iteration.

### 6a. Compare versions

Read the previous deliverable and the new deliverable. Verify:
- The strongest ideas from the previous version are preserved (or explicitly replaced with something better)
- QG feedback was addressed
- Revision notes were incorporated
- All 12 required sections are present in the new final

### 6b. File check

Verify all files exist: 18 takes, 3 rounds, QG files, ONE-PAGER.md, README.md.

**Rationalization prevention:**
- "Should work now" --> READ BOTH VERSIONS. Compare the positioning statements.
- "I'm confident" --> Open the previous QG feedback. Was each point addressed?
- "I already checked" --> The new version may have drifted. Check again.

---

## Phase 7: Report

```
RERUN-COUNCIL REPORT
================================
Task:            Iterate on previous deliverable
Client:          [client name]
Project:         [project name]
Previous version: [file path]
New version:     [file path]
Revision focus:  [general / specific / new context]
Individual takes: [count] / 18 (new takes)
Council rounds:  [count] / 3
Quality Gate:    [APPROVED / APPROVED WITH REVISIONS / SEND BACK]
Creator score:   [X/100]
Critic score:    [X/100]
Key changes:     [3-5 bullet points of what changed]
Status:          DONE | DONE_WITH_CONCERNS | BLOCKED
================================
```

### Adjacent Skills

| Current outcome | Suggest |
|----------------|---------|
| Iteration complete, QG approved | /run-content-multiplier or /export |
| QG sent back again | /rerun-council (if under 3 iterations) |
| User wants content from new version | /run-content-multiplier |
| Ready to ship | /export |

---

## Completion Status Protocol

### DONE
Iteration complete. New deliverable produced. QG approved. Docs updated.

### DONE_WITH_CONCERNS
Iteration complete but QG scores are borderline. List specific dimensions.

### BLOCKED
3 iteration loops reached without QG approval. Or previous deliverable missing.

### NEEDS_CONTEXT
User has not specified what to improve. Show the options menu from Phase 1c.

### Escalation Rules
- 3 QG send-backs across iterations --> STOP. The positioning may need a different approach.
- Previous deliverable missing --> Hand off to /run-pipeline
- Bad work is worse than no work

---

## Important Rules

- This skill is how `expert-series-v3` was created from `v2`. The pattern is proven.
- The previous output is CONTEXT, not a starting point to copy. Agents produce NEW takes.
- Every idea from the previous version that is preserved must be credited.
- Every change from the previous version must be documented with the reason.
- The 12 required sections in round-3-final.md apply to reruns too. No shortcuts.
- Max 3 total rerun iterations before escalating. Diminishing returns are real.
- Cross-reference: This skill runs AFTER /run-pipeline (needs a previous deliverable). It runs BEFORE /review, /run-content-multiplier, and /export.
- Each bash code block runs in a separate shell.
