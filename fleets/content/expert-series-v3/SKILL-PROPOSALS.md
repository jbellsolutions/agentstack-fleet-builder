# Skill Proposals: Expert Series v3

**Project:** JBell Solutions / Expert Series v3
**Date:** March 27, 2026
**Branch:** main
**Project type:** Content pipeline (agent-orchestrated copywriting system)
**Existing skills:** 0 project-level skills. The parent repo has `CLAUDE.md` pipeline instructions but no SKILL.md files.

---

## Project Summary

Expert Series v3 is a completed Titans Council output for JBell Solutions. It contains 18 individual copywriter takes, 3 council rounds, a Quality Gate with approval, and a client-facing README. The deliverable defines a two-product architecture (The Expert Series + The Genius Tap + Expert Mode) with a Four-Engine Method mechanism. The Content Multiplier has not been run yet (the `content-multiplier/` folder is empty).

The goal: make this project plug-and-play so anyone can run it ... not just the person who built it. That means skills for onboarding, pipeline execution, content generation, and export.

---

## Workflow Stage Coverage

| # | Stage | Status | Notes |
|---|-------|--------|-------|
| 1 | Onboarding / Setup | MISSING | No guided setup. New user has to read CLAUDE.md (400+ lines) and figure it out. |
| 2 | Brief Collection | PARTIAL | INPUT.md exists but no interactive brief collector. |
| 3 | Pipeline Execution | MISSING | Pipeline steps are described in CLAUDE.md but not wrapped in a runnable skill. |
| 4 | Content Production | MISSING | Content Multiplier folder exists but is empty. No skill to run it. |
| 5 | Quality Gate | PARTIAL | QG files exist for this project but no reusable skill to run QG on demand. |
| 6 | Customization | MISSING | No way to pick which content pieces you want without reading the docs. |
| 7 | Export / Publish | MISSING | No skill for packaging to GitHub repo. Manual git commands required. |
| 8 | Client Management | MISSING | No skill for setting up new client folders. |
| 9 | Re-run / Iteration | MISSING | No skill to feed output back through the council for refinement. |

**Coverage:** 0 covered, 2 partial, 7 missing.

---

## Proposed Skills

### 1. setup

- **Description:** Walk a new user through the project step by step. Trigger: "setup", "onboard", "get started", "walk me through this", "how does this work", "new here"
- **What it does:** Reads the project state (what files exist, what's been produced, what's pending). Presents a plain-English summary of the project, the products defined, and the current status. Asks the user what they want to do next and routes them to the right skill. If no project exists yet, walks them through creating one.
- **Workflow stage:** Onboarding / Setup
- **Priority:** P0 (Impact: 10/10, Effort: 3/10, Ratio: 3.3)
- **Complexity:** simple
- **Iron Law:** Never assume the user knows what the Titans Council is. Explain it in one sentence, then move on.
- **Evidence:** `CLAUDE.md` is 400+ lines of pipeline instructions. A new user opening this project sees `README.md`, `ONE-PAGER.md`, `INPUT.md`, `council/`, `individual-takes/`, and `content-multiplier/` with no guidance on what to do. The README is client-facing, not operator-facing.

---

### 2. run-pipeline

- **Description:** Execute the full Titans Council pipeline from brief to deliverable. Trigger: "run pipeline", "new project", "run the council", "start a project", "/titans", "I have an offer"
- **What it does:** Collects the brief (interactively or from a provided INPUT.md). Creates the project folder structure. Runs all 18 copywriter agents in parallel batches. Runs 3 council rounds. Runs the 3-agent Quality Gate. Generates ONE-PAGER.md and README.md. The full pipeline described in CLAUDE.md Steps 1-7, wrapped in a single command.
- **Workflow stage:** Pipeline Execution
- **Priority:** P0 (Impact: 10/10, Effort: 8/10, Ratio: 1.25)
- **Complexity:** complex
- **Iron Law:** Never skip the individual takes phase. Every council round must cite which copywriter originated each idea.
- **Evidence:** `CLAUDE.md` Steps 1-7 describe a 7-step pipeline that currently requires manual execution. The `agents/` directory contains 18 agent definition files + 3 QG agents + 3 leadership agents. The `individual-takes/` folder shows the expected output structure (18 subfolders with `take.md` files). No automation exists to run this end-to-end.

