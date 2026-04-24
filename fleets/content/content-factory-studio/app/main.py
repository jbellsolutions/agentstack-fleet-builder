from __future__ import annotations

import html
import json
import mimetypes
import re
import threading
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, Optional

from fastapi import FastAPI, File, Form, HTTPException, Query, Request, UploadFile
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, RedirectResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel

from app.pipeline_runner import (
    ARTIFACT_CANDIDATES,
    RunConfig,
    resolve_artifact_rel,
    run_edit_job,
)
from app.content_pack_runner import (
    AUTHORITY_CONTENT_PATH,
    COMMUNITY_CONTENT_PATH,
    YOUTUBE_ONLY_CONTENT_PATH,
    normalize_content_path,
)


APP_ROOT = Path(__file__).resolve().parents[1]
JOBS_ROOT = APP_ROOT / "jobs"
TEMPLATES_ROOT = APP_ROOT / "app" / "templates"
STATIC_ROOT = APP_ROOT / "app" / "static"

JOBS_ROOT.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Content Factory Studio")
app.mount("/static", StaticFiles(directory=str(STATIC_ROOT)), name="static")
templates = Jinja2Templates(directory=str(TEMPLATES_ROOT))

EDITABLE_TEXT_ARTIFACTS = {
    "description",
    "chapters",
    "authority_brief",
    "community_brief",
    "facebook_post",
    "linkedin_post",
    "linkedin_article",
    "medium_article",
    "substack_post",
    "newsletter",
    "youtube_package",
}


class ReviewPayload(BaseModel):
    content: str


def now_stamp() -> str:
    return datetime.now().strftime("%Y%m%d-%H%M%S")


def now_iso() -> str:
    return datetime.now().isoformat(timespec="seconds")


def derive_review_status(meta: Dict[str, Any]) -> str:
    reviewed = meta.get("reviewed_artifacts", {}) or {}
    if reviewed:
        return "reviewed"
    if str(meta.get("status", "")).lower() == "completed":
        return "in_progress"
    return "none"


def new_job_id() -> str:
    return f"job-{now_stamp()}-{uuid.uuid4().hex[:6]}"


def job_dir(job_id: str) -> Path:
    if not job_id.startswith("job-"):
        raise HTTPException(status_code=400, detail="Invalid job id")
    return JOBS_ROOT / job_id


def read_meta(job_id: str) -> Dict[str, Any]:
    meta_path = job_dir(job_id) / "job.json"
    if not meta_path.exists():
        raise HTTPException(status_code=404, detail="Job not found")
    meta = json.loads(meta_path.read_text())
    current = str(meta.get("review_status", "")).strip().lower()
    if current not in {"none", "in_progress", "reviewed"}:
        meta["review_status"] = derive_review_status(meta)
    elif current == "none" and str(meta.get("status", "")).lower() == "completed":
        if not (meta.get("reviewed_artifacts", {}) or {}):
            meta["review_status"] = "in_progress"
    return meta


def write_meta(job_id: str, meta: Dict[str, Any]) -> None:
    meta_path = job_dir(job_id) / "job.json"
    meta_path.write_text(json.dumps(meta, indent=2))


def list_jobs(limit: int = 20) -> list[Dict[str, Any]]:
    rows: list[Dict[str, Any]] = []
    for d in sorted(JOBS_ROOT.glob("job-*"), reverse=True):
        meta_path = d / "job.json"
        if not meta_path.exists():
            continue
        try:
            meta = json.loads(meta_path.read_text())
            rows.append(
                {
                    "job_id": d.name,
                    "status": meta.get("status", "unknown"),
                    "created_at": meta.get("created_at", ""),
                    "title": meta.get("title", "Untitled"),
                    "content_path": meta.get("content_path", AUTHORITY_CONTENT_PATH),
                }
            )
        except json.JSONDecodeError:
            continue
    return rows[:limit]


def _resolve_artifact_path(job_id: str, artifact_key: str, source: str = "auto") -> tuple[Path, str, str]:
    if artifact_key not in ARTIFACT_CANDIDATES:
        raise HTTPException(status_code=404, detail="Unknown artifact key")

    meta = read_meta(job_id)
    rel, resolved_source = resolve_artifact_rel(
        job_dir=job_dir(job_id),
        meta=meta,
        artifact_key=artifact_key,
        source=source,
    )
    if not rel or not resolved_source:
        raise HTTPException(status_code=404, detail="Artifact not found")

    path = (job_dir(job_id) / rel).resolve()
    if not path.exists() or not path.is_file():
        raise HTTPException(status_code=404, detail="Artifact file missing")
    return path, rel, resolved_source


def _guess_media_type(path: Path) -> str:
    guessed, _ = mimetypes.guess_type(path.name)
    return guessed or "application/octet-stream"


