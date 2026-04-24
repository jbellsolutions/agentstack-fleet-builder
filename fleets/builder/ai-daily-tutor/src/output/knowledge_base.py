"""Cumulative knowledge base for AI Daily Tutor.

Stores every daily lesson as an append-only JSON array.
Generates weekly (Friday) and monthly (1st of month) digest summaries.
"""

from __future__ import annotations

import json
import logging
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any

logger = logging.getLogger(__name__)


class KnowledgeBase:
    """Append-only store of all daily lesson entries."""

    def __init__(self, kb_file: Path):
        self.kb_file = kb_file
        kb_file.parent.mkdir(parents=True, exist_ok=True)
        self._entries: list[dict] = []
        self._load()

    def _load(self):
        if self.kb_file.exists():
            try:
                with open(self.kb_file) as f:
                    self._entries = json.load(f)
            except Exception as e:
                logger.warning("Could not load knowledge base: %s", e)
                self._entries = []

    def _save(self):
        with open(self.kb_file, "w") as f:
            json.dump(self._entries, f, indent=2, default=str)

    def save_entry(self, entry: dict[str, Any]):
        """Save today's lesson entry. Idempotent — overwrites same-day entry."""
        today = datetime.now().strftime("%Y-%m-%d")
        entry["date"] = today
        # Remove existing entry for today (idempotent)
        self._entries = [e for e in self._entries if e.get("date") != today]
        self._entries.append(entry)
        self._save()
        logger.info("Knowledge base updated: %d total entries", len(self._entries))

    def get_weekly_digest(self) -> list[dict]:
        """Return entries from the past 7 days, newest first."""
        cutoff = datetime.now() - timedelta(days=7)
        return [
            e for e in sorted(self._entries, key=lambda x: x.get("date", ""), reverse=True)
            if self._parse_date(e.get("date", "")) >= cutoff
        ][:7]

    def get_monthly_digest(self) -> list[dict]:
        """Return entries from the current calendar month, newest first."""
        month = datetime.now().strftime("%Y-%m")
        return [
            e for e in sorted(self._entries, key=lambda x: x.get("date", ""), reverse=True)
            if e.get("date", "").startswith(month)
        ]

    def get_streak(self) -> int:
        """Return current consecutive-day streak."""
        if not self._entries:
            return 0
        dates = sorted({e.get("date", "") for e in self._entries if e.get("date")}, reverse=True)
        streak = 0
        expected = datetime.now().date()
        for date_str in dates:
            try:
                d = datetime.strptime(date_str, "%Y-%m-%d").date()
            except ValueError:
                continue
            if d == expected:
                streak += 1
                expected -= timedelta(days=1)
            else:
                break
        return streak

    def format_weekly_digest_slack(self) -> str:
        entries = self.get_weekly_digest()
        if not entries:
            return "_No lessons recorded this week yet._"

        lines = ["*📚 This Week in AI — What You Learned*", ""]
        for e in entries:
            date_label = e.get("date", "")
            concept = e.get("concept_title", e.get("concept", "Unknown concept"))
            bucket = e.get("bucket", "")
            lines.append(f"• *{date_label}* — {concept} _{f'[{bucket}]' if bucket else ''}_")

        lines.append("")
        lines.append(f"_Total: {len(entries)} lessons this week_")
        return "\n".join(lines)

    def format_monthly_digest_slack(self) -> str:
        entries = self.get_monthly_digest()
        month_label = datetime.now().strftime("%B %Y")
        if not entries:
            return f"_No lessons recorded in {month_label} yet._"

        lines = [f"*📅 {month_label} in AI — The Full Month*", ""]
        buckets: dict[str, list[str]] = {}
        for e in entries:
            b = e.get("bucket", "other")
            concept = e.get("concept_title", e.get("concept", "Unknown"))
            buckets.setdefault(b, []).append(concept)

        for bucket, concepts in sorted(buckets.items()):
            lines.append(f"*{bucket.replace('_', ' ').title()}* ({len(concepts)})")
            for c in concepts[:5]:
                lines.append(f"  • {c}")
            if len(concepts) > 5:
                lines.append(f"  _...and {len(concepts) - 5} more_")
            lines.append("")

        lines.append(f"_Total: {len(entries)} lessons in {month_label}_")
        return "\n".join(lines)

    def _parse_date(self, date_str: str) -> datetime:
        try:
            return datetime.strptime(date_str, "%Y-%m-%d")
        except ValueError:
            return datetime.min

    @property
    def is_friday(self) -> bool:
        return datetime.now().weekday() == 4  # 0=Mon, 4=Fri

    @property
    def is_first_of_month(self) -> bool:
        return datetime.now().day == 1
