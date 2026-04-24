"""
Facebook Group Poster
- Post in Facebook groups (max 1 per group per day)
- Post types: connection, engagement, model calls
- Rotate posts -- never post the same thing in multiple groups same day
- Reply to every comment on your posts ASAP
- Track which posts get the most engagement

Usage:
    python facebook_group_poster.py
    python facebook_group_poster.py --groups "url1,url2" --post-type engagement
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

sys.path.insert(0, str(Path(__file__).parent))
from config import (
    LLM_MODEL, ANTHROPIC_API_KEY, BROWSER_HEADLESS,
    DELAY_BETWEEN_ACTIONS, DELAY_PAGE_LOAD,
    LIMITS, POST_TEMPLATES, TARGET_INDUSTRIES, LOG_DIR,
)
import db

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler(LOG_DIR / "facebook_group_poster.log"),
    ],
)
log = logging.getLogger("fb_group_poster")


async def human_delay(range_tuple: tuple = DELAY_BETWEEN_ACTIONS):
    delay = random.uniform(*range_tuple)
    log.info(f"  ... waiting {delay:.0f}s")
    await asyncio.sleep(delay)


def generate_posts_for_groups(group_count: int, post_type: str | None = None) -> list[dict]:
    """
    Generate unique posts for each group. No two groups get the same post.
    Returns list of dicts with 'post_text' and 'post_type'.
    """
    posts = []
    used_texts = set()

    # Collect all available templates
    if post_type:
        available = [(post_type, t) for t in POST_TEMPLATES.get(post_type, [])]
    else:
        available = []
        for ptype, templates in POST_TEMPLATES.items():
            for t in templates:
                available.append((ptype, t))

    random.shuffle(available)

    for i in range(group_count):
        if not available:
            log.warning("Ran out of unique post templates. Some groups will be skipped.")
            break

        ptype, template = available.pop()
        industry = random.choice(TARGET_INDUSTRIES)
        text = template.replace("{industry}", industry)

        if text not in used_texts:
            used_texts.add(text)
            posts.append({"post_text": text, "post_type": ptype})

    return posts


# ---------------------------------------------------------------------------
# Phase 1: Post in groups
# ---------------------------------------------------------------------------
async def post_in_groups(browser: Browser, llm, group_urls: list[str] | None = None,
                         post_type: str | None = None):
    """Create posts in Facebook groups."""

    # Determine which groups to post in
    if group_urls:
        groups_to_post = group_urls
    else:
        hot_groups = db.get_hot_groups(LIMITS["facebook"]["groups_per_session"])
        if hot_groups:
            groups_to_post = [g["group_url"] for g in hot_groups]
        else:
            groups_to_post = []

    if not groups_to_post:
        log.info("No groups configured. Agent will discover groups first.")

    # Generate unique posts
    post_count = len(groups_to_post) if groups_to_post else LIMITS["facebook"]["groups_per_session"]
    posts = generate_posts_for_groups(post_count, post_type)

    if groups_to_post:
        post_instructions = ""
        for i, url in enumerate(groups_to_post):
            if i < len(posts):
                post_instructions += f"""
Group {i+1}: {url}
Post type: {posts[i]['post_type']}
Post text: "{posts[i]['post_text']}"
"""
    else:
        post_instructions = "First, discover 3-5 active Facebook groups related to AI, business automation, or agency owners. Then post in each."

    task = f"""
You are a social media assistant for AI Integrators. Your job is to post
engaging content in Facebook groups.

RULES:
- Post ONCE per group per day (never more).
- Posts should drive comments and engagement (NOT links, NOT sales pitches).
- Each group gets a DIFFERENT post (never the same post in two groups).
- After posting, stay on the post for 30 seconds to see if any immediate comments come in.
- If someone comments on your post, reply immediately with an engaging follow-up question.

POSTING PLAN:
{post_instructions}

