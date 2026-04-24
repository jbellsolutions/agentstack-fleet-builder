# 12 - Advanced Patterns

Patterns that go beyond basic agent setup. Each has its own detail file. Start with the pattern most relevant to your bottleneck -- you don't need all of them.

## Patterns

### [Progressive Tool Disclosure](progressive-tool-disclosure.md)

Load only the tools you need, when you need them. Keep 3-5 frequently used tools always loaded, put everything else behind a search utility. Measured result: 85% token reduction in tool descriptions.

### [Data Filtering](data-filtering.md)

Filter data before it enters the model's context. Agents should see 5 representative rows, not 10,000. Keep raw data in the execution environment and only surface what the model needs to make decisions.

### [Contextual Retrieval](contextual-retrieval.md)

RAG optimization. The headline: prepending 50-100 tokens of chunk context before embedding cuts retrieval failures by 67%. Also covers hybrid search (semantic + lexical) and when to skip RAG entirely.

### [Multi-Agent Patterns](multi-agent-patterns.md)

Eight coordination patterns distilled from Anthropic, Google, OpenAI, and Cursor. Starts with "single well-prompted agent" (the default) and scales up to full autonomous agents. Includes when to use each and when they're overkill.

### [Container and CI/CD Configuration](container-config.md)

Resource configuration for running agents in CI/CD. The key insight: if your guaranteed allocation equals your kill threshold, expect 5.8% spurious failures from resource spikes. Set ceilings at 3x per-task spec.
