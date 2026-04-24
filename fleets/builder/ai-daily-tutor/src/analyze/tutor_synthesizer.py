"""Tutor synthesizer for AI Daily Tutor.

Takes raw ingested content (YouTube videos, GitHub updates, existing research)
and synthesizes it into:
1. A ranked, deduped daily briefing (TL;DR + top 3 + full rundown by bucket)
2. A concept-of-the-day for the lesson/tutor module
3. A learning nudge based on course progress staleness
"""

from __future__ import annotations

import json
import logging
import os
from collections import defaultdict
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import yaml

logger = logging.getLogger(__name__)


@dataclass
class BriefingItem:
    """A single item in the daily briefing."""

    title: str
    source: str  # "youtube", "github", "arxiv", "hackernews", etc.
    url: str
    bucket: str
    summary: str = ""
    why_it_matters: str = ""
    drill_down_url: str = ""  # Deep-link with timestamp for videos
    priority_score: float = 0.0
    published_at: datetime | None = None
    channel: str = ""
    is_primary_bucket: bool = False

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": self.title,
            "source": self.source,
            "url": self.url,
            "bucket": self.bucket,
            "summary": self.summary,
            "why_it_matters": self.why_it_matters,
            "drill_down_url": self.drill_down_url or self.url,
            "priority_score": self.priority_score,
            "published_at": self.published_at.isoformat() if self.published_at else "",
            "channel": self.channel,
            "is_primary_bucket": self.is_primary_bucket,
        }


@dataclass
class ConceptOfTheDay:
    """The single concept chosen for today's deep-dive lesson."""

    title: str
    bucket: str
    why_today: str  # Why this concept matters today (tie to news)
    core_explanation: str  # 2-3 paragraph explanation
    worked_example: str  # Code/config example
    ten_min_action: str  # Concrete action to try
    source_url: str  # Best single source for this concept
    source_timestamp: str = ""  # YouTube timestamp if applicable

    def to_dict(self) -> dict[str, Any]:
        return {
            "title": self.title,
            "bucket": self.bucket,
            "why_today": self.why_today,
            "core_explanation": self.core_explanation,
            "worked_example": self.worked_example,
            "ten_min_action": self.ten_min_action,
            "source_url": self.source_url,
            "source_timestamp": self.source_timestamp,
        }


@dataclass
class LearningNudge:
    """A nudge to work on a course/learning source."""

    source_name: str
    url: str
    current_lesson: str
    progress_pct: int
    days_behind: int
    next_action: str  # e.g., "Module 3.2 'Tool Use' - 12 min"
    urgency: str  # "normal" or "urgent"

    def to_dict(self) -> dict[str, Any]:
        return {
            "source_name": self.source_name,
            "url": self.url,
            "current_lesson": self.current_lesson,
            "progress_pct": self.progress_pct,
            "days_behind": self.days_behind,
            "next_action": self.next_action,
            "urgency": self.urgency,
        }


@dataclass
class DailyBriefing:
    """Complete daily briefing output."""

    date: str
    tldr: str
    top_3: list[BriefingItem]
    concept_of_the_day: ConceptOfTheDay | None
    learning_nudges: list[LearningNudge]
    buckets: dict[str, list[BriefingItem]]  # bucket_name -> items
    total_updates: int
    research_items: list[BriefingItem]  # arXiv, HN
    newsletter_items: list[BriefingItem]

    def to_dict(self) -> dict[str, Any]:
        return {
            "date": self.date,
            "tldr": self.tldr,
            "top_3": [i.to_dict() for i in self.top_3],
            "concept_of_the_day": self.concept_of_the_day.to_dict()
            if self.concept_of_the_day
            else None,
            "learning_nudges": [n.to_dict() for n in self.learning_nudges],
            "buckets": {
                k: [i.to_dict() for i in v] for k, v in self.buckets.items()
            },
            "total_updates": self.total_updates,
            "research_items": [i.to_dict() for i in self.research_items],
            "newsletter_items": [i.to_dict() for i in self.newsletter_items],
        }


