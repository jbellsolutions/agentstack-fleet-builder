"""
Facebook Group Engager
- Join and engage in Facebook groups related to target industries
- Comment on up to 5 posts per group per day (genuine, value-adding)
- Like posts and comments from potential leads
- Track which groups are "hot" (most engagement/responses)
- Save all engagement data to SQLite

Usage:
    python facebook_group_engager.py
    python facebook_group_engager.py --groups "AI for Business,Agency Owners"
"""

import asyncio
import argparse
import logging
import random
import sys
from datetime import datetime
from pathlib import Path

from langchain_anthropic import ChatAnthropic
from browser_use import Agent, Browser, BrowserConfig

# Add parent to path so we can import config/db
sys.path.insert(0, str(Path(__file__).parent))
from config import (
    LLM_MODEL, ANTHROPIC_API_KEY, BROWSER_HEADLESS,
    DELAY_BETWEEN_ACTIONS, DELAY_BETWEEN_COMMENTS, DELAY_PAGE_LOAD,
    LIMITS, TARGET_KEYWORDS, COMMENT_TEMPLATES, LOG_DIR,
)
import db

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler(LOG_DIR / "facebook_group_engager.log"),
    ],
)
log = logging.getLogger("fb_group_engager")


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
async def human_delay(range_tuple: tuple = DELAY_BETWEEN_ACTIONS):
    """Sleep for a random duration to mimic human behaviour."""
    delay = random.uniform(*range_tuple)
    log.info(f"  ... waiting {delay:.0f}s (human delay)")
    await asyncio.sleep(delay)


def pick_comment() -> str:
    """Pick a random comment template."""
    pool = (
        COMMENT_TEMPLATES["engagement_starters"]
        + COMMENT_TEMPLATES["value_add"]
        + COMMENT_TEMPLATES["question_openers"]
    )
    return random.choice(pool)


# ---------------------------------------------------------------------------
# Main automation
# ---------------------------------------------------------------------------
async def engage_groups(group_urls: list[str] | None = None):
    """
    Main entry point.  If group_urls is None, the agent will search for and
    discover groups based on TARGET_KEYWORDS.
    """
    llm = ChatAnthropic(model_name=LLM_MODEL, api_key=ANTHROPIC_API_KEY)
    browser = Browser(config=BrowserConfig(headless=BROWSER_HEADLESS))

    max_groups = LIMITS["facebook"]["groups_per_session"]
    comments_per_group = LIMITS["facebook"]["comments_per_group_per_day"]

    # ----- Phase 1: Discover / navigate to groups -----
    if not group_urls:
        keyword = random.choice(TARGET_KEYWORDS)
        discover_task = f"""
Go to facebook.com/groups and search for groups related to "{keyword}".
Find up to {max_groups} active groups (prefer groups with 1k+ members and recent posts).
For each group:
  1. If not already a member, click "Join Group".
  2. Note the group name and URL.
Return a list of group names and their URLs.
"""
        log.info(f"Discovering groups with keyword: {keyword}")
        agent = Agent(task=discover_task, llm=llm, browser=browser)
        result = await agent.run()
        log.info(f"Discovery result: {result}")
        await human_delay(DELAY_PAGE_LOAD)

    # ----- Phase 2: Engage in each group -----
    urls_to_engage = group_urls or []

    # If we discovered groups, the agent already has them in context.
    # We'll instruct a new agent to engage in them.
    engage_task = f"""
You are a social media engagement assistant for AI Integrators.
Your job is to engage authentically in Facebook groups.

RULES:
- Comment on up to {comments_per_group} posts per group.
- Comments MUST be genuine, conversational, and value-adding.
- NEVER be salesy or pitch anything.
- Ask questions, share insights, relate to the poster's experience.
- Like every post you comment on, and like 2-3 other comments on that post.
- Wait a few seconds between actions to appear human.

COMMENT STYLE EXAMPLES:
- "Great question! What's worked best for you so far?"
- "Love this topic. The biggest thing I've seen work is starting small and iterating."
- "Curious -- how many hours a week do you spend on admin vs. growing the business?"
- "100% agree. The businesses that figure this out early have such an advantage."
- "From what I've seen, the key is getting the right people handling the repetitive tasks."

{"GROUPS TO ENGAGE:" if urls_to_engage else "Use the groups you just discovered."}
{chr(10).join(f"- {url}" for url in urls_to_engage) if urls_to_engage else ""}

For each group:
1. Go to the group's discussion/feed page.
2. Scroll through recent posts (last 24-48 hours).
3. Find {comments_per_group} posts that are good engagement opportunities
   (questions, discussions about business, AI, productivity, hiring).
4. For each post:
   a. Like the post.
   b. Write a genuine comment (pick a style from the examples above, adapt to the post).
   c. Like 2-3 existing comments on the post.
5. After engaging, note the group name and URL.

After finishing all groups, report:
- Group name, URL, number of posts engaged with, number of comments made.
"""

    log.info("Starting group engagement...")
    engage_agent = Agent(task=engage_task, llm=llm, browser=browser)

    try:
        result = await engage_agent.run()
        log.info(f"Engagement complete. Result: {result}")
    except Exception as e:
        log.error(f"Error during engagement: {e}", exc_info=True)
    finally:
        await browser.close()

    # ----- Phase 3: Log results to DB -----
    # We log what we can -- the agent's textual output tells us what happened.
    # In a production version we'd parse structured output from the agent.
    log.info("Logging engagement session to database.")
    if urls_to_engage:
        for url in urls_to_engage:
            group_id = db.add_group("facebook", url.split("/")[-1], url)
            db.update_group_engagement(group_id, score_delta=comments_per_group)
            for _ in range(comments_per_group):
                db.log_comment(
                    platform="facebook",
                    post_id=None,
                    group_id=group_id,
                    comment_text="[see browser session log]",
                )
            db.log_action("facebook", "like", {"group_url": url, "count": comments_per_group * 3})

    # Print daily stats
    stats = db.get_daily_stats()
    log.info(f"Daily stats so far: {stats}")
    hot = db.get_hot_groups(5)
    if hot:
        log.info("Hot groups:")
        for g in hot:
            log.info(f"  {g['group_name']} (score: {g['engagement_score']})")


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------
def main():
    parser = argparse.ArgumentParser(description="Facebook Group Engager")
    parser.add_argument("--groups", type=str, default="",
                        help="Comma-separated list of group URLs to engage in")
    args = parser.parse_args()

    group_urls = [u.strip() for u in args.groups.split(",") if u.strip()] if args.groups else None

    log.info("=" * 60)
    log.info("FACEBOOK GROUP ENGAGER - Starting session")
    log.info(f"Time: {datetime.now().isoformat()}")
    log.info(f"Groups: {group_urls or 'auto-discover'}")
    log.info("=" * 60)

    asyncio.run(engage_groups(group_urls))

    log.info("Session complete.")


if __name__ == "__main__":
    main()
