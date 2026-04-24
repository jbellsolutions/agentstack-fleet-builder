# Multi-Agent Patterns

Eight patterns for agent coordination, ordered from simplest to most complex. Start at the top. Move down only when the simpler pattern genuinely can't handle your use case.

## The Default: Start Simple, Scale Up

Most tasks don't need multi-agent coordination. A single well-prompted agent handles 80% of coding work. The patterns below exist for the 20% where a single agent hits limits.

**Effort-scaling rule:** Each pattern adds operational complexity. A 3-agent pipeline has 3x the failure modes of a single agent. Only add agents when the single-agent approach demonstrably fails.

---

## Pattern 1: Single Well-Prompted Agent

**What:** One agent with good instructions, good tools, and good context.

**When to use:** Always start here. Most tasks -- bug fixes, feature implementation, refactoring, documentation -- don't need more.

**When to upgrade:** The task requires multiple distinct skill sets, the context window fills before the task is done, or the task has independent subtasks that could run in parallel.

**Source agreement:** All four sources (Anthropic, Google, OpenAI, Cursor) agree this is the default.

---

## Pattern 2: Prompt Chaining

**What:** Sequential pipeline. Output of step N becomes input of step N+1. Each step has its own prompt and (optionally) quality gate.

```
Step 1: Generate outline  →  Gate: outline covers all requirements?
Step 2: Write code         →  Gate: code compiles?
Step 3: Write tests        →  Gate: tests pass?
Step 4: Review and refine
```

**When to use:**
- Tasks with a natural sequence of stages
- Each stage produces a defined artifact
- You want quality checks between stages

**When NOT to use:**
- Stages aren't truly sequential
- A single prompt can handle the full task
- You're adding stages just to feel thorough

**Key detail:** The quality gate between steps is what makes this different from a single long prompt. If the gate fails, you retry that step instead of restarting everything.

**Sources:** Anthropic, Google

---

## Pattern 3: Routing / Dispatcher

**What:** A classifier examines the input and routes to a specialist agent. Each specialist has its own prompt, tools, and constraints.

```
Input → Classifier → [Bug fix agent | Feature agent | Docs agent | Refactor agent]
```

**When to use:**
- Different input types need fundamentally different handling
- Specialist agents need different tools or system prompts
- You want to optimize each path independently

**When NOT to use:**
- A single agent with good instructions can handle all input types
- Classification is ambiguous (the router spends more tokens deciding than the specialist saves)

**Sources:** Anthropic, Google, OpenAI

---

## Pattern 4: Parallelization / Fan-Out

**What:** Split independent subtasks across multiple agents running simultaneously. Collect results.

```
Task → Split → [Agent A: tests] [Agent B: implementation] [Agent C: docs] → Merge
```

**When to use:**
- Subtasks are genuinely independent (no shared state, no dependencies)
- Wall-clock time matters (parallel is faster)
- Each subtask fits in a single agent's context

**When NOT to use:**
- Subtasks have dependencies (one needs the other's output)
- Merging results is harder than doing the work sequentially
- The overhead of splitting and merging exceeds the time saved

**Sources:** Anthropic, Google, OpenAI, Cursor

---

## Pattern 5: Orchestrator-Workers

**What:** A coordinating agent that dynamically breaks down a task, spawns workers for each piece, and assembles results. Unlike parallelization, the orchestrator doesn't know the subtask count upfront.

```
Orchestrator: "This PR touches auth, database, and API layers"
  → Worker 1: review auth changes
  → Worker 2: review database migration
  → Worker 3: review API endpoint changes
Orchestrator: assembles review, identifies cross-cutting concerns
```

**When to use:**
- The subtask breakdown isn't known until the orchestrator examines the input
- Workers need to be dynamically created based on the specific task
- Results need intelligent aggregation (not just concatenation)

**When NOT to use:**
- You know the subtask structure in advance (use parallelization instead)
- A single agent can handle the task without decomposition

**Sources:** Anthropic, OpenAI

---

## Pattern 6: Generator-Critic

**What:** One agent creates, a separate agent evaluates. The generator never sees its own evaluation -- it gets revision instructions from the critic.

```
Generator → Output → Critic → Feedback → Generator → Revised Output → Critic → Pass
```

**When to use:**
- The task has quality criteria that can be explicitly evaluated
- Self-evaluation produces blind spots (the model rationalizes its own mistakes)
- You want iterative refinement with independent assessment

**When NOT to use:**
- Quality criteria are subjective or hard to formalize
- A single pass produces good enough output
- The iteration loop adds latency you can't afford

**Key detail:** The critic must have clear criteria, not just "is this good?" Give it a rubric.

**Sources:** Anthropic, Google, OpenAI

---

## Pattern 7: Evaluator-Optimizer

**What:** Like Generator-Critic, but the evaluator produces a quantitative score and the optimizer uses the score to improve systematically.

```
Generator → Output → Evaluator: score 6/10, issues: [X, Y] → Optimizer: fix X and Y → Output → Evaluator: score 9/10 → Ship
```

**When to use:**
- You have clear, measurable evaluation criteria (test pass rate, performance benchmarks, coverage metrics)
- The evaluation can be automated (no human in the loop per iteration)
- Marginal improvement matters

**When NOT to use:**
- Evaluation criteria are fuzzy
- The optimization loop is expensive relative to the value of improvement
- "Good enough" on the first pass is acceptable

**Sources:** Anthropic, Google

---

## Pattern 8: Full Autonomous Agent

**What:** An agent that plans its own steps, selects its own tools, manages its own context, and runs until the task is done or it hits a limit.

**When to use:**
- Genuinely open-ended tasks where the steps can't be predicted
- The agent has access to all needed tools and context
- You have guardrails (token budgets, time limits, human approval gates)

**When NOT to use:**
- The task can be decomposed into known steps (use patterns 2-7)
- You need predictable behavior
- Failure modes are expensive (the agent might go in circles burning tokens)

**Key detail:** Always add a maximum iteration count or token budget. Autonomous agents without limits will run until they hit the context ceiling, producing degraded output along the way.

**Sources:** Anthropic, OpenAI, Cursor

---

## Decision Table

| Your Situation | Start With |
|---|---|
| Standard coding task | Pattern 1 (single agent) |
| Multi-step workflow with clear stages | Pattern 2 (prompt chaining) |
| Different input types need different handling | Pattern 3 (routing) |
| Independent subtasks, wall-clock time matters | Pattern 4 (parallelization) |
| Unknown number of subtasks | Pattern 5 (orchestrator-workers) |
| Quality matters, self-review is unreliable | Pattern 6 (generator-critic) |
| Measurable quality criteria, iterative improvement | Pattern 7 (evaluator-optimizer) |
| Genuinely open-ended, can't predict the steps | Pattern 8 (autonomous agent) |

## Effort-Scaling Rules

1. **Every agent you add is a failure mode you maintain.** A 5-agent pipeline can fail in 5 places.
2. **Communication between agents is lossy.** Every handoff loses context. Minimize handoffs.
3. **Measure before scaling.** If a single agent solves the task 90% of the time, adding a second agent for the remaining 10% doubles your infrastructure for marginal gain.
4. **Simpler patterns compose.** You can chain a router into a parallel fan-out into a generator-critic. But only if the complexity is justified by the task.