---

### 3. run-content-multiplier

- **Description:** Run the Content Multiplier on an approved deliverable. Trigger: "run content multiplier", "content pieces", "generate content", "run the multiplier", "32 pieces"
- **What it does:** Reads the QG-approved final deliverable. Presents the 13 content project menu. Runs selected projects through the Creator > Critic > Approver pipeline using templates from `Titan-Genome-Content-Multiplier/templates/`. Saves outputs to `content-multiplier/`. Project 1 (Content Map) runs first as a hard dependency if other projects are selected.
- **Workflow stage:** Content Production
- **Priority:** P0 (Impact: 9/10, Effort: 7/10, Ratio: 1.29)
- **Complexity:** complex
- **Iron Law:** Project 1 (Content Map) must run before any other content project. It is a hard dependency.
- **Evidence:** `content-multiplier/` folder exists but is empty. 13 templates exist at `Titan-Genome-Content-Multiplier/templates/PROJECT_{N}_*.md`. `CLAUDE.md` Step 5B describes the full Content Multiplier flow including the 13-project menu, the Creator > Critic > Approver pipeline, and the dependency on Project 1. None of this is automated.

---

### 4. customize

- **Description:** Let the user pick which content pieces they want and configure project options. Trigger: "customize", "pick content", "which pieces", "I just want emails", "what can I get"
- **What it does:** Shows the 13 content project menu with plain-English descriptions of each. Lets the user pick by number, by description, or by need ("I need emails and a sales page"). Maps selections to the correct templates. Passes the configuration to `run-content-multiplier`. Also handles pipeline customization: which agents to include, whether to run leadership agents, how many council rounds.
- **Workflow stage:** Customization
- **Priority:** P1 (Impact: 7/10, Effort: 3/10, Ratio: 2.3)
- **Complexity:** simple
- **Iron Law:** Always show what each project produces before the user commits. No surprises.
- **Evidence:** `CLAUDE.md` Step 5B contains the 13-project menu but it is buried in a 400-line doc. The menu includes descriptions like "Full Course," "Email Course," "Social + Challenge" that need plain-English expansion for non-technical users. The user instruction says "It asks what content they need" ... this skill is how that happens.

---

### 5. review

- **Description:** Run the 3-agent Quality Gate on any deliverable. Trigger: "review this", "quality gate", "QG", "run the gate", "check this output"
- **What it does:** Takes any deliverable file (council round, content piece, or arbitrary markdown). Runs it through Creator QG (creative completeness, 10-point score), Critic QG (adversarial stress test, 10-point score), and Approver QG (ship/revise/send-back decision). Saves reviews to the appropriate `quality-gate/` subfolder. If the Approver says SEND BACK, flags it and explains what needs fixing.
- **Workflow stage:** Quality Gate
- **Priority:** P1 (Impact: 8/10, Effort: 5/10, Ratio: 1.6)
- **Complexity:** medium
- **Iron Law:** The Approver has final authority. If the Approver says SEND BACK, the deliverable does not ship.
- **Evidence:** `agents/quality_gate/` contains 3 agent definitions (`creator_qg.md`, `critic_qg.md`, `approver_qg.md`). `council/quality-gate/` contains the output from this project's QG run (4 files including `round-3-final-approved.md`). The QG is described in CLAUDE.md Step 5 but is not a standalone reusable skill.

---

### 6. export

