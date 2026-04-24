"""Dragon Ball Z level/XP tracker for AI Daily Tutor.

Reads config/levels.yaml for level definitions and tips.
Stores XP + streak in reports/level_state.json.
"""

from __future__ import annotations

import json
import logging
import random
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any

import yaml

logger = logging.getLogger(__name__)


class LevelTracker:
    """XP system, streak counter, daily tip rotation, level-up detection."""

    def __init__(self, levels_config: Path, state_file: Path):
        with open(levels_config) as f:
            cfg = yaml.safe_load(f)
        self.levels = cfg.get("levels", [])

        self.state_file = state_file
        state_file.parent.mkdir(parents=True, exist_ok=True)
        self._state: dict[str, Any] = {}
        self._load()

    def _load(self):
        if self.state_file.exists():
            try:
                with open(self.state_file) as f:
                    self._state = json.load(f)
            except Exception as e:
                logger.warning("Could not load level state: %s", e)
                self._state = {}
        if not self._state:
            self._state = {"xp": 0, "last_run_date": "", "streak": 0, "level_id": 1}

    def _save(self):
        with open(self.state_file, "w") as f:
            json.dump(self._state, f, indent=2)

    def award_xp(self) -> dict[str, Any]:
        """Award 1 XP for today. Returns dict with level info and leveled_up flag."""
        today = datetime.now().strftime("%Y-%m-%d")
        last = self._state.get("last_run_date", "")

        leveled_up = False
        if last == today:
            logger.info("XP already awarded today — no duplicate")
        else:
            # Update streak
            yesterday = (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d")
            if last == yesterday:
                self._state["streak"] = self._state.get("streak", 0) + 1
            else:
                self._state["streak"] = 1

            old_level = self._get_level(self._state.get("xp", 0))
            self._state["xp"] = self._state.get("xp", 0) + 1
            new_level = self._get_level(self._state["xp"])
            self._state["last_run_date"] = today
            self._state["level_id"] = new_level["id"]

            if new_level["id"] > old_level["id"]:
                leveled_up = True
                logger.info("LEVEL UP: %s → %s", old_level["name"], new_level["name"])

            self._save()

        level = self._get_level(self._state.get("xp", 0))
        return {
            "xp": self._state["xp"],
            "streak": self._state.get("streak", 1),
            "level": level,
            "leveled_up": leveled_up,
            "daily_tip": self.get_daily_tip(level["id"]),
        }

    def _get_level(self, xp: int) -> dict:
        current = self.levels[0]
        for lvl in self.levels:
            if xp >= lvl.get("xp_required", 0):
                current = lvl
        return current

    def get_daily_tip(self, level_id: int) -> str:
        for lvl in self.levels:
            if lvl["id"] == level_id:
                tips = lvl.get("daily_tips", [])
                if tips:
                    # Rotate by day-of-year so tip changes daily but is deterministic
                    idx = datetime.now().timetuple().tm_yday % len(tips)
                    return tips[idx]
        return ""

    def format_level_badge(self) -> str:
        """Returns: 🥋 Novice [▓▓░░░] 2/7 XP | 🔥 Streak: 2 days"""
        xp = self._state.get("xp", 0)
        streak = self._state.get("streak", 0)
        level = self._get_level(xp)

        # Find next level XP
        next_xp = None
        for lvl in self.levels:
            if lvl["id"] == level["id"] + 1:
                next_xp = lvl.get("xp_required", 0)
                break

        if next_xp:
            level_xp_start = level.get("xp_required", 0)
            progress_xp = xp - level_xp_start
            level_range = next_xp - level_xp_start
            filled = round((progress_xp / level_range) * 5) if level_range > 0 else 5
            bar = "▓" * filled + "░" * (5 - filled)
            xp_label = f"{progress_xp}/{level_range} XP"
        else:
            bar = "▓▓▓▓▓"
            xp_label = f"{xp} XP"

        streak_label = f"🔥 Streak: {streak} day{'s' if streak != 1 else ''}"
        return f"{level['emoji']} {level['name']} [{bar}] {xp_label} | {streak_label}"

    def format_level_up_slack(self, level: dict) -> str:
        return (
            f"🎉 *LEVEL UP!* You reached *{level['emoji']} {level['name']}*!\n\n"
            f"_{level['description']}_\n\n"
            f"*New skills unlocked:*\n"
            + "\n".join(f"• {s}" for s in level.get("skills", []))
        )