class TutorSynthesizer:
    """Synthesizes raw content into a structured daily briefing + concept-of-the-day."""

    def __init__(
        self,
        youtube_config_path: Path,
        learning_config_path: Path,
        lesson_style_path: Path,
    ):
        with open(youtube_config_path) as f:
            yt_config = yaml.safe_load(f)
        self.primary_buckets = yt_config.get("primary_buckets", ["claude", "codex"])
        self.secondary_buckets = yt_config.get(
            "secondary_buckets", ["perplexity", "gemini", "open_source", "builder"]
        )
        self.all_buckets = self.primary_buckets + self.secondary_buckets

        with open(learning_config_path) as f:
            self.learning_config = yaml.safe_load(f)

        with open(lesson_style_path) as f:
            self.lesson_style = yaml.safe_load(f)

    def _score_item(self, item: BriefingItem) -> float:
        """Score an item for ranking. Higher = more important."""
        score = 0.0

        # Recency boost: same-day items score higher
        if item.published_at:
            age_hours = (
                datetime.now(timezone.utc) - item.published_at
            ).total_seconds() / 3600
            if age_hours < 12:
                score += 3.0
            elif age_hours < 24:
                score += 2.0
            else:
                score += 1.0

        # Primary bucket boost
        if item.bucket in self.primary_buckets:
            score += 2.0
            item.is_primary_bucket = True

        # Source authority boost
        if item.source == "youtube":
            if any(
                kw in item.channel.lower()
                for kw in ["anthropic", "openai", "google", "deepmind", "perplexity"]
            ):
                score += 1.5
            else:
                score += 1.0
        elif item.source == "blog_rss":
            score += 1.5  # Official platform blog posts are high-signal
        elif item.source == "web_search":
            score += 0.5  # Web search is supplementary
        elif item.source == "github":
            if "release" in item.title.lower():
                score += 2.0
            else:
                score += 0.5

        # Builder bucket: boost if it has actionable keywords
        if item.bucket == "builder":
            action_kw = ["workflow", "automation", "template", "build", "system", "deploy", "productivity"]
            if any(kw in item.title.lower() for kw in action_kw):
                score += 0.5

        # Novelty keywords (new capability, new feature, launch, release)
        novelty_keywords = [
            "new", "launch", "release", "announce", "introduce",
            "preview", "beta", "update", "ship",
        ]
        title_lower = item.title.lower()
        novelty_hits = sum(1 for kw in novelty_keywords if kw in title_lower)
        score += min(novelty_hits * 0.5, 2.0)

        return score

    def _dedupe_items(self, items: list[BriefingItem]) -> list[BriefingItem]:
        """Deduplicate items covering the same topic.

        When multiple YouTubers cover the same release/update,
        keep the highest-scored one.
        """
        # Simple approach: group by similar titles (first 5 significant words)
        groups: dict[str, list[BriefingItem]] = defaultdict(list)

        for item in items:
            # Normalize title for grouping
            words = [
                w.lower()
                for w in item.title.split()
                if len(w) > 3 and w.lower() not in {"the", "this", "that", "with", "from", "what", "how"}
            ]
            key = " ".join(sorted(words[:5]))
            groups[key].append(item)

        deduped = []
        for group in groups.values():
            # Keep the highest-scored item from each group
            best = max(group, key=lambda i: i.priority_score)
            if len(group) > 1:
                best.summary += f" (also covered by {len(group) - 1} other source(s))"
            deduped.append(best)

        return deduped

    def _generate_learning_nudges(self) -> list[LearningNudge]:
        """Generate learning nudges based on course progress staleness."""
        nudges = []
        settings = self.learning_config.get("nudge_settings", {})
        urgent_threshold = settings.get("urgent_threshold_days", 5)
        max_nudges = settings.get("max_nudges_per_day", 2)

        for source in self.learning_config.get("learning_sources", []):
            last_date_str = source.get("last_progress_date")
            if not last_date_str:
                days_behind = 999  # Never started
            else:
                try:
                    last_date = datetime.strptime(last_date_str, "%Y-%m-%d")
                    days_behind = (datetime.now() - last_date).days
                except ValueError:
                    days_behind = 999

            pace = source.get("target_pace_days_per_lesson", 2)
            if days_behind <= pace:
                continue  # On track, no nudge needed

            urgency = "urgent" if days_behind > urgent_threshold else "normal"
            current = source.get("current_lesson", "not started")
            progress = source.get("progress_pct", 0)

            nudges.append(
                LearningNudge(
                    source_name=source["name"],
                    url=source["url"],
                    current_lesson=current,
                    progress_pct=progress,
                    days_behind=days_behind,
                    next_action=f"{current or 'Start'} - resume now",
                    urgency=urgency,
                )
            )

        # Sort by days behind (most behind first), limit
        nudges.sort(key=lambda n: n.days_behind, reverse=True)
        return nudges[:max_nudges]

    def _pick_concept_of_the_day(
        self, items: list[BriefingItem]
    ) -> ConceptOfTheDay | None:
        """Pick the best single concept for today's deep-dive lesson.

        Prefers: primary bucket items with high novelty that are implementable.
        """
        # Filter to items with transcripts or substantial content
        candidates = [
            i for i in items
            if i.is_primary_bucket and i.priority_score >= 3.0
        ]
        if not candidates:
            candidates = [i for i in items if i.priority_score >= 2.0]
        if not candidates:
            return None

        best = candidates[0]  # Already sorted by score

        return ConceptOfTheDay(
            title=best.title,
            bucket=best.bucket,
            why_today=f"This came out today in the {best.bucket} space.",
            core_explanation="",  # Will be filled by LLM at output time
            worked_example="",   # Will be filled by LLM at output time
            ten_min_action="",   # Will be filled by LLM at output time
            source_url=best.url,
            source_timestamp="",
        )

    def synthesize(
        self,
        youtube_videos: list[Any],
        github_updates: list[Any],
        research_items: list[Any] | None = None,
        newsletter_items: list[Any] | None = None,
        blog_posts: list[Any] | None = None,
        web_search_results: list[Any] | None = None,
    ) -> DailyBriefing:
        """Run the full synthesis pipeline.

        Args:
            youtube_videos: List of YouTubeVideo objects from the ingester.
            github_updates: List of GitHubUpdate objects.
            research_items: Optional list from existing arXiv/HN ingesters.
            newsletter_items: Optional list from existing newsletter ingester.

        Returns:
            A complete DailyBriefing ready for Slack output.
        """
        all_items: list[BriefingItem] = []

        # Convert YouTube videos to BriefingItems
        for video in youtube_videos:
            item = BriefingItem(
                title=video.title,
                source="youtube",
                url=video.url,
                bucket=video.bucket,
                summary=video.description[:200] if video.description else "",
                drill_down_url=video.url,
                published_at=video.published_at
                if isinstance(video.published_at, datetime)
                else None,
                channel=video.channel_name,
            )
            all_items.append(item)

        # Convert GitHub updates
        for update in github_updates:
            item = BriefingItem(
                title=update.title,
                source="github",
                url=update.url,
                bucket=update.bucket,
                summary=update.body[:200] if update.body else "",
                published_at=update.timestamp
                if isinstance(update.timestamp, datetime)
                else None,
                channel=update.repo,
            )
            all_items.append(item)

        # Convert blog RSS posts
        if blog_posts:
            for p in blog_posts:
                item = BriefingItem(
                    title=getattr(p, "title", str(p)),
                    source="blog_rss",
                    url=getattr(p, "url", ""),
                    bucket=getattr(p, "bucket", "claude"),
                    summary=getattr(p, "summary", "")[:200],
                    published_at=getattr(p, "published_at", None),
                    channel=getattr(p, "source_name", "blog"),
                )
                all_items.append(item)

        # Convert web search results
        if web_search_results:
            for r in web_search_results:
                item = BriefingItem(
                    title=getattr(r, "title", str(r)),
                    source="web_search",
                    url=getattr(r, "url", ""),
                    bucket=getattr(r, "bucket", "builder"),
                    summary=getattr(r, "summary", "")[:200],
                    published_at=getattr(r, "published_at", None),
                    channel="web_search",
                )
                all_items.append(item)

        # Convert research items (from existing ingesters)
        research_briefing = []
        if research_items:
            for r in research_items:
                item = BriefingItem(
                    title=getattr(r, "title", str(r)),
                    source="research",
                    url=getattr(r, "url", ""),
                    bucket="research",
                    summary=getattr(r, "summary", "")[:200],
                )
                research_briefing.append(item)

        newsletter_briefing = []
        if newsletter_items:
            for n in newsletter_items:
                item = BriefingItem(
                    title=getattr(n, "title", str(n)),
                    source="newsletter",
                    url=getattr(n, "url", ""),
                    bucket="newsletter",
                    summary=getattr(n, "summary", "")[:200],
                )
                newsletter_briefing.append(item)

        # Score all items
        for item in all_items:
            item.priority_score = self._score_item(item)

        # Sort by score
        all_items.sort(key=lambda i: i.priority_score, reverse=True)

        # Deduplicate
        all_items = self._dedupe_items(all_items)
        all_items.sort(key=lambda i: i.priority_score, reverse=True)

        # Organize by bucket
        buckets: dict[str, list[BriefingItem]] = defaultdict(list)
        for item in all_items:
            buckets[item.bucket].append(item)

        # Pick top 3 (cross-bucket)
        top_3 = all_items[:3]

        # Pick concept of the day
        concept = self._pick_concept_of_the_day(all_items)

        # Generate learning nudges
        nudges = self._generate_learning_nudges()

        # Generate TL;DR
        tldr = top_3[0].title if top_3 else "No significant updates today."

        return DailyBriefing(
            date=datetime.now().strftime("%a %b %d"),
            tldr=tldr,
            top_3=top_3,
            concept_of_the_day=concept,
            learning_nudges=nudges,
            buckets=dict(buckets),
            total_updates=len(all_items),
            research_items=research_briefing,
            newsletter_items=newsletter_briefing,
        )

    def to_json(self, briefing: DailyBriefing) -> str:
        """Serialize a briefing to JSON for storage/debugging."""
        return json.dumps(briefing.to_dict(), indent=2, default=str)
