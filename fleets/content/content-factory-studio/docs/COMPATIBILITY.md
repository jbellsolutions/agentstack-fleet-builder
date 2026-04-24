# Compatibility Contract (with claude-content-factory)

This repo stays standalone, but aligns these interfaces for tandem operation and future add-on portability.

## Content path enum

- `authority_post`
- `community_growth_post`
- `youtube_video_only`

Default: `authority_post`

## Guaranteed behavior

- All modes run full YouTube pipeline.
- `authority_post` and `community_growth_post` additionally generate `content_pack` files.
- `youtube_video_only` skips non-video pack generation.

## Content pack output folder

`exports/content_pack/`

Stable file names used by this app:
- `authority-brief.md`
- `community-brief.md`
- `facebook-post.md`
- `linkedin-post.md`
- `linkedin-article.md`
- `medium-article.md`
- `substack-post.md`
- `newsletter.md`
- `youtube-package.md`
- `README.md`

## Review sidecar convention

Reviewed text edits are saved as sidecars in the same folder:
- `<name>_reviewed.<ext>`

Examples:
- `v3_youtube_description_reviewed.md`
- `facebook-post_reviewed.md`
