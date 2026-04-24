# 07 - Context Management

Context is the scarcest resource in AI-assisted development. Every token spent on irrelevant information is a token not available for the actual work. Treat context like RAM -- allocate deliberately, free aggressively.

## The Core Problem

Models have finite context windows. Even large ones fill fast when you load full files, long histories, and tool descriptions. The result: degraded output quality, hallucinations, and wasted compute. Managing context is not optional -- it is the single biggest lever for agent effectiveness.

## Strategies

### 1. Subagents for Investigation

Don't burn your main session's context on exploratory work. Spawn subagents for:

- Searching across the codebase for usage patterns
- Reading large files to extract specific information
- Running test suites and reporting results
- Investigating unfamiliar code paths

The subagent does the work, writes a summary, and exits. Your main session gets the answer without the noise.

**Sources:** Anthropic (Claude Code subagents), Cursor (background agents)

### 2. Clear Between Unrelated Tasks

When you finish one task and start another, use `/clear` or equivalent to reset context. Leftover context from task A actively hurts task B -- the model tries to maintain consistency with irrelevant prior conversation.

Rule of thumb: if the next task touches different files or a different subsystem, clear first.

**Sources:** Anthropic, Cursor

### 3. Just-in-Time Context Retrieval

Don't front-load everything. Load context when the model needs it, not before.

- Start with CLAUDE.md and project structure
- Read specific files only when working on them
- Pull in test files only when writing or fixing tests
- Load API docs only when integrating with that API

This keeps the working set small and relevant.

**Sources:** Anthropic, Google

### 4. Compaction with Preservation Rules

When context grows too large, compact it -- but with rules about what survives:

**Always preserve:**
- Current task description and acceptance criteria
- File paths being modified
- Error messages being debugged
- Decisions already made and their rationale

**Safe to drop:**
- Exploration that led to dead ends
- Full file contents already summarized
- Verbose tool output (keep the conclusion)
- Conversation about approach (keep the decision)

**Source:** Anthropic

### 5. Dynamic Tool Loading

Loading all available MCP tools burns tokens on descriptions the model may never use. The fix:

- Load tool names only (no descriptions) at session start
- Load full descriptions on demand when a tool is actually needed
- Measured result: **47% token reduction** in tool description overhead

This is especially important when you have dozens of MCP servers connected.

**Source:** Cursor

### 6. Session Context Snapshots

Before ending a session, write the current state to a file:

- What was accomplished
- What's in progress
- Key decisions made
- Next steps
- Relevant file paths

The next session reads this snapshot instead of replaying the entire history.

**Source:** Google

### 7. Files as Interface

When passing large amounts of data between steps or agents, write to disk and pass the file path instead of the content.

```
# Bad: paste 500 lines of test output into conversation
# Good: write test output to /tmp/test-results.txt, reference the path
```

This works for:
- Test results
- Search results
- Generated code waiting for review
- Data transformations

**Sources:** Anthropic, Cursor

### 8. Targeted File Reading

For semantic search across the codebase, use `@codebase` or equivalent -- it searches embeddings and returns relevant snippets without loading entire files.

But for any file over ~600 lines, reference it directly with `@file` and specify the section you need. Semantic search on large files often misses the relevant chunk or returns too much.

**Source:** Cursor

## Decision Framework

| Situation | Strategy |
|---|---|
| Starting a new task | Clear context, read CLAUDE.md, check progress file |
| Exploring unfamiliar code | Spawn a subagent |
| Working on a single file | Load that file directly |
| Searching for patterns | Use semantic search (@codebase) |
| Large file (600+ lines) | Reference specific sections (@file) |
| Passing data between steps | Write to disk, pass the path |
| Session getting long | Compact with preservation rules |
| Switching topics | /clear and start fresh |
| Many MCP tools connected | Load names only, descriptions on demand |

## Common Mistakes

1. **Loading everything upfront.** The model's attention degrades with irrelevant context. Load what you need, when you need it.

2. **Never clearing.** A 100-turn conversation about authentication does not help with the CSS bug you're now fixing.

3. **Repeating context.** If you already told the model the file path, don't paste the file contents and the path again. It already knows.

4. **Ignoring compaction signals.** When the model starts forgetting earlier instructions or contradicting itself, context is too full. Compact or clear.
