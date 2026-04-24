# Durability Checklist

Use this checklist for resumable work.

## State model

- Planned
- Awaiting approval
- Executing
- Blocked on external system
- Verifying
- Complete
- Failed with structured reason

## Checkpoint rules

- Persist after each meaningful side effect
- Persist before long external waits
- Persist permission decisions that affect resume behavior

## Retry rules

- Safe to retry automatically
- Safe only with deduplication key
- Unsafe to retry without human review

## Bounded execution

- Token budget
- Turn limit
- Compaction threshold
- Stop reasons

## Recovery tests

- Crash mid-write
- Crash after external side effect
- Resume after compaction
- Resume after permission denial
