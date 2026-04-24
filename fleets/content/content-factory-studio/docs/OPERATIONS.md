# Operations Runbook

## Start locally

```bash
cd /Users/home/Desktop/Codex\ Video\ Editing/content-factory-studio
./scripts/start_dashboard.sh
```

## Verify

```bash
curl -sS http://127.0.0.1:8080/healthz
```

## Main paths

- Jobs root: `jobs/<job-id>/`
- Final video: `jobs/<job-id>/exports/v3_narrative_flow_youtube.mp4`
- Content pack: `jobs/<job-id>/exports/content_pack/`
- Pipeline log: `jobs/<job-id>/logs/pipeline.log`

## Troubleshooting

### Port in use

```bash
lsof -iTCP:8080 -sTCP:LISTEN -n -P
kill <PID>
```

### Job failed

```bash
cat jobs/<job-id>/job.json
sed -n '1,260p' jobs/<job-id>/logs/pipeline.log
```

### Long render / user wants early review
- rough artifact should appear before final due staged runner (`assemble-rough` stage)
- check `phase` in `/api/jobs/{job_id}` and `pipeline.log`

### No transcript words
Pipeline falls back to passthrough cut (no crash) and still completes job.

## Production notes

- Current execution model: in-process background thread per request.
- CPU-heavy operations: whisper + ffmpeg render.
- For multi-user scale, split to queue/worker architecture.
