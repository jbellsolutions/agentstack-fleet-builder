# Research Methodology

**Date:** March 28, 2026
**Project:** ai-repo-blueprint
**Purpose:** Extract every actionable pattern for making repositories AI-tool-ready.

## How This Research Was Conducted

Five parallel research agents each analyzed a distinct source cluster, then results were merged into a cross-source analysis. The goal was not to survey the AI landscape broadly, but to answer one specific question: **What changes to a repository's structure, configuration, and documentation make it work better with AI coding tools?**

## Source Clusters

### Cluster 1: Anthropic Engineering (21 articles)
Primary analyst focus. Anthropic has published the densest collection of practical engineering guidance for AI-assisted development. Articles span agent design patterns, context engineering, tool design, evaluation methodology, sandboxing, auto-mode safety, and multi-agent coordination. These are not marketing pieces -- they are engineering postmortems and pattern libraries written by the teams building Claude Code.

### Cluster 2: Cursor Documentation and Blog
Cursor represents the most mature AI-native IDE. Their rules system (.cursor/rules/), activation types, hooks, and worktree-based parallelism show what repo-level configuration looks like when the IDE is built around AI from day one.

### Cluster 3: Google DeepMind, DORA, and ADK
Google's contributions come from three angles: Gemini CLI's GEMINI.md context system, the Agent Development Kit's multi-agent patterns, and the DORA 2025 State of DevOps report showing real-world adoption data. AlphaEvolve adds the evolutionary optimization pattern.

### Cluster 4: OpenAI Codex, Agents SDK, and GPT Best Practices
OpenAI's AGENTS.md hierarchy, Codex's role-shift model (developer becomes reviewer), and the Agents SDK's composability patterns. The config.toml approach to feature flags and profiles is distinct from other sources.

### Cluster 5: Cross-Source Analysis
Not a separate source but a synthesis pass. Identified convergent patterns (things multiple sources agree on), divergent approaches (same problem, different solutions), and unique-per-source findings (patterns only one source surfaced).

## Research Outputs

| File | Contents |
|------|----------|
| `anthropic-synthesis.md` | Full synthesis of all 21 Anthropic engineering articles |
| `cursor-synthesis.md` | Cursor IDE patterns, rules system, and automation |
| `google-synthesis.md` | GEMINI.md, ADK multi-agent patterns, DORA 2025 data |
| `openai-synthesis.md` | AGENTS.md, Codex workflow, Agents SDK patterns |
| `cross-source-analysis.md` | Convergent themes, unique findings, quantified impacts |
| `sources.md` | Full bibliography with URLs |

## What We Were Looking For

Every source was read with the same filter: **Does this change something about how a repo should be structured?** Specifically:

1. **Configuration files** -- What files do AI tools look for? What goes in them?
2. **Directory conventions** -- Are there directory structures that help AI tools navigate?
3. **Documentation patterns** -- What documentation style helps AI tools understand a codebase?
4. **Tool design** -- How should CLIs, APIs, and scripts be designed for AI consumption?
5. **Context management** -- How do you keep AI tools effective as codebases grow?
6. **Safety and verification** -- What guardrails belong in the repo vs. the tool?
7. **Evaluation** -- How do you measure whether AI tooling is actually working?

## What This Research Is Not

This is not a comparison of AI coding tools. It is not a recommendation to use one tool over another. It is a pattern extraction exercise: what do all these tools need from a repository to work well, and what can a repo do once to work with all of them?
