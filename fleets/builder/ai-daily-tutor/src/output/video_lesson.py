"""Pluggable video lesson generator for AI Daily Tutor.

Generates a structured 4-5 minute lesson video from the concept-of-the-day.
Supports multiple backends:
  - heygen: HeyGen avatar API ($0.50/min, highest quality)
  - musetalk: Self-hosted MuseTalk + ElevenLabs TTS (~$0.15/min, good quality)
  - did: D-ID API (~$0.35/min, medium quality)
  - text_only: No video, structured markdown lesson (free fallback)

Budget tracking auto-switches to text_only when monthly cap is hit.
"""

from __future__ import annotations

import json
import logging
import os
import time
from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Any

import yaml

logger = logging.getLogger(__name__)


@dataclass
class LessonScript:
    """Structured lesson script ready for video rendering."""

    title: str
    bucket: str
    hook: str           # 15 sec: "Today you're learning..."
    context: str        # 30 sec: news tie-in
    core_concept: str   # 2 min: the teaching
    worked_example: str  # 1-2 min: code/config example
    action: str         # 30 sec: "Do this in the next 10 min"
    tomorrow_preview: str  # 15 sec: continuity hook
    source_url: str
    full_script: str = ""  # Combined narration text

    def build_full_script(self) -> str:
        """Combine all sections into a narration script."""
        parts = [
            self.hook,
            self.context,
            self.core_concept,
            self.worked_example,
            self.action,
            self.tomorrow_preview,
        ]
        self.full_script = "\n\n".join(p for p in parts if p)
        return self.full_script

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": self.title,
            "bucket": self.bucket,
            "hook": self.hook,
            "context": self.context,
            "core_concept": self.core_concept,
            "worked_example": self.worked_example,
            "action": self.action,
            "tomorrow_preview": self.tomorrow_preview,
            "source_url": self.source_url,
            "full_script": self.full_script,
        }


@dataclass
class LessonOutput:
    """Output from a video lesson render."""

    backend: str
    video_url: str | None  # URL to the rendered video (None for text_only)
    text_content: str      # Always present — Slack message content
    script: LessonScript
    cost_usd: float
    render_time_seconds: float
    success: bool
    error: str = ""
    local_file: str = ""   # Path to local MP3 (ElevenLabs) or video file


class VideoBackend(ABC):
    """Abstract base for video generation backends."""

    @abstractmethod
    def render(self, script: LessonScript) -> LessonOutput:
        """Render a lesson script into a video. Returns LessonOutput."""
        ...

    @abstractmethod
    def estimate_cost(self, script: LessonScript) -> float:
        """Estimate cost in USD for rendering this script."""
        ...


class TextOnlyBackend(VideoBackend):
    """Free fallback — renders the lesson as structured markdown for Slack."""

    def render(self, script: LessonScript) -> LessonOutput:
        start = time.time()
        text = self._format_slack_lesson(script)
        elapsed = time.time() - start

        return LessonOutput(
            backend="text_only",
            video_url=None,
            text_content=text,
            script=script,
            cost_usd=0.0,
            render_time_seconds=elapsed,
            success=True,
        )

    def estimate_cost(self, script: LessonScript) -> float:
        return 0.0

    def _format_slack_lesson(self, script: LessonScript) -> str:
        lines = [
            f"*Today's Lesson: {script.title}*",
            f"_Bucket: {script.bucket}_\n",
            f"*Hook:* {script.hook}\n",
            f"*Why today:* {script.context}\n",
            f"*Core concept:*\n{script.core_concept}\n",
        ]
        if script.worked_example:
            lines.append(f"*Example:*\n```\n{script.worked_example}\n```\n")
        lines.extend([
            f"*Your 10-min action:* {script.action}\n",
            f"*Tomorrow:* {script.tomorrow_preview}\n",
            f"Source: {script.source_url}",
        ])
        return "\n".join(lines)


