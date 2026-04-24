# Dispatch Checklist

Use this checklist before splitting work.

## Parallelism gate

- Is the task large enough to justify coordination overhead?
- Can the write sets be made disjoint?
- Is there a natural integration order?
- Does each track have independent verification?

## Workstream contract

- Goal
- Owned files or subsystem
- Isolation method
- Required checks
- Handoff format
- Exit criteria

## Integration rule

Integrate foundational tracks first, then higher-level feature tracks, then cleanup or review tracks.
