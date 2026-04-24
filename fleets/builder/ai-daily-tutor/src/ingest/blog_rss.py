"""RSS ingester for official AI platform blogs.

Fetches Anthropic, OpenAI, Perplexity, Google DeepMind, HuggingFace blogs.
Falls back gracefully when a feed is unavailable (404, timeout, etc.).
"""

from __future__ import annotations

import logging
import urllib.request
from dataclasses import dataclass
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Any

import yaml

logger = logging.getLogger(__name__)


@dataclass
class BlogPost:
    title: str
    url: str
    bucket: str
    summary: str
    source_name: str
    published_at: datetime | None

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": self.title,
            "url": self.url,
            "bucket": self.bucket,
            "summary": self.summary,
            "source": "blog_rss",
            "channel": self.source_name,
            "published_at": self.published_at.isoformat() if self.published_at else "",
        }


class BlogRSSIngester:
    """Fetches and parses official platform blog RSS feeds."""

    def __init__(self, config_path: Path, lookback_hours: int = 26):
        with open(config_path) as f:
            cfg = yaml.safe_load(f)
        self.blogs = cfg.get("platform_blogs", [])
        self.cutoff = datetime.now(timezone.utc) - timedelta(hours=lookback_hours)

    def fetch_all(self) -> list[BlogPost]:
        posts: list[BlogPost] = []
        for blog in self.blogs:
            name = blog.get("name", "")
            bucket = blog.get("bucket", "claude")
            for rss_url in blog.get("rss_urls", []):
                try:
                    feed_posts = self._fetch_feed(rss_url, name, bucket)
                    if feed_posts:
                        posts.extend(feed_posts)
                        logger.info("%s: %d posts from %s", name, len(feed_posts), rss_url)
                        break  # Got results from this URL, skip fallbacks
                except Exception as e:
                    logger.debug("%s RSS %s failed: %s", name, rss_url, e)
        return posts

    def _fetch_feed(self, url: str, source_name: str, bucket: str) -> list[BlogPost]:
        try:
            import feedparser
        except ImportError:
            logger.warning("feedparser not installed — skipping RSS ingestion")
            return []

        req = urllib.request.Request(
            url,
            headers={"User-Agent": "AI-Daily-Tutor/1.0 (RSS reader)"},
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                content = resp.read()
        except Exception as e:
            raise RuntimeError(f"HTTP error fetching {url}: {e}") from e

        feed = feedparser.parse(content)
        if not feed.entries:
            return []

        posts = []
        for entry in feed.entries:
            published = self._parse_date(entry)
            if published and published < self.cutoff:
                continue  # Too old

            summary = entry.get("summary", entry.get("description", ""))[:300]
            # Strip HTML tags if present
            import re
            summary = re.sub(r"<[^>]+>", " ", summary).strip()
            summary = " ".join(summary.split())[:250]

            posts.append(BlogPost(
                title=entry.get("title", "Untitled"),
                url=entry.get("link", url),
                bucket=bucket,
                summary=summary,
                source_name=source_name,
                published_at=published,
            ))

        return posts

    def _parse_date(self, entry: Any) -> datetime | None:
        import time as _time
        for field in ("published_parsed", "updated_parsed"):
            val = getattr(entry, field, None)
            if val:
                try:
                    ts = _time.mktime(val)
                    return datetime.fromtimestamp(ts, tz=timezone.utc)
                except Exception:
                    pass
        return None
