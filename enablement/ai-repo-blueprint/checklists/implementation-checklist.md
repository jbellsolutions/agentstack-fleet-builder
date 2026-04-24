# Implementation Checklist

Every practice from the blueprint, organized by impact. Start at Priority 1 and work down.

---

## Priority 1 -- High Impact

These give AI tools the most to work with. Do these first.

- [ ] **1. CLAUDE.md** -- Build commands, session checklists, compaction rules, search strategy. This is the single highest-leverage file in the repo. Without it, every AI session starts blind.

- [ ] **2. init.sh** -- Standardized setup script. One command to go from clone to working environment. No guessing about dependencies, no missing steps.

- [ ] **3. .claude/agents/** -- Specialized subagents for distinct tasks (code review, testing, refactoring, docs). Each agent gets a focused system prompt and constrained scope.

- [ ] **4. .claude/skills/** -- Project-specific workflows as reusable skills. Encode your team's processes so the AI follows them consistently.

- [ ] **5. Multi-tool context files** -- AGENTS.md (Codex), GEMINI.md (Gemini CLI), .cursor/rules/ (Cursor). Same core info adapted to each tool's conventions. Don't lock yourself to one tool.

---

## Priority 2 -- Structure

These organize work so AI tools can track state across sessions.

- [ ] **6. features.json** -- Structured task tracking with IDs, categories, statuses, and step breakdowns. Machine-readable. AI tools can pick up where you left off.

- [ ] **7. Hooks in .claude/settings.json** -- Auto-lint after edits, format on save, run checks before commit. The AI shouldn't ship code that fails your standards.

- [ ] **8. llms.txt** -- LLM-friendly documentation at the repo root. A condensed, machine-readable summary of what this project is and how it works.

- [ ] **9. claude-progress.txt** -- Session handoff log. What was done, what's next, what's blocked. Updated at the end of every session so the next one picks up clean.

- [ ] **10. Permission tiers** -- Document what the AI can do freely, what needs confirmation, and what's off-limits. Explicit boundaries prevent accidents.

---

## Priority 3 -- Advanced

These separate good setups from great ones.

- [ ] **11. Eval infrastructure** -- 20+ test cases that validate AI output quality. Not just unit tests -- evals that check whether the AI's work meets your bar.

- [ ] **12. Context strategy** -- Documented approach for what goes in the root context file vs. subdirectory context files. Prevents context bloat and keeps token budgets tight.

- [ ] **13. Session startup/end checklists** -- Explicit steps the AI runs at the start and end of every session. Confirm directory, read recent history, establish baseline, update handoff log.

- [ ] **14. Sprint contract templates** -- Structured agreements for what a sprint should produce. Acceptance criteria, scope boundaries, deliverables. Keeps the AI from drifting.

- [ ] **15. Tool definitions with examples** -- Document each tool the AI has access to with usage examples. Reduces trial-and-error.

- [ ] **16. Machine-parseable error logging** -- Structured error output (JSON, not free text). AI tools can parse it, diagnose it, and fix it without guessing at log formats.

- [ ] **17. Progressive tool disclosure** -- Start sessions with basic tools. Unlock advanced ones as the AI demonstrates competence on simpler tasks.

- [ ] **18. Data filtering layer** -- Control what data the AI can see and when. Sensitive configs, credentials, customer data -- gate access explicitly.

- [ ] **19. Container/CI resource config** -- Define CPU, memory, and timeout limits for AI-driven CI jobs. Prevent runaway builds and keep costs predictable.

---

## Tracking Progress

Mark items as you go. When Priority 1 is done, run the [AI Readiness Scorecard](ai-readiness.md) to see where you stand. Then move to Priority 2.

The goal is not to check every box on day one. The goal is to get the high-impact items in place fast, then layer on structure and advanced practices as the project matures.
