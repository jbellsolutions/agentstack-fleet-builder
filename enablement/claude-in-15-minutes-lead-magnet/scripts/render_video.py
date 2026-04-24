#!/usr/bin/env python3
from __future__ import annotations

import json
import subprocess
from pathlib import Path

import imageio_ffmpeg


ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "site" / "data" / "lead-magnet.json"
SOURCE_VIDEO = Path("/Users/home/Downloads/GMT20260402-195527_Recording_2560x1440.mp4")
OUTPUT_DIR = ROOT / "edited_video"
ASSET_DIR = ROOT / "site" / "assets"
TEMP_DIR = OUTPUT_DIR / ".tmp"


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, capture_output=True, text=True)


def to_seconds(timestamp: str) -> float:
    hours, minutes, seconds = timestamp.split(":")
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def build_still_clip(ffmpeg: str, image_path: Path, output_path: Path, seconds: int = 5) -> None:
    run(
        [
            ffmpeg,
            "-y",
            "-loop",
            "1",
            "-i",
            str(image_path),
            "-f",
            "lavfi",
            "-i",
            "anullsrc=channel_layout=stereo:sample_rate=48000",
            "-t",
            str(seconds),
            "-r",
            "30",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "20",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "aac",
            "-b:a",
            "160k",
            "-ar",
            "48000",
            "-shortest",
            str(output_path),
        ]
    )


def make_body_video(ffmpeg: str, segments: list[list[str]], output_path: Path) -> None:
    filter_parts = []
    concat_inputs = []
    for index, (start, end) in enumerate(segments):
        start_sec = to_seconds(start)
        end_sec = to_seconds(end)
        filter_parts.append(
            f"[0:v]trim=start={start_sec}:end={end_sec},setpts=PTS-STARTPTS,"
            f"scale=1280:720:force_original_aspect_ratio=decrease,"
            f"pad=1280:720:(ow-iw)/2:(oh-ih)/2,format=yuv420p[v{index}]"
        )
        filter_parts.append(
            f"[0:a]atrim=start={start_sec}:end={end_sec},asetpts=PTS-STARTPTS,"
            f"highpass=f=90,lowpass=f=12000,afftdn=nf=-22[a{index}]"
        )
        concat_inputs.append(f"[v{index}][a{index}]")

    filter_parts.append(
        "".join(concat_inputs)
        + f"concat=n={len(segments)}:v=1:a=1[vtemp][atemp]"
    )
    filter_parts.append("[atemp]loudnorm=I=-16:LRA=11:TP=-1.5[aout]")
    filter_complex = ";".join(filter_parts)

    run(
        [
            ffmpeg,
            "-y",
            "-i",
            str(SOURCE_VIDEO),
            "-filter_complex",
            filter_complex,
            "-map",
            "[vtemp]",
            "-map",
            "[aout]",
            "-r",
            "30",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "21",
            "-c:a",
            "aac",
            "-b:a",
            "160k",
            "-ar",
            "48000",
            str(output_path),
        ]
    )


def concat_files(ffmpeg: str, parts: list[Path], output_path: Path) -> None:
    list_file = TEMP_DIR / "concat.txt"
    list_file.write_text("".join(f"file '{part.as_posix()}'\n" for part in parts))
    run(
        [
            ffmpeg,
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_file),
            "-c",
            "copy",
            str(output_path),
        ]
    )


def main() -> None:
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    data = json.loads(DATA_PATH.read_text())

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    ASSET_DIR.mkdir(parents=True, exist_ok=True)

    intro_clip = TEMP_DIR / "intro.mp4"
    body_clip = TEMP_DIR / "body.mp4"
    outro_clip = TEMP_DIR / "outro.mp4"
    final_clip = OUTPUT_DIR / "how-to-use-claude-in-15-minutes.mp4"

    build_still_clip(ffmpeg, ASSET_DIR / "intro-slate.png", intro_clip)
    make_body_video(ffmpeg, data["segments"], body_clip)
    build_still_clip(ffmpeg, ASSET_DIR / "outro-slate.png", outro_clip)
    concat_files(ffmpeg, [intro_clip, body_clip, outro_clip], final_clip)

    run(
        [
            ffmpeg,
            "-y",
            "-ss",
            "00:00:12",
            "-i",
            str(final_clip),
            "-frames:v",
            "1",
            "-q:v",
            "2",
            str(ASSET_DIR / "poster.jpg"),
        ]
    )

    print(f"Rendered {final_clip.name}")


if __name__ == "__main__":
    main()
