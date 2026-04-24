# AI Repo Blueprint

A complete blueprint for making any repo AI-tool-ready. Backed by original research across Anthropic, Cursor, Google DeepMind, and OpenAI.

Stop guessing what AI coding tools want from your repo. We did the research so you don't have to.

## What's Inside

```
ai-repo-blueprint/
  research/          Raw findings from 5 parallel research agents
  blueprint/         19+ practices as copy-ready templates
  checklists/        Scoring rubrics to audit any repo (0-100)
  quick-start/       Copy-paste starters for Python, Node, and general repos
  skills/            Auto-apply skill that does everything for you
```

- **research/** -- The evidence base. Raw analysis of 21 Anthropic engineering articles, Cursor documentation, Google DeepMind/DORA research, and OpenAI Codex/Agents SDK. Every recommendation traces back to a source.
- **blueprint/** -- 19+ best practices organized into 12 categories by priority. Categories 01-06 are high-impact fundamentals. Categories 07-12 are advanced practices. Each practice includes a README.md (what/why/how) and template files (.tmpl) ready to customize.
- **checklists/** -- AI-readiness scoring rubrics. Audit any repo and get a score from 0-100. Know exactly where the gaps are.
- **quick-start/** -- Ready-to-copy files (not templates) for three repo types: `python-repo/`, `node-repo/`, and `general-repo/`. Drop them in and go.
- **skills/** -- The `/apply-blueprint` skill. Point it at any repo and it auto-detects your stack, scores your AI-readiness, and implements every missing practice.

## Quick Start

### Option A: Copy files manually

Pick your stack and copy the matching quick-start files into your project root:

```bash
# Python projects
cp -r quick-start/python-repo/* /path/to/your/project/

# Node projects
cp -r quick-start/node-repo/* /path/to/your/project/

# Everything else
cp -r quick-start/general-repo/* /path/to/your/project/
```

Then customize the `{{PLACEHOLDER}}` values in each file.

### Option B: Auto-apply (recommended)

If you have the skill installed, just tell Claude:

```
/apply-blueprint
```

Or say any of: "make this repo AI-ready", "apply best practices", "AI-optimize this repo". The skill auto-detects your stack, scores your current state, and fills every gap.

## Research Methodology

Five parallel research agents analyzed source material simultaneously:

1. **Anthropic Agent** -- 21 engineering articles covering Claude Code architecture, prompt engineering, tool use patterns, and agent design
2. **Cursor Agent** -- Full Cursor documentation including rules system, context management, and .cursor/ configuration
3. **Google Agent** -- DeepMind research papers and DORA (DevOps Research and Assessment) findings on engineering effectiveness
4. **OpenAI Agent** -- Codex CLI documentation, Agents SDK architecture, and tool-use patterns
5. **Synthesis Agent** -- Cross-referenced all findings, identified consensus patterns, flagged contradictions

Every practice in the blueprint maps to at least one research source. No opinion without evidence.

## Directory Structure

```
ai-repo-blueprint/
  README.md              This file
  CLAUDE.md              Dev guide for contributing to this project
  ETHOS.md               Project philosophy
  ARCHITECTURE.md        How and why the project is organized this way
  VERSION                Current version
  CHANGELOG.md           Release history
  LICENSE                MIT

  research/
    anthropic/           Findings from 21 Anthropic articles
    cursor/              Cursor docs analysis
    google/              DeepMind + DORA findings
    openai/              Codex + Agents SDK analysis
    synthesis/           Cross-tool consensus and conflicts
    sources.md           All sources with links

  blueprint/
    01-project-context/          CLAUDE.md, AGENTS.md, GEMINI.md
    02-cursor-rules/             .cursor/rules/ configuration
    03-tool-integration/         Commands, scripts, hooks
    04-testing-practices/        Test patterns AI tools need
    05-code-conventions/         Style, naming, structure
    06-documentation/            llms.txt, context strategy
    07-subagent-definitions/     Security reviewer, test writer, code reviewer
    08-skill-definitions/        Fix-issue, deploy, review-pr
    09-eval-infrastructure/      Eval framework templates
    10-session-management/       Progress tracking, handoff
    11-security-patterns/        Permissions, hooks, trust boundaries
    12-ci-cd-integration/        AI-aware CI/CD patterns

  checklists/
    ai-readiness-score.md        0-100 scoring rubric
    practice-checklist.md        Per-practice completion tracker

  quick-start/
    python-repo/                 Ready-to-copy Python project files
    node-repo/                   Ready-to-copy Node project files
    general-repo/                Ready-to-copy general project files

  skills/
    apply-blueprint/
      SKILL.md                   Auto-apply skill
```

## License

MIT -- see [LICENSE](LICENSE).
