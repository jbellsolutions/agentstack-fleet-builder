# Cursor Synthesis

Findings from Cursor's documentation, blog posts, and configuration system. Cursor is the most mature AI-native IDE, and its design decisions reveal what repo-level configuration AI tools actually need.

---

## The .cursor/rules/ System

Cursor replaced the single `.cursorrules` file with a directory-based system: `.cursor/rules/`. Each file in this directory is a `.mdc` file (Markdown with metadata frontmatter) that provides context rules to the AI.

This is a meaningful architectural choice. A single rules file becomes a dumping ground. A directory of focused rule files lets you:
- Organize rules by concern (testing, styling, API design)
- Control which rules load for which contexts
- Version and review rules independently
- Share rules across teams without monolithic merges

### .mdc File Format

Each `.mdc` file has YAML frontmatter with metadata, followed by Markdown content:

```
---
description: Rules for React component development
globs: ["src/components/**/*.tsx"]
alwaysApply: false
---

# Component Rules
- Use functional components with hooks
- Props interface must be exported
- Each component gets its own directory with index.ts barrel
```

---

## Four Activation Types

Not all rules should fire all the time. Cursor defines four activation types:

### 1. Always
Rules that apply to every interaction regardless of context. Use sparingly -- these consume context tokens on every request. Reserve for project-wide conventions that never vary (language version, import style, error handling philosophy).

### 2. Auto Attached (glob-based)
Rules that activate when the user is working with files matching a glob pattern. A rule with `globs: ["**/*.test.ts"]` only loads when test files are in context. This is the most common activation type and the most useful for repo design.

### 3. Agent Requested (description-based)
Rules that the AI agent can choose to load based on a description. The agent reads the description and decides if the rule is relevant to the current task. This works for domain knowledge that's sometimes relevant -- database migration patterns, deployment procedures, API versioning rules.

### 4. Manual
Rules that only load when explicitly referenced by the user. Use for rarely-needed specialized knowledge -- legacy system migration guides, incident response procedures, one-off configuration references.

---

## Numbered Prefix Organization

Cursor's recommended organization uses numbered prefixes to control load order and categorization:

| Range | Category | Examples |
|-------|----------|----------|
| 001-099 | Core project rules | Code style, architecture principles, error handling |
| 100-199 | Integration rules | API patterns, database conventions, third-party libraries |
| 200-299 | Pattern rules | Design patterns, component templates, state management |

This convention matters because it creates a predictable structure that both humans and AI can navigate. When a new team member (human or AI) joins the project, the numbered prefixes tell them what to read first.

---

## Dynamic Context Discovery

Cursor doesn't just read rules files -- it actively discovers context from the project:

- **File references in rules**: A rule can reference other files using `@filename` syntax, and Cursor will include those files in context when the rule activates
- **Automatic dependency detection**: When you're editing a file, Cursor identifies imported modules and can pull their interfaces into context
- **Git-aware context**: Recent changes, branch information, and commit history are available as context

---

## @codebase Semantic Search

The `@codebase` directive lets rules and prompts reference the entire codebase through semantic search. Instead of specifying exact file paths, you describe what you're looking for and Cursor finds relevant code.

This has a direct implication for repo design: **well-named files and functions are findable; cleverly-named ones are invisible.** Semantic search rewards clear, descriptive naming conventions.

---

## @Docs Integration

The `@Docs` directive lets you reference external documentation sources. Cursor indexes these and makes them available as context. This means:

- Your repo's external dependencies should have documentation URLs in a discoverable location
- Internal documentation referenced by `@Docs` should be structured for retrieval (clear headings, focused sections)
- API documentation should be linked, not inlined, in rules files

---

## Notepads for Persistent Reference

Notepads are persistent reference documents that live outside the rules system. They're for information that's useful across many tasks but doesn't fit the rules format:

- Architecture decision records
- API endpoint catalogs
- Environment configuration guides
- Common troubleshooting procedures

The key difference from rules: notepads don't have activation logic. They're always available but only pulled in when explicitly referenced.

---

## hooks.json for Event-Driven Automation

Cursor supports a `hooks.json` file (in `.cursor/`) that defines automated actions triggered by events:

```json
{
  "hooks": [
    {
      "event": "file-saved",
      "pattern": "*.ts",
      "command": "npx eslint --fix ${file}"
    },
    {
      "event": "pre-commit",
      "command": "npm run typecheck"
    }
  ]
}
```

This is the deterministic layer that complements the probabilistic AI layer. Hooks run the same way every time. Use them for:
- Formatting on save
- Type checking before commit
- Test execution on file change
- Build validation

The pattern here matches Anthropic's guidance: use hooks for deterministic actions, use AI for judgment calls.

---

## Worktree-Based Parallel Agents

Cursor supports running multiple AI agents in parallel using git worktrees. Each agent operates in its own worktree (a separate checkout of the same repo), avoiding file conflicts.

### How It Works

1. Cursor creates a git worktree for the parallel task
2. The agent operates in the worktree independently
3. Changes are committed in the worktree
4. Results are merged back to the main branch

### Implications for Repo Design

- Your repo must support multiple simultaneous checkouts (no hardcoded absolute paths, no singleton file locks)
- Build systems should work from any checkout directory
- Tests should be parallelizable without shared state
- Configuration should be relative, not absolute

---

## Cloud and Background Agents

Cursor supports agents that run in the cloud, outside the user's local machine. These can:
- Continue working after the user closes their laptop
- Run longer tasks without tying up the local IDE
- Operate with different resource constraints (more memory, more CPU)

For repo design, this means:
- Build and test commands must work in headless environments
- No reliance on local GUI tools or interactive prompts in build scripts
- Environment setup should be scriptable (not "open this application and click...")
- Dependencies must be declaratively specified, not assumed to be installed

---

## Debug Mode

Cursor's debug mode follows a three-phase pattern:

1. **Hypothesis** -- Before investigating, the agent states what it thinks the problem is
2. **Instrument** -- Add logging, breakpoints, or assertions to test the hypothesis
3. **Collect** -- Run the instrumented code and collect evidence

This is worth encoding in your repo's debugging guidelines. The pattern prevents the common failure mode where an agent changes code randomly hoping to fix a bug without understanding the root cause.

---

## Rules Iteration Principle

Cursor's guidance on when to add rules is precise: **add a rule only after the AI makes the same mistake more than once.** Don't preemptively write rules for every possible error. Let real failures drive rule creation.

This keeps the rules directory lean and focused. Every rule represents a real problem that actually occurred, not a theoretical concern. It also means rules should include the context of why they exist -- what mistake prompted this rule.

---

## Summary: Top Patterns for Repo Design

1. **Directory-based configuration** over monolithic config files
2. **Activation types** let you control context cost per rule
3. **Numbered prefixes** create predictable, navigable organization
4. **Semantic search rewards clear naming** -- name things for findability
5. **Hooks for determinism, AI for judgment** -- separate the layers
6. **Worktree-compatible repos** enable parallel AI agents
7. **Headless-capable builds** enable cloud/background agents
8. **Rules from real failures** -- don't preemptively over-configure
