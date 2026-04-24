# OpenAI Synthesis

Findings from OpenAI's AGENTS.md specification, Codex CLI, Agents SDK, and GPT best practices documentation.

---

## AGENTS.md Hierarchy with Override System

OpenAI's approach to repo-level AI context uses AGENTS.md files arranged in a hierarchy with explicit override semantics.

### Structure

```
AGENTS.md                  # Root-level: project-wide instructions
src/AGENTS.md              # Overrides root for src/ directory
src/api/AGENTS.md          # Overrides src/ for api/ subdirectory
tests/AGENTS.md            # Overrides root for tests/ directory
```

### Override Behavior

A child AGENTS.md can:
- **Add** instructions that don't exist at the parent level
- **Override** instructions that conflict with the parent
- **Inherit** everything else from the parent unchanged

This is similar to Google's GEMINI.md hierarchy but with a more explicit override model. Google's cascading is implicit (lower wins); OpenAI's is more deliberate about what gets overridden.

### Content Guidelines

AGENTS.md files should contain:
- Build and test commands (exact commands, not descriptions)
- Code style rules that aren't captured by linter config
- Architecture decisions and their rationale
- Module-specific conventions that differ from the project norm
- Common pitfalls specific to this area of the codebase

---

## config.toml for Profiles and Feature Flags

OpenAI uses `config.toml` (or equivalent configuration) for runtime behavior that isn't context instructions:

### Profiles

Named configuration profiles that switch behavior based on the task type:

```toml
[profiles.review]
model = "gpt-4"
temperature = 0.1
tools = ["file_read", "git_diff", "lint"]

[profiles.generate]
model = "gpt-4"
temperature = 0.7
tools = ["file_read", "file_write", "test_run", "git_commit"]

[profiles.explore]
model = "gpt-3.5-turbo"
temperature = 0.3
tools = ["file_read", "search", "grep"]
```

Profiles separate the "what model and settings" question from the "what instructions" question. AGENTS.md handles instructions; config.toml handles operational parameters.

### Feature Flags

Toggle behaviors on or off without changing instructions:

```toml
[features]
auto_commit = false
run_tests_before_commit = true
require_type_annotations = true
allow_file_deletion = false
```

Feature flags are the config layer that lives between "always do this" (hooks) and "use your judgment" (AI instructions). They're deterministic but configurable.

---

## Three Agentic Prompt Essentials

OpenAI identifies three properties that distinguish an agentic prompt from a simple prompt:

### 1. Persistence

The agent continues working until the task is complete, not just until it generates a response. This means:
- Loop structures that check for completion
- Error recovery rather than error reporting
- Progress tracking across multiple steps

### 2. Tool-Calling

The agent uses tools to interact with the environment, not just generate text. This means:
- Clear tool contracts with typed parameters
- Error handling for tool failures
- Fallback strategies when preferred tools aren't available

### 3. Planning

The agent decomposes tasks before executing them. This means:
- Explicit plan generation before action
- Plan revision when new information emerges
- Progress tracking against the plan

For repo design, these three properties suggest that your repo should support all three: provide tools (build scripts, test runners, linters), enable persistence (state files, git checkpoints), and support planning (task files, spec documents).

---

## Agents-as-Tools Composability

The Agents SDK treats agents as tools that other agents can call. An orchestrator agent doesn't need specialized code to delegate to a worker agent -- it calls the worker agent the same way it calls any other tool.

### How It Works

```python
# A code review agent can be used as a tool by an orchestrator
review_agent = Agent(
    name="code_reviewer",
    instructions="Review the provided code diff for bugs and style issues.",
    tools=[file_read, git_diff]
)

# The orchestrator calls it like any other tool
orchestrator = Agent(
    name="dev_workflow",
    instructions="Manage the development workflow.",
    tools=[review_agent, test_runner, deploy_tool]
)
```

### Implications

- Agent boundaries are tool boundaries -- design agents with clear input/output contracts
- Composition is recursive -- an agent-tool can itself use agent-tools
- The orchestrator doesn't need to know the internal implementation of worker agents
- Error handling follows the same patterns as tool error handling

---

## Parallel Guardrail Execution

Guardrails (safety checks, policy validation, content filtering) run in parallel with the main agent, not sequentially before or after.

### Architecture

```
User Request
    |
    +---> Main Agent (generates response)
    |
    +---> Guardrail 1 (checks policy compliance)
    |
    +---> Guardrail 2 (checks content safety)
    |
    +---> Guardrail 3 (checks PII exposure)
    |
All complete --> Combine results --> Deliver or block
```

### Why Parallel Matters

