---
name: agentic-harness
description: Design or evaluate AI agent harnesses, tool-use runtimes, CLI copilots, and orchestration layers using Claude Code-style infrastructure primitives. Use when Codex needs to shape a new harness, audit an existing one, review architecture docs or source, or produce a phased upgrade plan for tool registries, permissions, durability, workflow state, token control, streaming, logging, verification, compaction, or agent roles.
---

# Agentic Harness

## Overview

Use this skill to turn the video's "boring plumbing" lessons into an engineering plan. Work in one of two modes: design a harness from scratch, or evaluate an existing harness and return prioritized findings.

## Operating Mode

Choose one mode immediately:
- Design mode: define the minimum viable harness shape before code is written.
- Evaluation mode: inspect code, docs, configs, or prompts and compare them against the primitive checklist.

Read [primitives-checklist.md](references/primitives-checklist.md) for the ordered rubric. Read [report-shape.md](references/report-shape.md) when the user needs a concrete output template.

## Workflow

1. Establish the product shape.
Classify the system as a coding agent, workflow orchestrator, chat assistant, review agent, internal tool, or hybrid.

2. Gather evidence before proposing architecture.
Prefer source code, prompts, configs, tests, and docs over speculation. When evaluating an existing harness, cite the exact artifacts you used.

3. Score the system in primitive order.
Start with metadata-first tool registration, permissions, session durability, workflow state, token controls, and verification before discussing multi-agent polish.

4. Bias toward the leanest architecture that can work.
Start with a single agent unless the workload clearly requires specialized roles or parallel execution. Do not recommend a plugin marketplace, swarms, or elaborate coordination until the core harness is stable.

5. Produce a phased plan.
Sequence upgrades so foundational safety and recoverability land before convenience features.

## Primitive Order

- Tool registry with metadata-first design
- Permission system and trust tiers
- Session persistence that survives crashes
- Workflow state separate from conversation state
- Token budget tracking with pre-turn checks
- Structured streaming events
- System event logging
- Run-level and harness-level verification
- Session-specific tool-pool assembly
- Transcript compaction
- Permission audit trail
- Constrained agent role types

## Output Requirements

In design mode, return:
- Recommended harness shape
- Minimum useful primitives to build first
- Phased implementation order
- Verification gates for each phase
- Explicit reasons for anything you are not recommending yet

In evaluation mode, return:
- Findings ordered by severity
- Missing or weak primitives
- Upgrade path in implementation order
- Specific tests or scenarios that prove each fix

Do not confuse novelty with maturity. Favor durable plumbing over flashy surface features.
