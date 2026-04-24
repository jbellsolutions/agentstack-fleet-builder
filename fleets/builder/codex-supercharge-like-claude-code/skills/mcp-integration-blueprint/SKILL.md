---
name: mcp-integration-blueprint
description: Plan or review MCP-backed integrations and zero-context-switch workflows for external services. Use when Codex needs to add tools for Slack, GitHub, Sentry, databases, internal APIs, or any service where auth, scope, transport, safety, and fallback behavior must be designed together.
---

# Mcp Integration Blueprint

## Overview

Use this skill to design external tool access around real workflows instead of novelty demos. Start from the jobs the user wants done, then choose the smallest reliable integration surface.

Read [service-checklist.md](references/service-checklist.md) when you need a per-service planning template.

## Workflow

1. Start with workflow, not transport.
Name the concrete tasks the integration should enable, such as reading bug threads, querying metrics, triaging alerts, or opening pull requests.

2. Choose the control surface.
Decide whether MCP is the right fit or whether a CLI, direct API client, or read-only export is safer and simpler.

3. Define auth and scope.
Specify credentials, least-privilege scopes, read versus write permissions, rotation expectations, and what must never be reachable.

4. Plan failure handling.
Describe fallback behavior, partial outages, rate limits, retries, and what the agent should do when the service is degraded or unavailable.

5. Prefer read-only first.
If the workflow is new, start by proving value with retrieval and analysis before enabling writes, messaging, or state changes.

6. Define verification.
List how you will prove the integration works, what fixture or sandbox to use, and what logs or traces you need for supportability.

## Output Requirements

- Target workflow
- Tooling choice and why
- Auth and scope plan
- Trust and permission implications
- Failure and retry behavior
- Verification steps
- Rollout recommendation
