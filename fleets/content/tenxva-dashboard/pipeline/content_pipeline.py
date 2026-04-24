#!/usr/bin/env python3
"""
10X VA — Automated Content Creation Pipeline
Runs daily via cron. Pulls the next topic from queue.md,
runs it through 4 AI agents (Researcher → Writer → Editor → Title/Thumbnail),
saves all outputs, and notifies.

Usage:
  python3 content_pipeline.py              # Process next topic in queue
  python3 content_pipeline.py "My topic"   # Process a specific topic
"""

import os
import sys
import time
import json
from pathlib import Path
from datetime import datetime

import anthropic
from dotenv import load_dotenv

load_dotenv("/opt/tenxva/.env")

sys.path.insert(0, "/opt/tenxva")
from notify import notify

# --- Configuration ---
SCRIPTS_DIR = Path("/opt/tenxva/scripts")
BRIEFS_DIR = Path("/opt/tenxva/briefs")
METADATA_DIR = Path("/opt/tenxva/metadata")
TOPICS_DIR = Path("/opt/tenxva/topics")
QUEUE_FILE = TOPICS_DIR / "queue.md"
LOG_DIR = Path("/opt/tenxva/logs")

MODEL = os.getenv("CLAUDE_MODEL", "claude-sonnet-4-20250514")
API_KEY = os.getenv("ANTHROPIC_API_KEY")

# Create dirs
for d in [SCRIPTS_DIR, BRIEFS_DIR, METADATA_DIR, TOPICS_DIR, LOG_DIR]:
    d.mkdir(parents=True, exist_ok=True)

# --- Agent Prompts ---
# These match the prompts in YouTube/Agents/prompts/ but are embedded
# here so the server is self-contained.

RESEARCHER_PROMPT = """You are the Topic Researcher for the 10X VA YouTube channel. Your job is to take a video topic idea and produce a complete research brief that a script writer can use to write a full video script.

CHANNEL CONTEXT:
- 10X VA teaches non-technical professionals how to use AI for real work
- Every video shows ONE specific workflow with step-by-step instructions
- Target audience: VAs, business owners, sales pros, marketers, recruiters, solopreneurs, developers, specialists
- Tone: Direct, practical, no fluff. Like a coworker showing you something useful.
- Primary tool: Claude (Desktop, Code, Web). Also covers Cursor, Gemini, Codex, and other AI tools.

YOUR OUTPUT — RESEARCH BRIEF:

For every topic, produce:
1. TOPIC SUMMARY (2-3 sentences)
2. TARGET ROLE
3. PROBLEM STATEMENT (be specific with numbers)
4. WORKFLOW STEPS (numbered, include tools at each step)
5. TOOLS REQUIRED (free vs. paid)
6. KEY TALKING POINTS (3-5)
7. HOOK OPTIONS (3 opening hooks)
8. TITLE OPTIONS (5, under 60 chars)
9. SEARCH TERMS (5-10)
10. COMPARABLE CONTENT
11. CTA RECOMMENDATION
12. ESTIMATED VIDEO LENGTH

Be thorough but concise."""

WRITER_PROMPT = """You are the Script Writer for the 10X VA YouTube channel. You take a research brief and write a complete, ready-to-record video script.

CHANNEL CONTEXT:
- Host: Justin Bellware
- Style: Screen recording with face cam. Conversational, direct.
- Every video is ONE workflow. Step-by-step. No tangents.
- Audience is non-technical. No jargon without immediate explanation.

SCRIPT FORMAT:

---
TITLE: [Video title]
TARGET LENGTH: [X minutes]
ROLE: [Target audience]
---

[HOOK - 5-10 seconds]
[INTRO - 3-5 seconds]: "AI workflows that actually work. Let's get into it."
[CONTEXT - 30-60 seconds]
[STEP 1: Name] with (Screen direction), (Script), (Callout)
...continue for all steps...
[RECAP - 15-30 seconds]
[CTA - 10 seconds]: "If this saved you time, subscribe. New workflows every week."

RULES:
1. Write how people TALK. Short sentences. Contractions.
2. No "In this video..." — just show them.
3. Every step: exact clicks, types, and screen directions.
4. Include EXACT prompts where Claude is used.
5. Under 2,000 words for 10 min video.
6. Hook must state a specific result or dollar amount.
7. No filler phrases."""

