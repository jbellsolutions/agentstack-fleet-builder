"""AI Daily Tutor — standalone entry point.

Runs independently of the existing ai-research-weekly pipeline.
Posts a three-layer daily briefing to #ai-daily (C0ATDB33C3F):
  Layer 1: Signal scan with level badge (TL;DR + 1 line per bucket)
  Layer 2: Full rundown by bucket + social posts + weekly/monthly digest
  Layer 3: Personalized lesson (ElevenLabs audio Mon-Thu, HeyGen video Fri)

Schedule: 6:30 AM daily (after existing 6:08 AM research task).
"""

from __future__ import annotations

import json
import logging
import os
import sys
import urllib.request
from datetime import datetime
from pathlib import Path

# Load .env and .env.tutor from project root before any imports
_ROOT = Path(__file__).parent.parent

def _load_dotenv(path: Path) -> None:
    if not path.exists():
        return
    try:
        with open(path) as _f:
            for _line in _f:
                _line = _line.strip()
                if _line and not _line.startswith("#") and "=" in _line:
                    _k, _, _v = _line.partition("=")
                    _v = _v.strip().strip('"').strip("'")
                    if _v:
                        os.environ.setdefault(_k.strip(), _v)
    except Exception:
        pass

_load_dotenv(_ROOT / ".env")
_load_dotenv(_ROOT / ".env.tutor")

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s — %(message)s",
)
logger = logging.getLogger("tutor_main")

# Load sibling modules by file path to avoid iCloud directory scan on __init__.py
import importlib.util as _ilu

_SRC = Path(__file__).parent

def _load(name: str, rel_path: str):
    spec = _ilu.spec_from_file_location(name, _SRC / rel_path)
    mod = _ilu.module_from_spec(spec)  # type: ignore[arg-type]
    sys.modules[name] = mod
    spec.loader.exec_module(mod)  # type: ignore[union-attr]
    return mod

_yt_mod   = _load("ingest.youtube",           "ingest/youtube.py")
_gh_mod   = _load("ingest.github_watch",      "ingest/github_watch.py")
_blog_mod = _load("ingest.blog_rss",          "ingest/blog_rss.py")
_web_mod  = _load("ingest.web_search",        "ingest/web_search.py")
_syn_mod  = _load("analyze.tutor_synthesizer","analyze/tutor_synthesizer.py")
_vid_mod  = _load("output.video_lesson",      "output/video_lesson.py")
_kb_mod   = _load("output.knowledge_base",    "output/knowledge_base.py")
_lvl_mod  = _load("output.level_tracker",     "output/level_tracker.py")
_soc_mod  = _load("output.social_media",      "output/social_media.py")
_brs_mod  = _load("output.browser_post",      "output/browser_post.py")
_el_mod   = _load("output.elevenlabs_backend","output/elevenlabs_backend.py")

YouTubeIngester       = _yt_mod.YouTubeIngester
GitHubWatcher         = _gh_mod.GitHubWatcher
BlogRSSIngester       = _blog_mod.BlogRSSIngester
WebSearchIngester     = _web_mod.WebSearchIngester
TutorSynthesizer      = _syn_mod.TutorSynthesizer
ConceptOfTheDay       = _syn_mod.ConceptOfTheDay
DailyBriefing         = _syn_mod.DailyBriefing
LessonPipeline        = _vid_mod.LessonPipeline
KnowledgeBase         = _kb_mod.KnowledgeBase
LevelTracker          = _lvl_mod.LevelTracker
SocialMediaGenerator  = _soc_mod.SocialMediaGenerator
BrowserPoster         = _brs_mod.BrowserPoster
ElevenLabsBackend     = _el_mod.ElevenLabsBackend


# ─── Config paths ──────────────────────────────────────────────

CONFIG            = _ROOT / "config"
YOUTUBE_CONFIG    = CONFIG / "youtube_channels.yaml"
LEARNING_CONFIG   = CONFIG / "learning_sources.yaml"
LESSON_STYLE_CONFIG = CONFIG / "lesson_style.yaml"
GITHUB_CONFIG     = CONFIG / "github_watch.yaml"
LEVELS_CONFIG     = CONFIG / "levels.yaml"
REPORTS_DIR       = _ROOT / "reports"
REPORTS_DIR.mkdir(exist_ok=True)

