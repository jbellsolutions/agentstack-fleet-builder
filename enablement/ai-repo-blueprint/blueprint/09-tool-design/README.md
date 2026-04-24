# 09 - Tool Design

Building tools for AI agents is different from building tools for humans. Agents can't look at a UI, can't guess what a vague error means, and will use a tool in every wrong way the description permits. Design accordingly.

## Fewer Tools, Better Described

Every tool you add costs tokens (the description sits in context) and adds decision complexity (the model has to pick the right one). More tools means more confusion and more cost.

**Before adding a tool, ask:**
- Can an existing tool handle this with different parameters?
- Will this tool be used in more than 10% of sessions?
- Is the use case distinct enough that the model won't confuse it with another tool?

If the answer to any of these is no, don't add the tool. Combine functionality into existing tools or use a search-based approach (see progressive tool disclosure in `12-advanced-patterns/`).

## Tool Description Anatomy

A good tool description tells the model six things:

### 1. What It Does

One sentence. No marketing language.

> "Reads a file from disk and returns its contents as a string."

### 2. When to Use It

Specific scenarios where this tool is the right choice.

> "Use when you need to read file contents for editing, analysis, or reference."

### 3. When NOT to Use It

Equally important. Prevents misuse.

> "Do not use for binary files (images, compiled code). Do not use for directories -- use list_directory instead."

### 4. Parameters

Each parameter needs: name, type, description, constraints, and a default if applicable.

> `file_path` (string, required): Absolute path to the file. Must start with `/`. Relative paths will fail.

### 5. Examples

1-5 realistic invocations showing common use cases. Models learn faster from examples than from descriptions.

```json
{ "file_path": "/home/user/project/src/main.py" }
```

### 6. Error Messages

What errors can occur and what they mean.

> "FileNotFoundError: The path does not exist. Check spelling and confirm the file was not moved or deleted."

## Poka-Yoke Parameters

Poka-yoke means mistake-proofing. Design parameters so wrong usage is impossible or immediately caught.

**Absolute paths, not relative:**
```
# Bad: accepts "src/main.py" (ambiguous -- relative to what?)
# Good: requires "/home/user/project/src/main.py" (unambiguous)
```

**Enums over free text:**
```
# Bad: "format" accepts any string
# Good: "format" accepts one of ["json", "csv", "table"]
```

**Validated ranges:**
```
# Bad: "limit" accepts any number (what if they pass -1? or 10 million?)
# Good: "limit" accepts 1-1000, defaults to 100
```

**Required vs optional made explicit:**
Don't make the model guess which parameters are needed. Mark them clearly.

## Actionable Error Messages

When a tool fails, the error message is the model's only signal for what to do next. Generic errors waste context on retry loops.

**Bad:**
```
Error: Operation failed.
```

**Good:**
```
Error: File not found at /home/user/project/src/main.py.
The directory /home/user/project/src/ exists but contains: [app.py, utils.py, config.py].
Did you mean one of these files?
```

**Bad:**
```
Error: Invalid input.
```

**Good:**
```
Error: Parameter "date" must be in YYYY-MM-DD format. Received "March 5th". Example: "2025-03-05".
```

The pattern: **what went wrong** + **what the valid state looks like** + **how to fix it**.

## Response Format Parameter

Add a `response_format` or `detail_level` parameter to tools that return variable amounts of data:

- `"concise"` -- just the facts, minimal tokens
- `"detailed"` -- full output with context

This lets the agent control its own context usage. For a quick check, use concise. For deep analysis, use detailed.

## MCP Tool Filtering

When connecting MCP servers that expose many tools, use `allowed_tools` to filter down to what's actually needed for the project.

A server with 50 tools where you use 5 wastes tokens on 45 unused descriptions. Filter to just the 5.

```json
{
  "mcpServers": {
    "database": {
      "command": "db-mcp-server",
      "allowed_tools": ["query", "list_tables", "describe_table"]
    }
  }
}
```

## Consistent Namespacing

When you have tools from multiple services, prefix with the service name:

```
github_create_issue
github_list_prs
slack_send_message
slack_read_channel
db_query
db_list_tables
```

Without prefixes, the model has to infer which service `create` or `list` refers to. With prefixes, it's unambiguous.

## Evaluation Test Suites

Test your tools the same way you test your code:

1. **Happy path** -- does the tool work with valid input?
2. **Edge cases** -- empty input, maximum values, Unicode, special characters
3. **Error cases** -- missing required params, invalid types, nonexistent resources
4. **Description accuracy** -- does the model pick the right tool for a given task? (This is the test most people skip.)

Run description accuracy tests by giving a model a task and a list of tools, then checking which tool it selects. If it picks the wrong one, the description needs work.

## Template

See `tool-definition.json.tmpl` for a JSON template covering all these elements.
