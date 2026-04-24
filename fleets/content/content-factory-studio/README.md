# Content Factory Studio

Content Factory Studio is a standalone dashboard + pipeline that turns one source video into YouTube-ready deliverables, with in-app review and mode-based content packaging.

This repo is intentionally separate from `claude-content-factory`, but uses compatible `content_path` values and content-pack file naming.

## Core workflow

1. Upload local video or paste public URL.
2. Choose a mode:
   - `authority_post`
   - `community_growth_post`
   - `youtube_video_only`
3. Pipeline always renders the full YouTube video flow (rough -> polished -> narrative package).
4. Authority/Community modes additionally generate mode-specific `content_pack` assets.
5. Review in-app (video player + editable text tabs) and save reviewed sidecar files.

## In-app review (V2)

Job page tabs:
- `Video Review`: embedded final + rough players
- `Description`: editable
- `Chapters`: editable
- `Posts`: mode-specific content pack files
- `Pipeline Log`: troubleshooting tail view

Review edits are non-destructive:
- generated files are preserved
- reviewed files are written as sidecars (for example `*_reviewed.md`)
- job metadata tracks `review_status` as `none` -> `in_progress` -> `reviewed`

## Outputs

Video outputs:
- `exports/v1_rough_cut.mp4`
- `exports/v2_final_youtube_1080p.mp4`
- `exports/v3_narrative_flow_youtube.mp4` (recommended final)
- `exports/v3_chapters.txt`
- `exports/v3_youtube_description.md`

Shared logs/trace:
- `work/cuts/cut_decisions_log.csv`
- `logs/pipeline.log`

Mode outputs (`authority_post` / `community_growth_post`):
- `exports/content_pack/README.md`
- `exports/content_pack/facebook-post.md`
- `exports/content_pack/linkedin-post.md`
- `exports/content_pack/youtube-package.md`
- mode-specific extras (for example `authority-brief.md`, `community-brief.md`, etc.)

## Quickstart (local)

Requirements:
- Python 3.11+
- `ffmpeg` + `ffprobe`

```bash
cd /Users/home/Desktop/Codex\ Video\ Editing/content-factory-studio
./scripts/bootstrap.sh
./scripts/start_dashboard.sh
```

Open [http://localhost:8080](http://localhost:8080).

## CLI usage

```bash
source .venv/bin/activate
python scripts/run_edit_job.py \
  --source-file "/absolute/path/to/video.mp4" \
  --title "My YouTube Title" \
  --hook "One-line hook"
```

## Deploy (Railway)

This repo ships with:
- `Dockerfile`
- `railway.toml`

Deploy by connecting the repo to Railway and using Docker build.

## Speed and quality policy

- Render quality settings are unchanged from baseline.
- Speedups are safe-only:
  - transcript cache keyed by source SHA-256 + model + language
  - staged job execution so rough artifacts appear earlier in the UI
  - review edits do not trigger rerenders

## Docs

- [API](docs/API.md)
- [Operations](docs/OPERATIONS.md)
- [Compatibility Contract](docs/COMPATIBILITY.md)
- [Claude Content Factory Add-on Note](docs/CLAUDE_CONTENT_FACTORY_ADDON.md)

## License

MIT (see [LICENSE](LICENSE)).
