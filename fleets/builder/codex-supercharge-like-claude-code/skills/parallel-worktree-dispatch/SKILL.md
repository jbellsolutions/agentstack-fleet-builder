---
name: parallel-worktree-dispatch
description: Split large work safely across worktrees, branches, sessions, or explicitly user-authorized sub-agents. Use when Codex is handling migrations, broad refactors, PR shepherding, or batch changes that need isolation, disjoint ownership, and planned integration.
---

# Parallel Worktree Dispatch

## Overview

Use this skill to turn parallelism into an engineering decision instead of a hope. The goal is to reduce contention, preserve verification, and keep each workstream small enough to trust.

Read [dispatch-checklist.md](references/dispatch-checklist.md) when you need a decomposition checklist or a workstream contract.

## Workflow

1. Decide whether parallelism is justified.
Use it only when the task is large enough, the write sets can be separated, and the integration cost will not erase the gains.

2. Partition by ownership, not by enthusiasm.
Split the work into disjoint file sets or subsystem boundaries. If two tracks need to edit the same hot files, they are not independent enough yet.

3. Choose the isolation model.
Use separate worktrees or branches for concurrent code changes. Reuse one working copy when the task is serial or read-only.

4. Respect Codex's delegation rules.
Only use sub-agents when the user explicitly asks for delegation or parallel agent work. Otherwise, keep the dispatch plan conceptual or implement it with worktrees and serial integration.

5. Define per-track exit criteria.
Each track needs its task, owned files, verification commands, and handoff format before work begins.

6. Integrate in a planned order.
Merge the lowest-risk or foundational changes first. Re-run verification after each integration point.

## Output Requirements

- Justification for using or not using parallelism
- Proposed workstreams and ownership boundaries
- Isolation method for each track
- Verification per track
- Integration order
- Cleanup plan for finished worktrees or stale branches
