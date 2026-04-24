# Google Synthesis

Findings from Google's Gemini CLI (GEMINI.md), Agent Development Kit (ADK), DORA 2025 State of DevOps report, AlphaEvolve, and related publications.

---

## GEMINI.md Hierarchical Context Files

Google's Gemini CLI uses a hierarchical system of context files called GEMINI.md. The hierarchy works like cascading configuration:

### Four Levels

1. **Global** (`~/.gemini/GEMINI.md`) -- User-wide preferences that apply to every project. Code style preferences, preferred languages, personal conventions.

2. **Root** (`GEMINI.md` at repo root) -- Project-level context. Architecture overview, build commands, testing conventions. Equivalent to Anthropic's CLAUDE.md or OpenAI's AGENTS.md.

3. **Subdirectory** (`GEMINI.md` in any subdirectory) -- Module-specific context that overrides or extends the root. A `frontend/GEMINI.md` might specify React conventions that don't apply to the `backend/` directory.

4. **JIT (Just-In-Time)** -- Context loaded dynamically based on the current task. Not a static file but a retrieval mechanism that pulls in relevant context when needed.

### Key Design Decision: Cascading Override

Lower levels override higher levels. A subdirectory GEMINI.md can contradict the root GEMINI.md, and the subdirectory wins for files in that directory. This is the CSS cascade model applied to AI context.

This is different from Cursor's activation-based approach (where rules fire based on globs) and Anthropic's flat CLAUDE.md model. Google's approach is spatially organized -- the context depends on where you are in the file tree.

---

## @filename.md Modular Imports

GEMINI.md files can import other markdown files using `@filename.md` syntax. This enables modular context composition:

```markdown
# Project Context

@architecture.md
@api-conventions.md
@testing-strategy.md
```

Each imported file is inlined at the reference point. This lets you:
- Reuse context across multiple GEMINI.md files
- Keep individual files focused and maintainable
- Version imported files independently
- Share context modules across projects

---

## "Waterfall in 15 Minutes" -- Spec-Driven Development

Google's approach to AI-assisted development inverts the typical workflow:

**Traditional:** Write code, then document it.
**Google's approach:** Write the spec first, then generate code from the spec.

The "15 minutes" refers to the time it takes to write a specification that an AI agent can use to generate a working implementation. The spec is:

- Written in natural language with structured sections
- Includes acceptance criteria as testable assertions
- Defines interfaces and data contracts explicitly
- Specifies error handling expectations

The spec then serves as both the generation prompt and the evaluation rubric. Code that doesn't match the spec fails the eval. This creates a tight loop between specification and implementation.

---

## Shift-Left Documentation

Google advocates "shift-left" documentation: write documentation before or during development, not after. In an AI-assisted context, this matters more than ever because:

1. **Documentation is context.** Well-written docs become the AI's understanding of the system.
2. **Docs-first catches design errors.** If you can't explain the design clearly, the design has problems.
3. **AI can generate from docs.** Good documentation is halfway to working code.
4. **Stale docs poison AI context.** If docs are written last and never updated, they actively mislead AI tools.

The practical implication: treat documentation as a first-class artifact in your build system. Lint it. Test it. Version it. Update it as part of the PR, not as an afterthought.

---

## Session Context Snapshots

When an AI session ends (timeout, user closes IDE, context window full), save a snapshot of the current context:

- What files were being edited
- What the current task was
- What decisions were made and why
- What's left to do

This snapshot becomes the initializer for the next session. The agent reads the snapshot and picks up where the last session left off. Without snapshots, each session starts from zero, repeating exploration work.

This aligns with Anthropic's "treat agents like shift workers" principle but adds a concrete mechanism: the context snapshot file.

---

## AlphaEvolve: Evolutionary Optimization Pattern

AlphaEvolve uses an evolutionary approach to optimization: generate many variations, evaluate them, keep the best, mutate and repeat.

### Two-Tier Model Strategy

- **Cheap models for breadth:** Use fast, inexpensive models to generate a large population of candidates
- **Powerful models for depth:** Use expensive, capable models to evaluate and refine the best candidates