class HeyGenBackend(VideoBackend):
    """HeyGen avatar video generation via their v2 API."""

    def __init__(self, config: dict):
        self.api_key = os.environ.get("HEYGEN_API_KEY", "")
        self.avatar_id = config.get("avatar_id", "")
        self.voice_id = config.get("voice_id", "")
        self.api_base = config.get("api_base", "https://api.heygen.com")

    def render(self, script: LessonScript) -> LessonOutput:
        import urllib.request

        if not self.api_key:
            return LessonOutput(
                backend="heygen",
                video_url=None,
                text_content="HeyGen API key not configured.",
                script=script,
                cost_usd=0.0,
                render_time_seconds=0.0,
                success=False,
                error="HEYGEN_API_KEY not set in environment",
            )

        start = time.time()

        try:
            # Step 1: Create video generation task
            narration = script.build_full_script()
            payload = {
                "video_inputs": [
                    {
                        "character": {
                            "type": "avatar",
                            "avatar_id": self.avatar_id,
                            "avatar_style": "normal",
                        },
                        "voice": {
                            "type": "text",
                            "input_text": narration,
                            "voice_id": self.voice_id,
                        },
                    }
                ],
                "dimension": {"width": 1280, "height": 720},
            }

            data = json.dumps(payload).encode()
            req = urllib.request.Request(
                f"{self.api_base}/v2/video/generate",
                data=data,
                headers={
                    "X-Api-Key": self.api_key,
                    "Content-Type": "application/json",
                },
            )

            with urllib.request.urlopen(req, timeout=30) as resp:
                result = json.loads(resp.read())

            video_id = result.get("data", {}).get("video_id")
            if not video_id:
                raise ValueError(f"No video_id in response: {result}")

            # Step 2: Poll for completion
            video_url = self._poll_video(video_id)
            elapsed = time.time() - start

            # Estimate cost: ~1 credit per minute of output, $0.50/credit at Scale
            est_minutes = len(narration.split()) / 150  # ~150 wpm
            cost = est_minutes * 0.50

            return LessonOutput(
                backend="heygen",
                video_url=video_url,
                text_content=TextOnlyBackend()._format_slack_lesson(script),
                script=script,
                cost_usd=cost,
                render_time_seconds=elapsed,
                success=True,
            )

        except Exception as e:
            elapsed = time.time() - start
            logger.error("HeyGen render failed: %s", e)
            return LessonOutput(
                backend="heygen",
                video_url=None,
                text_content=TextOnlyBackend()._format_slack_lesson(script),
                script=script,
                cost_usd=0.0,
                render_time_seconds=elapsed,
                success=False,
                error=str(e),
            )

    def _poll_video(self, video_id: str, max_wait: int = 300) -> str:
        """Poll HeyGen API until video is ready. Returns video URL."""
        import urllib.request

        poll_url = f"{self.api_base}/v1/video_status.get?video_id={video_id}"
        headers = {"X-Api-Key": self.api_key}

        for _ in range(max_wait // 5):
            time.sleep(5)
            req = urllib.request.Request(poll_url, headers=headers)
            with urllib.request.urlopen(req, timeout=10) as resp:
                result = json.loads(resp.read())

            status = result.get("data", {}).get("status")
            if status == "completed":
                return result["data"]["video_url"]
            if status == "failed":
                raise RuntimeError(
                    f"HeyGen render failed: {result.get('data', {}).get('error')}"
                )

        raise TimeoutError(f"HeyGen video {video_id} did not complete in {max_wait}s")

    def estimate_cost(self, script: LessonScript) -> float:
        narration = script.build_full_script()
        est_minutes = len(narration.split()) / 150
        return est_minutes * 0.50


class ElevenLabsBackend(VideoBackend):
    """ElevenLabs TTS → MP3 uploaded to Slack. Mon–Thu backend (~$0.10/day)."""

    COST_PER_CHAR = 0.00003  # eleven_turbo_v2_5 pricing

    def __init__(self, config: dict):
        self.api_key = os.environ.get("ELEVENLABS_API_KEY", "")
        self.voice_id = config.get("voice_id", "21m00Tcm4TlvDq8ikWAM")  # Rachel
        self.model_id = config.get("model_id", "eleven_turbo_v2_5")

    def render(self, script: LessonScript) -> LessonOutput:
        import tempfile
        import urllib.request
        import urllib.error

        if not self.api_key:
            logger.warning("ELEVENLABS_API_KEY not set — falling back to text_only")
            return TextOnlyBackend().render(script)

        start = time.time()
        narration = script.build_full_script()

        try:
            url = f"https://api.elevenlabs.io/v1/text-to-speech/{self.voice_id}"
            payload = json.dumps({
                "text": narration,
                "model_id": self.model_id,
                "voice_settings": {"stability": 0.5, "similarity_boost": 0.75},
            }).encode()

            req = urllib.request.Request(
                url,
                data=payload,
                headers={
                    "xi-api-key": self.api_key,
                    "Content-Type": "application/json",
                    "Accept": "audio/mpeg",
                },
            )
            with urllib.request.urlopen(req, timeout=60) as resp:
                audio_data = resp.read()

            tmp = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False)
            tmp.write(audio_data)
            tmp.close()

            elapsed = time.time() - start
            cost = len(narration) * self.COST_PER_CHAR

            text_content = TextOnlyBackend()._format_slack_lesson(script)
            text_content += f"\n\n🎧 _Audio lesson generated ({len(audio_data) // 1024}KB MP3)_"

            output = LessonOutput(
                backend="elevenlabs",
                video_url=None,
                text_content=text_content,
                script=script,
                cost_usd=cost,
                render_time_seconds=elapsed,
                success=True,
            )
            output.local_file = tmp.name  # type: ignore[attr-defined]
            return output

        except Exception as e:
            elapsed = time.time() - start
            logger.error("ElevenLabs render failed: %s", e)
            fallback = TextOnlyBackend().render(script)
            fallback.backend = "elevenlabs_failed"
            fallback.error = str(e)
            return fallback

    def estimate_cost(self, script: LessonScript) -> float:
        narration = script.build_full_script()
        return len(narration) * self.COST_PER_CHAR


