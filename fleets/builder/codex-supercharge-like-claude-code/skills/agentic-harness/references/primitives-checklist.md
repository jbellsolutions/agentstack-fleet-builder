# Agentic Harness Primitive Checklist

Use this file to score a harness in the order that matters most.

## Tier 1: Day-one infrastructure

1. Tool registry with metadata-first design
Store tool capabilities as data before implementation details. The system should be able to list and filter tools without invoking them.

2. Permission system and trust tiers
Classify tools by risk and define approval behavior per tier. Shell execution, network access, and destructive edits need extra handling.

3. Session persistence
Persist enough state to resume after interruption: messages, counters, configuration, permissions, and tool availability.

4. Workflow state separate from conversation state
Track what step the system is in and which side effects already happened. Conversation replay alone is not a safe resume strategy.

5. Token budget tracking
Project token use before the next turn and stop cleanly when the budget would be exceeded.

6. Structured streaming events
Emit typed events for starts, tool matches, status updates, and structured failure reasons instead of raw text only.

7. System event logging
Maintain a separate execution log of what the system did, loaded, approved, denied, or retried.

8. Verification at two levels
Verify individual runs, and also verify changes to the harness itself with guardrail tests.

## Tier 2: Operational maturity

9. Session-specific tool-pool assembly
Assemble the active tool pool dynamically from the wider registry based on context, mode, and policy.

10. Transcript compaction
Compact long histories intentionally, with clear rules for what context must remain.

11. Permission audit trail
Store permission decisions as queryable objects, not just yes or no prompts.

12. Constrained agent role types
Define sharp role boundaries for explorer, planner, verifier, worker, or reviewer behavior instead of generic parallel agents.

## Default bias

- Start with a single agent.
- Add specialized roles only when they buy clear leverage.
- Build safety, durability, and verification before marketplaces, swarms, or product gloss.
