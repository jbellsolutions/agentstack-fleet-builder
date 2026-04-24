"""YouTube RSS + transcript ingester for AI Daily Tutor.

Pulls new videos from YouTube channels via RSS feeds (no API key required),
fetches transcripts via youtube-transcript-api, and classifies each video
into a bucket based on transcript keyword matching.
"""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import feedparser
import yaml

logger = logging.getLogger(__name__)

# YouTube RSS feed template — works with channel IDs
RSS_FEED_URL = "https://www.youtube.com/feeds/videos.xml?channel_id={channel_id}"

# Regex to extract channel ID from various YouTube URL formats
CHANNEL_ID_PATTERNS = [
    r"youtube\.com/channel/([a-zA-Z0-9_-]{24})",
    r"youtube\.com/@([a-zA-Z0-9_.-]+)",
]


@dataclass
class YouTubeVideo:
    """A single YouTube video with metadata and transcript."""

    video_id: str
    title: str
    url: str
    channel_handle: str
    channel_name: str
    published_at: datetime
    description: str = ""
    transcript_text: str = ""
    bucket: str = ""
    bucket_confidence: float = 0.0
    default_bucket: str = ""
    priority: str = "medium"

    def to_dict(self) -> dict[str, Any]:
        return {
            "video_id": self.video_id,
            "title": self.title,
            "url": self.url,
            "channel_handle": self.channel_handle,
            "channel_name": self.channel_name,
            "published_at": self.published_at.isoformat(),
            "description": self.description,
            "transcript_text": self.transcript_text[:500],  # truncate for storage
            "bucket": self.bucket,
            "bucket_confidence": self.bucket_confidence,
            "default_bucket": self.default_bucket,
            "priority": self.priority,
        }