class MuseTalkBackend(VideoBackend):
    """Self-hosted MuseTalk lip-sync + ElevenLabs TTS.

    Cheapest option (~$0.15/min). Requires:
    - ElevenLabs API key for TTS
    - RunPod or local GPU for MuseTalk inference
    - A reference face image for the avatar
    """

    def __init__(self, config: dict):
        self.tts_provider = config.get("tts_provider", "elevenlabs")
        self.voice_id = config.get("voice_id", "")
        self.avatar_image = config.get("avatar_image", "")
        self.gpu_provider = config.get("gpu_provider", "runpod")

    def render(self, script: LessonScript) -> LessonOutput:
        start = time.time()

        try:
            # Step 1: Generate audio via TTS
            narration = script.build_full_script()
            audio_path = self._generate_audio(narration)

            # Step 2: Generate lip-synced video via MuseTalk
            video_path = self._generate_lipsync(audio_path)

            # Step 3: Composite code overlays if present
            if script.worked_example:
                video_path = self._add_code_overlay(video_path, script.worked_example)

            # Step 4: Upload to accessible URL
            video_url = self._upload_video(video_path)

            elapsed = time.time() - start
            # Cost: ElevenLabs ~$0.04/min + RunPod GPU ~$0.10/min
            est_minutes = len(narration.split()) / 150
            cost = est_minutes * 0.15

            return LessonOutput(
                backend="musetalk",
                video_url=video_url,
                text_content=TextOnlyBackend()._format_slack_lesson(script),
                script=script,
                cost_usd=cost,
                render_time_seconds=elapsed,
                success=True,
            )

        except Exception as e:
            elapsed = time.time() - start
            logger.error("MuseTalk render failed: %s", e)
            return LessonOutput(
                backend="musetalk",
                video_url=None,
                text_content=TextOnlyBackend()._format_slack_lesson(script),
                script=script,
                cost_usd=0.0,
                render_time_seconds=elapsed,
                success=False,
                error=str(e),
            )

    def _generate_audio(self, text: str) -> str:
        """Generate audio file from text using ElevenLabs."""
        import tempfile
        import urllib.request

        api_key = os.environ.get("ELEVENLABS_API_KEY", "")
        if not api_key:
            raise ValueError("ELEVENLABS_API_KEY not set")

        url = f"https://api.elevenlabs.io/v1/text-to-speech/{self.voice_id}"
        payload = json.dumps({
            "text": text,
            "model_id": "eleven_turbo_v2_5",
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.75},
        }).encode()

        req = urllib.request.Request(
            url,
            data=payload,
            headers={
                "xi-api-key": api_key,
                "Content-Type": "application/json",
                "Accept": "audio/mpeg",
            },
        )

        tmp = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False)
        with urllib.request.urlopen(req, timeout=60) as resp:
            tmp.write(resp.read())
        tmp.close()
        return tmp.name

    def _generate_lipsync(self, audio_path: str) -> str:
        """Run MuseTalk lip-sync on RunPod or local GPU.

        This is a placeholder — actual implementation depends on
        your RunPod deployment or local GPU setup.
        """
        # TODO: Implement RunPod serverless endpoint call
        # For now, return audio path as placeholder
        logger.warning(
            "MuseTalk GPU inference not yet configured. "
            "Set up a RunPod serverless endpoint or local GPU."
        )
        raise NotImplementedError(
            "MuseTalk GPU backend not yet configured. "
            "Use 'heygen' or 'text_only' backend until RunPod is set up."
        )

    def _add_code_overlay(self, video_path: str, code: str) -> str:
        """Add code snippet overlay to video via ffmpeg."""
        # TODO: Implement ffmpeg overlay composition
        return video_path

    def _upload_video(self, video_path: str) -> str:
        """Upload video to accessible storage and return URL."""
        # TODO: Implement upload to S3/Supabase/etc
        return f"file://{video_path}"

    def estimate_cost(self, script: LessonScript) -> float:
        narration = script.build_full_script()
        est_minutes = len(narration.split()) / 150
        return est_minutes * 0.15


