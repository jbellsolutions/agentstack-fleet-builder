#!/usr/bin/env python3
from __future__ import annotations

import argparse
from datetime import datetime
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.pipeline_runner import RunConfig, run_edit_job


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description="Run Content Factory edit job from CLI")
    p.add_argument("--source-file", type=str, default="")
    p.add_argument("--source-url", type=str, default="")
    p.add_argument("--jobs-root", type=str, default="jobs")
    p.add_argument("--job-id", type=str, default="")
    p.add_argument(
        "--title",
        type=str,
        default="Building a High Quality Content Factory with AI Tools",
    )
    p.add_argument(
        "--hook",
        type=str,
        default="A practical workflow to create better content faster",
    )
    p.add_argument("--content-path", type=str, default="authority_post")
    p.add_argument("--target-min", type=float, default=8.0)
    p.add_argument("--target-goal", type=float, default=10.0)
    p.add_argument("--target-max", type=float, default=12.0)
    return p.parse_args()


def make_job_id() -> str:
    ts = datetime.now().strftime("%Y%m%d-%H%M%S")
    return f"job-{ts}-cli"


def main() -> None:
    args = parse_args()
    if not args.source_file and not args.source_url:
        raise SystemExit("Provide --source-file or --source-url")

    jobs_root = Path(args.jobs_root).resolve()
    jobs_root.mkdir(parents=True, exist_ok=True)

    job_id = args.job_id.strip() or make_job_id()
    job_dir = jobs_root / job_id

    cfg = RunConfig(
        job_dir=job_dir,
        source_file=Path(args.source_file).resolve() if args.source_file else None,
        source_url=args.source_url.strip() or None,
        title=args.title,
        hook=args.hook,
        content_path=args.content_path,
        target_min=args.target_min,
        target_goal=args.target_goal,
        target_max=args.target_max,
    )

    result = run_edit_job(cfg)
    if not result.get("ok"):
        raise SystemExit(f"Job failed: {result.get('error')}")

    print(f"Job complete: {job_id}")
    for key, rel in result.get("artifacts", {}).items():
        print(f"- {key}: {job_dir / rel}")


if __name__ == "__main__":
    main()
