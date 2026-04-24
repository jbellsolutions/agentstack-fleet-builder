# Fix Issue

## When to Use

When there's a bug report or issue to resolve. Works for GitHub issues, linear tickets, or any described problem.

## Phases

### Phase 1: Understand the Issue

1. Read the issue description fully
2. Identify: what's the expected behavior? What's the actual behavior?
3. Find reproduction steps if provided
4. Check if there's a related test that demonstrates the failure

### Phase 2: Explore the Codebase

1. Search for files related to the issue (feature name, error message, affected component)
2. Read the relevant source files
3. Trace the code path from input to the point of failure
4. Check git blame to understand recent changes in the area

### Phase 3: Plan the Fix

1. State the root cause in one sentence
2. Describe the fix approach
3. List the files that need to change
4. Identify potential side effects of the change
5. Get confirmation before proceeding (if working interactively)

### Phase 4: Implement

1. Make the smallest change that fixes the issue
2. Follow existing code patterns in the affected files
3. Add or update error handling if the bug was caused by missing guards
4. Don't refactor unrelated code in the same change

### Phase 5: Test

1. Write a test that reproduces the original bug (it should fail without the fix)
2. Apply the fix and confirm the new test passes
3. Run the full test suite to check for regressions
4. If the project has type checking, run it

### Phase 6: Commit

1. Commit with a message that references the issue: `fix: description (#issue-number)`
2. Include what was broken and what fixed it in the commit body
3. Update progress tracking if the project uses it

## Done When

- The reported behavior is fixed
- A test covers the fix
- All existing tests pass
- The change is committed with a descriptive message
