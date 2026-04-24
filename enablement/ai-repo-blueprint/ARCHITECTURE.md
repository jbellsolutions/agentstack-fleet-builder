# Architecture

## How the Project is Organized

Five directories, each with a specific job. They build on each other.

```
research/     Evidence base (the "why")
    |
    v
blueprint/    Practices and templates (the "what")
    |
    v
checklists/   Scoring rubrics (the "how much")
    |
    v
quick-start/  Ready-to-copy files (the "just do it")
    |
    v
skills/       Auto-apply automation (the "do it for me")
```

## research/

Raw findings from five parallel research agents. This is the evidence base -- every practice in the blueprint maps back to something here.

Organized by source:
- `anthropic/` -- 21 engineering articles on Claude Code, prompt engineering, tool use, agent design
- `cursor/` -- Cursor docs analysis: rules system, context management, .cursor/ config
- `google/` -- DeepMind research papers, DORA findings on engineering effectiveness
- `openai/` -- Codex CLI docs, Agents SDK architecture, tool-use patterns
- `synthesis/` -- Cross-tool consensus, conflicts, and resolution notes
- `sources.md` -- Master list of every source with links

You read research when you want to know *why* a practice exists.

## blueprint/

The practices themselves. 19+ best practices organized into 12 categories, numbered by priority.

**High-impact fundamentals (01-06):**
- 01-project-context -- CLAUDE.md, AGENTS.md, GEMINI.md
- 02-cursor-rules -- .cursor/rules/ configuration
- 03-tool-integration -- Commands, scripts, hooks
- 04-testing-practices -- Test patterns AI tools need
- 05-code-conventions -- Style, naming, structure
- 06-documentation -- llms.txt, context strategy

**Advanced practices (07-12):**
- 07-subagent-definitions -- Security reviewer, test writer, code reviewer
- 08-skill-definitions -- Fix-issue, deploy, review-pr
- 09-eval-infrastructure -- Eval framework templates
- 10-session-management -- Progress tracking, handoff
- 11-security-patterns -- Permissions, hooks, trust boundaries
- 12-ci-cd-integration -- AI-aware CI/CD patterns

Each category directory contains practice subdirectories. Each practice has:
- `README.md` -- What it is, why it matters, how to implement, which research backs it
- Template files (`.tmpl`) -- Ready to customize with `{{PLACEHOLDER}}` values

You read blueprint when you want to understand a practice and implement it manually.

## checklists/

Scoring rubrics for auditing any repo's AI-readiness.

- `ai-readiness-score.md` -- The 0-100 scoring rubric. Weighted by impact.
- `practice-checklist.md` -- Per-practice completion tracker. Check off what exists.

You use checklists when you want to measure where a repo stands and what's missing.

## quick-start/

Ready-to-copy files for three common repo types. These are NOT templates -- they have sensible defaults baked in and need zero customization to be useful.

- `python-repo/` -- Python project files (CLAUDE.md, pyproject.toml patterns, etc.)
- `node-repo/` -- Node project files (CLAUDE.md, package.json patterns, etc.)
- `general-repo/` -- Language-agnostic files that work anywhere

You use quick-start when you want to add AI-readiness to a repo in under a minute.

## skills/

The auto-apply skill. Point it at any repo and it:
1. Detects your language, framework, tooling
2. Scores current AI-readiness (0-100)
3. Builds a gap list
4. Implements every missing practice
5. Re-scores and reports

You use the skill when you want the machine to do it all.

## Why This Structure

The flow is intentional: research justifies the practices, practices become templates, checklists measure compliance, quick-starts remove friction, and the skill automates everything.

Each layer can be used independently. You can read just the research. You can copy just the quick-start files. You can run just the skill. But they all connect -- the skill implements the practices from the blueprint, which are scored by the checklists, which are justified by the research.