class DIDBackend(VideoBackend):
    """D-ID avatar video generation API."""

    def __init__(self, config: dict):
        self.api_key = os.environ.get("DID_API_KEY", "")
        self.presenter_id = config.get("presenter_id", "")
        self.api_base = config.get("api_base", "https://api.d-id.com")

    def render(self, script: LessonScript) -> LessonOutput:
        import urllib.request

        if not self.api_key:
            return LessonOutput(
                backend="did",
                video_url=None,
                text_content="D-ID API key not configured.",
                script=script,
                cost_usd=0.0,
                render_time_seconds=0.0,
                success=False,
                error="DID_API_KEY not set in environment",
            )

        start = time.time()

        try:
            narration = script.build_full_script()
            payload = {
                "script": {
                    "type": "text",
                    "input": narration,
                    "provider": {"type": "microsoft", "voice_id": "en-US-GuyNeural"},
                },
                "config": {"result_format": "mp4"},
            }

            if self.presenter_id:
                payload["source_url"] = self.presenter_id

            data = json.dumps(payload).encode()
            req = urllib.request.Request(
                f"{self.api_base}/talks",
                data=data,
                headers={
                    "Authorization": f"Basic {self.api_key}",
                    "Content-Type": "application/json",
                },
            )

            with urllib.request.urlopen(req, timeout=30) as resp:
                result = json.loads(resp.read())

            talk_id = result.get("id")
            if not talk_id:
                raise ValueError(f"No talk_id in D-ID response: {result}")

            # Poll for completion
            video_url = self._poll_talk(talk_id)
            elapsed = time.time() - start

            est_minutes = len(narration.split()) / 150
            cost = est_minutes * 0.35

            return LessonOutput(
                backend="did",
                video_url=video_url,
                text_content=TextOnlyBackend()._format_slack_lesson(script),
                script=script,
                cost_usd=cost,
                render_time_seconds=elapsed,
                success=True,
            )

        except Exception as e:
            elapsed = time.time() - start
            logger.error("D-ID render failed: %s", e)
            return LessonOutput(
                backend="did",
                video_url=None,
                text_content=TextOnlyBackend()._format_slack_lesson(script),
                script=script,
                cost_usd=0.0,
                render_time_seconds=elapsed,
                success=False,
                error=str(e),
            )

    def _poll_talk(self, talk_id: str, max_wait: int = 300) -> str:
        """Poll D-ID API until talk is ready."""
        import urllib.request

        for _ in range(max_wait // 5):
            time.sleep(5)
            req = urllib.request.Request(
                f"{self.api_base}/talks/{talk_id}",
                headers={"Authorization": f"Basic {self.api_key}"},
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                result = json.loads(resp.read())

            status = result.get("status")
            if status == "done":
                return result.get("result_url", "")
            if status == "error":
                raise RuntimeError(f"D-ID talk failed: {result}")

        raise TimeoutError(f"D-ID talk {talk_id} did not complete in {max_wait}s")

    def estimate_cost(self, script: LessonScript) -> float:
        narration = script.build_full_script()
        est_minutes = len(narration.split()) / 150
        return est_minutes * 0.35


# ─── Budget Tracker ──────────────────────────────────────────


class BudgetTracker:
    """Track monthly video generation spend."""

    def __init__(self, spend_file: Path, monthly_cap: float = 50.0):
        self.spend_file = spend_file
        self.monthly_cap = monthly_cap
        self._data: dict = {}
        self._load()

    def _load(self):
        if self.spend_file.exists():
            with open(self.spend_file) as f:
                self._data = json.load(f)
        else:
            self._data = {"months": {}}

    def _save(self):
        self.spend_file.parent.mkdir(parents=True, exist_ok=True)
        with open(self.spend_file, "w") as f:
            json.dump(self._data, f, indent=2)

    def _current_month_key(self) -> str:
        return datetime.now().strftime("%Y-%m")

    def get_month_spend(self) -> float:
        key = self._current_month_key()
        return self._data.get("months", {}).get(key, {}).get("total_usd", 0.0)

    def record_spend(self, amount: float, backend: str):
        key = self._current_month_key()
        if key not in self._data.get("months", {}):
            self._data.setdefault("months", {})[key] = {
                "total_usd": 0.0,
                "renders": [],
            }
        month = self._data["months"][key]
        month["total_usd"] += amount
        month["renders"].append({
            "date": datetime.now().isoformat(),
            "backend": backend,
            "cost_usd": amount,
        })
        self._save()

    def can_afford(self, estimated_cost: float) -> bool:
        return (self.get_month_spend() + estimated_cost) <= self.monthly_cap

    def remaining_budget(self) -> float:
        return max(0.0, self.monthly_cap - self.get_month_spend())


# ─── Main Lesson Pipeline ────────────────────────────────────


class LessonPipeline:
    """Orchestrates script generation + video rendering with budget-aware fallback."""

    def __init__(self, config_path: Path):
        with open(config_path) as f:
            config = yaml.safe_load(f)

        self.video_config = config.get("video", {})
        self.lesson_format = config.get("lesson_format", {})
        self.learner_profile = config.get("learner_profile", {})

        # Schedule-aware: Friday=HeyGen avatar, Mon-Thu=ElevenLabs audio
        is_friday = datetime.now().weekday() == 4
        if is_friday:
            primary = self.video_config.get("friday_backend", "heygen")
        else:
            primary = self.video_config.get("weekday_backend", "elevenlabs")
        fallback = self.video_config.get("fallback_backend", "text_only")

        self.primary_backend = self._create_backend(primary)
        self.fallback_backend = self._create_backend(fallback)

        budget_config = config.get("budget", {})
        spend_file = Path(budget_config.get(
            "spend_tracking_file", "reports/video_spend.json"
        ))
        if not spend_file.is_absolute():
            spend_file = config_path.parent.parent / spend_file

        self.budget = BudgetTracker(
            spend_file=spend_file,
            monthly_cap=budget_config.get("monthly_cap_usd", 50.0),
        )
        self.auto_fallback = budget_config.get("auto_fallback_on_cap", True)

    def _create_backend(self, name: str) -> VideoBackend:
        """Factory for video backends."""
        backend_config = self.video_config.get(name, {})

        if name == "heygen":
            return HeyGenBackend(backend_config)
        elif name == "elevenlabs":
            return ElevenLabsBackend(backend_config)
        elif name == "musetalk":
            return MuseTalkBackend(backend_config)
        elif name == "did":
            return DIDBackend(backend_config)
        else:
            return TextOnlyBackend()

    def generate_lesson(self, concept: dict) -> LessonOutput:
        """Generate a complete lesson from a concept-of-the-day dict.

        Args:
            concept: Dict with keys from ConceptOfTheDay.to_dict().

        Returns:
            LessonOutput with video URL (or text) and cost tracking.
        """
        # Build the lesson script
        script = self._build_script(concept)

        # Check budget
        est_cost = self.primary_backend.estimate_cost(script)
        remaining = self.budget.remaining_budget()

        if self.auto_fallback and not self.budget.can_afford(est_cost):
            logger.warning(
                "Budget cap reached (remaining: $%.2f, estimated: $%.2f). "
                "Falling back to %s.",
                remaining,
                est_cost,
                type(self.fallback_backend).__name__,
            )
            output = self.fallback_backend.render(script)
        else:
            # Try primary, fall back on failure
            output = self.primary_backend.render(script)
            if not output.success:
                logger.warning(
                    "Primary backend failed (%s), falling back to %s.",
                    output.error,
                    type(self.fallback_backend).__name__,
                )
                output = self.fallback_backend.render(script)

        # Record spend
        if output.cost_usd > 0:
            self.budget.record_spend(output.cost_usd, output.backend)

        return output

    def _build_script(self, concept: dict) -> LessonScript:
        """Build a LessonScript from concept dict + learner profile."""
        name = self.learner_profile.get("name", "")
        tone = self.learner_profile.get("tone", "direct, no fluff")

        title = concept.get("title", "Today's Lesson")
        bucket = concept.get("bucket", "")

        script = LessonScript(
            title=title,
            bucket=bucket,
            hook=(
                f"Hey {name}. Today you're learning about {title}. "
                f"This just dropped in the {bucket} space and you need to know it."
            ),
            context=concept.get("why_today", "Here's why it matters right now."),
            core_concept=concept.get("core_explanation", ""),
            worked_example=concept.get("worked_example", ""),
            action=concept.get(
                "ten_min_action",
                "Take 10 minutes and try this in your own setup.",
            ),
            tomorrow_preview=(
                "Tomorrow we'll build on this. Show up."
            ),
            source_url=concept.get("source_url", ""),
        )
        script.build_full_script()
        return script

    def get_budget_summary(self) -> str:
        """Return a human-readable budget summary for Slack."""
        spent = self.budget.get_month_spend()
        remaining = self.budget.remaining_budget()
        cap = self.budget.monthly_cap
        return (
            f"Video budget: ${spent:.2f} / ${cap:.2f} "
            f"(${remaining:.2f} remaining this month)"
        )
