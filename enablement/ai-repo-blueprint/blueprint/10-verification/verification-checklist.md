# Verification Checklist

Run through this before shipping any change. Skip items that don't apply to your change type (e.g., skip visual verification for a backend-only change).

## Required for Every Change

- [ ] **All tests pass.** Run the full test suite, not just the tests you wrote. `npm test`, `pytest`, `go test ./...`, or whatever applies.
- [ ] **Linter clean.** Zero warnings, zero errors. If you disabled a rule, document why in a comment.
- [ ] **No new warnings.** Compare the warning count before and after your change. New warnings are new problems.
- [ ] **Commit message is descriptive.** Says what changed and why. "Fix bug" is not descriptive. "Fix race condition in session cleanup that caused stale locks" is.

## If the Change Touches UI

- [ ] **Visual verification.** Open the page, confirm it looks right. Screenshot if possible.
- [ ] **Responsive check.** Test at mobile, tablet, and desktop widths.
- [ ] **Interaction check.** Click buttons, fill forms, navigate. Confirm behavior matches intent.
- [ ] **Accessibility basics.** Tab order works. Images have alt text. Color contrast is sufficient.

## If the Change Affects Performance

- [ ] **No performance regressions.** Compare before/after load times, query times, or bundle size.
- [ ] **No N+1 queries.** Check database query count for list endpoints.
- [ ] **No unnecessary re-renders.** For frontend, confirm components don't render more than expected.

## If the Change Involves Security

- [ ] **Input validation.** All user input is validated and sanitized.
- [ ] **Authentication checked.** Protected endpoints require auth. Public endpoints are intentionally public.
- [ ] **No secrets in code.** No API keys, passwords, or tokens in source files.
- [ ] **Dependencies scanned.** Run `npm audit`, `pip audit`, or equivalent.

## If the Change Updates Documentation

- [ ] **Documentation matches code.** API docs reflect actual behavior. README instructions work.
- [ ] **Examples run.** Code examples in docs produce the expected output.
- [ ] **Links work.** Internal links point to existing files. External links resolve.

## Final Checks

- [ ] **Git status clean.** No untracked files that should be committed. No staged files that shouldn't be.
- [ ] **Branch is up to date.** Merge or rebase from the base branch before pushing.
- [ ] **CI will pass.** If you can run CI checks locally, do so. Don't treat CI as your first test run.
