# Practice 03: Agents and Skills

## What This Is

Agents are specialized subagents with scoped tool access and focused system prompts. Skills are reusable multi-step workflows. Both live in `.claude/` and extend what your AI coding tool can do.

## Agents vs Skills

**Agents** are reviewers and specialists. They get a narrow set of tools and a focused prompt. You spawn them when you need a second opinion or a specialized check. They read code but usually don't change it.

**Skills** are workflows. They describe a sequence of steps to accomplish a task -- fixing an issue, deploying code, reviewing a PR. The main agent follows the skill as a playbook.

## Decision Matrix

| Situation | Use Agent | Use Skill |
|-----------|-----------|-----------|
| Need a security review of changes | X | |
| Need to fix a GitHub issue end-to-end | | X |
| Want automated test generation | X | |
| Need to deploy to production | | X |
| Want a code quality check | X | |
| Need to review a PR with structured feedback | | X |
| Want to check for credential exposure | X | |

Rule of thumb: if it produces a **judgment**, make it an agent. If it produces **work output**, make it a skill.

## How Agents Work

Agents are markdown files in `.claude/agents/`. Each file defines:

1. **System prompt** -- what the agent is and what it focuses on
2. **Tool scope** -- which tools the agent can use (restricting access prevents accidental changes)
3. **Output format** -- how the agent should structure its response

Tool scoping matters. A security reviewer that can only Read, Grep, and Glob can't accidentally modify files. A test writer that can Read, Write, and Bash can create test files and run them.

## How Skills Work

Skills are markdown files in `.claude/skills/`. Each file describes a workflow in phases:

1. **Trigger** -- when to use this skill
2. **Phases** -- ordered steps with clear inputs and outputs
3. **Completion criteria** -- how to know the skill is done

The main agent reads the skill file and follows it step by step.

## Files in This Directory

### Agents

| File | Purpose | Tools |
|------|---------|-------|
| `agents/security-reviewer.md` | OWASP-focused security review | Read, Grep, Glob |
| `agents/test-writer.md` | Generate tests matching existing patterns | Read, Write, Bash |
| `agents/code-reviewer.md` | Logic, error handling, performance checks | Read, Grep, Glob |

### Skills

| File | Purpose |
|------|---------|
| `skills/fix-issue.md` | End-to-end issue resolution workflow |
| `skills/deploy.md` | Build, deploy, verify workflow |
| `skills/review-pr.md` | Structured PR review workflow |

## Creating Your Own

### Agent Template

```markdown
# Agent Name

## Role
One sentence describing what this agent does.

## Tools
List of allowed tools: Read, Write, Grep, Glob, Bash

## Focus Areas
- Specific thing to check
- Another specific thing

## Output Format
How to structure the response.
```

### Skill Template

```markdown
# Skill Name

## When to Use
Description of when this skill applies.

## Phases

### Phase 1: Name
Steps to complete this phase.

### Phase 2: Name
Steps to complete this phase.

## Done When
Criteria for completion.
```

## Setup Steps

1. Create `.claude/agents/` and `.claude/skills/`
2. Copy the agent and skill files from this directory
3. Customize the prompts for your project's needs
4. Reference agents in your CLAUDE.md ("use the security-reviewer agent before merging")
