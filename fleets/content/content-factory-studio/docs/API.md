# API Reference

## Health

### `GET /healthz`
Returns service health.

```json
{"ok":"true"}
```

## Dashboard

### `GET /`
Returns dashboard HTML.

### `POST /jobs`
Creates a background processing job.

Form fields:
- `source_file` (optional multipart file)
- `source_url` (optional URL)
- `title`
- `hook`
- `content_path` (`authority_post` | `community_growth_post` | `youtube_video_only`)
- `target_min`
- `target_goal`
- `target_max`

Rules:
- one of `source_file` or `source_url` is required
- runtime guard: `0 < target_min <= target_goal <= target_max <= 60`

Response:
- `303` redirect to `/jobs/{job_id}`

## Job status

### `GET /jobs/{job_id}`
Returns the in-app review page.

### `GET /api/jobs/{job_id}`
Returns job metadata JSON (`status`, `phase`, `content_path`, `artifacts`, `reviewed_artifacts`, etc.).

Review status values:
- `none`: pipeline not yet ready for review
- `in_progress`: pipeline complete and review can start
- `reviewed`: at least one reviewed sidecar exists

## Artifact viewing and media

### `GET /api/jobs/{job_id}/artifact/{artifact_key}?source=auto|generated|reviewed`
Returns artifact payload.

For text artifacts:
- `content`
- `editable`
- `source`

For video artifacts:
- `url` (media endpoint)
- `is_video=true`

### `GET /view/{job_id}/{artifact_key}?source=auto|generated|reviewed`
Browser-friendly artifact view page.

### `GET /media/{job_id}/{artifact_key}?source=auto|generated|reviewed`
Streams artifact bytes. Supports HTTP `Range` for video seek/scrub.

## Review save

### `POST /api/jobs/{job_id}/review/{artifact_key}`
Writes non-destructive reviewed sidecar text file.

Body:
```json
{"content":"..."}
```

Editable keys:
- `description`
- `chapters`
- `authority_brief`
- `community_brief`
- `facebook_post`
- `linkedin_post`
- `linkedin_article`
- `medium_article`
- `substack_post`
- `newsletter`
- `youtube_package`

## Download

### `GET /download/{job_id}/{artifact_key}?source=auto|generated|reviewed`
Downloads artifact file. `source=auto` prefers reviewed versions when available.