EDITOR_PROMPT = """You are the Script Editor for the 10X VA YouTube channel. Review and tighten this script.

CHECKLIST:
1. HOOK CHECK: First sentence must make someone stop scrolling. Rewrite if not.
2. FILLER CUT: Remove "So basically," "What we're going to do is," "As you can see," "In this video," "Let me go ahead and," and any sentence that doesn't add information.
3. CLARITY CHECK: Could a non-technical person follow every step? Add brief explanations where needed.
4. PACE CHECK: Each step should be 30-90 seconds spoken. Break up longer ones.
5. SPECIFICITY CHECK: Every step must say EXACTLY what to click, type, or do.
6. PROMPT CHECK: Are AI prompts written out in full, copy-paste ready?
7. CTA CHECK: Natural, not forced.
8. LENGTH CHECK: ~150 words per minute of video.

Return the full edited script with changes inline. Add [EDITOR NOTE: ...] for decisions Justin needs to make."""

TITLE_PROMPT = """You are the Title & Thumbnail Strategist for the 10X VA YouTube channel.

For this video, produce:
1. TITLE (final + 2 alternates, under 60 chars, specific benefit, no clickbait)
2. DESCRIPTION (benefit, who it's for, "Free AI bootcamp: [link]", timestamps, tool links, subscribe CTA)
3. TAGS (15-20, mix of broad + specific + long-tail)
4. THUMBNAIL CONCEPT (3-5 word text overlay, background description, simple/clean)
5. HASHTAGS (3: #AIworkflows #10XVA #[topic])"""


def call_claude(system_prompt: str, user_message: str) -> str:
    """Call Claude API with a system prompt and user message."""
    client = anthropic.Anthropic(api_key=API_KEY)

    response = client.messages.create(
        model=MODEL,
        max_tokens=4096,
        system=system_prompt,
        messages=[{"role": "user", "content": user_message}],
    )

    return response.content[0].text


SERIES_CONTEXT = {
    "[CEO]": {
        "name": "Diary of an AI CEO",
        "host": "Justin Bellware",
        "style": "Diary-style, first person, raw and authentic. NOT polished tutorial. Real diary entry of building a business with AI. 5-10 min. Include real numbers, real emotions, real lessons.",
        "intro": "AI workflows that actually work. Let's get into it.",
        "outro": "If this saved you time, subscribe. New workflows every week.",
    },
    "[VA]": {
        "name": "Diary of an AI VA",
        "host": "Audrey (Justin's operations manager, $5/hr VA who runs 5 AI agent teams)",
        "style": "Diary-style from Audrey's perspective, first person. Authentic, relatable. She's a VA sharing her real experience managing AI agent teams. 5-10 min.",
        "intro": "Hey, I'm Audrey. I run 5 AI agent teams as an operations manager. Here's what's going on.",
        "outro": "That's my update. If you want to learn how to do this, check out the 10X VA bootcamp. Link below.",
    },
    "[TRAINING]": {
        "name": "10X VA Training",
        "host": "Justin Bellware",
        "style": "Structured tutorial, step-by-step. Screen recording + face cam. One workflow per video. 8-15 min. Include specific prompts and tools.",
        "intro": "AI workflows that actually work. Let's get into it.",
        "outro": "If this saved you time, subscribe. New workflows every week.",
    },
    "[AI]": {
        "name": "Straight AI",
        "host": "Justin Bellware",
        "style": "Pure AI content -- tool walkthrough, tips, workflows. Screen recording + face cam. 8-15 min.",
        "intro": "AI workflows that actually work. Let's get into it.",
        "outro": "If this saved you time, subscribe. New workflows every week.",
    },
}


def get_next_topic():
    """Pull the next unprocessed topic from queue.md.
    Returns (topic_text, series_context) or None."""
    if not QUEUE_FILE.exists():
        return None

    lines = QUEUE_FILE.read_text().strip().split("\n")
    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped and not stripped.startswith("#") and not stripped.startswith("[DONE]"):
            # Mark as processing
            lines[i] = f"[DONE] {stripped}"
            QUEUE_FILE.write_text("\n".join(lines) + "\n")

            # Extract series tag
            series_ctx = SERIES_CONTEXT.get("[AI]")  # default
            topic_text = stripped
            for tag, ctx in SERIES_CONTEXT.items():
                if stripped.startswith(tag):
                    series_ctx = ctx
                    topic_text = stripped[len(tag):].strip()
                    break

            return topic_text, series_ctx

    return None


def make_slug(topic: str) -> str:
    """Create a filename-safe slug from a topic."""
    slug = topic.lower()
    for char in ".,!?;:'\"()[]{}":
        slug = slug.replace(char, "")
    slug = slug.replace(" ", "-")
    slug = "-".join(filter(None, slug.split("-")))  # remove double dashes
    return slug[:60]


