# 10 - Verification

AI agents write code fast. Verification is how you make sure that speed isn't just generating bugs faster. Every strategy here serves the same goal: catch problems before they reach production, using signals that both humans and agents can act on.

## Tests as Signal

### TDD with AI Agents

The most effective pattern for AI-assisted development:

1. **Human writes the test** (or describes what the test should verify)
2. **Agent implements until the test passes**
3. **Human reviews the passing implementation**

This works because tests are unambiguous specifications. The agent doesn't have to guess what "make it work" means -- it has a concrete pass/fail signal.

```
# The flow
Write test → test fails (red) → agent implements → test passes (green) → human reviews → refactor if needed
```

Tests also serve as guardrails during refactoring. Tell the agent "refactor this module, all tests must keep passing" and it has a clear boundary for what it can change.

### Test Design for Agents

Write tests that give useful failure messages:

```python
# Bad: tells the agent nothing about what's wrong
assert result == expected

# Good: tells the agent exactly what happened
assert result == expected, f"Expected {expected} for input {input}, got {result}"
```

## Typed Languages as Railways

OpenAI calls this "AI railways" -- typed languages and strict linting create tracks that keep the agent on course.

- **TypeScript over JavaScript** -- the type checker catches errors before runtime
- **Python with type hints + mypy** -- same principle, enforced statically
- **Strict linter configs** -- no unused variables, no implicit any, no console.log in production

The compiler and linter act as automated reviewers. Every error they catch is one that doesn't reach code review.

```json
// tsconfig.json -- strict mode is the railway
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true
  }
}
```

## Browser Automation for Visual Verification

For UI work, screenshots and DOM assertions catch things tests miss:

- **Playwright MCP** or **Puppeteer MCP** -- run visual checks directly from the agent
- Take a screenshot after changes and compare against baseline
- Assert specific elements are visible, have correct text, correct positioning

This matters because an agent can produce code that passes unit tests but renders a broken layout. Visual verification closes that gap.

## Screenshot Comparison

For UI changes, capture before and after:

1. Screenshot the current state before changes
2. Make the changes
3. Screenshot the new state
4. Compare (diff tool, or just visual inspection by the agent or human)

Automated pixel-diff tools can flag changes, but even a manual comparison catches obvious regressions.

## Linter Output as Feedback Loop

Configure pre-commit hooks to run linters and feed the output back to the agent:

```bash
# .claude/settings.json hook example
{
  "hooks": {
    "pre-commit": "npm run lint -- --format compact"
  }
}
```

The compact format gives the agent a parseable list of issues it can fix immediately. Verbose formats waste context. See `11-error-logging/` for formatting guidance.

## Git Commits as Recovery Points

Compound errors -- where fixing one bug introduces another -- are expensive to debug. The fix is simple: commit often.

**The rule: commit after every working state.**

When something breaks after three changes, it's much faster to `git diff` or `git revert` than to debug the interaction between all three changes.

```bash
# After each logical change
git add <files>
git commit -m "Add email validation to user registration"

# If the next change breaks something
git diff HEAD~1              # See what changed
git revert HEAD              # Undo cleanly if needed
```

This is especially true for agents, which can make changes quickly and lose track of which change caused a regression.

## Spec-Before-Code

Google's "Waterfall in 15 Minutes" approach:

1. Write a short spec (what the feature does, edge cases, error handling)
2. Review the spec (human or evaluator agent)
3. Implement the spec
4. Verify against the spec

The spec takes 5 minutes to write and prevents 30 minutes of implementation rework. It's particularly effective because the agent can reference the spec during implementation instead of inferring intent from a vague task description.

## Verification Layers

These layers catch different classes of bugs:

| Layer | Catches | Speed |
|---|---|---|
| Type checker | Type mismatches, null errors | Instant |
| Linter | Style issues, unused code, common bugs | Seconds |
| Unit tests | Logic errors, edge cases | Seconds |
| Integration tests | Component interaction failures | Minutes |
| Visual check | Layout regressions, rendering bugs | Minutes |
| Manual review | Architecture issues, code clarity | Minutes |

Run the fast layers automatically (hooks), the slow layers before commit, and manual review before merge.

## See Also

- `verification-checklist.md` -- pre-ship checklist
- `11-error-logging/` -- formatting error output for agent consumption
- `05-hooks-and-permissions/` -- automating verification with hooks
