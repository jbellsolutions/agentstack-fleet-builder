"""
Comment Responder (Facebook + Instagram)
- Check for new comments on your posts across both platforms
- Reply to every comment with an open loop (question that continues conversation)
- Like every comment
- If commenter seems like a lead, send friend request (FB) or follow (IG)
- Send DMs to interested commenters
- Prioritize freshest comments first (speed is king)

Usage:
    python comment_responder.py
    python comment_responder.py --platform facebook
    python comment_responder.py --platform instagram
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
    DELAY_BETWEEN_ACTIONS, DELAY_BETWEEN_COMMENTS, DELAY_BETWEEN_DMS,
    LIMITS, DM_TEMPLATES, LOG_DIR,
)
import db

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler(LOG_DIR / "comment_responder.log"),
    ],
)
log = logging.getLogger("comment_responder")


async def human_delay(range_tuple: tuple = DELAY_BETWEEN_ACTIONS):
    delay = random.uniform(*range_tuple)
    log.info(f"  ... waiting {delay:.0f}s")
    await asyncio.sleep(delay)


# ---------------------------------------------------------------------------
# Facebook comment responding
# ---------------------------------------------------------------------------
async def respond_facebook(browser: Browser, llm):
    """Check Facebook posts for new comments and respond."""
    remaining_dms = LIMITS["facebook"]["dms_per_day"] - db.get_daily_count("facebook", "dm")
    remaining_fr = LIMITS["facebook"]["friend_requests_per_day"] - db.get_daily_count("facebook", "friend_request")

    log.info(f"FB DMs remaining: {remaining_dms}, Friend requests remaining: {remaining_fr}")

    # Get our recent posts
    recent_posts = db.get_our_recent_posts("facebook", days=3)
    post_urls = [p["post_url"] for p in recent_posts if p.get("post_url")]

    task = f"""
You are a social media assistant for AI Integrators. Your #1 job right now is
to respond to comments on your Facebook posts AS FAST AS POSSIBLE.

Speed is king -- the faster you respond, the more the algorithm shows your post.

{"POSTS TO CHECK:" if post_urls else "DISCOVERY MODE:"}
{chr(10).join(f"- {url}" for url in post_urls) if post_urls else '''
1. Go to facebook.com
2. Click on your profile or go to your activity log.
3. Find your recent posts (last 3 days), especially in groups.
4. Check notifications for any new comments on your posts.
'''}

FOR EACH POST WITH NEW COMMENTS:
1. Read ALL comments, newest first.
2. For each comment you haven't replied to yet:
   a. LIKE the comment.
   b. Reply with an OPEN LOOP -- a response that asks a question or invites
      them to share more. This keeps the conversation going and boosts the post.

REPLY EXAMPLES (adapt to what they said):
- "That's a great point! What's been your experience with that?"
- "Love this! How long have you been doing that?"
- "So true. What's the biggest challenge you're facing with it right now?"
- "Appreciate you sharing! What tools/approach are you using?"
- "That's interesting! Have you looked into automating any of that?"
- "100%! What would make the biggest difference for you right now?"

LEAD IDENTIFICATION:
If a commenter seems like a potential lead (mentions business challenges,
asks about AI, hiring, automation, scaling), do the following:
1. Like their comment.
2. Reply with a thoughtful answer + open loop question.
3. Send them a friend request (if you have requests remaining: {remaining_fr}).
4. If you've already connected, send a DM referencing their comment
   (if DMs remaining: {remaining_dms}).

DM TO INTERESTED COMMENTERS (only if they seem genuinely interested):
- "Hey [name]! Loved your comment about [topic]. Sounds like you're dealing with
  something I hear a lot. Would love to chat more about it -- what's your biggest
  bottleneck right now?"

RULES:
- Reply to EVERY comment, not just leads.
- Keep replies genuine and conversational.
- Never pitch or sell in comment replies.
- Be warm, curious, and helpful.
- Newest comments first (speed is king).

