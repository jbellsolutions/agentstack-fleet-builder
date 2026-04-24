"""
Facebook Friend Request + DM Engine
- Send friend requests to people who engage with posts (likers, commenters)
- HARD STOP at 20 friend requests / day
- When accepted, send opener DM
- DM flow: opener -> rapport -> qualify -> warm-up call CTA
- HARD STOP at 30 DMs / day
- Never pitch in first message

Usage:
    python facebook_friend_dm.py
    python facebook_friend_dm.py --mode friend-requests
    python facebook_friend_dm.py --mode dm-followup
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
    DELAY_BETWEEN_ACTIONS, DELAY_BETWEEN_DMS, DELAY_PAGE_LOAD,
    LIMITS, DM_TEMPLATES, LOG_DIR,
)
import db

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler(LOG_DIR / "facebook_friend_dm.log"),
    ],
)
log = logging.getLogger("fb_friend_dm")


async def human_delay(range_tuple: tuple = DELAY_BETWEEN_ACTIONS):
    delay = random.uniform(*range_tuple)
    log.info(f"  ... waiting {delay:.0f}s")
    await asyncio.sleep(delay)


# ---------------------------------------------------------------------------
# Phase 1: Send friend requests to engaged users
# ---------------------------------------------------------------------------
async def send_friend_requests(browser: Browser, llm):
    """Find people who engaged with relevant posts and send friend requests."""
    remaining = LIMITS["facebook"]["friend_requests_per_day"] - db.get_daily_count("facebook", "friend_request")
    if remaining <= 0:
        log.warning("HARD STOP: Daily friend request limit reached (20/day). Skipping.")
        return

    log.info(f"Friend requests remaining today: {remaining}")

    # Get hot groups to find engaged users
    hot_groups = db.get_hot_groups(5)
    group_context = ""
    if hot_groups:
        group_context = "Check these groups first:\n" + "\n".join(
            f"- {g['group_name']}: {g['group_url']}" for g in hot_groups
        )

    task = f"""
You are a social media assistant. Your job is to find potential leads on Facebook
and send them friend requests.

STRICT LIMIT: You may send AT MOST {remaining} friend requests in this session.
Count carefully. When you hit {remaining}, STOP immediately.

WHERE TO FIND PEOPLE:
{group_context if group_context else "Go to Facebook groups about AI, business automation, agency owners, small business."}
- Look for people who COMMENTED on or LIKED recent posts (last 48 hours).
- Prioritize people who asked questions or shared challenges.
- Skip profiles that look like bots or have no profile photo.

FOR EACH PERSON:
1. Click on their profile to quickly check they look legit (has posts, looks like a real business person).
2. Click "Add Friend" / "Send Friend Request".
3. Note their name and profile URL.
4. Wait 30-60 seconds before the next one.

IMPORTANT:
- Do NOT send any messages yet. Just friend requests.
- If you see "Friend Request Sent" already, skip that person.
- If the "Add Friend" button isn't available, skip.

Report back: list of (name, profile_url, source_group) for each request sent.
"""

    agent = Agent(task=task, llm=llm, browser=browser)
    try:
        result = await agent.run()
        log.info(f"Friend request phase complete: {result}")
    except Exception as e:
        log.error(f"Error sending friend requests: {e}", exc_info=True)


# ---------------------------------------------------------------------------
# Phase 2: Check for accepted requests and send opener DMs
# ---------------------------------------------------------------------------
async def dm_followup(browser: Browser, llm):
    """Check for accepted friend requests and send opener DMs."""
    remaining_dms = LIMITS["facebook"]["dms_per_day"] - db.get_daily_count("facebook", "dm")
    if remaining_dms <= 0:
        log.warning("HARD STOP: Daily DM limit reached (30/day). Skipping.")
        return

    log.info(f"DMs remaining today: {remaining_dms}")

    # Build DM opener examples
    opener_examples = "\n".join(f'- "{t}"' for t in DM_TEMPLATES["fb_opener"][:3])
    rapport_examples = "\n".join(f'- "{t}"' for t in DM_TEMPLATES["fb_rapport"][:3])
    qualify_examples = "\n".join(f'- "{t}"' for t in DM_TEMPLATES["fb_qualify"][:3])
    cta_examples = "\n".join(f'- "{t}"' for t in DM_TEMPLATES["fb_cta"][:2])

    task = f"""
