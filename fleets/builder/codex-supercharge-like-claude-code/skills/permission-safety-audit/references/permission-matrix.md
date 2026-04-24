# Permission Matrix

Classify every action using this grid.

| Action type | Example | Default stance |
| --- | --- | --- |
| Read-only local | search, read, list | broadly allow |
| Mutating local | edit, write, format | allow only in scoped paths |
| Destructive local | delete, overwrite, reset | require explicit approval |
| External read | fetch docs, query APIs | allow with bounded domains or scopes |
| External write | create PR, send message, update issue | require explicit approval |
| Credential-bearing | secret access, keychain, tokens | minimize and audit strictly |

## Audit questions

- Can safe actions be pre-approved as patterns?
- Which actions need deny rules, not just prompts?
- Are decisions logged with enough context to replay?
- Are approval rules different for different agent roles?
- Is there a test that proves destructive actions still stop?
