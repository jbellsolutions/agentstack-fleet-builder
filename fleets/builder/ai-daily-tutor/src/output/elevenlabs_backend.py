"""ElevenLabs TTS backend for AI Daily Tutor.

Converts lesson script to MP3 via ElevenLabs REST API (no SDK required).
Uploads resulting audio to Slack as a file attachment.
"""

from __future__ import annotations

import json
import logging
import os
import tempfile
import urllib.request
import urllib.error
from pathlib import Path

logger = logging.getLogger(__name__)

ELEVENLABS_API_BASE = "https://api.elevenlabs.io/v1"
DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"  # Rachel — natural, clear
DEFAULT_MODEL_ID = "eleven_turbo_v2_5"


class ElevenLabsBackend:
    """TTS via ElevenLabs REST API → MP3 → Slack upload."""

    def __init__(
        self,
        api_key: str,
        voice_id: str = DEFAULT_VOICE_ID,
        model_id: str = DEFAULT_MODEL_ID,
    ):
        self.api_key = api_key
        self.voice_id = voice_id
        self.model_id = model_id

    def text_to_mp3(self, text: str, output_path: Path) -> bool:
        """Convert text to MP3. Returns True on success."""
        url = f"{ELEVENLABS_API_BASE}/text-to-speech/{self.voice_id}"
        payload = json.dumps({
            "text": text,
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
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                audio_data = resp.read()
            output_path.write_bytes(audio_data)
            logger.info("ElevenLabs: MP3 written to %s (%d bytes)", output_path, len(audio_data))
            return True
        except urllib.error.HTTPError as e:
            logger.error("ElevenLabs API error %s: %s", e.code, e.read().decode())
            return False
        except Exception as e:
            logger.error("ElevenLabs TTS failed: %s", e)
            return False

    def upload_to_slack(self, mp3_path: Path, slack_token: str, channel_id: str, thread_ts: str | None = None) -> bool:
        """Upload MP3 to Slack channel (or thread). Returns True on success."""
        try:
            import urllib.parse
            import mimetypes

            boundary = "----TutorBoundary7MA4YWxkTrZu0gW"
            body_parts = []

            def add_field(name: str, value: str):
                body_parts.append(
                    f"--{boundary}\r\nContent-Disposition: form-data; name=\"{name}\"\r\n\r\n{value}\r\n".encode()
                )

            add_field("channels", channel_id)
            add_field("filename", mp3_path.name)
            add_field("filetype", "mp3")
            add_field("title", "🎧 Today's AI Lesson")
            if thread_ts:
                add_field("thread_ts", thread_ts)

            audio_bytes = mp3_path.read_bytes()
            body_parts.append(
                f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{mp3_path.name}\"\r\nContent-Type: audio/mpeg\r\n\r\n".encode()
                + audio_bytes
                + b"\r\n"
            )
            body_parts.append(f"--{boundary}--\r\n".encode())
            body = b"".join(body_parts)

            req = urllib.request.Request(
                "https://slack.com/api/files.upload",
                data=body,
                headers={
                    "Authorization": f"Bearer {slack_token}",
                    "Content-Type": f"multipart/form-data; boundary={boundary}",
                },
            )
            with urllib.request.urlopen(req, timeout=60) as resp:
                result = json.loads(resp.read())
            if result.get("ok"):
                logger.info("Slack audio upload: OK")
                return True
            else:
                logger.error("Slack upload error: %s", result.get("error"))
                return False
        except Exception as e:
            logger.error("Slack audio upload failed: %s", e)
            return False

    def generate_and_post(
        self,
        script_text: str,
        slack_token: str,
        channel_id: str,
        thread_ts: str | None = None,
    ) -> bool:
        """Full flow: TTS → temp file → Slack upload. Returns True on success."""
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tmp:
            mp3_path = Path(tmp.name)

        try:
            ok = self.text_to_mp3(script_text, mp3_path)
            if not ok:
                return False
            return self.upload_to_slack(mp3_path, slack_token, channel_id, thread_ts)
        finally:
            try:
                mp3_path.unlink()
            except Exception:
                pass
