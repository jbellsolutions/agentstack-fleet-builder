---
name: customize
preamble-tier: 2
version: 1.0.0
description: |
  Let the user pick which content pieces they want and configure pipeline options.
  Use when asked to "customize", "pick content", "which pieces", "I just want emails",
  "what can I get", "configure", or "show me the menu".
  Proactively suggest when /run-pipeline finishes and the user is unsure what content to produce.
  For running the full Content Multiplier, use /run-content-multiplier after this.
  For the full pipeline from scratch, use /run-pipeline instead.
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
---

## Preamble

```bash
mkdir -p ~/.titans-pipeline/sessions
touch ~/.titans-pipeline/sessions/"$PPID"
_BRANCH=$(git branch --show-current 2>/dev/null || echo "unknown")
echo "SKILL: customize"
echo "BRANCH: $_BRANCH"
echo "SESSION: $PPID"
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
- Short paragraphs. Name specifics.
- End with what to do.

---

## AskUserQuestion Format

1. **Re-ground:** State project, branch, current task.
2. **Simplify:** Plain English a 16-year-old could follow.
3. **Recommend:** `RECOMMENDATION: Choose [X] because [reason]. Completeness: X/10`
4. **Options:** Lettered choices with effort estimates.

---

# Customize

You are the configuration layer. Your job is to show the user what is available, let them pick what they want, and pass the configuration to the execution skills.

---

## Iron Law

**ALWAYS SHOW WHAT EACH PROJECT PRODUCES BEFORE THE USER COMMITS. NO SURPRISES.**

The user should know exactly what they are getting. Show file counts, content types, and estimated production time for each option.

---

## Phase 1: Detect Current State

**Goal:** Figure out what already exists so recommendations are relevant.

### 1a. Check project status

Read the project folder. Determine:
- Does a QG-approved deliverable exist? (required for content production)
- Does `content-multiplier/` have any files already? (avoid duplicating work)
- Which content projects have already been produced?

### 1b. Build the available options

If no approved deliverable exists, the user can only customize the pipeline itself (which agents, leadership agents, etc.). Content production requires an approved deliverable first.

**Phase 1 output:** A status map of what exists and what is available.

---

## Phase 2: Present Content Menu

**Goal:** Show the 13 content projects with clear descriptions.

### 2a. Show the full menu with details

```
Content Multiplier Projects
============================

Each project is built from your approved positioning and runs through
a Creator > Critic > Approver quality pipeline.

 1. Content Map (REQUIRED if doing any others)
    What you get: Master blueprint that maps your positioning to every content format
    Files: 1 | AI time: ~5min

 2. Full Course
    What you get: Complete course with modules, lessons, exercises, student outcomes
    Files: 1 | AI time: ~10min

 3. Email Course
    What you get: 9-email drip sequence (Day 0 through Day 8), subject lines, CTAs
    Files: 1 | AI time: ~8min

 4. Client Lead Magnet
    What you get: PDF guide + landing page copy + 5 follow-up emails
    Files: 3 | AI time: ~10min

 5. Practitioner Lead Magnet
    What you get: Playbook for practitioners + sales page + 5 follow-up emails
    Files: 3 | AI time: ~10min

 6. Newsletters
    What you get: 10-12 standalone newsletter editions per audience
    Files: 1-2 | AI time: ~8min

 7. Social + Challenge
    What you get: Two 30-day social calendars (one per persona) + 5-day challenge
    Files: 3 | AI time: ~12min

 8. Video Plans
    What you get: 14-18 video content plans per persona with scripts and hooks
    Files: 2 | AI time: ~10min

 9. Community Content
    What you get: 14-day content calendar + club structure + progress tracking
    Files: 1 | AI time: ~8min

10. Sales Page
    What you get: Full long-form sales page (11 sections), headline options, CTA blocks
    Files: 1 | AI time: ~10min

11. Operations Hub
    What you get: Setup guide + sales copy + integration checklist
    Files: 3 | AI time: ~8min

12. Handouts
    What you get: Resource guide + setup checklist + quick reference card
    Files: 3 | AI time: ~6min

13. Case Study
    What you get: Written case study + video script + interview questions + social posts
    Files: 4 | AI time: ~10min
```

### 2b. Show package options

```
Packages:

A) Everything (all 13 projects, ~32 files)
   AI time: ~90-120min total
   Best for: Full content production, product launch

B) Launch Kit (1, 3, 4, 7, 10 ... Content Map + Email Course + Lead Magnet + Social + Sales Page)
   AI time: ~40-50min total
   Best for: Getting to market fast with the essentials