- **Description:** Package everything for the client and publish to GitHub. Trigger: "export", "publish", "package", "push to github", "share with client", "create repo"
- **What it does:** Creates a private GitHub repo named `titans-{client}-{project}`. Initializes git, adds all files, commits, pushes. Generates the repo URL. Asks for confirmation before pushing. Optionally generates a shareable link or downloads a zip.
- **Workflow stage:** Export / Publish
- **Priority:** P1 (Impact: 6/10, Effort: 2/10, Ratio: 3.0)
- **Complexity:** simple
- **Iron Law:** Always ask for confirmation before pushing to GitHub. Never push without explicit user approval.
- **Evidence:** `CLAUDE.md` Step 8 describes the exact git + gh commands needed. The project already has a `.git` directory (initialized). The repo naming convention is defined: `titans-{client}-{project}`. This is 4-5 commands that should be a single skill.

---

### 7. add-client

- **Description:** Set up a new client folder with the correct structure. Trigger: "new client", "add client", "set up a client"
- **What it does:** Asks for client name (converts to kebab-case). Creates `projects/{client-name}/`. Asks for project name. Creates the full project folder structure: `source/`, `council/`, `council/quality-gate/`, `individual-takes/{agent_key}/` for all 18 agents, `content-multiplier/`. Writes a blank INPUT.md from the template.
- **Workflow stage:** Client Management
- **Priority:** P2 (Impact: 4/10, Effort: 2/10, Ratio: 2.0)
- **Complexity:** simple
- **Iron Law:** Client names are kebab-case. Project names are kebab-case. No exceptions.
- **Evidence:** `projects/` contains `jbell-solutions/` with 3 sub-projects (`expert-series-v2`, `expert-series-v3`, `titans-sells-itself`). `NEW_PROJECT_TEMPLATE.md` exists at the repo root as a template for INPUT.md. The folder structure is defined in CLAUDE.md but requires manual creation of 20+ directories.

---

### 8. rerun-council

- **Description:** Feed output back through the council for refinement. Trigger: "rerun", "refine", "another pass", "council again", "iterate"
- **What it does:** Takes an existing deliverable (round-3-final.md or round-3-final-approved.md) and feeds it back through the 18 copywriter agents as context, along with the original INPUT.md. Produces new individual takes that build on the previous output. Runs 3 new council rounds. Runs a new Quality Gate. Versions the output (v4, v5, etc.). This is how expert-series-v3 was created from v2.
- **Workflow stage:** Re-run / Iteration
- **Priority:** P2 (Impact: 7/10, Effort: 6/10, Ratio: 1.17)
- **Complexity:** medium
- **Iron Law:** Every rerun must feed the previous output as context. Never start from scratch when iterating.
- **Evidence:** The project itself is v3 ... it was created by rerunning v2 output. `INPUT.md` line 6 says "This is the THIRD iteration." Lines 120-157 contain "BEST IDEAS FROM V2" which were fed as context. This iteration pattern is not codified as a skill.

---

## Priority Summary

| Priority | Skills | Total |
|----------|--------|-------|
| P0 | setup, run-pipeline, run-content-multiplier | 3 |
| P1 | customize, review, export | 3 |
| P2 | add-client, rerun-council | 2 |

**Top 3 by impact:** setup (10), run-pipeline (10), run-content-multiplier (9)
**Top 3 by ratio:** setup (3.3), export (3.0), customize (2.3)

---

## Recommendation

Start with the P0 skills: `setup`, `run-pipeline`, and `run-content-multiplier`. These three make the project self-running.

- `setup` is the front door. Without it, a new user is lost.
- `run-pipeline` is the core engine. Without it, the pipeline requires manual orchestration of 18 agents + 3 rounds + QG.
- `run-content-multiplier` is the payoff. The Content Multiplier is the revenue multiplier ... 32 content pieces from one approved deliverable.

Then add `customize` and `export` (P1) to make it smooth. `review` (P1) makes the QG reusable outside the pipeline. `add-client` and `rerun-council` (P2) handle edge cases.

---

```
REPORT
================================
Task:            Find skills for expert-series-v3
Project type:    Content pipeline (agent-orchestrated copywriting)
Stages checked:  9 (7 universal + 2 domain-specific)
Coverage:        0 covered, 2 partial, 7 missing
Skills proposed: 8 (P0: 3, P1: 3, P2: 2)
Top 3:           setup, run-pipeline, run-content-multiplier
Status:          DONE
================================
```