FOR EACH GROUP:
1. Navigate to the group.
2. Click "Write something..." or the post creation area.
3. Type the post text exactly as provided (you may adapt slightly to fit the group's tone).
4. Submit the post.
5. Wait 30-60 seconds.
6. Check if any comments appeared. If so, reply to each one.
7. Note the post URL for tracking.

REPLY STYLE (when responding to comments on your post):
- Always ask a follow-up question to keep the conversation going.
- Be warm, curious, and genuine.
- Examples:
  "That's awesome! What's been your biggest challenge with that?"
  "Love that! How long have you been doing that?"
  "Great point! What tools are you using for that right now?"

Report: list of (group_url, post_type, post_text_preview, post_url, comments_received, replies_sent).
"""

    agent = Agent(task=task, llm=llm, browser=browser)
    try:
        result = await agent.run()
        log.info(f"Posting complete: {result}")

        # Log posts to DB
        for i, url in enumerate(groups_to_post[:len(posts)]):
            group_id = db.add_group("facebook", url.split("/")[-1], url)
            db.log_post("facebook", group_id, posts[i]["post_text"],
                        post_type="our_post")
            db.update_group_engagement(group_id, score_delta=2.0)

    except Exception as e:
        log.error(f"Error posting: {e}", exc_info=True)


# ---------------------------------------------------------------------------
# Phase 2: Reply to comments on existing posts
# ---------------------------------------------------------------------------
async def reply_to_post_comments(browser: Browser, llm):
    """Check recent posts for new comments and reply to them."""
    recent_posts = db.get_our_recent_posts("facebook", days=3)
    if not recent_posts:
        log.info("No recent posts to check for comments.")
        return

    post_list = "\n".join(
        f"- Post: \"{p['post_content'][:80]}...\" URL: {p['post_url'] or 'N/A'}"
        for p in recent_posts if p.get("post_url")
    )

    if not post_list:
        log.info("No posts with URLs to check.")
        return

    task = f"""
You are a social media assistant. Check these recent Facebook posts for new
comments and reply to every one.

POSTS TO CHECK:
{post_list}

FOR EACH POST:
1. Navigate to the post URL.
2. Read all comments.
3. Reply to any comment that doesn't already have a reply from you.
4. Your replies should:
   - Thank them or acknowledge their point.
   - Ask a follow-up question to continue the conversation.
   - Be warm and genuine, NOT salesy.

SPEED IS KING: Respond to the newest comments first.

If a commenter seems like a potential lead (business owner, asks about AI/automation):
- Like their comment.
- Send them a friend request if you haven't already.

Report: list of (post_url, commenter_name, your_reply_preview).
"""

    agent = Agent(task=task, llm=llm, browser=browser)
    try:
        result = await agent.run()
        log.info(f"Comment replies complete: {result}")
    except Exception as e:
        log.error(f"Error replying to comments: {e}", exc_info=True)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
async def run(group_urls: list[str] | None = None, post_type: str | None = None):
    llm = ChatAnthropic(model_name=LLM_MODEL, api_key=ANTHROPIC_API_KEY)
    browser = Browser(config=BrowserConfig(headless=BROWSER_HEADLESS))

    try:
        log.info("--- Phase 1: Posting in groups ---")
        await post_in_groups(browser, llm, group_urls, post_type)
        await human_delay(DELAY_BETWEEN_ACTIONS)

        log.info("--- Phase 2: Replying to comments on existing posts ---")
        await reply_to_post_comments(browser, llm)
    finally:
        await browser.close()

    stats = db.get_daily_stats()
    log.info(f"Daily stats: {stats}")


def main():
    parser = argparse.ArgumentParser(description="Facebook Group Poster")
    parser.add_argument("--groups", type=str, default="",
                        help="Comma-separated group URLs")
    parser.add_argument("--post-type", choices=["connection", "engagement", "model_call"],
                        default=None, help="Type of post to create")
    args = parser.parse_args()

    group_urls = [u.strip() for u in args.groups.split(",") if u.strip()] if args.groups else None

    log.info("=" * 60)
    log.info("FACEBOOK GROUP POSTER - Starting session")
    log.info(f"Time: {datetime.now().isoformat()}")
    log.info(f"Groups: {group_urls or 'auto / hot groups'}")
    log.info(f"Post type: {args.post_type or 'mixed'}")
    log.info("=" * 60)

    asyncio.run(run(group_urls, args.post_type))
    log.info("Session complete.")


if __name__ == "__main__":
    main()
