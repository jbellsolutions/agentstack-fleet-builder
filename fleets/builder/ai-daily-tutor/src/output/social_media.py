"""Social media post generator for AI Daily Tutor.

Uses Claude Haiku to generate LinkedIn (professional) and Facebook (conversational)
posts from today's briefing. Returns text for review in Slack before browser posting.
"""

from __future__ import annotations

import json
import logging
import urllib.request
import urllib.error
from dataclasses import dataclass

logger = logging.getLogger(__name__)

HAIKU_MODEL = "claude-haiku-4-5-20251001"
ANTHROPIC_API = "https://api.anthropic.com/v1/messages"


@dataclass
class SocialPosts:
    linkedin: str
    facebook: str

    def format_slack_block(self) -> str:
        return (
            "📣 *LinkedIn post ready:*\n"
            f"```{self.linkedin}```\n\n"
            "📣 *Facebook post ready:*\n"
            f"```{self.facebook}```"
        )


class SocialMediaGenerator:
    """Generates LinkedIn + Facebook posts via Claude Haiku."""

    def __init__(self, anthropic_api_key: str):
        self.api_key = anthropic_api_key

    def generate(self, concept_title: str, concept_summary: str, bucket: str) -> SocialPosts | None:
        linkedin = self._call_haiku(self._linkedin_prompt(concept_title, concept_summary, bucket))
        facebook = self._call_haiku(self._facebook_prompt(concept_title, concept_summary, bucket))
        if not linkedin or not facebook:
            return None
        return SocialPosts(linkedin=linkedin.strip(), facebook=facebook.strip())

    def _linkedin_prompt(self, title: str, summary: str, bucket: str) -> str:
        return (
            f"Write a LinkedIn post (150-300 words, professional tone) about this AI update:\n\n"
            f"Topic: {title}\nBucket: {bucket}\nSummary: {summary}\n\n"
            "Focus on practical business impact. Include 3-5 relevant hashtags at the end. "
            "No fluff. No 'I'm excited to share'. Start with the insight directly."
        )

    def _facebook_prompt(self, title: str, summary: str, bucket: str) -> str:
        return (
            f"Write a Facebook post (100-200 words, conversational tone) about this AI update:\n\n"
            f"Topic: {title}\nBucket: {bucket}\nSummary: {summary}\n\n"
            "Write like you're sharing something genuinely useful with a friend. "
            "Keep it human. No corporate speak. End with a question to spark engagement."
        )

    def _call_haiku(self, prompt: str) -> str | None:
        payload = json.dumps({
            "model": HAIKU_MODEL,
            "max_tokens": 512,
            "messages": [{"role": "user", "content": prompt}],
        }).encode()

        req = urllib.request.Request(
            ANTHROPIC_API,
            data=payload,
            headers={
                "x-api-key": self.api_key,
                "anthropic-version": "2023-06-01",
                "Content-Type": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = json.loads(resp.read())
            return data["content"][0]["text"]
        except urllib.error.HTTPError as e:
            logger.error("Claude Haiku API error %s: %s", e.code, e.read().decode())
            return None
        except Exception as e:
            logger.error("Social media generation failed: %s", e)
            return None
