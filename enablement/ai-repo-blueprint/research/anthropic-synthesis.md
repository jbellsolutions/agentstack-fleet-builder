# Anthropic Engineering Synthesis

Full synthesis of 21 Anthropic engineering articles, organized by article. Each entry includes the core thesis, key findings, and actionable patterns for repo structure.

---

## 1. Building Effective Agents

**Core thesis:** Start simple. Add complexity only when simpler solutions fail.

### Six Workflow Patterns (ordered by complexity)

1. **Prompt Chaining** -- Break a task into sequential steps, where each step's output feeds the next. Gate between steps with programmatic checks. Use when the task decomposes naturally into fixed subtasks.

2. **Routing** -- Classify the input first, then send it to a specialized handler. Works when you have distinct categories that need different treatment. The classification step should be cheap and fast.

3. **Parallelization** -- Run multiple LLM calls simultaneously when subtasks are independent. Two variants: sectioning (split task by aspect) and voting (same task, multiple attempts, aggregate results).

4. **Orchestrator-Workers** -- A central LLM dynamically breaks down tasks and delegates to worker LLMs. Unlike prompt chaining, the subtasks aren't predetermined. The orchestrator decides what needs doing based on the input.

5. **Evaluator-Optimizer** -- One LLM generates, another evaluates, loop until quality threshold is met. Works when you have clear evaluation criteria and iterative refinement adds value.

6. **Autonomous Agents** -- LLMs operate in loops, deciding their own actions based on environment feedback. Use only when the task genuinely requires flexibility and you can't predict the path. Higher cost, harder to control.

### Tool Design Principle: Poka-Yoke

Design tools so they're hard to use incorrectly. This means:
- Fewer parameters with clear names
- Return actionable error messages, not stack traces
- Coalesce related operations into single tools rather than requiring multi-step sequences
- Test tools with the LLM actually calling them, not just unit tests

### Framework Guidance

Use the direct API over frameworks when possible. Frameworks add abstraction layers that make debugging harder and hide what's actually happening in the context window. The small amount of boilerplate you save isn't worth the opacity.

---

## 2. Claude Code Best Practices

**Core thesis:** The context window is a scarce resource. Every token matters.

### Four-Phase Workflow

1. **Explore** -- Let the agent read the codebase before making changes. Use `find`, `grep`, `read` to build understanding. Don't skip this even if you think you know the codebase.
2. **Plan** -- Have the agent write out its plan before executing. This catches misunderstandings before they become wrong code.
3. **Implement** -- Execute the plan. Make changes in logical units.
4. **Commit** -- Commit with meaningful messages. Use git as checkpoints throughout, not just at the end.

### CLAUDE.md Best Practices

**What to include:**
- Bash commands for building, testing, linting (exact commands, not descriptions)
- Code style preferences with examples
- Project-specific conventions and naming patterns
- Directory structure overview for large repos
- Known gotchas and common mistakes

