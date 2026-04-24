# 11 - Error Logging for Agents

Error output is a signal channel. For human developers, a stack trace is useful context. For AI agents, a stack trace is wasted tokens. Design your error output so agents can parse it, act on it, and move on.

## The Rule

```
ERROR: <reason> | file: <path> | line: <number>
```

One line. Machine-parseable. The agent can grep for `ERROR:`, extract the reason, and decide what to do.

## Good vs Bad Error Output

### Bad: Multi-Line Stack Trace

```
Traceback (most recent call last):
  File "/app/src/handlers/user.py", line 47, in create_user
    validate_email(email)
  File "/app/src/validators/email.py", line 12, in validate_email
    if not re.match(pattern, value):
  File "/usr/lib/python3.11/re/__init__.py", line 192, in match
    return _compile(pattern, flags).match(string)
TypeError: expected string or bytes-like object, got 'NoneType'
```

This is 7 lines. The agent needs exactly one piece of information: `email` was `None` when it should have been a string. The rest is noise that fills the context window.

### Good: Structured Single-Line Error

```
ERROR: validate_email received None, expected string | file: src/validators/email.py | line: 12
```

One line. The agent knows what failed, where, and why. It can go fix it.

### Bad: Verbose Logging Without Markers

```
[2025-03-15 14:23:01] Starting user creation process
[2025-03-15 14:23:01] Received request body: {"name": "John", "email": null}
[2025-03-15 14:23:01] Validating email field
[2025-03-15 14:23:01] Email validation failed
[2025-03-15 14:23:01] Returning 400 response
```

Five lines, no structured markers. The agent has to read all of them to figure out what happened. And "Email validation failed" doesn't say why.

### Good: Structured Log Levels

```
INFO: User creation started | request_id: abc123
ERROR: Email validation failed -- received null, expected non-empty string | file: src/handlers/user.py | line: 47
```

Two lines. The INFO line provides context. The ERROR line is actionable. An agent can skip INFO lines entirely and only process ERROR lines.

## Formatting Patterns

### Pattern 1: Single-Line Errors

Best for: simple failures with a clear cause.

```
ERROR: <what_failed> -- <why> | file: <path> | line: <number>
```

Examples:
```
ERROR: File not found -- /app/config/prod.yaml does not exist | file: src/config.py | line: 23
ERROR: Type mismatch -- expected int for 'age', got string "twenty" | file: src/models/user.py | line: 91
ERROR: Connection refused -- database at localhost:5432 not responding | file: src/db/pool.py | line: 15
```

### Pattern 2: Error with Fix Suggestion

Best for: errors where the fix is known.

```
ERROR: <what_failed> | fix: <how_to_fix> | file: <path> | line: <number>
```

Examples:
```
ERROR: Missing required env var DATABASE_URL | fix: add DATABASE_URL to .env file | file: src/config.py | line: 8
ERROR: Import failed for 'pandas' | fix: run 'pip install pandas' or add to requirements.txt | file: src/analysis.py | line: 1
```

### Pattern 3: Test Failure Summary

Best for: test suite output that an agent needs to act on.

```
FAIL: test_name | expected: <value> | got: <value> | file: <path> | line: <number>
PASS: test_name
```

Examples:
```
FAIL: test_user_creation | expected: 201 | got: 400 | file: tests/test_users.py | line: 34
FAIL: test_email_validation | expected: error for empty string | got: no error | file: tests/test_validators.py | line: 18
PASS: test_user_deletion
PASS: test_user_update
SUMMARY: 2 passed, 2 failed
```

The agent can parse FAIL lines, ignore PASS lines, and read the SUMMARY to decide whether to continue.

## Anti-Patterns

### Anti-Pattern 1: Stack Traces as Primary Output

Stack traces are useful for human debugging sessions where you're stepping through code. For agents, they're context pollution. If you must include them, put the structured error first and the stack trace behind a `--verbose` flag.

### Anti-Pattern 2: Interleaved Output

```
Building module A... done
Building module B... error
Error details follow:
Module B failed because dependency X was not found
Building module C... done
WARNING: Module B was skipped
```

The error information is scattered across multiple lines with unrelated output in between. The agent has to reconstruct the timeline. Put errors together, clearly marked.

### Anti-Pattern 3: Logging Without Levels

```
Processing started
Found 15 records
Record 3 has invalid data
Skipping record 3
Processing complete, 14 records processed
```

Is "Record 3 has invalid data" an error? A warning? Informational? Without log levels, the agent can't filter and has to treat everything as potentially important.

## Implementation Tips

1. **Use structured logging libraries** (e.g., `structlog` for Python, `pino` for Node) that output JSON or key-value pairs.

2. **Configure log format per environment.** Human-readable for local development, machine-parseable for CI and agent consumption.

3. **Prefix matters.** `ERROR:`, `WARN:`, `INFO:`, `DEBUG:` -- pick a convention and stick with it. Agents can grep for the prefix they care about.

4. **Keep it on one line.** If you need to include structured data, use JSON on a single line rather than pretty-printed multi-line output.

5. **Summarize at the end.** After a batch operation, emit a summary line: `SUMMARY: 14 passed, 1 failed, 0 skipped`. The agent reads the summary first and only digs into details if needed.
