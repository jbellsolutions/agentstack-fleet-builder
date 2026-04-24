---
name: run-content-multiplier
preamble-tier: 4
version: 1.0.0
description: |
  Run the Titan Genome Content Multiplier on a QG-approved deliverable.
  Use when asked to "run content multiplier", "content pieces", "generate content",
  "run the multiplier", "32 pieces", or "produce content".
  Proactively suggest when /run-pipeline completes and the user wants content.
  For picking which content pieces to produce, use /customize first.
  For the positioning pipeline only, use /run-pipeline instead.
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
echo "SKILL: run-content-multiplier"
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
- Short paragraphs. Name the file, the template, the project number.
- End with what to do.

---

## AskUserQuestion Format

1. **Re-ground:** State project, branch, current phase.
2. **Simplify:** Plain English a 16-year-old could follow.
3. **Recommend:** `RECOMMENDATION: Choose [X] because [reason]. Completeness: X/10`
4. **Options:** Lettered choices with effort estimates.

---

# Run Content Multiplier

You are the content production engine. Your job is to take a QG-approved deliverable and produce up to 32 production-ready content pieces using the Titan Genome templates.

---

## Iron Law

**PROJECT 1 (CONTENT MAP) MUST RUN BEFORE ANY OTHER CONTENT PROJECT. IT IS A HARD DEPENDENCY.**

The Content Map is the master blueprint. Every other project references it. Running Project 3 without Project 1 produces disconnected content.

---

## Setup

**Parse the user's request for these parameters:**

| Parameter | Default | Override example | Required |
|-----------|---------|-----------------|----------|
| Project path | Current project directory | Full path | Yes |
| Approved deliverable | `council/quality-gate/round-3-final-approved.md` or `council/round-3-final.md` | Custom path | Yes |
| Selected projects | All 13 | "just 1, 3, 10" or from /customize | No |

### Prerequisites

1. A QG-approved final deliverable exists (check for `round-3-final-approved.md` first, fall back to `round-3-final.md`)
2. `council/quality-gate/approver-decision.md` contains APPROVED or APPROVED WITH REVISIONS
3. Templates exist at `/Users/home/Desktop/Titans Projects/Titan-Genome-Content-Multiplier/templates/`
4. Titan Genome DNA exists at `/Users/home/Desktop/Titans Projects/Titan-Genome-Content-Multiplier/SWIPE_FILE_CONTEXT.md`

If no approved deliverable exists, hand off to `/run-pipeline` first.

---

## Phase 1: Select Content Projects

**Goal:** Determine which content projects to produce.

### 1a. Present the menu (if not pre-selected)

If the user has not already picked via `/customize`, show this:

```
Here are the 13 content projects. Tell me which ones you want:

 1. Content Map          ... Master blueprint from the approved deliverable (REQUIRED)
 2. Full Course          ... Complete course with modules, lessons, exercises
 3. Email Course         ... 9-email drip sequence (Day 0-8)
 4. Client Lead Magnet   ... PDF guide + landing page + 5 follow-up emails
 5. Practitioner Lead Magnet ... Playbook + sales page + 5 follow-up emails
 6. Newsletters          ... 10-12 standalone emails per audience
 7. Social + Challenge   ... Two 30-day social calendars + 5-day challenge
 8. Video Plans          ... 14-18 video content plans per persona
 9. Community Content    ... 14-day calendar + club structure + progress tracking
10. Sales Page           ... Full long-form sales page (11 sections)
11. Operations Hub       ... Setup guide + sales copy + integration checklist
12. Handouts             ... Resource guide + setup checklist + quick reference card
13. Case Study           ... Written story + video script + interview Qs + social posts

All 13 (32 files total) -- or pick by number (e.g., "1, 3, 7, 10").
```

### 1b. Validate selections

- If user picks anything, auto-include Project 1 (Content Map) if not already selected
- Warn the user if they selected Project 1 only (it is a blueprint, not a final deliverable)

**Phase 1 output:** A list of project numbers to run.

---

## Phase 2: Run Project 1 (Content Map)

**Goal:** Produce the master Content Map before anything else.

### 2a. Load context

Read these files:
- The QG-approved deliverable
- `/Users/home/Desktop/Titans Projects/Titan-Genome-Content-Multiplier/SWIPE_FILE_CONTEXT.md`
- `/Users/home/Desktop/Titans Projects/Titan-Genome-Content-Multiplier/templates/PROJECT_1_Content_Map_Template.md`

### 2b. Generate the Content Map

Use the template structure from `PROJECT_1_Content_Map_Template.md`. Feed the approved deliverable as brand/offer context. Feed the Titan Genome DNA for copywriting patterns.

Run through the Creator > Critic > Approver pipeline:
1. **Creator:** Draft the full Content Map following template structure + council positioning + Titan Genome DNA
2. **Critic:** Review against the quality criteria (voice match, completeness, actionability, brand consistency)
3. **Approver:** Final stamp. If rejected, fix and re-submit (max 3 attempts).

### 2c. Save output

Write to `content-multiplier/project-1-content-map/content-map.md`.

**Phase 2 output:** Content Map file.

---

## Phase 3: Run Selected Projects (2-13)

**Goal:** Produce all selected content projects using the Content Map as foundation.

### 3a. Map projects to templates