def _iter_file_range(path: Path, start: int, end: int, chunk_size: int = 1024 * 1024):
    with path.open("rb") as f:
        f.seek(start)
        remaining = end - start + 1
        while remaining > 0:
            read_size = min(chunk_size, remaining)
            data = f.read(read_size)
            if not data:
                break
            remaining -= len(data)
            yield data


def _media_response(path: Path, media_type: str, range_header: Optional[str]) -> FileResponse | StreamingResponse:
    size = path.stat().st_size
    if not range_header:
        return FileResponse(path, media_type=media_type)

    match = re.match(r"bytes=(\d*)-(\d*)", range_header.strip())
    if not match:
        return FileResponse(path, media_type=media_type)

    start_str, end_str = match.groups()
    if not start_str and not end_str:
        return FileResponse(path, media_type=media_type)

    if start_str:
        start = int(start_str)
        end = int(end_str) if end_str else size - 1
    else:
        suffix = int(end_str)
        start = max(size - suffix, 0)
        end = size - 1

    if start > end or start >= size:
        raise HTTPException(status_code=416, detail="Requested range not satisfiable")

    end = min(end, size - 1)
    length = end - start + 1
    headers = {
        "Accept-Ranges": "bytes",
        "Content-Range": f"bytes {start}-{end}/{size}",
        "Content-Length": str(length),
    }
    return StreamingResponse(
        _iter_file_range(path, start, end),
        status_code=206,
        media_type=media_type,
        headers=headers,
    )


def launch_job_thread(
    *,
    job_id: str,
    source_file: Optional[Path],
    source_url: Optional[str],
    title: str,
    hook: str,
    target_min: float,
    target_goal: float,
    target_max: float,
    content_path: str,
) -> None:
    jdir = job_dir(job_id)

    def _target() -> None:
        cfg = RunConfig(
            job_dir=jdir,
            source_file=source_file,
            source_url=source_url,
            title=title,
            hook=hook,
            target_min=target_min,
            target_goal=target_goal,
            target_max=target_max,
            content_path=content_path,
        )
        run_edit_job(cfg)

    thread = threading.Thread(target=_target, daemon=True)
    thread.start()


@app.get("/healthz")
def healthz() -> dict[str, str]:
    return {"ok": "true"}


@app.get("/", response_class=HTMLResponse)
def home(request: Request) -> HTMLResponse:
    return templates.TemplateResponse(
        request,
        "index.html",
        {
            "jobs": list_jobs(),
            "default_title": "Building a High Quality Content Factory with AI Tools",
            "default_hook": "A practical workflow to create better content faster",
            "default_content_path": AUTHORITY_CONTENT_PATH,
            "authority_mode": AUTHORITY_CONTENT_PATH,
            "community_mode": COMMUNITY_CONTENT_PATH,
            "youtube_mode": YOUTUBE_ONLY_CONTENT_PATH,
        },
    )


@app.post("/jobs")
async def create_job(
    request: Request,
    source_file: UploadFile | None = File(default=None),
    source_url: str = Form(default=""),
    title: str = Form(default="Building a High Quality Content Factory with AI Tools"),
    hook: str = Form(default="A practical workflow to create better content faster"),
    content_path: str = Form(default=AUTHORITY_CONTENT_PATH),
    target_min: float = Form(default=8.0),
    target_goal: float = Form(default=10.0),
    target_max: float = Form(default=12.0),
) -> RedirectResponse:
    src_url = source_url.strip() or None
    if source_file is None and not src_url:
        raise HTTPException(status_code=400, detail="Upload a file or provide a URL")

    if not (0 < target_min <= target_goal <= target_max <= 60):
        raise HTTPException(status_code=400, detail="Invalid target runtime settings")

    mode = normalize_content_path(content_path)

    jid = new_job_id()
    jdir = job_dir(jid)
    (jdir / "upload").mkdir(parents=True, exist_ok=True)

    upload_path: Optional[Path] = None
    if source_file is not None:
        ext = Path(source_file.filename or "source.mp4").suffix or ".mp4"
        upload_path = jdir / "upload" / f"source_upload{ext}"
        with upload_path.open("wb") as f:
            while True:
                chunk = await source_file.read(1024 * 1024)
                if not chunk:
                    break
                f.write(chunk)

    launch_job_thread(
        job_id=jid,
        source_file=upload_path,
        source_url=src_url,
        title=title.strip(),
        hook=hook.strip(),
        target_min=target_min,
        target_goal=target_goal,
        target_max=target_max,
        content_path=mode,
    )

    return RedirectResponse(url=request.url_for("job_page", job_id=jid), status_code=303)


@app.get("/jobs/{job_id}", response_class=HTMLResponse, name="job_page")
def job_page(request: Request, job_id: str) -> HTMLResponse:
    meta = read_meta(job_id)
    return templates.TemplateResponse(
        request,
        "job.html",
        {
            "job_id": job_id,
            "meta": meta,
        },
    )