Report: list of (post_url, commenter_name, your_reply, is_potential_lead, action_taken).
"""

    agent = Agent(task=task, llm=llm, browser=browser)
    try:
        result = await agent.run()
        log.info(f"Facebook comment responding complete: {result}")
    except Exception as e:
        log.error(f"Error responding to FB comments: {e}", exc_info=True)


# ---------------------------------------------------------------------------
# Instagram comment responding
# ---------------------------------------------------------------------------
async def respond_instagram(browser: Browser, llm):
    """Check Instagram posts for new comments and respond."""
    remaining_dms = LIMITS["instagram"]["dms_per_day"] - db.get_daily_count("instagram", "dm")
    remaining_follows = LIMITS["instagram"]["follows_per_day"] - db.get_daily_count("instagram", "follow")

    log.info(f"IG DMs remaining: {remaining_dms}, Follows remaining: {remaining_follows}")

    recent_posts = db.get_our_recent_posts("instagram", days=3)
    post_urls = [p["post_url"] for p in recent_posts if p.get("post_url")]

    task = f"""
You are an Instagram engagement assistant for AI Integrators.
Respond to comments on your recent Instagram posts.

{"POSTS TO CHECK:" if post_urls else "DISCOVERY MODE:"}
{chr(10).join(f"- {url}" for url in post_urls) if post_urls else '''
1. Go to instagram.com
2. Go to your profile.
3. Check your recent posts (last 3 days).
4. Also check notifications (heart icon) for new comments.
'''}

FOR EACH POST WITH NEW COMMENTS:
1. Open the post.
2. Read all comments, newest first.
3. For each comment you haven't replied to:
   a. Like the comment (tap the heart next to it).
   b. Reply with an engaging response + open loop question.

REPLY STYLE:
- 1-2 sentences max.
- Reference what they said specifically.
- End with a question to continue the conversation.
- Examples:
  "Thanks! What's your biggest focus in your business right now?"
  "Appreciate that! Have you tried this approach?"
  "Love hearing that! What's been your experience?"
  "So glad this resonated! What part stood out most?"

LEAD IDENTIFICATION:
If a commenter looks like a potential lead:
1. Follow them (if follows remaining: {remaining_follows}).
2. Send them a DM referencing their comment (if DMs remaining: {remaining_dms}).

DM TEMPLATE:
"Hey [name]! Thanks for your comment on my post about [topic]. Sounds like
you're really into this stuff -- what's your biggest challenge right now?"

RULES:
- Reply to every comment.
- Be genuine, never salesy.
- Newest comments first.
- Wait 10-20 seconds between replies.

Report: list of (post_url, commenter, your_reply, is_lead, actions_taken).
"""

    agent = Agent(task=task, llm=llm, browser=browser)
    try:
        result = await agent.run()
        log.info(f"Instagram comment responding complete: {result}")
    except Exception as e:
        log.error(f"Error responding to IG comments: {e}", exc_info=True)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
async def run(platform: str = "both"):
    llm = ChatAnthropic(model_name=LLM_MODEL, api_key=ANTHROPIC_API_KEY)
    browser = Browser(config=BrowserConfig(headless=BROWSER_HEADLESS))

    try:
        if platform in ("both", "facebook"):
            log.info("--- Responding to Facebook comments ---")
            await respond_facebook(browser, llm)
            if platform == "both":
                await human_delay(DELAY_BETWEEN_ACTIONS)

        if platform in ("both", "instagram"):
            log.info("--- Responding to Instagram comments ---")
            await respond_instagram(browser, llm)
    finally:
        await browser.close()

    stats = db.get_daily_stats()
    log.info(f"Daily stats: {stats}")


def main():
    parser = argparse.ArgumentParser(description="Comment Responder (FB + IG)")
    parser.add_argument("--platform", choices=["both", "facebook", "instagram"],
                        default="both", help="Which platform to respond on")
    args = parser.parse_args()

    log.info("=" * 60)
    log.info("COMMENT RESPONDER - Starting session")
    log.info(f"Time: {datetime.now().isoformat()}")
    log.info(f"Platform: {args.platform}")
    log.info("=" * 60)

    asyncio.run(run(args.platform))
    log.info("Session complete.")


if __name__ == "__main__":
    main()
