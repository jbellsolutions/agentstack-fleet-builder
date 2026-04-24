# Review PR

## When to Use

When a pull request needs review before merging. Works for both reviewing your own PRs and reviewing others' PRs.

## Phases

### Phase 1: Read the Diff

1. Read the PR description to understand the intent
2. Check the diff: `git diff main...HEAD` (or the appropriate base branch)
3. List all files changed and categorize them:
   - Source code changes
   - Test changes
   - Configuration changes
   - Documentation changes
4. Note the scope: how many files, how many lines changed

### Phase 2: Check for Issues

Run through each category:

**Correctness**
- Does the code do what the PR description says?
- Are there logic errors, off-by-one mistakes, or missing edge cases?
- Are error conditions handled?

**Tests**
- Are there tests for the new behavior?
- Do the tests cover edge cases and error paths?
- Are existing tests updated if behavior changed?

**Security**
- Is user input validated?
- Are there new API endpoints without authentication?
- Are secrets or credentials exposed?

**Performance**
- Are there N+1 queries or unnecessary loops?
- Are there new API calls in hot paths?
- Is pagination used for list endpoints?

**Style**
- Does the code follow project conventions?
- Are names clear and descriptive?
- Is the code readable without comments explaining the "what"?

### Phase 3: Run Tests

1. Check out the PR branch
2. Run the full test suite: `{{TEST_CMD}}`
3. Run the linter: `{{LINT_CMD}}`
4. Note any failures

### Phase 4: Provide Feedback

Structure the review as:

```
## PR Review: [PR Title]

### Summary
One paragraph on what this PR does and whether it's ready to merge.

### Must Fix (Blocking)
- [file:line] Issue and why it needs to change

### Should Fix (Non-blocking)
- [file:line] Improvement that would make the code better

### Questions
- Things that need clarification

### Looks Good
- What was done well

### Verdict
APPROVE / APPROVE WITH CHANGES / REQUEST CHANGES
```

## Done When

- All changed files have been reviewed
- Tests have been run
- Structured feedback is provided
- A clear verdict is given
