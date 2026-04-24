"""DuckDuckGo web search ingester for AI Daily Tutor.

Runs daily search queries per bucket to find content beyond RSS and named channels.
No API key required — uses duckduckgo-search Python library.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import yaml

logger = logging.getLogger(__name__)


@dataclass
class WebSearchResult:
    title: str
    url: str
    bucket: str
    summary: str
    source: str = "web_search"
    published_at: datetime | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": self.title,
            "url": self.url,
            "bucket": self.bucket,
            "summary": self.summary,
            "source": self.source,
            "channel": "web_search",
            "published_at": self.published_at.isoformat() if self.published_at else "",
        }


class WebSearchIngester:
    """Daily web search per bucket using DuckDuckGo (no API key needed)."""

    def __init__(self, config_path: Path, max_results_per_query: int = 3):
        with open(config_path) as f:
            cfg = yaml.safe_load(f)
        self.queries = cfg.get("web_search_queries", {})
        self.max_results = max_results_per_query

    def fetch_all(self) -> list[WebSearchResult]:
        try:
            try:
                from ddgs import DDGS
            except ImportError:
                from duckduckgo_search import DDGS
        except ImportError:
            logger.warning("ddgs/duckduckgo-search not installed — skipping web search")
            return []

        results: list[WebSearchResult] = []
        ddgs = DDGS()

        for bucket, queries in self.queries.items():
            for query in queries:
                try:
                    hits = ddgs.text(
                        query,
                        max_results=self.max_results,
                        timelimit="d",  # Past 24 hours
                    )
                    if not hits:
                        continue
                    for hit in hits:
                        title = hit.get("title", "")
                        url = hit.get("href", "")
                        body = hit.get("body", "")[:250]
                        if not title or not url:
                            continue
                        results.append(WebSearchResult(
                            title=title,
                            url=url,
                            bucket=bucket,
                            summary=body,
                            published_at=datetime.now(timezone.utc),
                        ))
                    logger.debug(
                        "Web search '%s' [%s]: %d results", query, bucket, len(hits)
                    )
                except Exception as e:
                    logger.debug("Web search query '%s' failed: %s", query, e)

        logger.info("Web search: %d total results across %d buckets", len(results), len(self.queries))
        return results
