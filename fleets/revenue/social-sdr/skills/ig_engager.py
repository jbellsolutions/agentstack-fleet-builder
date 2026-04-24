"""
Instagram Engager
- Follow target accounts in relevant industries (max 50/day)
- Like and comment on posts from target accounts
- Send DMs to engaged users (max 30/day)
- Unfollow non-followers after 7 days
- Track all follows, comments, and DMs in SQLite

Usage:
    python instagram_engager.py
    python instagram_engager.py --mode engage
    python instagram_engager.py --mode unfollow
    python instagram_engager.py --accounts "@user1,@user2"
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
    DELAY_BETWEEN_ACTIONS, DELAY_BETWEEN_COMMENTS, DELAY_BETWEEN_FOLLOWS,
    DELAY_BETWEEN_DMS, DELAY_PAGE_LOAD,
    LIMITS, DM_TEMPLATES, COMMENT_TEMPLATES, TARGET_KEYWORDS, LOG_DIR,
)
import db

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler(LOG_DIR / "instagram_engager.log"),
    ],
)
log = logging.getLogger("ig_engager")


async def human_delay(range_tuple: tuple = DELAY_BETWEEN_ACTIONS):
    delay = random.uniform(*range_tuple)
    log.info(f"  ... waiting {delay:.0f}s")
    await asyncio.sleep(delay)


# ---------------------------------------------------------------------------
# Phase 1: Find and follow target accounts, engage with their content
# ---------------------------------------------------------------------------
async def engage_and_follow(browser: Browser, llm, target_accounts: list[str] | None = None):
    """Follow targets, like and comment on their posts."""
    remaining_follows = LIMITS["instagram"]["follows_per_day"] - db.get_daily_count("instagram", "follow")
    remaining_comments = LIMITS["instagram"]["comments_per_day"] - db.get_daily_count("instagram", "comment")
    remaining_likes = LIMITS["instagram"]["likes_per_day"] - db.get_daily_count("instagram", "like")

    if remaining_follows <= 0:
        log.warning("HARD STOP: Daily follow limit reached (50/day).")
        remaining_follows = 0

    log.info(f"Follows remaining: {remaining_follows}")
    log.info(f"Comments remaining: {remaining_comments}")
    log.info(f"Likes remaining: {remaining_likes}")

    if target_accounts:
        account_instructions = "TARGET ACCOUNTS:\n" + "\n".join(f"- {a}" for a in target_accounts)
    else:
        keywords = random.sample(TARGET_KEYWORDS, min(3, len(TARGET_KEYWORDS)))
        account_instructions = f"""
DISCOVERY MODE:
1. Go to instagram.com
2. Search for these keywords: {', '.join(keywords)}
3. Find accounts related to: agency owners, business automation, AI tools, e-commerce, SaaS
4. Look for accounts with 1K-100K followers (not mega-influencers)
5. Prioritize accounts that post about business challenges, productivity, hiring
"""

    task = f"""
You are an Instagram engagement assistant for AI Integrators.
Your job is to find, follow, and genuinely engage with target accounts.

STRICT DAILY LIMITS (HARD STOPS - getting flagged = account banned):
- Follows remaining today: {remaining_follows}
- Comments remaining today: {remaining_comments}
- Likes remaining today: {remaining_likes}

{account_instructions}

FOR EACH TARGET ACCOUNT:
1. Go to their profile.
2. If not already following and follows remain, click "Follow".
3. Look at their 3 most recent posts.
4. For each post:
   a. Like the post (if likes remain).
   b. Leave a genuine comment (if comments remain). Comment should be:
      - 1-2 sentences max
      - Relevant to the post content
      - NOT generic ("Nice post!" is BAD)
      - Ask a question or share a genuine insight
      - Examples:
        "This is such a good point about delegation. What's been the hardest thing to let go of?"
        "Love this approach! Have you tried using AI tools for that part?"
        "So true. The businesses that figure this out early win big."
5. Wait 15-45 seconds between follows.
6. Wait 20-60 seconds between comments.

