# AI-Readiness Scorecard

Score any repo's readiness for AI coding tools on a 0-100 scale. Walk through each item, tally points, get a rating.

---

## 1. Context Files (25 pts)

- [ ] CLAUDE.md exists with build/test/lint commands (5 pts)
- [ ] CLAUDE.md includes session checklists (3 pts)
- [ ] CLAUDE.md includes compaction rules (3 pts)
- [ ] CLAUDE.md includes search strategy (2 pts)
- [ ] AGENTS.md exists (3 pts)
- [ ] GEMINI.md exists (3 pts)
- [ ] .cursor/rules/ with at least 1 rule (3 pts)
- [ ] Hierarchical context in subdirectories (3 pts)

**Subtotal: ___ / 25**

---

## 2. Repo Structure (20 pts)

- [ ] .claude/agents/ with at least 1 subagent (4 pts)
- [ ] .claude/skills/ with at least 1 skill (4 pts)
- [ ] init.sh or setup script (3 pts)
- [ ] features.json or structured task tracking (3 pts)
- [ ] llms.txt (3 pts)
- [ ] claude-progress.txt or session handoff log (3 pts)

**Subtotal: ___ / 20**

---

## 3. Automation & Safety (20 pts)

- [ ] Hooks in .claude/settings.json (5 pts)
- [ ] Permission tiers documented (5 pts)
- [ ] Auto-linting after edits (5 pts)
- [ ] Protected directories defined (5 pts)

**Subtotal: ___ / 20**

---

## 4. Verification (20 pts)

- [ ] Tests exist and pass (5 pts)
- [ ] Linter configured (3 pts)
- [ ] CI/CD pipeline (4 pts)
- [ ] Eval suite with 20+ test cases (4 pts)
- [ ] Machine-parseable error logging (4 pts)

**Subtotal: ___ / 20**

---

## 5. Advanced (15 pts)

- [ ] Context strategy documented (3 pts)
- [ ] Session checklist in CLAUDE.md (3 pts)
- [ ] Sprint contract template (3 pts)
- [ ] Tool definitions with examples (3 pts)
- [ ] Data filtering layer (3 pts)

**Subtotal: ___ / 15**

---

## Total Score: ___ / 100

### Rating Scale

| Score | Rating | What it means |
|-------|--------|---------------|
| 90-100 | Reference | Fully optimized. Other teams should copy this. |
| 75-89 | Production | Solid setup. AI tools work well here. |
| 50-74 | Ship ready | Functional but missing structure. AI tools stumble on context gaps. |
| 25-49 | Draft | Bare minimum. AI tools guess more than they should. |
| 0-24 | Prototype | No AI-tool support. Every session starts cold. |

### How to use this

1. Clone or open the repo you want to score
2. Check each box that applies
3. Add up points per section
4. Sum the subtotals
5. Look up your rating

Fix the lowest-scoring section first. That's where you get the most improvement per hour spent.
