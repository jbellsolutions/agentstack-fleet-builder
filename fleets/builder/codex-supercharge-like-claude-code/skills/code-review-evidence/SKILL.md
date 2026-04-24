---
name: code-review-evidence
description: Review diffs, pull requests, or local changes for real bugs, regressions, and missing verification with evidence. Use when the user asks for review, when Codex needs a staff-engineer bug pass, or when changes need findings-first feedback instead of style commentary.
---

# Code Review Evidence

## Overview

Use this skill to review like a skeptical engineer, not a linter with opinions. The output should identify concrete risks, eliminate weak claims, and make missing proof visible.

## Workflow

1. Reconstruct intent.
Read the diff, surrounding code, tests, and any task description so you understand the intended behavior before judging the implementation.

2. Review by failure mode.
Check logic errors, security, performance, edge cases, and verification gaps. Treat missing tests as a risk when they hide plausible regressions.

3. Run a challenger pass.
Try to disprove your own findings before reporting them. Eliminate style nits, theoretical concerns, and claims you cannot tie to actual behavior.

4. Report findings first.
Order findings by severity. Each finding should explain impact, why it is likely real, and where it lives.

## Reporting Rules

- Focus on bugs, regressions, unsafe behavior, and missing verification.
- Include file references for each actionable finding.
- Do not spend space on style unless it creates a real defect or maintenance hazard.
- If there are no findings, say so explicitly and name residual risks or testing gaps.

## Review Dimensions

- Logic and state flow
- Security and data exposure
- Performance and scaling traps
- Boundary conditions and failure handling
- Missing or weak tests
- Mismatch between implementation and stated intent
