#!/usr/bin/env python3
from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "site" / "data" / "lead-magnet.json"
SOURCE_VTT = Path("/Users/home/Downloads/GMT20260402-195527_Recording.transcript.vtt")
OUTPUT_TXT = ROOT / "transcripts" / "how-to-use-claude-in-15-minutes.txt"
OUTPUT_VTT = ROOT / "transcripts" / "how-to-use-claude-in-15-minutes.vtt"


@dataclass
class Cue:
    start: float
    end: float
    text: str


REPLACEMENTS = {
    "Quad Code": "Claude Code",
    "quad code": "Claude Code",
    "Quad Cowork": "Claude Cowork",
    "quad cowork": "Claude Cowork",
    "Quad co-work": "Claude Cowork",
    "quad co-work": "Claude Cowork",
    "Cloud Co-work": "Claude Cowork",
    "cloud co-work": "Claude Cowork",
    "Cloud Co Work": "Claude Cowork",
    "Cloud Co-work": "Claude Cowork",
    "Cloud Co-work versus Cloud Code": "Claude Cowork versus Claude Code",
    "Cloud Code": "Claude Code",
    "cloud code": "Claude Code",
    "Cloud Chat": "Claude Chat",
    "cloud chat": "Claude Chat",
    "Read AI": "Read.ai",
    "Quad Ecosystem": "Claude Ecosystem",
    "Certification One": "Level One Certification",
    "Certification One,": "Level One Certification,",
    "Certification One is": "Level One Certification is",
    "Cloud Co-work": "Claude Cowork",
    "Cloud Co work": "Claude Cowork",
    "Cloud Cowork": "Claude Cowork",
    "community-owned school": "community-owned school",
    "Boris Chesney": "Boris Cherny",
    "Boris Chestney": "Boris Cherny"
}


DROP_PATTERNS = [
    re.compile(r"^(alright|alrighty|cool|boom|good stuff|fair enough)[.! ]*$", re.I),
    re.compile(r"^(yes|hmm, right|right|okay|thank you)[.! ]*$", re.I),
]


def to_seconds(timestamp: str) -> float:
    hours, minutes, seconds = timestamp.split(":")
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def to_vtt_timestamp(seconds: float) -> str:
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = seconds % 60
    return f"{hours:02d}:{minutes:02d}:{secs:06.3f}"


def parse_vtt(contents: str) -> list[Cue]:
    cues: list[Cue] = []
    blocks = re.split(r"\n\s*\n", contents.strip())
    for block in blocks:
        lines = [line.strip() for line in block.splitlines() if line.strip()]
        if not lines or lines[0] == "WEBVTT":
            continue
        if "-->" in lines[0]:
            timing = lines[0]
            text_lines = lines[1:]
        else:
            if len(lines) < 2:
                continue
            timing = lines[1]
            text_lines = lines[2:]
        if "-->" not in timing:
            continue
        start_text, end_text = [part.strip() for part in timing.split("-->")]
        text = " ".join(text_lines)
        cues.append(Cue(start=to_seconds(start_text), end=to_seconds(end_text), text=text))
    return cues


def normalize_text(text: str) -> str:
    text = re.sub(r"^[A-Za-z ]+:\s*", "", text)
    text = text.replace("…", "...")
    for old, new in REPLACEMENTS.items():
        text = text.replace(old, new)
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r"\b(um+|uh+|ah+)\b", "", text, flags=re.I)
    text = re.sub(r"\s+,", ",", text)
    text = re.sub(r"\s+\.", ".", text)
    text = re.sub(r"\s{2,}", " ", text)
    text = re.sub(r"\b(?:you know what I'm saying\??)\b", "", text, flags=re.I)
    text = re.sub(r"\b(?:to, to)\b", "to", text, flags=re.I)
    text = re.sub(r"\b(?:kind of, kind of)\b", "kind of", text, flags=re.I)
    text = re.sub(r"\b(?:like, like)\b", "like", text, flags=re.I)
    text = re.sub(r"\s{2,}", " ", text)
    return text.strip(" -")


def should_drop(text: str) -> bool:
    if not text:
        return True
    lowered = text.lower().strip()
    if len(lowered.split()) <= 2 and any(pattern.match(lowered) for pattern in DROP_PATTERNS):
        return True
    return False


def select_cues(cues: list[Cue], segments: list[tuple[float, float]]) -> list[Cue]:
    selected: list[Cue] = []
    offset = 0.0
    for segment_start, segment_end in segments:
        for cue in cues:
            if cue.end <= segment_start or cue.start >= segment_end:
                continue
            clipped_start = max(cue.start, segment_start)
            clipped_end = min(cue.end, segment_end)
            text = normalize_text(cue.text)
            if should_drop(text):
                continue
            selected.append(
                Cue(
                    start=(clipped_start - segment_start) + offset,
                    end=(clipped_end - segment_start) + offset,
                    text=text,
                )
            )
        offset += segment_end - segment_start
    return selected


def write_outputs(cues: list[Cue]) -> None:
    OUTPUT_TXT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_VTT.parent.mkdir(parents=True, exist_ok=True)

    paragraphs: list[str] = []
    current: list[str] = []
    previous_end = None
    for cue in cues:
        if previous_end is not None and cue.start - previous_end > 3 and current:
            paragraphs.append(" ".join(current))
            current = []
        current.append(cue.text)
        previous_end = cue.end
    if current:
        paragraphs.append(" ".join(current))

    cleaned_paragraphs = []
    for paragraph in paragraphs:
        paragraph = re.sub(r"\s{2,}", " ", paragraph)
        paragraph = re.sub(r"\bClaude Cowork versus Claude Code\b", "Claude Cowork versus Claude Code", paragraph)
        cleaned_paragraphs.append(paragraph.strip())

    OUTPUT_TXT.write_text("\n\n".join(cleaned_paragraphs))

    lines = ["WEBVTT", ""]
    for index, cue in enumerate(cues, start=1):
        lines.append(str(index))
        lines.append(f"{to_vtt_timestamp(cue.start)} --> {to_vtt_timestamp(cue.end)}")
        lines.append(cue.text)
        lines.append("")
    OUTPUT_VTT.write_text("\n".join(lines))


def main() -> None:
    data = json.loads(DATA_PATH.read_text())
    segment_pairs = [(to_seconds(start), to_seconds(end)) for start, end in data["segments"]]
    cues = parse_vtt(SOURCE_VTT.read_text())
    selected = select_cues(cues, segment_pairs)
    write_outputs(selected)
    runtime = sum(end - start for start, end in segment_pairs)
    print(f"Selected {len(selected)} cues across {runtime:.2f} seconds")


if __name__ == "__main__":
    main()