This has direct implications for AI-assisted development:
- Use fast models for code generation, exploration, and first drafts
- Use powerful models for review, architecture decisions, and subtle bug detection
- Don't use your most expensive model for everything -- match model capability to task difficulty

### Evaluation-Driven Selection

Every candidate gets evaluated against objective criteria. The evaluation function is the most important part of the system. If you can't measure whether a solution is better, you can't evolve toward better solutions.

---

## Eight Multi-Agent Patterns from ADK

The Agent Development Kit (ADK) documents eight patterns for multi-agent coordination:

1. **Sequential** -- Agents run one after another, each building on the previous output
2. **Parallel** -- Agents run simultaneously on independent subtasks
3. **Hierarchical** -- Manager agent delegates to worker agents
4. **Peer-to-peer** -- Agents communicate directly without a central coordinator
5. **Blackboard** -- Agents read from and write to a shared knowledge base
6. **Pipeline** -- Agents form a processing pipeline with typed inputs and outputs
7. **Voting/Consensus** -- Multiple agents propose solutions, a voting mechanism selects
8. **Specialist routing** -- A router agent directs tasks to specialized agents based on task type

The patterns aren't mutually exclusive. A real system might use hierarchical coordination with specialist routing and parallel execution of independent subtasks.

For repo design, the key insight is that your repo needs to support whichever patterns your agents use. If you use a blackboard pattern, you need a shared state directory. If you use parallel agents, you need worktree-compatible builds.

---

## DORA 2025: AI Amplifies Existing Conditions

The DORA 2025 State of DevOps report includes data on AI adoption in software teams. The findings are sobering:

### 90% Adoption, 37% Acceptance Rate

90% of surveyed teams are using AI tools in development. But only 37% of AI-generated code is actually accepted (committed without significant rework). This means 63% of AI-generated code is either rejected or substantially rewritten.

### AI Amplifies, Doesn't Transform

The strongest finding: AI amplifies existing team conditions. Teams with good practices get better with AI. Teams with poor practices get worse.

Specifically:
- Teams with strong code review practices see AI as a productivity boost
- Teams with weak review practices see AI as a quality risk
- Teams with good test coverage can safely accept more AI-generated code
- Teams with poor test coverage can't verify AI output and reject more of it

### What This Means for Repos

Your repo's existing quality infrastructure determines how much value you get from AI tools:
- **Strong CI/CD** = AI-generated code gets verified automatically = higher acceptance rate
- **Weak CI/CD** = AI-generated code requires manual review = lower acceptance rate
- **Good test coverage** = safety net for AI changes = more confidence in AI output
- **Poor test coverage** = no safety net = every AI change is a risk

---

## Thought Signatures for Stateful Tool Use

Google's research on "thought signatures" addresses a specific problem: when an AI agent uses tools across multiple steps, it needs to track its reasoning state between tool calls.

A thought signature is a structured representation of the agent's reasoning at each step:
- What it knows so far
- What it's trying to determine
- Why it chose this particular tool call
- What it expects the result to be

This is recorded alongside tool calls and results, creating an inspectable chain of reasoning. For repo design, the implication is that tool outputs should include enough context for the agent to maintain its reasoning chain.

---

## Evaluation as Architecture

Google treats evaluation not as a testing phase but as an architectural concern. Evaluation infrastructure is designed alongside the system, not bolted on after.

This means:
- Every feature has evaluation criteria defined before implementation
- Evaluation data is collected automatically, not manually
- Evaluation results feed back into the development process continuously
- The evaluation system itself is tested and maintained

For repo design: include evaluation configuration as a first-class directory in your project structure. Not `/tests/` (those are unit tests), but something like `/evals/` with task definitions, expected outputs, grading rubrics, and evaluation scripts.

---

## Summary: Top Patterns for Repo Design

1. **Hierarchical context files** with cascading overrides match repo directory structure
2. **Modular imports** keep context files focused and reusable
3. **Spec-first development** makes documentation the source of truth for AI generation
4. **Shift-left docs** are context infrastructure, not afterthoughts
5. **Session snapshots** enable continuity across agent sessions
6. **Match model to task** -- cheap for breadth, powerful for depth
7. **AI amplifies your existing quality** -- invest in CI/CD and tests first
8. **Evaluation as architecture** -- design eval infrastructure alongside the system
