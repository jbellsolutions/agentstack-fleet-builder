# Cross-Source Analysis

Convergent patterns, divergent approaches, unique-per-source findings, and quantified impact data from all four research clusters.

---

## Seven Cross-Cutting Themes

These themes emerged independently from multiple sources. When Anthropic, Cursor, Google, and OpenAI all arrive at the same conclusion through different paths, that conclusion is worth betting on.

### 1. Simplicity First

**Anthropic:** "Start with the simplest solution. Add complexity only when simpler approaches fail."
**Cursor:** "Add rules only after the AI makes the same mistake more than once."
**OpenAI:** Agent design starts with single-agent, adds multi-agent only when single-agent hits limits.
**Google:** DORA data shows simpler pipelines correlate with higher AI code acceptance rates.

The pattern: resist the urge to build elaborate AI infrastructure upfront. Start with a flat context file and a few tools. Add layers when you hit real problems, not theoretical ones.

### 2. Context Is Scarce

**Anthropic:** "The context window is a scarce resource. Every token matters."
**Cursor:** Activation types exist specifically to control which rules consume context tokens.
**OpenAI:** Tool filtering via `allowed_tools` to reduce context pollution.
**Google:** JIT context retrieval instead of front-loading everything.

The pattern: every file, rule, tool definition, and instruction competes for space in a fixed-size context window. Design everything to minimize waste. If something doesn't need to be in context right now, don't put it there.

### 3. Verification Over Trust

**Anthropic:** Two-layer defense in auto mode. Evals as continuous practice.
**Cursor:** Hooks for deterministic verification. Debug mode with hypothesis-evidence cycles.
**OpenAI:** Parallel guardrails. Strict linting as railways. Developer-as-reviewer role.
**Google:** DORA shows 63% of AI code is rejected or reworked. Evaluation as architecture.

The pattern: AI-generated code is a draft, not a deliverable. Your repo needs automated verification infrastructure (tests, linters, type checkers, security scanners) that runs on every change regardless of whether a human or AI wrote it.

### 4. Tool Design Matters

**Anthropic:** Poka-yoke tool design. Actionable error messages. 1-5 usage examples per tool. Consolidate related operations.
**Cursor:** Dynamic context discovery. Semantic search rewards clear naming.
**OpenAI:** Structured outputs with refusal handling. Agents-as-tools composability.
**Google:** Thought signatures for stateful tool use.

The pattern: tools built for human developers aren't automatically good for AI agents. AI-facing tools need typed parameters, structured outputs, actionable errors, and usage examples. Investing in tool quality has outsized returns.

### 5. Structured Handoffs

**Anthropic:** File-based inter-agent communication. JSON requirements, not Markdown. Sprint contracts.
**Cursor:** Worktree-based parallel agents with git-based coordination.
**OpenAI:** Thread-per-unit-of-work. Agents-as-tools with clear contracts.
**Google:** Session context snapshots. Spec-driven development.

The pattern: when work passes between agents (or between an agent and a human), the handoff must be structured. Files on disk, JSON schemas, typed contracts. Not prose descriptions, not conversation history, not "the agent will figure it out."

### 6. Evaluate Continuously

**Anthropic:** Start with 20-50 eval tasks from real failures. pass@k and pass^k metrics. Infrastructure noise up to 6pp.
**Cursor:** Rules iteration -- add rules from real failures, not theory.
**OpenAI:** Parallel guardrail execution. Structured output validation.
**Google:** Evaluation as architecture. AlphaEvolve's evaluation-driven selection.

The pattern: evaluation is not a phase. It's a continuous practice built into the development workflow. Your repo should have eval infrastructure alongside test infrastructure, and it should run regularly.

### 7. Incremental Refinement

**Anthropic:** Harness cost went from $200 to $125 through iteration, same quality. Effort-scaling rules.
**Cursor:** Rules iteration principle -- evolve rules from actual failures.
**OpenAI:** Prompt templates with policy variables enable gradual refinement.
**Google:** AlphaEvolve's evolutionary approach. Session snapshots enable continuity.

The pattern: your AI configuration will improve over time through iteration. Design it for change -- modular files, versioned configs, measurable outcomes. The initial setup is the starting point, not the final state.