You are a social media assistant for AI Integrators. Your job is to check for
accepted friend requests and send personalized DMs.

STRICT LIMIT: Send AT MOST {remaining_dms} DMs in this session. Count carefully.

STEP 1 - CHECK ACCEPTED REQUESTS:
1. Go to facebook.com and check your friend requests (the people icon in the top bar).
2. Look for recently accepted friend requests.
3. For each newly accepted friend:
   a. Visit their profile briefly. Note their name, what they do, any recent posts.
   b. Open Messenger and send them a personalized opener DM.

STEP 2 - CHECK EXISTING MESSENGER CONVERSATIONS:
1. Go to messenger.com or facebook.com/messages
2. Look for any replies to previous DMs.
3. If someone replied:
   - If they answered your opener, send a rapport-building follow-up.
   - If rapport is established, send a qualifying question.
   - If qualified, send a soft CTA for a call.

DM FLOW (one message per stage, never skip stages):

OPENER (first contact - reference something from their profile):
{opener_examples}

RAPPORT (after they reply to opener):
{rapport_examples}

QUALIFY (after rapport is established):
{qualify_examples}

CTA (only after qualifying - soft ask):
{cta_examples}

CRITICAL RULES:
- NEVER pitch in the first message.
- NEVER send more than one message if they haven't replied.
- Keep messages short and conversational (2-3 sentences max).
- Reference something specific from their profile or posts.
- Wait 45-150 seconds between sending DMs to different people.
- If someone seems uninterested, do NOT follow up again.

Report: list of (name, dm_type_sent, message_preview) for each DM sent.
"""

    agent = Agent(task=task, llm=llm, browser=browser)
    try:
        result = await agent.run()
        log.info(f"DM followup complete: {result}")
    except Exception as e:
        log.error(f"Error in DM followup: {e}", exc_info=True)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
async def run(mode: str = "both"):
    llm = ChatAnthropic(model_name=LLM_MODEL, api_key=ANTHROPIC_API_KEY)
    browser = Browser(config=BrowserConfig(headless=BROWSER_HEADLESS))

    try:
        if mode in ("both", "friend-requests"):
            log.info("--- Phase 1: Sending friend requests ---")
            await send_friend_requests(browser, llm)
            if mode == "both":
                await human_delay(DELAY_BETWEEN_ACTIONS)

        if mode in ("both", "dm-followup"):
            log.info("--- Phase 2: DM followup ---")
            await dm_followup(browser, llm)
    finally:
        await browser.close()

    stats = db.get_daily_stats()
    log.info(f"Daily stats: {stats}")


def main():
    parser = argparse.ArgumentParser(description="Facebook Friend Request + DM Engine")
    parser.add_argument("--mode", choices=["both", "friend-requests", "dm-followup"],
                        default="both", help="Which phase to run")
    args = parser.parse_args()

    log.info("=" * 60)
    log.info("FACEBOOK FRIEND + DM ENGINE - Starting session")
    log.info(f"Time: {datetime.now().isoformat()}")
    log.info(f"Mode: {args.mode}")
    log.info(f"Friend requests remaining: {LIMITS['facebook']['friend_requests_per_day'] - db.get_daily_count('facebook', 'friend_request')}")
    log.info(f"DMs remaining: {LIMITS['facebook']['dms_per_day'] - db.get_daily_count('facebook', 'dm')}")
    log.info("=" * 60)

    asyncio.run(run(args.mode))
    log.info("Session complete.")


if __name__ == "__main__":
    main()
