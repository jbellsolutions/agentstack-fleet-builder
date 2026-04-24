---
name: project-memory-ratchet
description: Build or refine persistent project memory such as CODEX.md, CLAUDE.md, AGENTS.md, notes directories, and correction logs. Use when Codex needs to codify workflow commands, codebase conventions, repeated mistakes, stable architecture decisions, or directory-specific operating rules.
---

# Project Memory Ratchet

## Overview

Use this skill to create the compounding memory layer that makes future sessions better. Capture only durable, high-leverage instructions that change behavior across many tasks.

Read [memory-template.md](references/memory-template.md) when you need a starting structure.

## Workflow

1. Identify the right memory surface.
Prefer a root memory file for repo-wide rules. Add subdirectory memory only when a rule truly changes inside that subtree. Use notes directories for task-specific detail that should not pollute the main memory file.

2. Capture stable facts, not vibes.
Keep build, test, lint, run, deploy, and review commands. Add conventions, architectural constraints, and recurring gotchas. Avoid generic advice the model already knows.

3. Turn mistakes into corrections.
When a mistake repeats, write the correction in explicit operational language. Prefer "Use X, never Y" over narratives about past failures.

4. Keep the file on a diet.
Delete stale rules, duplicate entries, and task-local noise. A shorter memory file that gets obeyed beats a huge one that gets ignored.

5. Point outward when detail must live elsewhere.
Link to design docs, runbooks, or notes instead of pasting large bodies of detail into the memory file.

## Recommended Sections

- Development workflow
- Verification commands
- Project conventions
- Corrections
- Optional local-module guidance
- References to notes or design docs

## Rules

- Do not create a memory file until you know what should be stable.
- Do not add one-off task notes unless they will matter again.
- Prefer concrete commands and constraints over principles.
