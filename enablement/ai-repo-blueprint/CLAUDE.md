# AI Repo Blueprint -- Dev Guide

## What This Is

A reference implementation and template library for making any repo AI-tool-ready. The practices here are backed by research, not vibes. If you're contributing, read ETHOS.md first.

## Directory Structure

- `research/` -- Raw findings. The evidence base. Don't modify existing entries; add new ones.
- `blueprint/` -- The practices, organized by priority (01-06 high impact, 07-12 advanced).
- `checklists/` -- Scoring rubrics for auditing any repo.
- `quick-start/` -- Ready-to-copy files. These are NOT templates -- no `{{PLACEHOLDER}}` values.
- `skills/` -- The auto-apply skill.

## How to Add a New Practice

1. Pick the right category in `blueprint/` (01-12) or create a new one
2. Create a directory with a descriptive name: `blueprint/XX-category/practice-name/`
3. Write a `README.md` covering: what it is, why it matters, how to implement it, which research supports it
4. Add template files with `.tmpl` extension
5. Use `{{PLACEHOLDER}}` syntax for values users need to customize
6. Update `checklists/ai-readiness-score.md` with scoring criteria
7. Update `checklists/practice-checklist.md` with the new practice
8. Update `skills/apply-blueprint/SKILL.md` to detect and implement the practice
9. If it belongs in quick-start files, update those too

## How to Update Research

1. Add new findings to the appropriate directory in `research/`
2. Follow the existing format: source link, key findings, implications for practices
3. Update `research/sources.md` with the new source
4. If findings change existing practices, update the practice README to reference the new source

## Conventions

- `{{PLACEHOLDER}}` -- Used in `.tmpl` template files for values users customize
- `.tmpl` extension -- All template files use this extension
- Every directory gets a `README.md` explaining what's in it and why
- Practice directories are numbered by priority: 01-06 = high impact, 07-12 = advanced
- Quick-start files are ready to copy with no modification needed
- Research entries always link back to their source

## Commands

```bash
# No build step. This is a reference project.
# Validate all template files have matching README docs:
find blueprint/ -name "*.tmpl" -exec dirname {} \; | sort -u | while read d; do
  [ -f "$d/README.md" ] || echo "Missing README: $d"
done
```

## File Naming

- Practice directories: `kebab-case`
- Template files: `descriptive-name.tmpl`
- Research files: match the source name
- All markdown files: standard `README.md` or `descriptive-name.md`
