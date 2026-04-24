"""Playwright CDP browser automation for social media posting.

Connects to existing Chrome session on port 9222 (already logged in to FB + LI).
Silent fail if Chrome is not running — posts still appear in Slack for manual copy-paste.
"""

from __future__ import annotations

import logging
import time

logger = logging.getLogger(__name__)

CHROME_CDP_URL = "http://localhost:9222"
LINKEDIN_POST_URL = "https://www.linkedin.com/feed/"
FACEBOOK_POST_URL = "https://www.facebook.com/"


class BrowserPoster:
    """Posts to LinkedIn and Facebook via existing Chrome CDP session."""

    def __init__(self, cdp_url: str = CHROME_CDP_URL):
        self.cdp_url = cdp_url

    def _get_playwright(self):
        try:
            from playwright.sync_api import sync_playwright
            return sync_playwright
        except ImportError:
            logger.warning("playwright not installed — skipping browser post")
            return None

    def post_linkedin(self, text: str) -> bool:
        sync_playwright = self._get_playwright()
        if not sync_playwright:
            return False
        try:
            with sync_playwright() as p:
                browser = p.chromium.connect_over_cdp(self.cdp_url)
                context = browser.contexts[0] if browser.contexts else browser.new_context()
                page = context.new_page()

                page.goto(LINKEDIN_POST_URL, timeout=15000)
                page.wait_for_load_state("networkidle", timeout=15000)

                # Click "Start a post" button
                start_btn = page.locator("button:has-text('Start a post'), div[data-placeholder='Start a post']").first
                start_btn.click()
                page.wait_for_timeout(1500)

                # Type into the post editor
                editor = page.locator("div[role='textbox'][contenteditable='true']").first
                editor.click()
                editor.type(text, delay=20)
                page.wait_for_timeout(1000)

                # Click Post button
                post_btn = page.locator("button:has-text('Post')").last
                post_btn.click()
                page.wait_for_timeout(3000)

                logger.info("LinkedIn post submitted")
                page.close()
                return True
        except Exception as e:
            logger.warning("LinkedIn post failed (silent): %s", e)
            return False

    def post_facebook(self, text: str) -> bool:
        sync_playwright = self._get_playwright()
        if not sync_playwright:
            return False
        try:
            with sync_playwright() as p:
                browser = p.chromium.connect_over_cdp(self.cdp_url)
                context = browser.contexts[0] if browser.contexts else browser.new_context()
                page = context.new_page()

                page.goto(FACEBOOK_POST_URL, timeout=15000)
                page.wait_for_load_state("networkidle", timeout=15000)

                # Click "What's on your mind?" composer
                composer = page.locator("div[data-pagelet='FeedComposer'] div[role='button']").first
                composer.click()
                page.wait_for_timeout(1500)

                # Type into expanded post box
                editor = page.locator("div[contenteditable='true'][role='textbox']").first
                editor.click()
                editor.type(text, delay=20)
                page.wait_for_timeout(1000)

                # Click Post button
                post_btn = page.locator("div[aria-label='Post']").last
                post_btn.click()
                page.wait_for_timeout(3000)

                logger.info("Facebook post submitted")
                page.close()
                return True
        except Exception as e:
            logger.warning("Facebook post failed (silent): %s", e)
            return False

    def post_both(self, linkedin_text: str, facebook_text: str) -> dict[str, bool]:
        """Post to both platforms. Returns success map. Never raises."""
        results = {"linkedin": False, "facebook": False}
        try:
            results["linkedin"] = self.post_linkedin(linkedin_text)
        except Exception as e:
            logger.warning("LinkedIn silent fail: %s", e)
        try:
            results["facebook"] = self.post_facebook(facebook_text)
        except Exception as e:
            logger.warning("Facebook silent fail: %s", e)
        return results
