# Practice 06: Eval Infrastructure

## What This Is

Evals measure how well your AI agent performs on real tasks from your codebase. You define a set of tasks (20-50 to start), run the agent on them, and grade the results. This tells you whether your context files, agents, and skills are actually working.

## Why This Matters

Without evals, you're guessing. You change a prompt, the agent seems better on the task you just tried, but you don't know if it got worse on everything else. Evals give you a number to track.

Good evals come from real failures. When the agent screws up a task, turn that into an eval. Over time, your eval set becomes a regression test suite for your AI setup.

## Where to Start

1. Collect 20-50 tasks from real work. Pull from:
   - Bug fixes the agent handled (or failed to handle)
   - Feature implementations
   - Refactoring tasks
   - Code review findings
   - Test generation requests

2. For each task, define:
   - The input (issue description, file to modify, test to write)
   - The expected output (file should contain X, test should pass, error should be fixed)
   - The grading method (code check, test pass, LLM judge)

3. Run evals regularly. After every change to your context files, agents, or skills.

## Three Grader Types

### 1. Code-Based Graders

Check environmental state after the agent runs. Did the file get created? Does the test pass? Is the output valid JSON?

```python
def grade(workspace):
    # Check if the expected file exists
    if not (workspace / "src/utils/validate.ts").exists():
        return 0.0
    # Check if tests pass
    result = subprocess.run(["npm", "test"], cwd=workspace, capture_output=True)
    return 1.0 if result.returncode == 0 else 0.0
```

Best for: tasks with clear pass/fail criteria.

### 2. LLM-as-Judge

Use a separate LLM call to score the agent's output against a rubric. The judge doesn't know what model produced the output.

```
Score this code change on a 0.0 to 1.0 scale:
- Accuracy: Does the change fix the described issue?
- Completeness: Are edge cases handled?
- Code Quality: Does it follow the project's patterns?
- Efficiency: Is the solution reasonably efficient?
```

Best for: tasks where quality is subjective or multi-dimensional.

### 3. Human Graders

A person reviews the output and scores it. Slow but reliable. Use for calibrating LLM judges -- run both, compare, adjust the rubric until they agree.

Best for: initial calibration and high-stakes evaluations.

## Metrics

### pass@k

Run the agent k times on the same task. If it succeeds at least once, it passes. Measures: can the agent solve this at all?

- pass@1: succeeds on first try
- pass@5: succeeds at least once in 5 attempts

Higher k is more forgiving. Start with pass@1 for realistic measurement.

### pass^k

Run the agent k times. It passes only if it succeeds every time. Measures: is the agent reliable?

- pass^1: same as pass@1
- pass^5: succeeds all 5 times

This is the harder metric. A task with pass@5 = 0.9 but pass^5 = 0.3 means the agent can solve it but isn't reliable.

### Score Distribution

For LLM-judged tasks, track the distribution of scores, not just the average. An average of 0.7 could mean "everything is decent" or "half perfect, half terrible."

## Files in This Directory

| File | Purpose |
|------|---------|
| `harness.py.tmpl` | Python eval runner that orchestrates tasks |
| `grader-example.py.tmpl` | Code-based grader template |
| `rubric.md.tmpl` | LLM-as-Judge scoring rubric |

## Setup Steps

1. Create `evals/tasks/` for task definitions
2. Create `evals/graders/` for grading scripts
3. Add `evals/results/` to `.gitignore` (results contain model output)
4. Start with 5 tasks from recent failures
5. Grow to 20-50 over the first month
6. Run evals after every change to context files or agent definitions
