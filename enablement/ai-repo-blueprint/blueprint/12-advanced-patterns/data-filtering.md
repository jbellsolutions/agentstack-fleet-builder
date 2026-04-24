# Data Filtering

## The Problem

An agent asked to "analyze the sales data" pulls 10,000 rows into context. It can't process them meaningfully, the response quality drops, and you've burned most of your context window on raw data.

## The Rule

**Filter before context.** The model sees the summary, not the source.

## Strategies

### 1. Show Samples, Not Datasets

When working with data, show the agent a representative sample:

```python
# Bad: load all 10,000 rows into context
data = db.query("SELECT * FROM orders")

# Good: show 5 rows so the agent understands the schema and can write code
sample = db.query("SELECT * FROM orders LIMIT 5")
count = db.query("SELECT COUNT(*) FROM orders")
# Agent sees: 5 example rows + total count
# Agent writes: code that processes all 10,000 rows in the execution environment
```

The agent needs to understand the shape of the data. It does not need to see all of it.

### 2. Keep Intermediate Data in Execution Environment

When the agent writes analysis code, the data stays in the runtime (database, DataFrame, file on disk). Only the results enter the model's context.

```
Agent writes: SQL query that aggregates sales by region
Database runs: query processes 10,000 rows
Agent sees: 8 rows of aggregated results
```

The 10,000 rows never touch the context window.

### 3. Sensitive Content Never Enters Context

Some data should never be in the model's context at all:

- PII (names, emails, addresses, SSNs)
- Authentication credentials
- Encryption keys
- Raw financial records with account numbers

For these, use tokenization or proxy values:

```python
# Bad: real customer data in context
{"name": "Alice Smith", "email": "alice@example.com", "ssn": "123-45-6789"}

# Good: tokenized data in context
{"name": "CUSTOMER_001", "email": "EMAIL_001", "ssn": "[REDACTED]"}
```

The agent works with tokens. Your code maps tokens back to real values at execution time, outside the model's context.

### 4. Credential Proxying

When agents need to interact with authenticated services:

- Store credentials in environment variables or secret managers
- Give the agent a tool that uses the credential without exposing it
- The agent calls `deploy(env="staging")`, not `deploy(api_key="sk-abc123")`

The credential exists in the tool's runtime, never in the conversation.

## Implementation Checklist

- [ ] Database tools return paginated results with a default limit
- [ ] File reading tools have a max line count or byte limit
- [ ] API response tools truncate large payloads
- [ ] Sensitive fields are redacted or tokenized before entering context
- [ ] Credentials are accessed through tools, not passed as parameters
- [ ] Large datasets are processed in execution environments, not in context

## When to Apply

Always. There is no scenario where putting 10,000 rows in context outperforms putting 5 rows in context and letting the agent write code that processes all 10,000 in the execution environment.