ALSO:
- Check the "likes" on posts you engaged with. Find people who liked those posts.
- Follow 5-10 of those people (they're warm leads -- interested in the same topics).

TRACKING:
After each action, mentally count:
- Follows sent: X / {remaining_follows}
- Comments made: X / {remaining_comments}
- Likes given: X / {remaining_likes}

STOP if you hit ANY limit.

Report: list of (account, action_taken, comment_text_if_applicable).
"""

    agent = Agent(task=task, llm=llm, browser=browser)
    try:
        result = await agent.run()
        log.info(f"Engagement phase complete: {result}")
    except Exception as e:
        log.error(f"Error in engagement: {e}", exc_info=True)


# ---------------------------------------------------------------------------
# Phase 2: Send DMs to engaged users
# ---------------------------------------------------------------------------
async def send_dms(browser: Browser, llm):
    """Send DMs to users who have engaged back (followed back, liked, commented)."""
    remaining_dms = LIMITS["instagram"]["dms_per_day"] - db.get_daily_count("instagram", "dm")
    if remaining_dms <= 0:
        log.warning("HARD STOP: Daily DM limit reached (30/day).")
        return

    log.info(f"DMs remaining today: {remaining_dms}")

    opener_examples = "\n".join(f'- "{t}"' for t in DM_TEMPLATES["ig_opener"][:3])
    rapport_examples = "\n".join(f'- "{t}"' for t in DM_TEMPLATES["ig_rapport"][:3])
    qualify_examples = "\n".join(f'- "{t}"' for t in DM_TEMPLATES["ig_qualify"][:2])
    cta_examples = "\n".join(f'- "{t}"' for t in DM_TEMPLATES["ig_cta"][:2])

    task = f"""
You are an Instagram DM assistant for AI Integrators.
Send personalized DMs to people who have engaged with your content.

STRICT LIMIT: Send AT MOST {remaining_dms} DMs. Count carefully.

STEP 1 - FIND ENGAGED USERS:
1. Go to instagram.com
2. Check your notifications for:
   - People who followed you back
   - People who liked your posts
   - People who commented on your posts
   - People who replied to your stories
3. Also check your DM inbox for any replies to previous messages.

STEP 2 - SEND DMs:
For each engaged user (prioritize mutual followers):
1. Visit their profile briefly. Note what they do, recent posts.
2. Open DM thread.
3. If no previous conversation: send an OPENER.
4. If they replied to your opener: send RAPPORT message.
5. If rapport established: send QUALIFY question.
6. If qualified: send soft CTA.

DM TEMPLATES (adapt to the person -- reference their content):

OPENER (first contact):
{opener_examples}

RAPPORT (after they reply):
{rapport_examples}

QUALIFY (after rapport):
{qualify_examples}

CTA (only after qualifying):
{cta_examples}

CRITICAL RULES:
- NEVER pitch in the first message.
- NEVER send more than one message without getting a reply.
- Keep messages short (2-3 sentences).
- Reference their specific content or profile.
- Wait 45-150 seconds between DMs.
- If someone hasn't replied to your last message, do NOT send another.

Report: list of (username, dm_stage, message_preview).
"""

    agent = Agent(task=task, llm=llm, browser=browser)
    try:
        result = await agent.run()
        log.info(f"DM phase complete: {result}")
    except Exception as e:
        log.error(f"Error sending DMs: {e}", exc_info=True)


# ---------------------------------------------------------------------------
# Phase 3: Unfollow non-followers after 7 days
# ---------------------------------------------------------------------------
async def unfollow_stale(browser: Browser, llm):
    """Unfollow accounts that haven't followed back after 7 days."""
    pending = db.get_pending_unfollows()
    if not pending:
        log.info("No stale follows to clean up.")
        return

    log.info(f"Found {len(pending)} accounts to unfollow.")

    account_list = "\n".join(
        f"- {p['target_name']} ({p['target_url']})" for p in pending[:20]
    )

    task = f"""
You are an Instagram assistant. Unfollow these accounts that haven't followed back
after 7+ days (to keep your follow/follower ratio healthy).

ACCOUNTS TO UNFOLLOW:
{account_list}

FOR EACH ACCOUNT:
1. Go to their profile.
2. Click "Following" then "Unfollow".
3. Wait 10-20 seconds between unfollows.
4. If the profile no longer exists or you can't unfollow, skip it.

Report: list of accounts unfollowed.
"""

    agent = Agent(task=task, llm=llm, browser=browser)
    try:
        result = await agent.run()
        log.info(f"Unfollow phase complete: {result}")
        for p in pending:
            db.mark_unfollowed(p["id"])
    except Exception as e:
        log.error(f"Error unfollowing: {e}", exc_info=True)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
async def run(mode: str = "all", target_accounts: list[str] | None = None):
    llm = ChatAnthropic(model_name=LLM_MODEL, api_key=ANTHROPIC_API_KEY)
    browser = Browser(config=BrowserConfig(headless=BROWSER_HEADLESS))

    try:
        if mode in ("all", "engage"):
            log.info("--- Phase 1: Engage and follow ---")
            await engage_and_follow(browser, llm, target_accounts)
            if mode == "all":
                await human_delay(DELAY_BETWEEN_ACTIONS)

        if mode in ("all", "dm"):
            log.info("--- Phase 2: Send DMs ---")
            await send_dms(browser, llm)
            if mode == "all":
                await human_delay(DELAY_BETWEEN_ACTIONS)

        if mode in ("all", "unfollow"):
            log.info("--- Phase 3: Unfollow stale ---")
            await unfollow_stale(browser, llm)
    finally:
        await browser.close()

    stats = db.get_daily_stats()
    log.info(f"Daily stats: {stats}")


def main():
    parser = argparse.ArgumentParser(description="Instagram Engager")
    parser.add_argument("--mode", choices=["all", "engage", "dm", "unfollow"],
                        default="all", help="Which phase to run")
    parser.add_argument("--accounts", type=str, default="",
                        help="Comma-separated target account handles")
    args = parser.parse_args()

    accounts = [a.strip() for a in args.accounts.split(",") if a.strip()] if args.accounts else None

    log.info("=" * 60)
    log.info("INSTAGRAM ENGAGER - Starting session")
    log.info(f"Time: {datetime.now().isoformat()}")
    log.info(f"Mode: {args.mode}")
    log.info(f"Follows remaining: {LIMITS['instagram']['follows_per_day'] - db.get_daily_count('instagram', 'follow')}")
    log.info(f"DMs remaining: {LIMITS['instagram']['dms_per_day'] - db.get_daily_count('instagram', 'dm')}")
    log.info("=" * 60)

    asyncio.run(run(args.mode, accounts))
    log.info("Session complete.")


if __name__ == "__main__":
    main()
