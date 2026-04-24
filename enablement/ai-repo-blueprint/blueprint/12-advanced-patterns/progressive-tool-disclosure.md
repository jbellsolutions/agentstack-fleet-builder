# Progressive Tool Disclosure

## The Problem

Every tool description consumes tokens in the model's context window. A setup with 50 tools might burn 15-20% of available context just on tool descriptions -- before the conversation even starts.

## The Pattern

Split tools into tiers:

### Tier 1: Always Loaded (3-5 tools)

These are the tools used in nearly every session. They stay in context permanently.

Examples:
- `read_file`
- `write_file`
- `run_command`
- `search_codebase`

### Tier 2: On-Demand (everything else)

Everything else sits behind a `search_tools` utility. The model sees tool *names* only (no descriptions). When it needs a tool, it calls `search_tools` with a query, gets the full description, and then uses it.

```
# What the model sees at session start
Available tools: read_file, write_file, run_command, search_codebase
Additional tools available via search_tools: deploy, database_query, create_pr,
run_migration, send_notification, resize_image, ... (43 more)
```

When the model needs to deploy:
```
→ search_tools("deploy")
← deploy: Deploys the current branch to the specified environment...
→ deploy(environment="staging")
```

## Results

- **85% token reduction** in tool description overhead (Anthropic measurement)
- No measurable drop in tool selection accuracy for Tier 2 tools
- Tier 1 tools see slightly improved selection accuracy (less noise)

## Tool Examples Matter

Regardless of tier, including 1-5 usage examples per tool definition improves tool use accuracy from **72% to 90%** (Anthropic measurement).

Good examples:
- Show realistic parameter values (not "example_string")
- Cover the most common use case first
- Include one edge case
- Show the expected output shape

```json
{
  "name": "database_query",
  "examples": [
    {
      "description": "Count active users",
      "input": { "sql": "SELECT COUNT(*) FROM users WHERE active = true" },
      "output_shape": "{ rows: [{ count: 1234 }] }"
    },
    {
      "description": "Find user by email",
      "input": { "sql": "SELECT id, name FROM users WHERE email = $1", "params": ["alice@example.com"] },
      "output_shape": "{ rows: [{ id: 42, name: 'Alice' }] }"
    }
  ]
}
```

## Implementation

### Option 1: MCP Server with Search

Build your MCP server to expose a `search_tools` endpoint that returns full definitions for matching tools.

### Option 2: allowed_tools Filtering

Use `allowed_tools` in your MCP configuration to limit which tools are loaded per project. Different projects load different subsets.

### Option 3: Dynamic Loading in Prompts

List tool names in the system prompt. When the model wants a tool, it asks for the definition, you inject it, and the model proceeds.

## When to Use This

- You have more than 10 tools connected
- Context window usage is a concern
- You're running multiple MCP servers
- Tool descriptions are verbose (100+ tokens each)

## When to Skip This

- You have fewer than 10 tools
- Your context window is large relative to your task
- Tool selection accuracy is already high
