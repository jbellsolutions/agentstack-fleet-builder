---
name: verification-ratchet
description: Choose and enforce the strongest available proof that a change works. Use when Codex must verify code, infrastructure, prompts, or workflow changes; design a test strategy; prove behavior changed correctly; or explain what evidence is still missing.
---

# Verification Ratchet

## Overview

Use this skill to push every task toward stronger evidence. Ratchet upward from static reasoning to executable proof, and never overstate what has been confirmed.

## Evidence Ladder

Prefer stronger evidence in this order:
- Targeted tests
- Type checking or schema validation
- Build or compile checks
- Focused smoke tests
- Behavior diff against a baseline branch or known-good output
- Manual inspection
- Pure reasoning as a last resort

## Workflow

1. Determine what can fail.
List the user-visible behavior, regressions, edge cases, and invariants that matter.

2. Pick the cheapest strong proof.
Do not jump straight to a full-suite run when one targeted check will isolate the risk. Expand scope only as needed.

3. Run before-and-after checks when behavior changed.
Compare against `main`, a fixture, a baseline command, or an expected output when that yields a stronger claim than a single post-change run.

4. Report evidence exactly.
Mark checks as passed, failed, or not run. State the concrete command, scenario, or artifact behind each claim.

5. Tighten future verification when repeated gaps appear.
If the same class of issue keeps relying on manual checking, recommend a durable automated check.

## Rules

- Never claim "works" when the strongest relevant check was not run.
- Prefer proof tied to the actual changed surface, not generic project health.
- Surface missing test coverage as a real risk, not a footnote.
- Treat failed or flaky verification as part of the task, not external noise.