@dataclass
class YouTubeIngester:
    """Fetches new YouTube videos from configured channels via RSS."""

    config_path: Path
    lookback_hours: int = 26
    _channels: list[dict] = field(default_factory=list)
    _bucket_keywords: dict[str, list[str]] = field(default_factory=dict)
    _primary_buckets: list[str] = field(default_factory=list)
    _bucket_override_threshold: float = 0.3

    def __post_init__(self):
        self._load_config()

    def _load_config(self):
        """Load channel list and bucket keywords from YAML config."""
        with open(self.config_path) as f:
            config = yaml.safe_load(f)

        self._channels = config.get("youtube_channels", [])
        self._bucket_keywords = config.get("bucket_keywords", {})
        self._primary_buckets = config.get("primary_buckets", [])
        self._bucket_override_threshold = config.get(
            "bucket_override_threshold", 0.3
        )

    def _resolve_channel_id(self, handle: str) -> str | None:
        """Resolve a YouTube handle (@name) to a channel ID.

        Fetches the channel page and extracts the canonical channel ID
        from the page metadata. Caches results.
        """
        import urllib.request

        if handle.startswith("UC") and len(handle) == 24:
            return handle  # Already a channel ID

        # Strip @ prefix if present
        clean_handle = handle.lstrip("@")
        url = f"https://www.youtube.com/@{clean_handle}"

        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                html = resp.read().decode("utf-8", errors="replace")

            # Look for channel ID in meta tags or canonical URL
            match = re.search(
                r'"externalId"\s*:\s*"(UC[a-zA-Z0-9_-]{22})"', html
            )
            if match:
                return match.group(1)

            # Fallback: look in browse_id
            match = re.search(
                r'"browseId"\s*:\s*"(UC[a-zA-Z0-9_-]{22})"', html
            )
            if match:
                return match.group(1)

        except Exception as e:
            logger.warning("Failed to resolve channel ID for %s: %s", handle, e)

        return None

    def _fetch_rss_feed(self, channel_id: str) -> list[dict]:
        """Fetch and parse RSS feed for a channel."""
        feed_url = RSS_FEED_URL.format(channel_id=channel_id)
        try:
            feed = feedparser.parse(feed_url)
            return feed.entries
        except Exception as e:
            logger.warning("Failed to fetch RSS for %s: %s", channel_id, e)
            return []

    def _extract_video_id(self, entry: dict) -> str:
        """Extract video ID from RSS entry."""
        # yt:videoId tag
        video_id = entry.get("yt_videoid", "")
        if video_id:
            return video_id

        # Fallback: parse from link
        link = entry.get("link", "")
        match = re.search(r"v=([a-zA-Z0-9_-]{11})", link)
        return match.group(1) if match else ""

    def _get_transcript(self, video_id: str) -> str:
        """Fetch transcript for a video. Returns empty string on failure."""
        try:
            from youtube_transcript_api import YouTubeTranscriptApi

            transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)

            # Prefer manually created English transcript, then auto-generated
            try:
                transcript = transcript_list.find_transcript(["en"])
            except Exception:
                try:
                    transcript = transcript_list.find_generated_transcript(["en"])
                except Exception:
                    return ""

            segments = transcript.fetch()
            return " ".join(seg.get("text", seg.text if hasattr(seg, "text") else str(seg)) for seg in segments)

        except Exception as e:
            logger.debug("No transcript for %s: %s", video_id, e)
            return ""

    def _classify_bucket(
        self, title: str, transcript: str, default_bucket: str
    ) -> tuple[str, float]:
        """Classify a video into a bucket based on keyword matching.

        Returns (bucket_name, confidence_score).
        """
        text = f"{title} {transcript}".lower()
        scores: dict[str, float] = {}

        for bucket, keywords in self._bucket_keywords.items():
            count = sum(1 for kw in keywords if kw.lower() in text)
            if count > 0:
                scores[bucket] = count / len(keywords)

        if not scores:
            return default_bucket, 0.0

        best_bucket = max(scores, key=scores.get)  # type: ignore[arg-type]
        best_score = scores[best_bucket]

        # Only override default if confidence exceeds threshold
        if best_score >= self._bucket_override_threshold:
            return best_bucket, best_score

        return default_bucket, best_score

    def fetch_new_videos(
        self, since: datetime | None = None
    ) -> list[YouTubeVideo]:
        """Fetch new videos from all configured channels.

        Args:
            since: Only return videos published after this time.
                   Defaults to lookback_hours ago.

        Returns:
            List of YouTubeVideo objects, sorted by published_at descending.
        """
        if since is None:
            since = datetime.now(timezone.utc) - timedelta(
                hours=self.lookback_hours
            )

        all_videos: list[YouTubeVideo] = []
        channel_id_cache: dict[str, str] = {}

        for channel_cfg in self._channels:
            handle = channel_cfg["handle"]
            display_name = channel_cfg.get("display_name", handle)
            default_bucket = channel_cfg.get("default_bucket", "applied_builder")
            priority = channel_cfg.get("priority", "medium")

            # Resolve handle to channel ID
            if handle not in channel_id_cache:
                channel_id = self._resolve_channel_id(handle)
                if not channel_id:
                    logger.warning("Could not resolve channel ID for %s", handle)
                    continue
                channel_id_cache[handle] = channel_id

            channel_id = channel_id_cache[handle]
            entries = self._fetch_rss_feed(channel_id)

            for entry in entries:
                # Parse published date
                published = entry.get("published_parsed")
                if published:
                    pub_dt = datetime(*published[:6], tzinfo=timezone.utc)
                else:
                    continue

                # Skip if older than lookback window
                if pub_dt < since:
                    continue

                video_id = self._extract_video_id(entry)
                if not video_id:
                    continue

                title = entry.get("title", "")
                description = entry.get("summary", "")

                # Fetch transcript
                transcript = self._get_transcript(video_id)

                # Classify bucket
                bucket, confidence = self._classify_bucket(
                    title, transcript, default_bucket
                )

                video = YouTubeVideo(
                    video_id=video_id,
                    title=title,
                    url=f"https://www.youtube.com/watch?v={video_id}",
                    channel_handle=handle,
                    channel_name=display_name,
                    published_at=pub_dt,
                    description=description,
                    transcript_text=transcript,
                    bucket=bucket,
                    bucket_confidence=confidence,
                    default_bucket=default_bucket,
                    priority=priority,
                )
                all_videos.append(video)
                logger.info(
                    "Found: [%s] %s — %s (bucket=%s, conf=%.2f)",
                    handle,
                    title,
                    video_id,
                    bucket,
                    confidence,
                )

        # Sort by published date, newest first
        all_videos.sort(key=lambda v: v.published_at, reverse=True)
        return all_videos


def main():
    """CLI dry-run: fetch and print new videos."""
    import argparse
    import json

    parser = argparse.ArgumentParser(description="YouTube ingester dry-run")
    parser.add_argument(
        "--config",
        default="config/youtube_channels.yaml",
        help="Path to youtube channels config",
    )
    parser.add_argument(
        "--hours",
        type=int,
        default=26,
        help="Lookback window in hours",
    )
    parser.add_argument(
        "--channel",
        help="Test a single channel handle (e.g., @AnthropicAI)",
    )
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO)

    config_path = Path(args.config)
    if not config_path.is_absolute():
        config_path = Path(__file__).parent.parent.parent / config_path

    ingester = YouTubeIngester(
        config_path=config_path, lookback_hours=args.hours
    )

    if args.channel:
        # Override config to test a single channel
        ingester._channels = [
            {"handle": args.channel, "default_bucket": "applied_builder", "priority": "high"}
        ]

    videos = ingester.fetch_new_videos()
    print(json.dumps([v.to_dict() for v in videos], indent=2))
    print(f"\n--- {len(videos)} videos found ---")


if __name__ == "__main__":
    main()
