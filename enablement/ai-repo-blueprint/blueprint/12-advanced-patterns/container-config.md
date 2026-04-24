# Container and CI/CD Configuration

## The Problem

Running AI agents in CI/CD pipelines means running unpredictable workloads in resource-constrained environments. Misconfigured resource limits cause spurious failures that look like code bugs but are actually infrastructure noise.

## The Key Insight

**If your guaranteed allocation equals your kill threshold, expect 5.8% spurious failures.**

When a container's memory limit and memory request are identical (e.g., both set to 2GB), any momentary spike kills the process. Language models and their tool calls produce bursty resource usage. A 2GB steady-state workload that spikes to 2.1GB for 50ms gets OOM-killed.

The fix: set the ceiling higher than the floor.

```yaml
# Bad: guaranteed = limit (no headroom)
resources:
  requests:
    memory: "2Gi"
    cpu: "1000m"
  limits:
    memory: "2Gi"    # identical to request
    cpu: "1000m"     # identical to request

# Good: ceiling at ~3x per-task spec
resources:
  requests:
    memory: "2Gi"
    cpu: "1000m"
  limits:
    memory: "6Gi"    # 3x headroom for spikes
    cpu: "3000m"     # 3x headroom for spikes
```

## Setting Ceilings

Use ~3x the per-task resource specification as your ceiling. This handles:

- Model inference spikes
- Tool execution overhead (especially file I/O and compilation)
- Garbage collection pauses
- Concurrent subprocess resource usage

### Measuring Per-Task Spec

Run your agent on 10 representative tasks. Record peak memory and CPU for each. The per-task spec is the P95 of those measurements.

```bash
# Monitor resource usage during a run
docker stats --no-stream --format "table {{.Name}}\t{{.MemUsage}}\t{{.CPUPerc}}"
```

Set guaranteed allocation (requests) at the P95. Set ceiling (limits) at 3x that.

## Benchmark Noise

### Leaderboard Differences Under 3 Percentage Points = Infrastructure Noise

When comparing agent performance across configurations, runs, or models:

- Differences under 3 percentage points (pp) are not meaningful
- They're within the noise band of container scheduling, network latency, and resource contention
- Don't make decisions based on 87% vs 89% -- that's the same result

### Temporal Averaging

Run evaluations across multiple times and days to average out infrastructure noise:

```
# Bad: one run, one result
Run 1 (Monday 2am): 91% pass rate → "Ship it"

# Good: multiple runs, averaged
Run 1 (Monday 2am):   91%
Run 2 (Monday 2pm):   87%
Run 3 (Tuesday 10am): 89%
Run 4 (Wednesday 4pm): 90%
Average: 89.25% ± 1.7pp
```

The average is reliable. Any single run is not.

### Why Results Vary

- **Container scheduling:** other workloads on the same node affect available resources
- **Network latency:** API calls to model providers have variable latency
- **Model non-determinism:** same prompt can produce different outputs (even with temperature=0, some providers have server-side variation)
- **Disk I/O contention:** shared storage introduces variable read/write times

## Documentation Requirements

Always document resource configuration alongside benchmark scores. A benchmark result without resource specs is not reproducible.

```markdown
## Benchmark Results

**Environment:**
- Container: 2Gi request / 6Gi limit, 1 CPU request / 3 CPU limit
- Model: gpt-4o-2025-03-15
- Runner: GitHub Actions ubuntu-latest
- Date: 2025-03-15 (3 runs, averaged)

**Results:**
- SWE-bench Lite: 42.3% ± 1.2pp
- HumanEval: 91.7% ± 0.8pp
```

Without the environment section, these numbers can't be compared to anything.

## CI/CD Pipeline Recommendations

1. **Separate resource profiles per task type.** Linting needs less than test execution, which needs less than full agent runs.

2. **Set timeouts.** Agents without timeouts can run indefinitely. Set a timeout at 2-3x the expected duration.

3. **Retry on OOM.** If a run fails with an out-of-memory error, retry once with higher limits before reporting failure. If the retry also OOMs, the task genuinely needs more resources.

4. **Log resource usage.** Emit peak memory and CPU at the end of each run. This data feeds back into resource tuning.

5. **Don't share runners between agent tasks.** Resource contention between concurrent agent runs produces unpredictable results. One agent per runner.
