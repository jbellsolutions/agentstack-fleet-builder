from __future__ import annotations

import json
import shutil
import subprocess
import sys
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Dict, Optional, Tuple

import requests

from app.content_pack_runner import (
    AUTHORITY_CONTENT_PATH,
    COMMUNITY_CONTENT_PATH,
    YOUTUBE_ONLY_CONTENT_PATH,
    generate_content_pack,
    normalize_content_path,
)


ARTIFACT_CANDIDATES: Dict[str, list[str]] = {
    "final_video": [
        "exports/v3_narrative_flow_youtube.mp4",
        "exports/v2_final_youtube_1080p.mp4",
    ],
    "rough_video": ["exports/v1_rough_cut.mp4"],
    "chapters": ["exports/v3_chapters.txt"],
    "description": ["exports/v3_youtube_description.md"],
    "cut_log": ["work/cuts/cut_decisions_log.csv"],
    "pipeline_log": ["logs/pipeline.log"],
    "content_pack_readme": ["exports/content_pack/README.md"],
    "authority_brief": ["exports/content_pack/authority-brief.md"],
    "community_brief": ["exports/content_pack/community-brief.md"],
    "facebook_post": ["exports/content_pack/facebook-post.md"],
    "linkedin_post": ["exports/content_pack/linkedin-post.md"],
    "linkedin_article": ["exports/content_pack/linkedin-article.md"],
    "medium_article": ["exports/content_pack/medium-article.md"],
    "substack_post": ["exports/content_pack/substack-post.md"],
    "newsletter": ["exports/content_pack/newsletter.md"],
    "youtube_package": ["exports/content_pack/youtube-package.md"],
}

VIDEO_ARTIFACT_KEYS = {"final_video", "rough_video"}


@dataclass
class RunConfig:
    job_dir: Path
    source_file: Optional[Path] = None
    source_url: Optional[str] = None
    title: str = "Building a High Quality Content Factory with AI Tools"
    hook: str = "A practical workflow to create better content faster"
    target_min: float = 8.0
    target_goal: float = 10.0
    target_max: float = 12.0
    content_path: str = AUTHORITY_CONTENT_PATH


def now_iso() -> str:
    return datetime.now().isoformat(timespec="seconds")


def ensure_job_dirs(job_dir: Path) -> None:
    for rel in ["input", "work", "exports", "logs", "exports/content_pack", "work/cache"]:
        (job_dir / rel).mkdir(parents=True, exist_ok=True)


def save_meta(job_dir: Path, data: Dict) -> Dict:
    meta_path = job_dir / "job.json"
    merged = {}
    if meta_path.exists():
        merged = json.loads(meta_path.read_text())
    merged.update(data)
    meta_path.write_text(json.dumps(merged, indent=2))
    return merged


def load_meta(job_dir: Path) -> Dict:
    meta_path = job_dir / "job.json"
    if not meta_path.exists():
        return {}
    return json.loads(meta_path.read_text())


def prepare_source(cfg: RunConfig) -> Path:
    input_path = cfg.job_dir / "input" / "source.mp4"
    if cfg.source_file:
        if not cfg.source_file.exists():
            raise FileNotFoundError(f"Source file not found: {cfg.source_file}")
        shutil.copy2(cfg.source_file, input_path)
        return input_path

    if cfg.source_url:
        with requests.get(cfg.source_url, stream=True, timeout=120) as resp:
            resp.raise_for_status()
            ctype = resp.headers.get("content-type", "")
            if "video" not in ctype and ".mp4" not in cfg.source_url.lower():
                save_meta(
                    cfg.job_dir,
                    {
                        "warning": f"Downloaded URL content-type is '{ctype}'. Proceeding anyway.",
                    },
                )
            with input_path.open("wb") as f:
                for chunk in resp.iter_content(chunk_size=1024 * 1024):
                    if chunk:
                        f.write(chunk)
        return input_path

    raise ValueError("Either source_file or source_url is required")


def run_logged(cmd: list[str], log_path: Path) -> None:
    log_path.parent.mkdir(parents=True, exist_ok=True)
    with log_path.open("a") as log:
        log.write("\n\n$ " + " ".join(cmd) + "\n")
        log.flush()
        proc = subprocess.Popen(cmd, stdout=log, stderr=log)
        code = proc.wait()
        if code != 0:
            raise RuntimeError(f"Command failed with exit code {code}: {' '.join(cmd)}")


def resolve_output_artifacts(job_dir: Path) -> Dict[str, str]:
    out: Dict[str, str] = {}
    for key, rels in ARTIFACT_CANDIDATES.items():
        for rel in rels:
            p = job_dir / rel
            if p.exists():
                out[key] = rel
                break
    return out


def resolve_artifact_rel(
    job_dir: Path,
    meta: Dict,
    artifact_key: str,
    source: str = "auto",
) -> Tuple[Optional[str], Optional[str]]:
    source = (source or "auto").strip().lower()
    reviewed_map = meta.get("reviewed_artifacts", {}) or {}
    reviewed_rel = reviewed_map.get(artifact_key)

    if source in {"auto", "reviewed"} and reviewed_rel:
        reviewed_path = (job_dir / reviewed_rel).resolve()
        if reviewed_path.exists():
            return reviewed_rel, "reviewed"
        if source == "reviewed":
            return None, None

    if source == "reviewed":
        return None, None

    artifacts = meta.get("artifacts", {}) or {}
    rel = artifacts.get(artifact_key)
    if rel and (job_dir / rel).exists():
        return rel, "generated"

    for candidate in ARTIFACT_CANDIDATES.get(artifact_key, []):
        if (job_dir / candidate).exists():
            return candidate, "generated"

    return None, None


