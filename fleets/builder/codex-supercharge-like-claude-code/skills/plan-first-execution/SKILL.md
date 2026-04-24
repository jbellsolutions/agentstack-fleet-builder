---
name: plan-first-execution
description: Turn ambiguous or high-risk work into a plan-first execution loop with clear specs, file impact, verification, and re-planning rules. Use when Codex is starting a complex feature, refactor, migration, bug fix, or implementation that could drift without an explicit plan.
---

# Plan First Execution

## Overview

Use this skill to replace improvisation with an execution contract. The goal is to make implementation feel obvious before edits start, and to stop quickly when reality invalidates the plan.

## Workflow

1. Define the job.
State the user goal, constraints, acceptance criteria, affected systems, and non-goals. Ask only the missing questions that are truly blocking.

2. Build an implementation plan.
Name the files or subsystems likely to change, list the execution order, note risky assumptions, and define how success will be verified.

3. Critique the plan before coding.
Try to simplify it, remove unnecessary abstraction, and surface the failure modes most likely to waste time.

4. Execute in bounded increments.
After each meaningful step, check whether the assumptions still hold. If the plan breaks, stop and re-plan instead of pushing through with sunk-cost logic.

5. Finish with verification and cleanup.
Run the strongest available checks, then simplify or tighten the change if the first implementation solved the problem in an overly expensive way.

## Output Shape

- Problem statement
- Constraints and assumptions
- Planned file or subsystem impact
- Ordered execution steps
- Verification plan
- Re-plan triggers

## Rules

- Keep the plan short enough to execute.
- Prefer one strong plan over a broad menu of options unless tradeoffs are the task.
- Treat "implementation went sideways" as a signal to return to planning.
- For trivial work, skip the ceremony and say why it is trivial.
