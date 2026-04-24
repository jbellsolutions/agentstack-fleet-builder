# Permission Tiers

Three tiers for classifying agent operations. The goal: auto-approve everything safe, gate everything risky, and avoid the "click approve 50 times per session" problem.

## Tier 1: Safe (Auto-Approve)

These operations have no side effects and can't damage anything. Let them run without asking.

| Operation | Examples |
|-----------|---------|
| Read files | `Read`, `Glob`, `Grep` |
| Run linter | `eslint .`, `ruff check .`, `golangci-lint run` |
| Run tests | `pytest`, `npm test`, `go test ./...` |
| Run type checker | `tsc --noEmit`, `mypy .`, `pyright` |
| Git read operations | `git status`, `git log`, `git diff`, `git branch` |
| Inspect build output | `ls dist/`, `wc -c build/bundle.js` |

## Tier 2: Medium (Allow with Awareness)

These operations modify project files or create artifacts. They're part of normal work but should be trackable.

| Operation | Examples |
|-----------|---------|
| Edit project files | `Edit`, `Write` to source files |
| Run build | `npm run build`, `cargo build` |
| Git add and commit | `git add`, `git commit` |
| Install dependencies | `npm install`, `pip install` |
| Create new files | Writing new source files, test files |
| Run dev server | `npm run dev` (starts a process) |

For medium-tier operations, consider allowing them in the settings but reviewing the session log afterward.

## Tier 3: High-Risk (Require Approval)

These operations have side effects outside the project, are difficult to reverse, or could expose sensitive data. Always require explicit approval.

| Operation | Risk | Examples |
|-----------|------|---------|
| Shell commands with side effects | Can modify system state | `rm -rf`, `chmod`, `chown` |
| External API calls | Data leaves the machine | `curl`, `wget`, `fetch` to external URLs |
| Git push | Affects shared repo | `git push`, `git push --force` |
| Subagent spawns | Resource consumption | Starting new agent processes |
| Database operations | Data modification | `psql`, `mysql`, migration commands |
| Docker operations | System-level changes | `docker run`, `docker compose up` |
| Package publishing | Public release | `npm publish`, `cargo publish` |
| Destructive git operations | History rewrite | `git reset --hard`, `git rebase`, `git force-push` |

## Escalation Rules

When the agent keeps hitting denials, something is wrong with either the task or the permissions. Escalate:

**3 consecutive denials in the same category:**
The agent should stop and say: "I need [operation] to proceed, but it's being denied. Here's why I need it: [reason]. Should I proceed?"

**20 total denials in a session:**
The agent should stop entirely and say: "I've hit 20 permission denials this session. The permission setup might not match what this task requires. Let's review."

**High-risk operation needed for progress:**
The agent should:
1. Explain what it needs to do and why
2. Describe the specific command it wants to run
3. State the risk if something goes wrong
4. Wait for explicit approval

## Configuring for Your Team

Start permissive and tighten:

1. Begin with Tier 1 auto-approved and everything else requiring approval
2. After a week, review which Tier 2 operations you always approve -- move them to auto-approve
3. Keep Tier 3 operations gated indefinitely
4. Adjust per-project if some projects have higher risk tolerance

The goal is to reach a steady state where the agent asks for permission less than 5 times per session.
