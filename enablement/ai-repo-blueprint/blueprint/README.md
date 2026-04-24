# AI Repo Blueprint -- Practice Areas

Twelve practices that make a codebase work well with AI coding agents. Ordered by impact -- start at the top, work down.

## Quick Reference

| # | Practice | Impact | What It Adds |
|---|----------|--------|-------------|
| 01 | Context Files | **High** | CLAUDE.md, AGENTS.md, GEMINI.md, .cursor/rules/ -- tells each tool how your project works |
| 02 | Repo Structure | **High** | Standard directories, machine-readable task tracking, LLM-friendly docs |
| 03 | Agents & Skills | **High** | Specialized subagents for review, testing, security; reusable workflow skills |
| 04 | Cursor Rules | **High** | Activation-based rules that fire on file type, agent request, or always-on |
| 05 | Hooks & Permissions | **High** | Automated lint/format on save, blocked directories, permission tiers |
| 06 | Eval Infrastructure | **High** | Task-based evals, graders, pass@k metrics, LLM-as-Judge scoring |
| 07 | Context Management | Medium | Token budgeting, compaction rules, hierarchical context placement |
| 08 | Long-Running Agents | Medium | Headless workflows, checkpoint/resume, timeout handling |
| 09 | Tool Design | Medium | Custom tool definitions, MCP servers, tool selection guidance |
| 10 | Verification | Medium | Output validation, self-check prompts, human-in-the-loop gates |
| 11 | Error Logging | Low | Structured error capture, failure pattern analysis, retry strategies |
| 12 | Advanced Patterns | Low | Multi-agent orchestration, agent-to-agent handoff, meta-prompting |

## How to Use This

Each practice directory contains:

- **README.md** -- What the practice is, why it matters, how to set it up
- **Template files** (`.tmpl`) -- Copy into your repo and fill in the `{{PLACEHOLDER}}` values
- **Guide files** (`.md`) -- Reference material, not meant to be copied directly

Start with practices 01-06. These cover the highest-impact changes you can make to a repo. The remaining practices build on top of these foundations.

## Placeholders

Template files use `{{PLACEHOLDER}}` syntax. Common ones:

| Placeholder | Example Value |
|------------|---------------|
| `{{PROJECT_NAME}}` | `my-saas-app` |
| `{{TECH_STACK}}` | `Next.js 14, TypeScript, PostgreSQL, Prisma` |
| `{{BUILD_CMD}}` | `npm run build` |
| `{{TEST_CMD}}` | `npm test` |
| `{{LINT_CMD}}` | `npm run lint` |
| `{{DEV_CMD}}` | `npm run dev` |
| `{{PACKAGE_MANAGER}}` | `npm` / `pnpm` / `yarn` / `bun` |

Replace every placeholder before committing. Grep for `{{` to find any you missed.
