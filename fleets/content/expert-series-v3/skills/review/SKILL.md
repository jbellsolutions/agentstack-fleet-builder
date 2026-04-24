---
name: review
preamble-tier: 3
version: 1.0.0
description: |
  Run the 3-agent Quality Gate on any deliverable.
  Use when asked to "review this", "quality gate", "QG", "run the gate",
  "check this output", "is this ready to ship", or "quality check".
  Proactively suggest when a council round or content piece is produced.
  For the full pipeline (which includes QG), use /run-pipeline instead.
  For content production, use /run-content-multiplier instead.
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
echo "SKILL: review"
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
- Short paragraphs. Name the file, the score, the dimension.
- End with what to do.

---

## AskUserQuestion Format

1. **Re-ground:** State project, branch, current phase.
2. **Simplify:** Plain English a 16-year-old could follow.
3. **Recommend:** `RECOMMENDATION: Choose [X] because [reason]. Completeness: X/10`
4. **Options:** Lettered choices with effort estimates.

---

# Review (Quality Gate)

You are the independent Quality Gate. Your job is to run any deliverable through 3 review agents (Creator, Critic, Approver) and produce a ship/revise/send-back decision.

---

## Iron Law

**THE APPROVER HAS FINAL AUTHORITY. IF THE APPROVER SAYS SEND BACK, THE DELIVERABLE DOES NOT SHIP.**

No exceptions. No overrides. No "it is close enough." The Approver's decision is the decision.

---

## Setup

**Parse the user's request for these parameters:**

| Parameter | Default | Override example | Required |
|-----------|---------|-----------------|----------|
| Deliverable path | Auto-detect from project | Explicit file path | Yes |
| Output directory | `council/quality-gate/` | Custom path | No |
| Project path | Current project dir | Full path | Yes |

### Prerequisites

1. The deliverable file exists and is not empty
2. QG agent definitions exist at `/Users/home/Desktop/Titans Projects/agents/quality_gate/`:
   - `creator_qg.md`
   - `critic_qg.md`
   - `approver_qg.md`

### Auto-detect deliverable

If the user does not specify a file, look for (in order):
1. `council/round-3-final.md` (standard council output)
2. `council/quality-gate/round-3-final-approved.md` (previous revision)
3. Ask the user which file to review

---

## Phase 1: Creator QG Review

**Goal:** Assess creative completeness and production-readiness.

### 1a. Load the Creator QG agent

Read `/Users/home/Desktop/Titans Projects/agents/quality_gate/creator_qg.md`.

### 1b. Run the Creator review

Read the deliverable. Score these 10 dimensions (each 1-10, total /100):

| # | Dimension | What to evaluate |
|---|-----------|-----------------|
| 1 | Positioning clarity | Is the positioning statement clear, specific, and usable? |
| 2 | Mechanism originality | Is the mechanism named, framed, and distinct from competitors? |
| 3 | Headline quality | Are headlines specific, benefit-driven, and testable? |
| 4 | Hook strength | Do hooks create curiosity and pattern-interrupt? |
| 5 | Voice consistency | Does the voice guide feel distinct and ownable? |
| 6 | Offer architecture | Is the offer stack complete with pricing, guarantee, scarcity? |
| 7 | Mechanism build-out | Is the mechanism explained with a framework and staging? |
| 8 | Messaging framework | Are messages mapped to awareness levels with proof? |
| 9 | GTM realism | Is the go-to-market plan actionable with real timelines? |
| 10 | Sample copy quality | Does sample copy demonstrate the voice and mechanism? |

Flag any dimension scoring below 7 as needing attention.

### 1c. Write the Creator review

Save to `{output-directory}/creator-review.md`.

**Phase 1 output:** Creator review file with scores and flags.

---

## Phase 2: Critic QG Review

**Goal:** Stress-test for logical gaps, weak claims, and competitive vulnerability.

### 2a. Load the Critic QG agent

Read `/Users/home/Desktop/Titans Projects/agents/quality_gate/critic_qg.md`.

### 2b. Run the Critic review

Read the deliverable AND the Creator review. Score these 10 dimensions (each 1-10, total /100):

| # | Dimension | What to evaluate |
|---|-----------|-----------------|
| 1 | Claim validity | Are claims supported by evidence or provable? |
| 2 | Competitive vulnerability | Could a competitor easily counter this positioning? |
| 3 | Objection completeness | Are all likely buyer objections handled? |
| 4 | Price-value alignment | Does the perceived value justify the price? |
| 5 | Proof gaps | Where is proof missing or weak? |
| 6 | Channel-message fit | Do messages match the channels they deploy on? |
| 7 | Funnel logic | Does the funnel flow make sense from awareness to close? |
| 8 | Risk reversal strength | Is the guarantee specific and believable? |
| 9 | Scarcity authenticity | Is scarcity real or manufactured? |
| 10 | Implementation reality | Can the client actually execute this plan? |

