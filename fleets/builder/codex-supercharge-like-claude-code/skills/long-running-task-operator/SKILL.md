---
name: long-running-task-operator
description: Design resilient unattended, resumable, or crash-prone task flows with durable state, checkpoints, compaction, and retry rules. Use when Codex is planning work that may outlive one session, run for a long time, wait on external systems, or need safe resume after interruption.
---

# Long Running Task Operator

## Overview

Use this skill to make long-running work survivable. Separate what the agent said from what the workflow did, then design for resume, replay, and controlled stop conditions.

Read [durability-checklist.md](references/durability-checklist.md) when you need a state model or checklist for retries and logging.

## Workflow

1. Separate session state from workflow state.
Conversation history is not enough. Persist the actual workflow phase, side effects already committed, pending approvals, and resume position.

2. Define explicit checkpoints.
Use states such as planned, awaiting approval, executing, blocked, verifying, and complete. Persist after each significant event, not just at shutdown.

3. Design for idempotence and replay.
Know which steps are safe to retry, which need deduplication, and which require compensation or explicit human review before repeating.

4. Put bounds on the run.
Define token budgets, turn limits, compaction thresholds, stop reasons, and the signals that should hand control back to a human.

5. Log what happened.
Keep structured events for state transitions, permission decisions, retries, external failures, and the final stop reason.

6. Verify the recovery path.
Test crash recovery, duplicate-write avoidance, timeout handling, and resume after compaction or partial completion.

## Output Requirements

- State model
- Checkpoint strategy
- Retry and idempotence policy
- Token and turn budgets
- Logging and audit events
- Recovery tests