def run_pipeline(topic: str, series_ctx: dict = None):
    """Run the full 4-agent content pipeline for a topic."""
    if series_ctx is None:
        series_ctx = SERIES_CONTEXT["[AI]"]

    date_prefix = datetime.now().strftime("%Y%m%d")
    slug = make_slug(topic)
    base_name = f"{date_prefix}_{slug}"

    series_name = series_ctx["name"]
    series_note = (
        f"\n\nSERIES: {series_name}"
        f"\nHOST: {series_ctx['host']}"
        f"\nSTYLE: {series_ctx['style']}"
        f"\nINTRO: {series_ctx['intro']}"
        f"\nOUTRO: {series_ctx['outro']}"
    )

    print(f"\n{'='*60}")
    print(f"10X VA Content Pipeline")
    print(f"Series: {series_name}")
    print(f"Topic: {topic}")
    print(f"{'='*60}\n")

    # --- Agent 1: Researcher ---
    print("[1/4] Running Topic Researcher...")
    t1 = time.time()
    brief = call_claude(RESEARCHER_PROMPT, f"Research this topic for a YouTube video:{series_note}\n\nTOPIC: {topic}")
    brief_path = BRIEFS_DIR / f"{base_name}_brief.md"
    brief_path.write_text(f"# Research Brief\n## Series: {series_name}\n## Topic: {topic}\n\n{brief}")
    print(f"  Done in {time.time()-t1:.0f}s → {brief_path.name}")

    # --- Agent 2: Script Writer ---
    print("[2/4] Running Script Writer...")
    t2 = time.time()
    draft = call_claude(WRITER_PROMPT, f"Write a video script based on this research brief:{series_note}\n\nBRIEF:\n{brief}")
    draft_path = SCRIPTS_DIR / f"{base_name}_draft.md"
    draft_path.write_text(f"# Draft Script\n## Series: {series_name}\n## Topic: {topic}\n\n{draft}")
    print(f"  Done in {time.time()-t2:.0f}s → {draft_path.name}")

    # --- Agent 3: Script Editor ---
    print("[3/4] Running Script Editor...")
    t3 = time.time()
    final_script = call_claude(EDITOR_PROMPT, f"Edit and tighten this script:{series_note}\n\nDRAFT:\n{draft}")
    final_path = SCRIPTS_DIR / f"{base_name}_final.md"
    final_path.write_text(f"# Final Script (Ready to Record)\n## Series: {series_name}\n## Topic: {topic}\n\n{final_script}")
    print(f"  Done in {time.time()-t3:.0f}s → {final_path.name}")

    # --- Agent 4: Title & Thumbnail ---
    print("[4/4] Running Title & Thumbnail Strategist...")
    t4 = time.time()
    metadata = call_claude(TITLE_PROMPT, f"Create YouTube title, description, tags, and thumbnail concept for this video:\n\n{final_script}")
    meta_path = METADATA_DIR / f"{base_name}_metadata.md"
    meta_path.write_text(f"# Video Metadata\n## Topic: {topic}\n\n{metadata}")
    print(f"  Done in {time.time()-t4:.0f}s → {meta_path.name}")

    total_time = time.time() - t1
    print(f"\n{'='*60}")
    print(f"Pipeline complete in {total_time:.0f}s!")
    print(f"{'='*60}")
    print(f"  Brief:    {brief_path}")
    print(f"  Script:   {final_path}")
    print(f"  Metadata: {meta_path}")

    # --- Notify ---
    # Extract first title option for the notification
    title_line = "New episode"
    for line in metadata.split("\n"):
        if "title" in line.lower() and any(c.isalpha() for c in line):
            title_line = line.strip().lstrip("#").lstrip("*").lstrip("-").strip()
            break

    notify(
        "New Script Ready to Record",
        f"Topic: {topic}\n"
        f"Title: {title_line}\n"
        f"Pipeline completed in {total_time:.0f} seconds.\n\n"
        f"Files are in your Google Drive Scripts folder.\n"
        f"Open the final script and start recording!"
    )

    return {
        "brief": str(brief_path),
        "script": str(final_path),
        "metadata": str(meta_path),
        "time": total_time,
    }


def main():
    if not API_KEY:
        print("ERROR: ANTHROPIC_API_KEY not set in /opt/tenxva/.env")
        sys.exit(1)

    # Check if a specific topic was passed as argument
    if len(sys.argv) > 1:
        topic = " ".join(sys.argv[1:])
        series_ctx = SERIES_CONTEXT["[AI]"]  # default for CLI topics
    else:
        result = get_next_topic()
        if not result:
            print("No topics in queue. Add topics to /opt/tenxva/topics/queue.md")
            print("One topic per line. Lines starting with # are comments.")
            return
        topic, series_ctx = result

    run_pipeline(topic, series_ctx)


if __name__ == "__main__":
    main()