KB_FILE           = REPORTS_DIR / "knowledge_base.json"
LEVEL_STATE_FILE  = REPORTS_DIR / "level_state.json"

SLACK_CHANNEL = "C0ATDB33C3F"


# ─── Slack helpers ─────────────────────────────────────────────

def _slack_post(
    text: str,
    thread_ts: str | None = None,
    blocks: list | None = None,
) -> dict:
    token = os.environ.get("SLACK_BOT_TOKEN", "")
    if not token:
        logger.error("SLACK_BOT_TOKEN not set — cannot post to Slack")
        return {}

    payload: dict = {"channel": SLACK_CHANNEL, "text": text}
    if thread_ts:
        payload["thread_ts"] = thread_ts
    if blocks:
        payload["blocks"] = blocks

    data = json.dumps(payload).encode()
    req = urllib.request.Request(
        "https://slack.com/api/chat.postMessage",
        data=data,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            result = json.loads(resp.read())
        if not result.get("ok"):
            logger.error("Slack post failed: %s", result.get("error"))
        return result
    except Exception as e:
        logger.error("Slack request failed: %s", e)
        return {}


# ─── Claude API helpers ────────────────────────────────────────

def _claude_fill_concept(concept: ConceptOfTheDay) -> ConceptOfTheDay:
    api_key = os.environ.get("ANTHROPIC_API_KEY", "")
    if not api_key:
        logger.warning("ANTHROPIC_API_KEY not set — skipping Claude enrichment")
        return concept

    prompt = f"""You are writing a daily personalized lesson for Justin, an advanced AI practitioner who is direct and action-oriented. No fluff.

Topic: {concept.title}
Bucket: {concept.bucket}
Why today: {concept.why_today}
Source URL: {concept.source_url}

Write the following three sections in JSON format with these exact keys:
- "core_explanation": 2-3 tight paragraphs explaining the concept. Lead with the key insight, then implementation detail. No preamble.
- "worked_example": A concrete code or config example (real, runnable). If Claude Code or Codex-related, show an actual workflow. Use triple backticks.
- "ten_min_action": One specific action Justin can do in the next 10 minutes to implement or test this. Verb-first, specific, not vague.

Return ONLY valid JSON with those three keys. No commentary."""

    payload = {
        "model": "claude-haiku-4-5-20251001",
        "max_tokens": 1000,
        "messages": [{"role": "user", "content": prompt}],
    }

    data = json.dumps(payload).encode()
    req = urllib.request.Request(
        "https://api.anthropic.com/v1/messages",
        data=data,
        headers={
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
        },
    )

    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            result = json.loads(resp.read())

        text = result["content"][0]["text"].strip()
        if text.startswith("```"):
            text = "\n".join(text.split("\n")[1:])
            if text.endswith("```"):
                text = text[: text.rfind("```")]

        filled = json.loads(text)
        concept.core_explanation = filled.get("core_explanation", "")
        concept.worked_example   = filled.get("worked_example", "")
        concept.ten_min_action   = filled.get("ten_min_action", "")

    except Exception as e:
        logger.error("Claude enrichment failed: %s", e)

    return concept


# ─── Slack formatting ──────────────────────────────────────────

BUCKET_EMOJI = {
    "claude":       "🤖",
    "codex":        "⚡",
    "perplexity":   "🔍",
    "gemini":       "✨",
    "open_source":  "🐙",
    "builder":      "🔨",
    "research":     "🔬",
    "newsletter":   "📧",
}

BUCKET_LABEL = {
    "claude":       "CLAUDE",
    "codex":        "CODEX",
    "perplexity":   "PERPLEXITY",
    "gemini":       "GEMINI",
    "open_source":  "OPEN SRC",
    "builder":      "BUILDER",
}

ALL_BUCKETS = ["claude", "codex", "perplexity", "gemini", "open_source", "builder"]


def _format_signal_scan(briefing: DailyBriefing, level_badge: str) -> str:
    """Layer 1: 10-second scan. Signal per bucket + level badge."""
    today = datetime.now().strftime("%b %d")
    lines = [
        f"⚡ *AI Daily — {today}* | {level_badge}",
        "",
    ]

    for bucket in ALL_BUCKETS:
        items = briefing.buckets.get(bucket, [])
        emoji = BUCKET_EMOJI.get(bucket, "•")
        label = BUCKET_LABEL.get(bucket, bucket.upper())
        if items:
            top = items[0]
            # Truncate title to ~60 chars
            title = top.title[:60] + ("…" if len(top.title) > 60 else "")
            lines.append(f"{emoji} `{label:<12}` → {title}")
        else:
            lines.append(f"{emoji} `{label:<12}` → _No updates today_")

    if briefing.concept_of_the_day:
        lines.append("")
        lines.append(f"🎯 *Today's lesson:* {briefing.concept_of_the_day.title}")

    lines.append("")
    lines.append("_Full rundown + lesson in thread below_ 👇")
    return "\n".join(lines)


def _format_full_rundown(
    briefing: DailyBriefing,
    social_posts_block: str | None,
    kb: KnowledgeBase,
) -> str:
    """Layer 2: Full rundown by bucket + social posts + weekly/monthly digest."""
    lines = ["*📋 Full Rundown*", ""]

    for bucket in ALL_BUCKETS:
        items = briefing.buckets.get(bucket, [])
        if not items:
            continue
        emoji = BUCKET_EMOJI.get(bucket, "•")
        label = BUCKET_LABEL.get(bucket, bucket.title())
        lines.append(f"*{emoji} {label}* ({len(items)})")
        for item in items[:5]:
            lines.append(f"• <{item.url}|{item.title}>")
            if item.summary:
                lines.append(f"  _{item.summary[:100]}…_")
        if len(items) > 5:
            lines.append(f"  _…and {len(items) - 5} more_")
        lines.append("")

    # Learning nudges
    if briefing.learning_nudges:
        lines.append("*📚 Study nudge*")
        for nudge in briefing.learning_nudges:
            icon = "🚨" if nudge.urgency == "urgent" else "⏰"
            lines.append(
                f"{icon} <{nudge.url}|{nudge.source_name}> "
                f"— {nudge.days_behind}d behind "
                f"({nudge.current_lesson or 'not started'})"
            )
        lines.append("")

    # Social posts block
    if social_posts_block:
        lines.append(social_posts_block)
        lines.append("")

    # Weekly digest (Fridays)
    if kb.is_friday:
        weekly = kb.format_weekly_digest_slack()
        if weekly:
            lines.append(weekly)
            lines.append("")

    # Monthly digest (1st of month)
    if kb.is_first_of_month:
        monthly = kb.format_monthly_digest_slack()
        if monthly:
            lines.append(monthly)
            lines.append("")

    return "\n".join(lines)


def _format_lesson_message(
    concept: ConceptOfTheDay,
    lesson_text: str,
    video_url: str | None,
    budget_summary: str,
    daily_tip: str,
) -> str:
    """Layer 3: Personalized lesson."""
    lines = [
        f"*🎓 Today's Lesson: {concept.title}*",
        f"_{concept.bucket.replace('_', ' ').title()} bucket_",
        "",
    ]

    if video_url:
        lines.append(f"🎬 <{video_url}|Watch the lesson video>")
        lines.append("")

    lines.append(lesson_text)
    lines.append("")

    if daily_tip:
        lines.append(f"💡 *Today's drill:* {daily_tip}")
        lines.append("")

    lines.append(f"_Source: <{concept.source_url}|{concept.source_url}>_")
    lines.append(f"_{budget_summary}_")

    return "\n".join(lines)


# ─── HeyGen avatar auto-selection ─────────────────────────────

def _get_heygen_defaults() -> tuple[str, str]:
    import yaml

    with open(LESSON_STYLE_CONFIG) as f:
        style = yaml.safe_load(f)

    heygen_cfg = style.get("video", {}).get("heygen", {})
    avatar_id = heygen_cfg.get("avatar_id", "")
    voice_id  = heygen_cfg.get("voice_id", "")

    if avatar_id and voice_id:
        return avatar_id, voice_id

    api_key = os.environ.get("HEYGEN_API_KEY", "")
    if not api_key:
        return "", ""

    if not avatar_id:
        try:
            req = urllib.request.Request(
                "https://api.heygen.com/v2/avatars",
                headers={"X-Api-Key": api_key},
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = json.loads(resp.read())
            avatars = data.get("data", {}).get("avatars", [])
            if avatars:
                avatar_id = avatars[0].get("avatar_id", "")
                logger.info("Auto-selected HeyGen avatar: %s (%s)", avatar_id, avatars[0].get("avatar_name", ""))
        except Exception as e:
            logger.warning("Could not fetch HeyGen avatars: %s", e)

    if not voice_id:
        try:
            req = urllib.request.Request(
                "https://api.heygen.com/v2/voices",
                headers={"X-Api-Key": api_key},
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = json.loads(resp.read())
            voices = data.get("data", {}).get("voices", [])
            en_voices = [
                v for v in voices
                if v.get("language", "").startswith("en") and v.get("gender") == "male"
            ]
            if en_voices:
                voice_id = en_voices[0].get("voice_id", "")
                logger.info("Auto-selected HeyGen voice: %s (%s)", voice_id, en_voices[0].get("display_name", ""))
            elif voices:
                voice_id = voices[0].get("voice_id", "")
        except Exception as e:
            logger.warning("Could not fetch HeyGen voices: %s", e)

    if avatar_id or voice_id:
        try:
            import yaml
            with open(LESSON_STYLE_CONFIG) as f:
                style_data = yaml.safe_load(f)
            heygen_section = style_data.setdefault("video", {}).setdefault("heygen", {})
            if avatar_id:
                heygen_section["avatar_id"] = avatar_id
            if voice_id:
                heygen_section["voice_id"] = voice_id
            with open(LESSON_STYLE_CONFIG, "w") as f:
                yaml.dump(style_data, f, default_flow_style=False, allow_unicode=True)
            logger.info("Saved HeyGen avatar/voice IDs to lesson_style.yaml")
        except Exception as e:
            logger.warning("Could not persist HeyGen IDs: %s", e)

    return avatar_id, voice_id


# ─── Main pipeline ─────────────────────────────────────────────

def run(dry_run: bool = False, force_heygen: bool = False) -> None:
    logger.info("=== AI Daily Tutor starting ===")

    # ── 1. INGEST ──────────────────────────────────────────────

    logger.info("Ingesting YouTube channels...")
    try:
        yt_ingester = YouTubeIngester(config_path=YOUTUBE_CONFIG, lookback_hours=26)
        youtube_videos = yt_ingester.fetch_new_videos()
        logger.info("YouTube: %d new videos", len(youtube_videos))
    except Exception as e:
        logger.error("YouTube ingestion failed: %s", e)
        youtube_videos = []

    logger.info("Ingesting GitHub watches...")
    try:
        gh_watcher = GitHubWatcher(config_path=GITHUB_CONFIG)
        github_updates = gh_watcher.fetch_updates()
        logger.info("GitHub: %d updates", len(github_updates))
    except Exception as e:
        logger.error("GitHub ingestion failed: %s", e)
        github_updates = []

    logger.info("Ingesting platform blog RSS feeds...")
    try:
        blog_ingester = BlogRSSIngester(config_path=YOUTUBE_CONFIG, lookback_hours=26)
        blog_posts = blog_ingester.fetch_all()
        logger.info("Blog RSS: %d posts", len(blog_posts))
    except Exception as e:
        logger.error("Blog RSS ingestion failed: %s", e)
        blog_posts = []

    logger.info("Running DuckDuckGo web search per bucket...")
    try:
        web_ingester = WebSearchIngester(config_path=YOUTUBE_CONFIG, max_results_per_query=3)
        web_results = web_ingester.fetch_all()
        logger.info("Web search: %d results", len(web_results))
    except Exception as e:
        logger.error("Web search ingestion failed: %s", e)
        web_results = []

    # ── 2. SYNTHESIZE ─────────────────────────────────────────

    logger.info("Synthesizing daily briefing...")
    synthesizer = TutorSynthesizer(
        youtube_config_path=YOUTUBE_CONFIG,
        learning_config_path=LEARNING_CONFIG,
        lesson_style_path=LESSON_STYLE_CONFIG,
    )
    briefing = synthesizer.synthesize(
        youtube_videos=youtube_videos,
        github_updates=github_updates,
        blog_posts=blog_posts,
        web_search_results=web_results,
    )
    logger.info(
        "Briefing: %d items, %d nudges, concept=%s",
        briefing.total_updates,
        len(briefing.learning_nudges),
        briefing.concept_of_the_day.title if briefing.concept_of_the_day else "none",
    )

    # ── 3. LEVEL SYSTEM ───────────────────────────────────────

    level_tracker = LevelTracker(
        levels_config=LEVELS_CONFIG,
        state_file=LEVEL_STATE_FILE,
    )
    level_status = level_tracker.award_xp()
    level_badge = level_tracker.format_level_badge()
    logger.info("Level: %s | XP: %d | Streak: %d",
                level_status["level"]["name"],
                level_status["xp"],
                level_status["streak"])

    # ── 4. ENRICH CONCEPT VIA CLAUDE ──────────────────────────

    if briefing.concept_of_the_day:
        logger.info("Enriching concept-of-the-day via Claude...")
        briefing.concept_of_the_day = _claude_fill_concept(briefing.concept_of_the_day)

    # ── 5. SOCIAL MEDIA GENERATE ─────────────────────────────

    social_posts_block: str | None = None
    social_posts = None
    if briefing.concept_of_the_day:
        api_key = os.environ.get("ANTHROPIC_API_KEY", "")
        if api_key:
            try:
                logger.info("Generating social media posts...")
                soc_gen = SocialMediaGenerator(anthropic_api_key=api_key)
                social_posts = soc_gen.generate(
                    concept_title=briefing.concept_of_the_day.title,
                    concept_summary=briefing.concept_of_the_day.core_explanation or briefing.concept_of_the_day.why_today,
                    bucket=briefing.concept_of_the_day.bucket,
                )
                if social_posts:
                    social_posts_block = social_posts.format_slack_block()
                    logger.info("Social posts generated")
            except Exception as e:
                logger.error("Social media generation failed: %s", e)

    # Save briefing JSON for debugging
    report_path = REPORTS_DIR / f"tutor_{datetime.now().strftime('%Y%m%d')}.json"
    with open(report_path, "w") as f:
        json.dump(briefing.to_dict(), f, indent=2, default=str)
    logger.info("Briefing saved to %s", report_path)

    # ── 6. KNOWLEDGE BASE ─────────────────────────────────────

    kb = KnowledgeBase(kb_file=KB_FILE)
    if briefing.concept_of_the_day:
        kb.save_entry({
            "concept_title": briefing.concept_of_the_day.title,
            "concept": briefing.concept_of_the_day.title,
            "bucket": briefing.concept_of_the_day.bucket,
            "source_url": briefing.concept_of_the_day.source_url,
            "xp": level_status["xp"],
            "streak": level_status["streak"],
            "level": level_status["level"]["name"],
        })

    # ── DRY RUN ───────────────────────────────────────────────

    if dry_run:
        logger.info("Dry run — printing to stdout, not posting to Slack")
        print("\n=== LAYER 1: SIGNAL SCAN ===")
        print(_format_signal_scan(briefing, level_badge))
        print("\n=== LAYER 2: FULL RUNDOWN ===")
        print(_format_full_rundown(briefing, social_posts_block, kb))
        if briefing.concept_of_the_day:
            print("\n=== LAYER 3: LESSON ===")
            print(f"Concept: {briefing.concept_of_the_day.title}")
            print(f"Core: {briefing.concept_of_the_day.core_explanation[:200]}...")
        print(f"\n=== LEVEL BADGE ===\n{level_badge}")
        if level_status["leveled_up"]:
            print(level_tracker.format_level_up_slack(level_status["level"]))
        return

    # ── 7. POST LAYER 1 ────────────────────────────────────────

    logger.info("Posting Layer 1 to #ai-daily...")
    layer1_text = _format_signal_scan(briefing, level_badge)
    result = _slack_post(layer1_text)
    thread_ts = result.get("ts", "")

    if not thread_ts:
        logger.error("Failed to get thread_ts from Layer 1 post")

    # Level-up announcement in main channel
    if level_status["leveled_up"] and thread_ts:
        _slack_post(
            level_tracker.format_level_up_slack(level_status["level"]),
            thread_ts=thread_ts,
        )

    # ── 8. POST LAYER 2 ────────────────────────────────────────

    if thread_ts and briefing.total_updates > 0:
        logger.info("Posting Layer 2 (full rundown) to thread...")
        _slack_post(
            _format_full_rundown(briefing, social_posts_block, kb),
            thread_ts=thread_ts,
        )

    # ── 9. LESSON ──────────────────────────────────────────────

    if briefing.concept_of_the_day:
        logger.info("Generating lesson...")

        _get_heygen_defaults()

        try:
            pipeline = LessonPipeline(config_path=LESSON_STYLE_CONFIG)

            # Override backend if --force-heygen
            if force_heygen:
                pipeline.primary_backend = pipeline._create_backend("heygen")

            lesson_output = pipeline.generate_lesson(
                briefing.concept_of_the_day.to_dict()
            )
            budget_summary = pipeline.get_budget_summary()

            lesson_msg = _format_lesson_message(
                concept=briefing.concept_of_the_day,
                lesson_text=lesson_output.text_content,
                video_url=lesson_output.video_url,
                budget_summary=budget_summary,
                daily_tip=level_status.get("daily_tip", ""),
            )

            if thread_ts:
                _slack_post(lesson_msg, thread_ts=thread_ts)

                # If ElevenLabs, upload MP3 as Slack file
                local_file = getattr(lesson_output, "local_file", "")
                if local_file and lesson_output.backend == "elevenlabs":
                    el_backend = ElevenLabsBackend(
                        api_key=os.environ.get("ELEVENLABS_API_KEY", "")
                    )
                    el_backend.upload_to_slack(
                        mp3_path=Path(local_file),
                        slack_token=os.environ.get("SLACK_BOT_TOKEN", ""),
                        channel_id=SLACK_CHANNEL,
                        thread_ts=thread_ts,
                    )

            else:
                _slack_post(lesson_msg)

            logger.info(
                "Lesson posted (backend=%s, cost=$%.2f)",
                lesson_output.backend,
                lesson_output.cost_usd,
            )

        except Exception as e:
            logger.error("Lesson generation failed: %s", e)

    # ── 10. BROWSER POST (silent fail) ─────────────────────────

    if social_posts:
        try:
            logger.info("Attempting browser auto-post to LinkedIn + Facebook...")
            poster = BrowserPoster()
            results = poster.post_both(
                linkedin_text=social_posts.linkedin,
                facebook_text=social_posts.facebook,
            )
            logger.info("Browser post results: %s", results)
        except Exception as e:
            logger.warning("Browser post skipped (silent fail): %s", e)

    logger.info("=== AI Daily Tutor complete ===")


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="AI Daily Tutor")
    parser.add_argument("--dry-run", action="store_true", help="Print to stdout, don't post to Slack")
    parser.add_argument("--debug", action="store_true", help="Extra verbose logging")
    parser.add_argument("--force-heygen", action="store_true", help="Force HeyGen video (ignore day-of-week)")
    args = parser.parse_args()

    if args.debug:
        logging.getLogger().setLevel(logging.DEBUG)

    run(dry_run=args.dry_run, force_heygen=args.force_heygen)