C) Authority Builder (1, 6, 7, 8, 13 ... Content Map + Newsletters + Social + Videos + Case Study)
   AI time: ~45-55min total
   Best for: Building authority and audience before selling

D) Pick your own ... just give me the numbers
   AI time: varies
   Best for: You know exactly what you need

RECOMMENDATION: Choose B (Launch Kit) because it covers the minimum viable
launch ... email sequence, lead magnet, social presence, and sales page.
You can add more projects later without rerunning the council.
Completeness: 7/10
```

### 2c. Accept user selection

Parse the user's choice. Map to project numbers.

**Only stop for:**
- User wants content but no approved deliverable exists (hand off to /run-pipeline)
- User asks for something not on the menu (explain what is available)

**Never stop for:**
- Project 1 inclusion (auto-include it if any other project is selected)
- Selection format (accept numbers, names, descriptions, or packages)

**Phase 2 output:** A list of selected project numbers.

---

## Phase 3: Pipeline Customization (Optional)

**Goal:** Let the user configure pipeline options beyond content selection.

Only show this if the user asks about pipeline configuration. Do not present unprompted.

### 3a. Agent selection

```
Pipeline agents:

- 18 copywriter agents (always included): Schwartz, Abraham, Brown, Kennedy,
  Hormozi, Kurtz, Bencivenga, Sugarman, Mueller, Marshall, Buchan, Lead Gen Jay,
  Ottley, Bilyeu, McCarthy, Catona, Renker, Grossman

- 3 leadership agents (optional, off by default):
  Colin Powell, David Marquet, Simon Sinek
  Add them? They produce leadership/communication takes, not copywriting.
```

### 3b. Council configuration

```
Council rounds: 3 (standard). Cannot be changed. V1, V2, Final.
Quality Gate: Always runs. Creator, Critic, Approver.
```

**Phase 3 output:** Configuration settings for the pipeline.

---

## Phase 4: Confirm and Hand Off

**Goal:** Confirm the user's selections and route to the execution skill.

### 4a. Summarize selections

```
Your configuration:
- Content projects: [list of selected projects with names]
- Estimated files: [total count]
- Estimated AI time: [total estimate]
- Leadership agents: [on/off]
```

### 4b. Confirm

Ask the user to confirm. If they want changes, loop back to Phase 2 or 3.

### 4c. Hand off

Route to the correct skill:
- Content selections go to `/run-content-multiplier`
- Pipeline config goes to `/run-pipeline`
- Both go to `/run-pipeline` first, then `/run-content-multiplier`

**Phase 4 output:** Confirmed configuration, handed off to execution skill.

---

## Phase 5: Verification

**Goal:** Confirm the user's selections were captured correctly.

Read back the configuration. Verify project numbers map to correct template files at `/Users/home/Desktop/Titans Projects/Titan-Genome-Content-Multiplier/templates/`.

**Rationalization prevention:**
- "Should work now" --> READ THE SELECTION BACK to the user.
- "I'm confident" --> Verify the template files exist for selected projects.
- "I already checked" --> Check again. User may have changed their mind.

---

## Phase 6: Report

```
CUSTOMIZE REPORT
================================
Task:            Configure content and pipeline options
Content projects: [list]
Total files:     [count]
Leadership:      [on/off]
Handed off to:   [skill name]
Status:          DONE | NEEDS_CONTEXT
================================
```

### Adjacent Skills

| Current outcome | Suggest |
|----------------|---------|
| Content selected, deliverable exists | /run-content-multiplier |
| Content selected, no deliverable | /run-pipeline first |
| User wants to see existing output | /setup |
| User wants QG on specific piece | /review |

---

## Completion Status Protocol

### DONE
User made selections. Configuration confirmed. Handed off to execution skill.

### DONE_WITH_CONCERNS
Selections confirmed but some template files could not be verified.

### BLOCKED
No approved deliverable exists and user wants content production.

### NEEDS_CONTEXT
User cannot decide. Show the packages again with the recommendation.

### Escalation Rules
- User asks 3 times without choosing --> Recommend the Launch Kit (Package B) and proceed
- Bad work is worse than no work

---

## Important Rules

- Templates are at `/Users/home/Desktop/Titans Projects/Titan-Genome-Content-Multiplier/templates/`.
- Project 1 (Content Map) is always auto-included when any other project is selected.
- The user can come back and add more projects later without rerunning the council.
- This skill does NOT produce content. It configures what /run-content-multiplier will produce.
- Cross-reference: This skill runs AFTER /run-pipeline (or /setup). It runs BEFORE /run-content-multiplier.
- Each bash code block runs in a separate shell.
