from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Dict


AUTHORITY_CONTENT_PATH = "authority_post"
COMMUNITY_CONTENT_PATH = "community_growth_post"
YOUTUBE_ONLY_CONTENT_PATH = "youtube_video_only"


def normalize_content_path(value: str) -> str:
    normalized = (value or "").strip().lower()
    if normalized == COMMUNITY_CONTENT_PATH:
        return COMMUNITY_CONTENT_PATH
    if normalized == YOUTUBE_ONLY_CONTENT_PATH:
        return YOUTUBE_ONLY_CONTENT_PATH
    return AUTHORITY_CONTENT_PATH


def _read_transcript_excerpt(job_dir: Path, max_chars: int = 5000) -> str:
    transcript_path = job_dir / "work" / "transcript" / "transcript.json"
    if not transcript_path.exists():
        return ""

    try:
        payload = json.loads(transcript_path.read_text())
    except json.JSONDecodeError:
        return ""

    segments = payload.get("segments", [])
    lines = [str(seg.get("text", "")).strip() for seg in segments]
    text = "\n".join(line for line in lines if line)
    return text[:max_chars].strip()


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content.strip() + "\n")


def _youtube_package(title: str, hook: str, transcript_excerpt: str) -> str:
    excerpt = transcript_excerpt[:900] if transcript_excerpt else "Transcript excerpt unavailable."
    return "\n".join(
        [
            f"# YouTube Package: {title}",
            "",
            "## Working Title",
            title,
            "",
            "## Hook",
            hook,
            "",
            "## Description Draft",
            f"In this video, we break down {title.lower()} and show the workflow step-by-step.",
            "",
            "## Pinned Comment Draft",
            "If this workflow helped, subscribe and check the next video in the series.",
            "",
            "## Source Excerpt",
            excerpt,
        ]
    )


def _authority_outputs(title: str, hook: str, transcript_excerpt: str) -> Dict[str, str]:
    excerpt = transcript_excerpt[:1200] if transcript_excerpt else "Transcript excerpt unavailable."
    return {
        "authority-brief.md": "\n".join(
            [
                f"# Authority Brief: {title}",
                "",
                "## Positioning",
                f"{title} demonstrates a practical, operator-first AI workflow.",
                "",
                "## Core Message",
                hook,
                "",
                "## Transcript Excerpt",
                excerpt,
            ]
        ),
        "facebook-post.md": "\n".join(
            [
                f"Today I walked through {title.lower()}.",
                "",
                f"{hook}",
                "",
                "If you want the exact system and checklist, comment 'SYSTEM' and I’ll share it.",
            ]
        ),
        "linkedin-post.md": "\n".join(
            [
                f"I documented the full workflow for {title.lower()}.",
                "",
                f"{hook}",
                "",
                "The key: turn one recording into repeatable assets without lowering quality.",
            ]
        ),
        "linkedin-article.md": "\n".join(
            [
                f"# {title}",
                "",
                "## Why this matters",
                hook,
                "",
                "## Workflow",
                "1. Transcribe and clean",
                "2. Build rough cut from timeline",
                "3. Polish for YouTube delivery",
                "4. Package for distribution",
                "",
                "## Notes",
                excerpt,
            ]
        ),
        "medium-article.md": "\n".join(
            [
                f"# {title}",
                "",
                hook,
                "",
                "This guide explains the exact production flow and where to automate safely.",
            ]
        ),
        "substack-post.md": "\n".join(
            [
                f"# {title}",
                "",
                "This week’s breakdown:",
                f"- {hook}",
                "- How we keep quality while speeding up turnaround",
                "- How we package once and publish everywhere",
            ]
        ),
        "newsletter.md": "\n".join(
            [
                f"Subject: {title}",
                "",
                "Today’s workflow brief:",
                f"- {hook}",
                "- One source video -> YouTube-ready output + channel content",
            ]
        ),
        "youtube-package.md": _youtube_package(title=title, hook=hook, transcript_excerpt=transcript_excerpt),
    }


def _community_outputs(title: str, hook: str, transcript_excerpt: str) -> Dict[str, str]:
    excerpt = transcript_excerpt[:1200] if transcript_excerpt else "Transcript excerpt unavailable."
    return {
        "community-brief.md": "\n".join(
            [
                f"# Community Growth Brief: {title}",
                "",
                "## Core Outcome",
                hook,
                "",
                "## Community Angle",
                "Highlight wins, implementation proof, and practical next action.",
                "",
                "## Source Excerpt",
                excerpt,
            ]
        ),
        "facebook-post.md": "\n".join(
            [
                f"Community update from {title}:",
                "",
                hook,
                "",
                "Drop a comment if you want the same template pack.",
            ]
        ),
        "linkedin-post.md": "\n".join(
            [
                f"Community growth systems from {title.lower()}:",
                "",
                hook,
                "",
                "This is built to help teams execute faster, not just brainstorm.",
            ]
        ),
        "youtube-package.md": _youtube_package(title=title, hook=hook, transcript_excerpt=transcript_excerpt),
    }


def generate_content_pack(job_dir: Path, content_path: str, title: str, hook: str) -> Dict[str, str]:
    mode = normalize_content_path(content_path)
    if mode == YOUTUBE_ONLY_CONTENT_PATH:
        return {}

    transcript_excerpt = _read_transcript_excerpt(job_dir)
    out_dir = job_dir / "exports" / "content_pack"
    out_dir.mkdir(parents=True, exist_ok=True)

    if mode == COMMUNITY_CONTENT_PATH:
        outputs = _community_outputs(title=title, hook=hook, transcript_excerpt=transcript_excerpt)
    else:
        outputs = _authority_outputs(title=title, hook=hook, transcript_excerpt=transcript_excerpt)

    files_written: list[str] = []
    for fname, content in outputs.items():
        _write(out_dir / fname, content)
        files_written.append(fname)

    openai_present = bool(os.getenv("OPENAI_API_KEY"))
    note = (
        "AI-assisted generation was not configured, so deterministic fallback templates were produced."
        if not openai_present
        else "AI key detected. Deterministic baseline templates were generated for stability."
    )
    readme = "\n".join(
        [
            f"# Content Pack ({mode})",
            "",
            note,
            "",
            "## Files",
            *[f"- `{name}`" for name in files_written],
        ]
    )
    _write(out_dir / "README.md", readme)

    artifact_map = {
        "content_pack_readme": "exports/content_pack/README.md",
        "facebook_post": "exports/content_pack/facebook-post.md",
        "linkedin_post": "exports/content_pack/linkedin-post.md",
        "youtube_package": "exports/content_pack/youtube-package.md",
    }

    authority_candidates = {
        "authority_brief": "exports/content_pack/authority-brief.md",
        "linkedin_article": "exports/content_pack/linkedin-article.md",
        "medium_article": "exports/content_pack/medium-article.md",
        "substack_post": "exports/content_pack/substack-post.md",
        "newsletter": "exports/content_pack/newsletter.md",
    }
    community_candidates = {
        "community_brief": "exports/content_pack/community-brief.md",
    }

    for key, rel in {**authority_candidates, **community_candidates}.items():
        if (job_dir / rel).exists():
            artifact_map[key] = rel

    return artifact_map
