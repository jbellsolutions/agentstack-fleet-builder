# Session Checklist

Reference guide for starting and ending agent sessions in multi-session workflows. Not a template -- use this as-is.

## Session Startup

Do these in order. Don't skip steps.

### 1. Orient

```bash
pwd                         # Confirm you're in the right repo
git branch                  # Confirm you're on the right branch
git log --oneline -10       # See what happened recently
git status                  # Check for uncommitted changes
```

If there are uncommitted changes from a previous session, decide: commit them, stash them, or discard them. Don't start work on top of unknown state.

### 2. Read Context

Read these files in order:

1. **CLAUDE.md** (or project instructions file) -- conventions, constraints, tooling
2. **Progress file** (e.g., `docs/progress.md` or `PROGRESS.md`) -- what's done, what's next, blockers
3. **Sprint contract** (if one exists) -- current deliverables and acceptance criteria

Don't read the entire codebase. The progress file tells you where to focus.

### 3. Pick a Task

From the progress file or sprint contract, identify the single next task. Don't try to hold multiple tasks in context.

### 4. Verify Baseline

Before changing anything, confirm the system works:

```bash
# Run whatever applies to your project
./scripts/init.sh           # or: npm install, pip install, etc.
npm test                    # or: pytest, go test, cargo test
npm run build               # or: make, cargo build
npm run lint                # optional but recommended
```

If baseline tests fail, fix that first. Don't start new work on a broken foundation.

### 5. Start Work

Now you have:
- Orientation (right repo, right branch, clean state)
- Context (project conventions, current progress)
- A single task (from the sprint contract or progress file)
- A verified baseline (tests pass, build works)

Begin the task.

---

## Session End

Do these before ending every session. No exceptions.

### 1. Commit Your Work

```bash
git add <specific files>
git commit -m "descriptive message about what changed and why"
```

Use descriptive commit messages. "WIP" is not descriptive. "Add user validation endpoint with email format check" is.

If the work isn't ready to commit, stash it and note that in the progress file.

### 2. Update Progress File

Add an entry with:

- **Date/session identifier**
- **What was completed** (specific deliverables, not "made progress")
- **What's in progress** (if anything is half-done, say what's left)
- **Blockers** (anything preventing forward progress)
- **Decisions made** (and why -- the next session needs the rationale)
- **Next steps** (specific, actionable items for the next session)

### 3. Note Blockers

If you hit a blocker, write it down with enough detail that the next session (or a human) can resolve it:

- What you tried
- What failed
- What error message or behavior you saw
- What you think the fix might be

### 4. Clean Up

```bash
# Remove temp files
rm -f /tmp/debug-*.log
rm -f /tmp/test-output-*.txt

# Check for accidentally created files
git status
```

Don't leave debugging artifacts in the repo. Don't leave print statements in production code.

### 5. Final State Check

```bash
git log --oneline -5        # Confirm your commits look right
npm test                    # Confirm tests still pass
git status                  # Confirm nothing is left uncommitted
```

The repo should be in a clean, working state when you leave it.

---

## Quick Reference

| Phase | Action | Why |
|---|---|---|
| Start | `pwd`, `git log` | Know where you are |
| Start | Read CLAUDE.md, progress file | Know the rules and current state |
| Start | Run tests | Confirm baseline works |
| Start | Pick one task | Stay focused |
| End | Commit with message | Preserve work |
| End | Update progress file | Enable clean handoff |
| End | Note blockers | Don't lose debugging context |
| End | Clean up temp files | Leave the repo clean |
| End | Run tests | Confirm nothing broke |
