# 08 - Long-Running Agents

Single-session agents work well for small tasks. Anything spanning multiple sessions, multiple agents, or multiple hours needs different patterns. The core challenge: maintaining coherence across context boundaries.

## Key Principles

### Never Self-Evaluate

The model that generates code should not be the one that evaluates it. Separate the roles:

- **Planner** -- breaks down the work, defines acceptance criteria
- **Generator** -- writes the code
- **Evaluator** -- reviews the output against criteria

A single model playing all three roles will convince itself its own output is correct. It will rationalize bugs as features. Split the roles across separate prompts, separate sessions, or separate model calls.

### Sprint Contracts

Before any coding begins, define a sprint contract:

1. **Sprint Goal** -- one sentence describing what this sprint delivers
2. **Deliverables** -- numbered list, each with acceptance criteria
3. **Success Criteria** -- how to verify each deliverable (tests, manual checks, metrics)
4. **Constraints** -- what not to touch, time budget, token budget
5. **Handoff Notes** -- context the next session needs

The contract is a file in the repo. The agent reads it at session start and updates it at session end. See `sprint-contract.md.tmpl` for the template.

### Context Resets Beat Compaction

For tasks spanning multiple sessions, start each session fresh rather than trying to compress the previous session's context.

Why: compacted context loses detail. A fresh start with a good progress file loses nothing because all the important state is written down.

The pattern:
1. Session ends: write progress file, commit code
2. Session starts: read CLAUDE.md, read progress file, check git log, pick up where you left off

### JSON for Requirements

When passing structured requirements to an agent (API specs, schema definitions, test matrices), use JSON instead of natural language.

Models are measurably less likely to modify JSON structures compared to prose instructions. A requirements doc written in Markdown gets "improved" by the model. A JSON spec gets implemented as-is.

```json
{
  "endpoint": "/api/users",
  "method": "POST",
  "request_body": {
    "name": "string, required",
    "email": "string, required, valid email format"
  },
  "response": {
    "201": { "id": "number", "name": "string", "email": "string" },
    "400": { "error": "string" }
  }
}
```

### File-Based Inter-Agent Communication

When multiple agents need to coordinate, use files as the communication channel:

- **Task queue:** A JSON file listing pending tasks with status
- **Progress log:** Append-only file tracking what's done
- **Shared context:** A file with decisions, conventions, and constraints
- **Handoff notes:** Written by the outgoing agent, read by the incoming one

Don't rely on passing context through orchestrator prompts. Write it to disk where any agent can read it, and where humans can inspect it too.

### The Shift-Worker Model

Think of multi-session agents like shift workers at a factory:

1. **Clear documentation** -- the incoming shift reads the log book
2. **Structured tasks** -- each shift has a defined set of deliverables
3. **Verified baselines** -- each shift starts by confirming the system works (run tests, check build)
4. **Clean handoffs** -- the outgoing shift writes down everything the next shift needs

This model works because it doesn't depend on memory. It depends on artifacts.

### Stress-Test Your Scaffolding

As models improve, some of the scaffolding becomes unnecessary. Periodically test whether you still need:

- Detailed step-by-step breakdowns (maybe the model can plan on its own now)
- Explicit tool selection hints (maybe the model picks the right tool without help)
- Output format enforcement (maybe the model defaults to a good format)

Teams that regularly remove unnecessary harness components report **37% cost savings** without quality loss. The key is testing: remove a component, measure the output, keep or revert.

## Anti-Patterns

### The Mega-Session

Running a single agent session for hours without clearing context. Quality degrades as context fills. The model starts contradicting earlier decisions, forgets constraints, and produces increasingly generic output.

**Fix:** Break into sessions of 30-60 minutes. Write state to disk between sessions.

### The Implicit Handoff

Ending a session without writing down what happened and what's next. The next session starts blind and either repeats work or goes in a different direction.

**Fix:** Every session ends with a progress file update. No exceptions.

### The God Agent

One agent that plans, codes, tests, reviews, and deploys. No separation of concerns, no independent validation.

**Fix:** Use the Planner/Generator/Evaluator split. Even if it's the same model, use separate prompts with different system instructions for each role.

## Session Lifecycle

See `session-checklist.md` for the full startup and shutdown procedures.
