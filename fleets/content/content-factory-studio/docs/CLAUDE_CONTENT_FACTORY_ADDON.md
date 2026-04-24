# Add-on Strategy for claude-content-factory

Goal: keep repos separate, but make this behavior easy to port as an add-on.

## What to copy first

1. `content_path` enum and mode routing semantics.
2. Non-destructive review-save model (`*_reviewed.*`).
3. In-app review tabs (video + text + posts + log) for human QA before publishing.
4. Staged runner progression so rough artifacts appear early.

## What not to couple in v1

- No cross-repo runtime imports.
- No direct script invocation between repos.
- No shared writable state between repos.

## Portable integration pattern

- Treat Content Factory Studio as UI/QA + packaging orchestrator.
- Treat claude-content-factory as independent pipeline engine.
- Keep naming contract stable so artifacts can move between them with simple adapters.

## Minimal adapter shape (future)

- `content_path` in job manifest
- artifact map JSON with stable keys
- reviewed sidecar detection
- optional webhook or handoff file to trigger downstream publish workflow
