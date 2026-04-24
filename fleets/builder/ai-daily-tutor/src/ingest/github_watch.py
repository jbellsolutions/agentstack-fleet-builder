"""GitHub repository watcher for AI Daily Tutor.

Checks configured repositories for new commits, releases, and README changes
in the lookback window and feeds them into the daily briefing pipeline.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import yaml

logger = logging.getLogger(__name__)

# GitHub API base — no auth needed for public repos (60 req/hour rate limit)
GITHUB_API = "https://api.github.com"


@dataclass
class GitHubUpdate:
    """A single GitHub update (commit, release, or README change)."""

    repo: str  # "owner/repo"
    update_type: str  # "commit", "release", "readme_change"
    title: str
    url: str
    timestamp: datetime
    author: str = ""
    body: str = ""
    bucket: str = ""

    def to_dict(self) -> dict[str, Any]:
        return {
            "repo": self.repo,
            "update_type": self.update_type,
            "title": self.title,
            "url": self.url,
            "timestamp": self.timestamp.isoformat(),
            "author": self.author,
            "body": self.body[:300],
            "bucket": self.bucket,
        }


@dataclass
class GitHubWatcher:
    """Watches GitHub repos for new activity."""

    config_path: Path
    _repos: list[dict] = field(default_factory=list)
    _lookback_hours: int = 26

    def __post_init__(self):
        self._load_config()

    def _load_config(self):
        with open(self.config_path) as f:
            config = yaml.safe_load(f)
        self._repos = config.get("repositories", [])
        self._lookback_hours = config.get("lookback_hours", 26)

    def _github_get(self, path: str) -> list[dict] | dict | None:
        """Make a GET request to the GitHub API."""
        import json
        import urllib.request

        url = f"{GITHUB_API}{path}"
        headers = {
            "Accept": "application/vnd.github.v3+json",
            "User-Agent": "ai-daily-tutor/1.0",
        }

        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=10) as resp:
                return json.loads(resp.read())
        except Exception as e:
            logger.warning("GitHub API error for %s: %s", path, e)
            return None

    def _fetch_commits(
        self, owner: str, repo: str, since: datetime
    ) -> list[GitHubUpdate]:
        """Fetch recent commits."""
        since_str = since.strftime("%Y-%m-%dT%H:%M:%SZ")
        data = self._github_get(
            f"/repos/{owner}/{repo}/commits?since={since_str}&per_page=20"
        )
        if not data or not isinstance(data, list):
            return []

        updates = []
        for commit in data:
            commit_data = commit.get("commit", {})
            author_data = commit_data.get("author", {})
            ts_str = author_data.get("date", "")
            try:
                ts = datetime.fromisoformat(ts_str.replace("Z", "+00:00"))
            except (ValueError, AttributeError):
                continue

            updates.append(
                GitHubUpdate(
                    repo=f"{owner}/{repo}",
                    update_type="commit",
                    title=commit_data.get("message", "").split("\n")[0],
                    url=commit.get("html_url", ""),
                    timestamp=ts,
                    author=author_data.get("name", ""),
                    body=commit_data.get("message", ""),
                )
            )
        return updates

    def _fetch_releases(
        self, owner: str, repo: str, since: datetime
    ) -> list[GitHubUpdate]:
        """Fetch recent releases."""
        data = self._github_get(
            f"/repos/{owner}/{repo}/releases?per_page=5"
        )
        if not data or not isinstance(data, list):
            return []

        updates = []
        for release in data:
            ts_str = release.get("published_at", "")
            try:
                ts = datetime.fromisoformat(ts_str.replace("Z", "+00:00"))
            except (ValueError, AttributeError):
                continue

            if ts < since:
                continue

            updates.append(
                GitHubUpdate(
                    repo=f"{owner}/{repo}",
                    update_type="release",
                    title=f"Release: {release.get('name', release.get('tag_name', ''))}",
                    url=release.get("html_url", ""),
                    timestamp=ts,
                    author=release.get("author", {}).get("login", ""),
                    body=release.get("body", "")[:500],
                )
            )
        return updates

    def fetch_updates(self) -> list[GitHubUpdate]:
        """Fetch all updates from configured repos within the lookback window."""
        since = datetime.now(timezone.utc) - timedelta(hours=self._lookback_hours)
        all_updates: list[GitHubUpdate] = []

        for repo_cfg in self._repos:
            owner = repo_cfg["owner"]
            repo = repo_cfg["repo"]
            bucket = repo_cfg.get("default_bucket", "applied_builder")
            watch_types = repo_cfg.get("watch", ["commits", "releases"])

            if "commits" in watch_types:
                commits = self._fetch_commits(owner, repo, since)
                for u in commits:
                    u.bucket = bucket
                all_updates.extend(commits)

            if "releases" in watch_types:
                releases = self._fetch_releases(owner, repo, since)
                for u in releases:
                    u.bucket = bucket
                all_updates.extend(releases)

            logger.info(
                "GitHub %s/%s: %d updates in last %dh",
                owner, repo,
                sum(1 for u in all_updates if u.repo == f"{owner}/{repo}"),
                self._lookback_hours,
            )

        all_updates.sort(key=lambda u: u.timestamp, reverse=True)
        return all_updates


def main():
    """CLI dry-run."""
    import argparse
    import json

    parser = argparse.ArgumentParser(description="GitHub watcher dry-run")
    parser.add_argument(
        "--config", default="config/github_watch.yaml"
    )
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO)

    config_path = Path(args.config)
    if not config_path.is_absolute():
        config_path = Path(__file__).parent.parent.parent / config_path

    watcher = GitHubWatcher(config_path=config_path)
    updates = watcher.fetch_updates()
    print(json.dumps([u.to_dict() for u in updates], indent=2))
    print(f"\n--- {len(updates)} updates found ---")


if __name__ == "__main__":
    main()