Sequential guardrails add latency proportional to the number of checks. With 5 guardrails taking 500ms each, sequential adds 2.5 seconds. Parallel adds only 500ms (the slowest check).

For repo design, this means safety checks should be independent and parallelizable. Don't chain your linter output into your type checker into your security scanner. Run them all simultaneously.

---

## Structured Outputs: Strict Mode and Refusal Handling

OpenAI's structured output mode forces the model to respond in a specific JSON schema. Strict mode guarantees schema compliance.

### Strict Mode

When strict mode is enabled, the model's output is guaranteed to match the schema. The model cannot produce malformed JSON or missing fields. This eliminates an entire class of parsing errors.

### Refusal Handling

Even in strict mode, the model might refuse to answer (safety filters, inability to determine the answer). The response schema should include a refusal field:

```json
{
  "type": "object",
  "properties": {
    "answer": { "type": "string" },
    "confidence": { "type": "number" },
    "refusal": { "type": "string", "nullable": true }
  }
}
```

When the model refuses, `answer` is null and `refusal` contains the reason. Your code must handle this case -- don't assume you'll always get an answer.

### Repo Implications

- Define response schemas for your AI-facing tools
- Include refusal/error fields in every schema
- Use strict mode when you need guaranteed structure
- Test tools with refusal cases, not just happy paths

---

## MCP Tool Filtering via allowed_tools

When connecting to MCP (Model Context Protocol) servers that expose many tools, use `allowed_tools` to filter which tools the agent can see:

```python
mcp_server = MCPServer(
    url="https://tools.example.com",
    allowed_tools=["search", "read_file", "write_file"]  # Only these three
)
```

This is the tool-filtering pattern applied at the integration layer. Even if the MCP server offers 50 tools, your agent only sees the 3 it needs. This directly reduces context pollution and improves tool selection accuracy.

---

## Prompt Templates with Policy Variables

OpenAI recommends prompt templates with injectable policy variables rather than hardcoded instructions:

```
You are a code reviewer for the {{project_name}} project.

Review against these standards:
{{coding_standards}}

Pay special attention to:
{{focus_areas}}

When you find issues, format them as:
{{issue_format}}
```

### Why Templates Beat Hardcoded Prompts

1. **Reusable across projects** -- Change the variables, keep the template
2. **Testable** -- Test the template with different variable sets
3. **Auditable** -- See exactly what policy the agent is enforcing
4. **Versionable** -- Track template changes in git independent of variable changes
5. **Composable** -- Inject different policies for different contexts

For repo design: store prompt templates and their variables in separate files. Templates in one directory, variable sets in another. This makes it easy to see all the templates your repo uses and all the contexts they're used in.

---

## Codex: The Role Shift

OpenAI Codex represents a specific philosophy about how AI changes the developer's role:

### Developer as Reviewer

The developer's primary job shifts from writing code to reviewing AI-generated code. This changes what skills matter:

- **Reading code** becomes more important than **writing code**
- **Design and architecture** become more important than **implementation**
- **Evaluation criteria** become more important than **coding speed**
- **Specification writing** becomes a primary productivity lever

### Stricter Linting as "AI Railways"

When AI generates code, linting rules become guardrails, not suggestions. Codex recommends stricter linting for AI-generated code than you might use for human-written code:

- Enforce type annotations everywhere (no `any` types)
- Require documentation comments on all public interfaces
- Ban deprecated patterns with no exceptions
- Enforce consistent error handling patterns

The analogy is railways: the linter defines tracks, and the AI generates code that stays on the tracks. Looser rails mean more derailments.

### Thread-Per-Unit-of-Work

Codex uses isolated threads (conversations) for each unit of work. Each thread:
- Has its own context, starting fresh
- Works on one task, not many
- Produces one deliverable (a commit, a file, a review)
- Is evaluated independently

This prevents context contamination between tasks and makes it easy to discard a failed thread without losing work from other threads.

For repo design: support task isolation. Each task should be describable as a standalone spec with clear inputs and outputs. If your tasks require understanding 15 other tasks to make sense, they're not well-decomposed.

---

## Summary: Top Patterns for Repo Design

1. **AGENTS.md hierarchy** with explicit override semantics
2. **Config files separate operational parameters** from AI instructions
3. **Feature flags** sit between deterministic hooks and probabilistic AI
4. **Agents-as-tools** enables recursive composition
5. **Parallel guardrails** -- make safety checks independent and concurrent
6. **Structured output schemas** with refusal handling in every tool
7. **Tool filtering** -- don't expose tools the agent doesn't need
8. **Prompt templates with variables** -- separate the template from the policy
9. **Developer as reviewer** -- design workflows for review, not authorship
10. **Strict linting as guardrails** -- tighter rails for AI-generated code
