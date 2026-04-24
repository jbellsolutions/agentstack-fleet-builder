---
name: permission-safety-audit
description: Design or audit approval models, trust tiers, allowlists, deny rules, destructive-action controls, and permission logging for agents. Use when Codex is reviewing any system that can edit files, run commands, call APIs, access MCP tools, or operate with reduced supervision.
---

# Permission Safety Audit

## Overview

Use this skill to turn a permission story into an enforceable design. Treat permissions as first-class product infrastructure, not a dialog box bolted onto tool calls.

Read [permission-matrix.md](references/permission-matrix.md) when you need a concrete classification matrix or audit checklist.

## Workflow

1. Inventory the actions the agent can take.
List file edits, shell execution, network calls, MCP access, messaging, scheduling, and any external side effects.

2. Classify each action by risk.
Mark it read-only, mutating, destructive, credential-bearing, or externally visible. Separate common safe cases from uncommon dangerous ones.

3. Define trust tiers.
High trust should still be bounded. Medium and low trust surfaces should need stricter loading, narrower scopes, and clearer failure behavior.

4. Encode rules, not just prompts.
Create allow patterns for routine safe commands, deny patterns for obviously dangerous operations, and escalation paths for ambiguous or destructive actions.

5. Require auditability.
Every allow or deny decision should be reconstructable from logs with enough context to explain why the policy behaved that way.

6. Verify the guardrails.
Define tests for the policies themselves, especially destructive shell commands, permission persistence, and retry or resume behavior.

## Output Requirements

- Tool and action inventory
- Risk classification
- Allowlist and denylist strategy
- Approval flow by trust tier or agent role
- Permission log requirements
- Verification scenarios for the policy itself