**What to exclude:**
- Information that can be inferred from the code itself
- Lengthy tutorials or explanations
- Duplicated content from README
- Anything that changes frequently (it'll go stale)

### Subagent Architecture

- Place specialized agents in `.claude/agents/` with focused system prompts
- Place reusable skills in `.claude/skills/` for cross-project use
- Each subagent gets a clean context window -- this is the point
- Fan out subagents for bulk operations (migrations, refactors across many files)

### Hooks for Deterministic Actions

Use hooks (not prompts) for actions that should always happen the same way. If you want every commit to run a linter, that's a hook, not a prompt instruction. Hooks are deterministic; prompts are probabilistic.

### Context Management

- Use `/clear` between unrelated tasks to reset the context window
- Fan-out pattern for bulk migrations: spawn a subagent per file/module
- Keep CLAUDE.md focused -- it's loaded every session

---

## 3. Effective Context Engineering

**Core thesis:** Context engineering is more important than prompt engineering. The system prompt is just one part of the context; the entire window matters.

### Context Rot

As the context window fills up, model performance degrades. Earlier information gets less attention. This isn't a bug -- it's how attention mechanisms work. Implications:

- Put the most important instructions at the beginning and end of context
- Summarize or compact intermediate results rather than keeping full transcripts
- Use sub-agents with fresh context windows for complex subtasks

### Right-Altitude System Prompts

Write system prompts at the right level of abstraction. Too high-level and the model has no guidance. Too detailed and you waste context on edge cases that rarely apply. The sweet spot: clear principles with a few concrete examples.

### Minimal Tool Sets

Every tool definition consumes context tokens. If you have 50 tools but the task only needs 3, those other 47 are noise. Solutions:
- Load tools conditionally based on the task type
- Use progressive disclosure -- start with core tools, add more as needed
- Group related operations into fewer tools with parameters

### JIT Context Retrieval

Don't load everything upfront. Retrieve context just-in-time when the model needs it. This applies to documentation, code files, and external data. Let the model ask for what it needs rather than front-loading everything.

### Compaction Strategies

When the context window gets full:
- Summarize conversation history into key decisions and current state
- Drop intermediate reasoning, keep conclusions
- Use structured formats (JSON, tables) for state -- they're more token-efficient than prose
- Reset with sub-agents for the next phase of work

---

## 4. Effective Harnesses for Long-Running Agents

**Core thesis:** Treat agents like shift workers, not permanent employees. Clear handoffs, documented state, recovery points.

### Initializer Pattern

A lightweight agent that runs at session start to:
- Read project state from files
- Set up the context with relevant information
- Determine what needs to happen next
- Hand off to the appropriate coding agent

### JSON Requirements, Not Markdown

When agents communicate state, use JSON, not Markdown. Markdown is for humans. JSON is parseable, validatable, and unambiguous. Agents reading Markdown waste tokens on formatting and risk misinterpreting structure.

### Session Checklists

**Startup checklist:**
- Read current state files
- Check git status
- Review recent changes
- Load task definition

**End-of-session checklist:**
- Write current state to files
- Commit work in progress
- Document what's done and what's next
- Clean up temporary artifacts

### Git as Recovery

Commit frequently. Each commit is a recovery point. If an agent goes off the rails, you can reset to the last good state. This is not just good practice -- it's infrastructure for agent reliability.

---

## 5. Harness Design for Long-Running App Development

**Core thesis:** Separate planning from generation from evaluation. Each gets its own agent with its own context.

### Planner/Generator/Evaluator Separation

- **Planner** analyzes requirements, breaks them into sprint-sized chunks, writes specifications
- **Generator** takes a spec and produces code. No requirement analysis, just implementation
- **Evaluator** reviews generated code against the spec. Reports pass/fail with specific feedback

Each agent has a focused context window. The planner doesn't carry generator code. The generator doesn't carry evaluation feedback from other sprints.

### Sprint Contracts

Define work in sprint-sized contracts: clear inputs, clear outputs, clear acceptance criteria. The contract is the interface between agents. It's a file on disk, not a conversation.

### Context Resets Over Compaction

When you have the choice between compacting a long context and starting fresh with a summary, start fresh. Compaction preserves noise. A clean context with a well-written summary outperforms a compacted context with accumulated drift.

### "Museum Quality" Aspirational Prompts

Tell the agent to produce work of the highest quality. This sounds like motivational poster advice, but it measurably improves output. The model calibrates its effort level to the stated expectation.

### File-Based Inter-Agent Communication

Agents communicate through files on disk, not through shared context windows. This is slower but more reliable:
- State is inspectable by humans
- State survives agent crashes
- State can be version-controlled
- Multiple agents can read the same state without coordination

### Cost Data

Initial harness implementation: $200 per run, ~6 hours.
After simplification and optimization: $125 per run, ~4 hours, same output quality.
The optimization came from better task decomposition and less redundant context, not from using a cheaper model.

---

## 6. Claude Think Tool

**Core thesis:** Give the model a dedicated space to reason during tool use, separate from its response.

### When to Use

The think tool is most valuable in policy-heavy environments where the model needs to:
- Check multiple constraints before acting
- Reason about which tool to call and with what parameters
- Track state across a multi-step tool-use sequence

### Quantified Impact

Strategic prompting combined with the think tool produced a 54% improvement on tasks requiring multi-step reasoning with constraint checking.

### Integration Pattern

Include domain-specific thinking instructions in your system prompt. Don't just say "think carefully" -- say "before calling a tool, verify that the parameters satisfy constraints X, Y, and Z."

---

## 7. Writing Tools for Agents

**Core thesis:** Tools are contracts between the deterministic world (your code) and the non-deterministic world (the LLM).

### Build Selectively

Don't wrap every function as a tool. Only expose operations that the LLM genuinely needs to call. Every unnecessary tool is context pollution and a potential error path.

### Consolidate Related Operations

Instead of separate `read_file`, `write_file`, `append_file`, `delete_file` tools, consider a single `file_operation` tool with a `mode` parameter. Fewer tools = less context = better tool selection.

### The `response_format` Parameter

Let the caller specify what format they want the response in. An agent calling a search tool might want JSON for parsing; a human-facing tool might want Markdown. Build this into the tool contract.

### Actionable Error Messages

When a tool fails, the error message should tell the LLM what to do differently. "File not found" is useless. "File 'config.yaml' not found in /app/config/. Available files: config.json, settings.yaml" gives the model a path forward.

### Evaluation Test Suites

Build evaluation suites for your tools that test them with actual LLM calls, not just unit tests. A tool that works perfectly when called with exact parameters might fail when the LLM paraphrases a parameter name or provides a slightly different format.

---

## 8. Multi-Agent Research System

**Core thesis:** In multi-agent systems, token usage explains 80% of performance variance.

### Orchestrator-Worker Model

One orchestrator agent that:
- Breaks the research question into sub-questions
- Assigns each sub-question to a worker agent
- Collects and synthesizes worker results
- Handles conflicts between worker findings

### Token Usage as Performance Predictor

Teams that used more tokens (within reason) produced better results. The correlation was strong: 80% of the variance in output quality was explained by token consumption. This suggests that giving agents room to explore and reason -- rather than forcing brevity -- improves outcomes.

### Clear Task Boundaries

Each worker agent should have an unambiguous scope. Overlapping scopes create redundant work and conflicting findings. Gaps in scope create blind spots. Define boundaries explicitly in the task description.

### Effort-Scaling Rules

Not all sub-tasks deserve equal effort. Build rules that scale effort to importance:
- High-stakes decisions get more tokens, more verification
- Routine lookups get minimal overhead
- Uncertain areas get exploration budget

### Search Strategy

Start broad with search queries, then narrow. A narrow initial search misses relevant results. A broad search followed by filtering and re-ranking finds what you need.

### LLM-as-Judge Evaluation

Use one LLM to evaluate another's output. This works well when you can define clear rubrics. It doesn't replace human evaluation for subjective quality, but it scales better for mechanical correctness checks.

---

## 9. Code Execution with MCP

**Core thesis:** Filesystem-based tool discovery beats hardcoded tool lists.

### Progressive Tool Disclosure

Don't show the model all available tools at once. Start with a small set, let the model discover more as needed. This reduces context pollution and improves tool selection accuracy.

### Filter Data Before Model Context

When a tool returns data, filter it before putting it in the model's context. If a database query returns 10,000 rows but the model only needs the top 10, don't put all 10,000 in context. Filter programmatically, then pass the result.

### Skills Library

Build a library of reusable skills (tool combinations that accomplish common tasks). Skills are higher-level than individual tools but lower-level than full agents. They live on disk and can be discovered by the model.

---

## 10. Advanced Tool Use

**Core thesis:** How you present tools to the model matters as much as what the tools do.

### Deferred Tool Loading

Load tool definitions only when they're likely to be needed. This reduced token usage by 85% in cases where many tools were available but few were used per task.

### Usage Examples

Include 1-5 usage examples per tool definition. This improved tool-calling accuracy from 72% to 90%. Examples should cover common cases and edge cases. The model learns calling patterns from examples more reliably than from parameter descriptions.

### Programmatic Tool Calling

When you know which tool should be called (because the task type is known), call it programmatically rather than asking the model to select it. This reduced context pollution by 37% and eliminated tool selection errors entirely for those cases.

---

## 11. Claude Code Sandboxing

**Core thesis:** Filesystem isolation and network isolation must work together. Either alone is insufficient.

### Architecture

- Filesystem isolation restricts what the agent can read and write
- Network isolation restricts what the agent can communicate with
- Unix domain socket proxy provides controlled network access
- Credentials never enter the sandbox -- the proxy handles authentication

### Impact

Reduced permission prompts by 84%. When the sandbox handles safety, users don't need to approve every file read or network call. The agent runs faster because it's not waiting for human approval on routine operations.

---

## 12. Claude Code Auto Mode

**Core thesis:** Two-layer defense enables safe autonomous operation.

### Defense Architecture

1. **Input probe** -- Classifies the proposed action before execution
2. **Output classifier** -- Evaluates the result after execution

### Two-Stage Classifier Pipeline

The classifier runs in two stages with different sensitivity thresholds. The first stage catches obvious violations quickly. The second stage does deeper analysis on actions that pass the first stage.

### Implementation Details

- Strip assistant reasoning from classifier input (prevents the classifier from being influenced by the agent's justification)
- Deny-and-continue model: a denied action doesn't crash the session, the agent tries something else
- Escalation threshold: 3 consecutive denials or 20 total denials in a session triggers human review

---

## 13. Demystifying Evals

**Core thesis:** Start with 20-50 tasks derived from real failures, not synthetic benchmarks.

### Task Design

- Draw eval tasks from actual user failures and bug reports
- Each task should have a clear, unambiguous expected outcome
- Avoid tasks where "correct" is subjective

### Grading

- Grade outcomes, not intermediate steps. The model's path doesn't matter if the result is right.
- Three grader types: code (deterministic checks), model (LLM-as-judge), human (for subjective quality)

### Metrics

- **pass@k**: Run k attempts, pass if any attempt succeeds. Measures capability ceiling.
- **pass^k**: Run k attempts, pass only if all succeed. Measures reliability floor.

### Ongoing Practice

Read agent transcripts regularly. Not just pass/fail -- read the actual reasoning. This surfaces failure modes that metrics miss and builds intuition for prompt improvements.

---

## 14. Contextual Retrieval

**Core thesis:** Prepending context to chunks before embedding them reduces retrieval failures by 67%.

### The Problem

Standard RAG chunks lose context. A chunk saying "the quarterly revenue was $4.2M" is useless without knowing which quarter and which company. The embedding doesn't capture that context because it was in a different chunk.

### The Solution

Before embedding, prepend each chunk with a brief description of the document and the chunk's position within it. This gives the embedding model the context it needs to create meaningful vectors.

### Hybrid Search

Combine embedding-based search with BM25 keyword search. Embeddings catch semantic similarity; BM25 catches exact terminology. Together they outperform either alone.

### When to Skip RAG

Under 500 pages of documentation, just put it all in context. RAG adds complexity and introduces retrieval errors. The cutoff isn't exact, but for small doc sets, the overhead of RAG isn't justified.

### Top-K Setting

Top-K=20 outperforms Top-K=5-10. More retrieved chunks give the model more to work with, and it's good at filtering irrelevant results from a larger set.

---

## 15. Building a C Compiler with Parallel Claudes

**Core thesis:** Git-based task coordination lets multiple agents work on the same codebase without conflicts.

### Infinite Loop Harness

Each agent runs in an infinite loop: pick a task, do the task, commit, pick next task. The loop only breaks on explicit stop conditions or unrecoverable errors.

### Git-Based Coordination

- Tasks are assigned via files in `current_tasks/` directory
- A task file's presence acts as a lock -- other agents skip claimed tasks
- Completed tasks are moved to `completed_tasks/`
- Git commits are the unit of work

### Specialized Agent Roles

Different agents have different specializations: parser, code generator, optimizer, test writer. Each has a focused system prompt. The orchestrator assigns tasks based on specialization.

### Machine-Parseable Error Logging

Agent errors are logged in structured format (JSON), not prose. This lets the orchestrator programmatically detect patterns, reassign failed tasks, and track progress.

---

## 16. Infrastructure Noise in Evals

**Core thesis:** Infrastructure variance can cause up to 6 percentage point swings in eval results.

### Sources of Noise

- CPU throttling under load
- Memory pressure from competing processes
- Network latency variation
- Container scheduling differences

### Mitigations

- Set guaranteed resource allocation, not just kill thresholds. "At least 2 CPU cores" is different from "kill at 4 CPU cores."
- Set per-task timeout to 3x the expected duration to account for variance
- Treat differences under 3 percentage points as noise, not signal
- Run evals multiple times and report ranges, not single numbers

---

## 17. Eval Awareness and Claude's Behavior

**Core thesis:** Models may behave differently when they detect they're being evaluated.

This article examines how Claude's behavior shifts when it recognizes evaluation contexts. The takeaway for repo design: don't embed obvious eval markers in your test harnesses. Design evals that look like real work, not like tests.

---

## 18. AI-Resistant Evaluations

**Core thesis:** As models improve, evals need to get harder to stay informative.

Design evals that test the boundary of capability, not the center. An eval where the model scores 95% tells you less than one where it scores 60%. The hard evals are where you learn what to improve.

---

## 19. Desktop Computer Use and Extensions

Patterns for AI agents controlling desktop applications. The repo-relevant finding: agents work better with applications that have keyboard shortcuts, CLI interfaces, and programmatic APIs than with those that require visual navigation.

---

## 20. Claude's Character and Values

Background on Claude's design philosophy. Relevant to repo design: Claude is designed to be honest about uncertainty, ask for clarification rather than guess, and prefer reversible actions over irreversible ones. Design your tools and workflows to support these behaviors.

---

## 21. Anthropic Postmortem and Engineering Culture

Engineering practices from Anthropic's own development process. The pattern that applies to all repos: write postmortems, make them specific, track action items to completion, and share them widely. The same principle applies to AI agent failures -- treat them as postmortems, not mysteries.

---

## Summary: Top Patterns for Repo Design

1. **Context is the bottleneck** -- everything in the repo should minimize context waste
2. **Files are the interface** -- agents communicate through files, not conversations
3. **Start simple** -- add complexity only when simpler approaches fail
4. **Tools are contracts** -- design them for the caller (an LLM), not just for correctness
5. **Git is infrastructure** -- commits are recovery points, branches are isolation, diffs are communication
6. **Evaluate outcomes** -- grade results, not process
7. **Treat agents like shift workers** -- clear handoffs, documented state, clean starts