---

## Convergent Patterns Table

Patterns where all four sources agree, expressed as a single actionable statement.

| Pattern | Anthropic | Cursor | Google | OpenAI |
|---------|-----------|--------|--------|--------|
| Hierarchical context files | CLAUDE.md | .cursor/rules/*.mdc | GEMINI.md hierarchy | AGENTS.md hierarchy |
| Minimal tool exposure | Progressive disclosure | Activation types | JIT context | allowed_tools filtering |
| Git as infrastructure | Commits as recovery points | Worktree-based parallelism | Session snapshots in git | Thread-per-unit-of-work |
| Deterministic + probabilistic layers | Hooks + AI | hooks.json + rules | Eval infrastructure + agents | Feature flags + prompts |
| File-based state | State files on disk | .cursor/ directory | GEMINI.md imports | config.toml + AGENTS.md |
| Separate planning from execution | Planner/Generator/Evaluator | Hypothesis/Instrument/Collect | Spec-driven development | Persistence + Planning essentials |
| Error messages as guidance | Actionable error messages | Debug Mode feedback | Thought signatures | Structured refusal handling |

---

## Unique Patterns by Source

These patterns appeared in only one source. They're not less valid -- they may reflect deeper experience with a specific problem domain.

### Cursor-Only Patterns

- **Numbered prefix organization (001-099, 100-199, 200-299):** A specific convention for ordering rules files. No other source proposes a file naming scheme for context configuration.
- **Four activation types (Always, Auto Attached, Agent Requested, Manual):** The most granular activation control. Other sources have coarser mechanisms (loaded or not loaded).
- **Notepads for persistent reference:** A separate storage concept for information that doesn't fit the rules paradigm. Other sources would put this in the context file or a docs directory.
- **@codebase semantic search implications:** Explicit connection between naming quality and AI tool effectiveness through semantic search.

### Google-Only Patterns

- **AlphaEvolve's two-tier model strategy (cheap for breadth, powerful for depth):** No other source explicitly recommends using different model tiers for different stages of the same workflow.
- **"Waterfall in 15 minutes" spec-driven development:** The most prescriptive spec-first methodology. Other sources mention specs but don't give a time-boxed methodology.
- **DORA quantified adoption data (90% adoption, 37% acceptance):** The only source with industry-wide statistical data on AI tool effectiveness.
- **Shift-left documentation as context infrastructure:** Treating docs as build artifacts is a Google-specific emphasis.
- **@filename.md modular imports in context files:** Explicit import syntax for composing context from multiple files.

### OpenAI-Only Patterns

- **config.toml for profiles and feature flags:** Separating operational configuration from AI instructions in a typed config file. Other sources mix these concerns.
- **Parallel guardrail execution architecture:** Specific guidance on running safety checks concurrently, with timing analysis.
- **Agents-as-tools recursive composition:** The clearest articulation of agents being callable as tools by other agents.
- **Prompt templates with injectable policy variables:** Explicit separation of template structure from policy content.
- **Stricter linting as "AI railways":** The specific metaphor and recommendation to increase linting strictness for AI-generated code.

### Anthropic-Only Patterns

- **Token usage explains 80% of performance variance:** The most direct quantification of the relationship between token budget and output quality in multi-agent systems.
- **Deferred tool loading = 85% token reduction:** Specific quantification of lazy-loading tool definitions.
- **1-5 usage examples per tool = 72% to 90% accuracy improvement:** Specific quantification of example-driven tool calling.
- **Programmatic tool calling = 37% context pollution reduction:** When you know which tool, skip the model's selection step.
- **Two-stage classifier pipeline for auto mode:** Specific architecture for autonomous agent safety with escalation thresholds (3 consecutive or 20 total denials).
- **Contextual retrieval = 67% fewer retrieval failures:** Prepending context to chunks before embedding.
- **Sandboxing reduced permission prompts 84%:** Quantified impact of filesystem + network isolation.
- **Infrastructure noise up to 6 percentage points:** Quantified eval variance from infrastructure rather than model differences.
- **"Museum quality" aspirational prompts:** Telling the model to aim high measurably improves output.
- **current_tasks/ as file-based lock mechanism:** Specific pattern for multi-agent task claiming via filesystem.

---

## Quantified Impact Data

Every number with a source, collected across all research clusters.

| Metric | Value | Source |
|--------|-------|--------|
| Token reduction from deferred tool loading | 85% | Anthropic - Advanced Tool Use |
| Accuracy improvement from tool usage examples | 72% -> 90% | Anthropic - Advanced Tool Use |
| Context pollution reduction from programmatic tool calling | 37% | Anthropic - Advanced Tool Use |
| Improvement from strategic prompting + think tool | 54% | Anthropic - Think Tool |
| Reduction in retrieval failures from contextual retrieval | 67% | Anthropic - Contextual Retrieval |
| Permission prompt reduction from sandboxing | 84% | Anthropic - Sandboxing |
| Eval variance from infrastructure noise | Up to 6pp | Anthropic - Infrastructure Noise |
| Performance variance explained by token usage | 80% | Anthropic - Multi-Agent Research |
| Auto mode escalation: consecutive denials | 3 | Anthropic - Auto Mode |
| Auto mode escalation: total denials | 20 | Anthropic - Auto Mode |
| Harness cost reduction through iteration | $200 -> $125 | Anthropic - Harness Design |
| Harness time reduction through iteration | 6hrs -> 4hrs | Anthropic - Harness Design |
| AI tool adoption rate across teams | 90% | Google - DORA 2025 |
| AI-generated code acceptance rate | 37% | Google - DORA 2025 |
| Recommended Top-K for retrieval | 20 (vs 5-10) | Anthropic - Contextual Retrieval |
| RAG skip threshold | Under 500 pages | Anthropic - Contextual Retrieval |
| Eval task starting set | 20-50 tasks | Anthropic - Evals |
| Noise threshold for eval differences | Under 3pp | Anthropic - Infrastructure Noise |
| Per-task timeout ceiling multiplier | 3x expected | Anthropic - Infrastructure Noise |

---

## Divergent Approaches to the Same Problem

Places where sources solve the same problem differently. Neither is wrong -- they reflect different design philosophies.

### Context File Organization

| Approach | Source | Philosophy |
|----------|--------|------------|
| Single flat file (CLAUDE.md) | Anthropic | Simplicity. One file, easy to find, easy to read. |
| Directory with activation types (.cursor/rules/*.mdc) | Cursor | Granular control. Each rule fires only when relevant. |
| Hierarchical with cascading override (GEMINI.md) | Google | Spatial organization. Context depends on file location. |
| Hierarchical with explicit override (AGENTS.md) | OpenAI | Structured inheritance. Clear about what overrides what. |

### Safety Architecture

| Approach | Source | Philosophy |
|----------|--------|------------|
| Two-stage classifier pipeline | Anthropic | Defense in depth with escalation. |
| hooks.json deterministic checks | Cursor | Deterministic safety through automation. |
| Parallel guardrails | OpenAI | Concurrent independent checks for speed. |
| DORA-style quality amplification | Google | Invest in existing quality infrastructure. |

### Multi-Agent Coordination

| Approach | Source | Philosophy |
|----------|--------|------------|
| File-based locks (current_tasks/) | Anthropic | Filesystem is the coordination layer. |
| Git worktrees | Cursor | Git is the coordination layer. |
| Eight ADK patterns | Google | Pattern library, pick what fits. |
| Agents-as-tools | OpenAI | Tool abstraction is the coordination layer. |

---

## What This Means for the Blueprint

The convergent patterns are the foundation -- every AI-ready repo should implement these regardless of which tools it uses. The divergent approaches are options -- pick the one that fits your team's workflow. The unique patterns are advanced optimizations -- adopt them when you've outgrown the basics.

The priority order for repo changes:
1. Add a context file (any format -- CLAUDE.md, AGENTS.md, GEMINI.md, .cursor/rules/)
2. Document build/test/lint commands in that file
3. Add automated verification (CI pipeline with tests, linting, type checking)
4. Separate deterministic actions (hooks) from AI instructions (prompts)
5. Design tools for AI consumption (typed parameters, structured outputs, examples)
6. Add evaluation infrastructure alongside test infrastructure
7. Implement context management (modular files, activation controls, JIT loading)