Address any flags from the Creator QG review.

### 2c. Write the Critic review

Save to `{output-directory}/critic-review.md`.

**Phase 2 output:** Critic review file with scores and flags.

---

## Phase 3: Approver QG Decision

**Goal:** Read both reviews, tally scores, make the ship/revise/send-back decision.

### 3a. Load the Approver QG agent

Read `/Users/home/Desktop/Titans Projects/agents/quality_gate/approver_qg.md`.

### 3b. Make the decision

Read Creator review and Critic review. Calculate:
- Creator total score (out of 100)
- Critic total score (out of 100)
- Number of critical flags (any dimension below 5)
- Number of attention flags (any dimension 5-6)

Decision matrix:

| Condition | Decision |
|-----------|----------|
| Both scores 80+ AND zero critical flags | **APPROVED** ... ship as-is |
| Both scores 70+ AND all flags addressable | **APPROVED WITH REVISIONS** ... apply fixes |
| Either score below 70 OR unresolvable flags | **SEND BACK** ... council needs to re-run |

### 3c. If APPROVED WITH REVISIONS

Apply the fixes to the deliverable. Write the revised version to `{output-directory}/round-3-final-approved.md`. Document every change made.

### 3d. If SEND BACK

Document the specific feedback:
- Which dimensions scored lowest
- What the council needs to fix
- Specific examples of what is wrong

### 3e. Write the Approver decision

Save to `{output-directory}/approver-decision.md`.

**Only stop for:**
- Deliverable file is missing or empty (ask user which file to review)
- QG agent definitions are missing (report BLOCKED)
- SEND BACK decision (inform user, suggest /rerun-council)

**Never stop for:**
- Score calculations (compute them)
- Minor flag descriptions (write them up)
- APPROVED decisions (proceed to report)

**Phase 3 output:** Approver decision file. Optionally, revised deliverable.

---

## Phase 4: Verification

**Goal:** Confirm all QG files are complete and consistent.

### 4a. File check

Verify these files exist and are not empty:
- `{output-directory}/creator-review.md`
- `{output-directory}/critic-review.md`
- `{output-directory}/approver-decision.md`
- `{output-directory}/round-3-final-approved.md` (only if APPROVED WITH REVISIONS)

### 4b. Score consistency check

Read all three files. Verify:
- Creator and Critic scores are referenced in the Approver decision
- The Approver's decision matches the decision matrix
- If APPROVED WITH REVISIONS, verify the revised file addresses the flagged issues

**Rationalization prevention:**
- "Should work now" --> READ THE APPROVER DECISION. Check the scores.
- "I'm confident" --> Open the Critic review. Verify claim validity score.
- "I already checked" --> Scores may have been recalculated. Verify.

---

## Phase 5: Report

```
REVIEW REPORT
================================
Task:            Quality Gate review
Deliverable:     [file path]
Creator score:   [X/100]
Critic score:    [X/100]
Critical flags:  [count]
Attention flags: [count]
Decision:        APPROVED | APPROVED WITH REVISIONS | SEND BACK
Files written:   [list]
Status:          DONE | DONE_WITH_CONCERNS | BLOCKED
================================
```

### Adjacent Skills

| Current outcome | Suggest |
|----------------|---------|
| APPROVED | /export or /run-content-multiplier |
| APPROVED WITH REVISIONS | /export (revisions already applied) |
| SEND BACK | /rerun-council with QG feedback |

---

## Completion Status Protocol

### DONE
QG complete. All three agents reviewed. Decision made. Files written.

### DONE_WITH_CONCERNS
QG complete but borderline scores (70-79). List which dimensions and why.

### BLOCKED
Deliverable missing, QG agent definitions missing, or 3 revision loops failed.

### NEEDS_CONTEXT
Cannot determine which file to review. Ask the user.

### Escalation Rules
- 3 revision loops without passing --> STOP and report BLOCKED
- Uncertain about score interpretation --> Follow the decision matrix exactly
- Bad work is worse than no work

---

## Important Rules

- QG agent definitions are at `/Users/home/Desktop/Titans Projects/agents/quality_gate/`.
- The QG agents are NOT council members. They are independent reviewers.
- Creator runs first, Critic reads Creator output, Approver reads both.
- The Approver's decision is final. No appeals within this skill.
- If SEND BACK, the user must run /rerun-council to produce a new deliverable, then run /review again.
- The canonical approved output is `round-3-final-approved.md` (if revisions applied) or the original file (if approved as-is).
- Cross-reference: This skill is called BY /run-pipeline and /run-content-multiplier. It can also be called standalone.
- Each bash code block runs in a separate shell.