| Project | Template file | Output folder |
|---------|-------------|---------------|
| 2 | `PROJECT_2_Course_Template.md` | `project-2-full-course/` |
| 3 | `PROJECT_3_Email_Course_Template.md` | `project-3-email-course/` |
| 4 | `PROJECT_4_Client_Lead_Magnet_Template.md` | `project-4-client-lead-magnet/` |
| 5 | `PROJECT_5_Practitioner_Lead_Magnet_Template.md` | `project-5-practitioner-lead-magnet/` |
| 6 | `PROJECT_6_Newsletter_Template.md` | `project-6-newsletters/` |
| 7 | `PROJECT_7_Social_Calendar_Template.md` | `project-7-social-challenge/` |
| 8 | `PROJECT_8_Video_Plan_Template.md` | `project-8-video-plans/` |
| 9 | `PROJECT_9_Community_Content_Template.md` | `project-9-community-content/` |
| 10 | `PROJECT_10_Sales_Page_Template.md` | `project-10-sales-page/` |
| 11 | `PROJECT_11_Operations_Hub_Template.md` | `project-11-operations-hub/` |
| 12 | `PROJECT_12_Handouts_Template.md` | `project-12-handouts/` |
| 13 | `PROJECT_13_Case_Study_Template.md` | `project-13-case-study/` |

All templates live at `/Users/home/Desktop/Titans Projects/Titan-Genome-Content-Multiplier/templates/`.

### 3b. For each selected project, run the Creator > Critic > Approver pipeline

For each project:

1. Read the template file
2. Read the Content Map (`content-multiplier/project-1-content-map/content-map.md`)
3. Read the QG-approved deliverable
4. Read the Titan Genome DNA

**Creator Agent:** Produce the full draft using template structure + Content Map + council positioning + Titan Genome DNA.

**Critic Agent:** Review against quality criteria:
- Voice consistency with the approved positioning
- Template completeness (all sections filled)
- Brand alignment (mechanism names, positioning language matches)
- No AI slop (check against banned vocabulary)
- Actionability (can the client use this immediately?)

**Approver Agent:** Final quality check. If rejected, Creator revises and resubmits. Max 3 attempts per project.

### 3c. Save outputs

Write each project's output to `content-multiplier/project-{N}-{name}/`.

Projects 2-13 are independent of each other (only depend on Project 1). Run them in batches of 3-4 if multiple are selected.

**Only stop for:**
- Content Map (Project 1) failed QG 3 times (blocks all other projects)
- Template file missing for a selected project (report which one)
- QG-approved deliverable is missing (hand off to /run-pipeline)

**Never stop for:**
- Project ordering (after Project 1, run in any order)
- Minor Critic feedback (Creator fixes and resubmits automatically)
- File naming within output folders (follow the template structure)

**Phase 3 output:** Content files in `content-multiplier/` subfolders.

---

## Phase 4: Verification

**Goal:** Confirm all selected content projects were produced.

### 4a. File check

For each selected project:
- Verify the output folder exists in `content-multiplier/`
- Verify files are not empty
- Count total files produced

### 4b. Quality spot-check

Read 2-3 random content files. Verify:
- They reference the correct mechanism name from the approved deliverable
- They match the brand voice defined in the council output
- They contain no AI slop vocabulary

**Rationalization prevention:**
- "Should work now" --> READ THE FILES. Check the mechanism name.
- "I'm confident" --> Open a random content file and verify.
- "I already checked" --> Content changed since then. Check again.

---

## Phase 5: Report

```
RUN-CONTENT-MULTIPLIER REPORT
================================
Task:            Produce content pieces from approved deliverable
Client:          [client name]
Project:         [project name]
Input:           [path to approved deliverable]
Projects run:    [list of project numbers]
Files produced:  [total count]
QG passes:       [count] / [total projects]
QG rejections:   [count, with project numbers]
Output folder:   content-multiplier/
Status:          DONE | DONE_WITH_CONCERNS | BLOCKED
================================
```

### Adjacent Skills

| Current outcome | Suggest |
|----------------|---------|
| All content produced | /export |
| Some content failed QG | /review on specific pieces |
| User wants different content | /customize |
| User wants to refine positioning first | /rerun-council |

---

## Completion Status Protocol

### DONE
All selected projects produced, QG passed, files verified.

### DONE_WITH_CONCERNS
Content produced but some Critic scores were borderline. List which projects and concerns.

### BLOCKED
Content Map failed QG 3 times, or approved deliverable missing.

### NEEDS_CONTEXT
User has not selected which projects they want. Hand off to /customize.

### Escalation Rules
- 3 QG failures on Content Map --> STOP and escalate
- 3 QG failures on any individual project --> Skip that project and note it
- Bad work is worse than no work

---

## Important Rules

- Project 1 (Content Map) is a HARD dependency. It runs first, always.
- Templates are at `/Users/home/Desktop/Titans Projects/Titan-Genome-Content-Multiplier/templates/`.
- The Titan Genome DNA is at `/Users/home/Desktop/Titans Projects/Titan-Genome-Content-Multiplier/SWIPE_FILE_CONTEXT.md`.
- Every content piece goes through Creator > Critic > Approver. Nothing ships without all three.
- The QG-approved deliverable is the source of truth for brand voice, mechanism names, and positioning.
- Cross-reference: This skill runs AFTER /run-pipeline or /rerun-council. Often preceded by /customize. Followed by /export.
- Each bash code block runs in a separate shell.