def _update_artifacts(job_dir: Path, status: str, phase: str) -> Dict[str, str]:
    artifacts = resolve_output_artifacts(job_dir)
    save_meta(job_dir, {"status": status, "phase": phase, "artifacts": artifacts})
    return artifacts


def run_edit_job(cfg: RunConfig) -> Dict:
    repo_root = Path(__file__).resolve().parents[1]
    ensure_job_dirs(cfg.job_dir)

    existing_meta = load_meta(cfg.job_dir)
    existing_reviewed = existing_meta.get("reviewed_artifacts", {}) or {}
    existing_review_log = existing_meta.get("review_log", []) or []

    content_path = normalize_content_path(cfg.content_path)
    save_meta(
        cfg.job_dir,
        {
            "status": "preparing",
            "phase": "preparing",
            "created_at": now_iso(),
            "title": cfg.title,
            "hook": cfg.hook,
            "target_min": cfg.target_min,
            "target_goal": cfg.target_goal,
            "target_max": cfg.target_max,
            "source_url": cfg.source_url,
            "source_file": str(cfg.source_file) if cfg.source_file else None,
            "content_path": content_path,
            "review_status": "reviewed" if existing_reviewed else "none",
            "reviewed_artifacts": existing_reviewed,
            "review_log": existing_review_log,
        },
    )

    input_path = prepare_source(cfg)
    save_meta(
        cfg.job_dir,
        {
            "status": "running",
            "phase": "queued",
            "started_at": now_iso(),
            "source_prepared": str(input_path),
        },
    )

    base_cmd = [
        sys.executable,
        str(repo_root / "scripts" / "video_pipeline.py"),
        "--root",
        str(cfg.job_dir),
        "--source",
        "input/source.mp4",
        "--title",
        cfg.title,
        "--hook",
        cfg.hook,
        "--target-min-minutes",
        str(cfg.target_min),
        "--target-goal-minutes",
        str(cfg.target_goal),
        "--target-max-minutes",
        str(cfg.target_max),
    ]

    stages = [
        ("transcribing", "transcribe"),
        ("detecting-cuts", "detect-cuts"),
        ("assembling-rough", "assemble-rough"),
        ("polishing-video", "polish-final"),
    ]

    v3_cmd = [
        sys.executable,
        str(repo_root / "scripts" / "v3_narrative_and_package.py"),
        "--root",
        str(cfg.job_dir),
    ]

    log_path = cfg.job_dir / "logs" / "pipeline.log"

    try:
        for phase, stage in stages:
            save_meta(cfg.job_dir, {"status": "running", "phase": phase})
            run_logged(base_cmd + ["--stage", stage], log_path)
            _update_artifacts(cfg.job_dir, status="running", phase=phase)

        save_meta(cfg.job_dir, {"status": "running", "phase": "packaging-video"})
        run_logged(v3_cmd, log_path)
        artifacts = _update_artifacts(cfg.job_dir, status="running", phase="packaging-video")

        if content_path in {AUTHORITY_CONTENT_PATH, COMMUNITY_CONTENT_PATH}:
            save_meta(cfg.job_dir, {"status": "running", "phase": "generating-content-pack"})
            pack_artifacts = generate_content_pack(
                job_dir=cfg.job_dir,
                content_path=content_path,
                title=cfg.title,
                hook=cfg.hook,
            )
            artifacts.update(pack_artifacts)
            save_meta(cfg.job_dir, {"artifacts": artifacts})

        save_meta(
            cfg.job_dir,
            {
                "status": "completed",
                "phase": "completed",
                "completed_at": now_iso(),
                "artifacts": resolve_output_artifacts(cfg.job_dir),
                "review_status": "reviewed" if existing_reviewed else "in_progress",
            },
        )
        return {"ok": True, "job_dir": str(cfg.job_dir), "artifacts": resolve_output_artifacts(cfg.job_dir)}
    except Exception as exc:
        save_meta(
            cfg.job_dir,
            {
                "status": "failed",
                "phase": "failed",
                "failed_at": now_iso(),
                "error": str(exc),
                "artifacts": resolve_output_artifacts(cfg.job_dir),
            },
        )
        return {"ok": False, "job_dir": str(cfg.job_dir), "error": str(exc)}


__all__ = [
    "RunConfig",
    "run_edit_job",
    "save_meta",
    "load_meta",
    "resolve_artifact_rel",
    "resolve_output_artifacts",
    "ARTIFACT_CANDIDATES",
    "VIDEO_ARTIFACT_KEYS",
    "AUTHORITY_CONTENT_PATH",
    "COMMUNITY_CONTENT_PATH",
    "YOUTUBE_ONLY_CONTENT_PATH",
    "normalize_content_path",
]
