# Codex AGI Reinforcement

`AgentStack Fleet Builder` stays public and outcome-first.

When a user wants the stronger self-learning and self-healing version, the recommended fleet can be reinforced with the private [`agi-codex`](https://github.com/jbellsolutions/agi-codex) layer.

## What The Reinforced Layer Adds

- checked-in policy through `AGENTS.md` and repo docs
- Codex-native runtime config and hook automation
- repo-local baselines and checkpoints
- healing observations from failed commands and fixes
- local-first learning state and promotion candidates

## How It Fits The Fleet Builder

The Fleet Builder still answers the same primary question first:

> What are you trying to build, automate, or grow?

It recommends the right fleet based on outcome. After that, the user can choose one of two paths:

1. Standard fleet build
2. Reinforced fleet build with `agi-codex`

That keeps the repo simple for non-technical users while still giving advanced operators the stronger Codex-native operating model.

## Public / Private Boundary

- Public fleet repos can be imported into the monorepo.
- Private repos stay cataloged and documented, but are not source-imported.
- `agi-codex` is treated as a private reinforcement layer, not as public bundled source.
- The public funnel can recommend the reinforced path without exposing private implementation details.

## Reinforcement Model

`agi-codex` separates the system into three layers:

1. Policy layer
   Checked-in `AGENTS.md`, override files, and docs that describe what must always be true.
2. Runtime layer
   `.codex/config.toml`, `.codex/hooks.json`, hook handlers, and skills that shape how Codex runs.
3. Learning layer
   Repo-local baseline, checkpoint, healing, review, and learning state that compounds over time.

This is why the reinforced version is stronger. It does not just add more prompts. It adds a durable operating model.

## Best-Fit Use Cases

The reinforced path is especially strong for:

- Builder Fleet
- Ops / COO Fleet
- SDR and GTM fleets that need repeatable operator behavior
- teams that want safer long-running Codex workflows
- teams that want checkpoints, audits, and local learning over time

## Recommended Rollout

1. Use Fleet Builder to choose the correct outcome-first fleet.
2. Decide whether speed or durability matters more right now.
3. Start standard if you need the fastest path to value.
4. Add `agi-codex` reinforcement when you want hooks, checkpoints, self-healing, and local-first learning.

## Readiness Checklist

- Root `AGENTS.md` clearly explains the repo workflow.
- Codex configuration and hooks are present and safe to re-run.
- Learning state is repo-local and append-friendly.
- Sensitive or private implementation details stay outside the public monorepo.
- The user can still understand the offer without knowing any of the runtime details.