@app.get("/api/jobs/{job_id}")
def api_job(job_id: str) -> JSONResponse:
    meta = read_meta(job_id)
    return JSONResponse({"job_id": job_id, **meta})


@app.get("/api/jobs/{job_id}/artifact/{artifact_key}")
def api_artifact(job_id: str, artifact_key: str, source: str = Query(default="auto")) -> JSONResponse:
    path, rel, resolved_source = _resolve_artifact_path(job_id, artifact_key, source=source)
    media_type = _guess_media_type(path)

    if media_type.startswith("video/"):
        return JSONResponse(
            {
                "job_id": job_id,
                "artifact_key": artifact_key,
                "source": resolved_source,
                "path": rel,
                "media_type": media_type,
                "is_video": True,
                "url": f"/media/{job_id}/{artifact_key}?source={resolved_source}",
            }
        )

    content = path.read_text(errors="replace")
    return JSONResponse(
        {
            "job_id": job_id,
            "artifact_key": artifact_key,
            "source": resolved_source,
            "path": rel,
            "media_type": media_type,
            "is_video": False,
            "editable": artifact_key in EDITABLE_TEXT_ARTIFACTS,
            "content": content,
        }
    )


@app.get("/view/{job_id}/{artifact_key}")
def view_artifact(job_id: str, artifact_key: str, source: str = Query(default="auto")) -> HTMLResponse:
    path, rel, resolved_source = _resolve_artifact_path(job_id, artifact_key, source=source)
    media_type = _guess_media_type(path)

    if media_type.startswith("video/"):
        video_url = f"/media/{job_id}/{artifact_key}?source={resolved_source}"
        page = f"""
<!doctype html>
<html><head><meta charset=\"utf-8\"><title>{html.escape(artifact_key)}</title></head>
<body style=\"font-family: sans-serif; padding: 18px;\">
<h2>{html.escape(artifact_key)} ({html.escape(resolved_source)})</h2>
<video controls style=\"width: 100%; max-width: 1000px;\" src=\"{html.escape(video_url)}\"></video>
<p><small>{html.escape(rel)}</small></p>
</body></html>
""".strip()
        return HTMLResponse(page)

    text = path.read_text(errors="replace")
    page = f"""
<!doctype html>
<html><head><meta charset=\"utf-8\"><title>{html.escape(artifact_key)}</title></head>
<body style=\"font-family: ui-monospace, Menlo, monospace; padding: 18px;\">
<h2>{html.escape(artifact_key)} ({html.escape(resolved_source)})</h2>
<pre style=\"white-space: pre-wrap; border: 1px solid #ccc; border-radius: 8px; padding: 12px;\">{html.escape(text)}</pre>
<p><small>{html.escape(rel)}</small></p>
</body></html>
""".strip()
    return HTMLResponse(page)


@app.get("/media/{job_id}/{artifact_key}")
def media_artifact(job_id: str, artifact_key: str, request: Request, source: str = Query(default="auto")):
    path, _, _ = _resolve_artifact_path(job_id, artifact_key, source=source)
    media_type = _guess_media_type(path)
    return _media_response(path=path, media_type=media_type, range_header=request.headers.get("range"))


@app.post("/api/jobs/{job_id}/review/{artifact_key}")
def save_review(job_id: str, artifact_key: str, payload: ReviewPayload) -> JSONResponse:
    if artifact_key not in EDITABLE_TEXT_ARTIFACTS:
        raise HTTPException(status_code=400, detail="Artifact is not editable")

    generated_path, generated_rel, _ = _resolve_artifact_path(job_id, artifact_key, source="generated")
    jdir = job_dir(job_id)

    reviewed_name = f"{generated_path.stem}_reviewed{generated_path.suffix}"
    reviewed_path = generated_path.with_name(reviewed_name)
    reviewed_path.write_text(payload.content)
    reviewed_rel = str(reviewed_path.relative_to(jdir))

    meta = read_meta(job_id)
    reviewed = dict(meta.get("reviewed_artifacts", {}) or {})
    reviewed[artifact_key] = reviewed_rel

    review_log = list(meta.get("review_log", []) or [])
    review_log.append(
        {
            "artifact_key": artifact_key,
            "saved_at": now_iso(),
            "generated_path": generated_rel,
            "reviewed_path": reviewed_rel,
        }
    )

    meta["reviewed_artifacts"] = reviewed
    meta["review_log"] = review_log
    meta["review_status"] = derive_review_status(meta)
    write_meta(job_id, meta)

    return JSONResponse(
        {
            "ok": True,
            "job_id": job_id,
            "artifact_key": artifact_key,
            "reviewed_path": reviewed_rel,
            "review_status": meta["review_status"],
        }
    )


@app.get("/download/{job_id}/{artifact_key}")
def download_artifact(job_id: str, artifact_key: str, source: str = Query(default="auto")) -> FileResponse:
    path, _, _ = _resolve_artifact_path(job_id, artifact_key, source=source)
    return FileResponse(path, filename=path.name)
