# Ethos

## Core Belief

Every repo should be ready for AI-assisted development out of the box.

Not next quarter. Not after a migration. Right now, with the tools people already use.

## Why This Exists

We spent weeks researching what actually works across all the major AI coding tools -- Claude Code, Cursor, Gemini, Codex. We read every engineering article Anthropic published. We dug through Cursor's docs. We pulled findings from Google DeepMind and DORA. We analyzed OpenAI's Codex CLI and Agents SDK.

Then we packaged it all so nobody has to redo this research.

This isn't a blog post with five tips. It's a complete implementation kit: templates, scoring rubrics, auto-apply tooling, and the raw research to back every recommendation.

## Principles

**Evidence over opinion.** Every recommendation traces to a source. If we can't point to research, a doc, or a measured outcome, it doesn't go in. "I think this is a good idea" is not enough.

**Simplicity first.** Start with the simplest version that works. Add complexity only when you can measure the improvement. A basic CLAUDE.md beats a perfect one that never ships.

**Multi-tool.** These practices aren't locked to one AI provider. A well-structured repo helps Claude, Cursor, Gemini, and Codex equally. Where tools differ, we note it. Where they agree, we standardize.

**Auto-apply.** Nobody should need to read a 50-page guide to get started. The skill detects your stack, finds the gaps, and fills them. Zero setup, zero config, zero friction.

## The Completeness Principle

If it takes 5 minutes to add and saves hours later, add it.

A CLAUDE.md file takes 5 minutes to write. It saves every AI session from guessing your project structure, your test commands, your conventions. That's a good trade every time.

This principle applies recursively. If the research says a practice helps, and it's cheap to implement, it goes in the blueprint. We don't skip things because they're small. Small things compound.
