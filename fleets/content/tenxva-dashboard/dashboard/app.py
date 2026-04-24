"""10X VA Content Dashboard — Flask backend."""
import os, json, sqlite3, glob, datetime, hashlib, threading, time, traceback
from pathlib import Path
from functools import wraps
from flask import (Flask, render_template, request, jsonify, session,
                   redirect, url_for, abort, send_from_directory)

try:
    import requests as http_requests
except ImportError:
    http_requests = None

# ---------------------------------------------------------------------------
# Config
# ---------------------------------------------------------------------------
BASE_DIR      = Path(__file__).resolve().parent
CONTENT_DIR   = Path(os.environ.get("CONTENT_DIR", "/opt/tenxva/series"))
DB_PATH       = Path(os.environ.get("DB_PATH", str(BASE_DIR / "dashboard.db")))
API_KEY       = os.environ.get("ANTHROPIC_API_KEY", "")
NTFY_TOPIC    = os.environ.get("NTFY_TOPIC", "")
DASH_PIN      = os.environ.get("DASH_PIN", "changeme")       # simple access PIN
SECRET_KEY    = os.environ.get("SECRET_KEY", "change-this-secret-key")

# Email config — uses Resend HTTP API (SMTP blocked on DigitalOcean)
RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "")
NOTIFY_EMAIL   = os.environ.get("NOTIFY_EMAIL", "")

# Airtable config
AIRTABLE_PAT     = os.environ.get("AIRTABLE_PAT", "")
AIRTABLE_BASE_ID = os.environ.get("AIRTABLE_BASE_ID", "")  # EOD base
AIRTABLE_API     = "https://api.airtable.com/v0"

# Standard video intro — the channel's identity statement
CHANNEL_INTRO = """[TALKING HEAD]

If you're here, you're looking for real, actionable business use cases for AI — how to integrate it, how to learn it, how to actually do it. Whether you're someone who wants to become an AI integrator helping businesses make the switch, someone who wants to be better in your own role right now, or a business owner looking to learn it yourself or train your team — that's why you came here.

The reason you'll stay? We don't do fancy graphics. This isn't edutainment. You're not a child. You don't need to be babysat and you don't need entertainment. You need facts, real results, and actionable steps you can go implement today. We give it to you straight, no fluff, so you can go make it happen.

AI workflows that actually work. Let's get into it."""

SERIES_META = {
    "diary-of-an-ai-va": {
        "label": "Diary of an AI VA",
        "host": "Audrey",
        "color": "#f59e0b",
        "icon": "clipboard-list",
    },
    "diary-of-an-ai-ceo": {
        "label": "Diary of an AI CEO",
        "host": "Justin",
        "color": "#6366f1",
        "icon": "briefcase",
    },
    "10x-va-training": {
        "label": "10X VA Training",
        "host": "Justin",
        "color": "#10b981",
        "icon": "graduation-cap",
    },
    "straight-ai": {
        "label": "Straight AI",
        "host": "Justin",
        "color": "#3b82f6",
        "icon": "cpu",
    },
}

# Daily diary prompts by day-of-week (0=Mon)
DIARY_PROMPTS = {
    "audrey": [
        ["What's the first thing you checked with your agent teams this morning?",
         "Which team needed the most attention today?",
         "Did any agent produce something that surprised you?",
         "What's one task you handled faster because of AI?"],
        ["Walk us through an agent interaction that went well today.",
         "Did you have to fix or correct any agent output?",
         "What's something you're getting better at with prompts?",
         "How did clients react to your work today?"],
        ["What new thing did you try with one of your agent teams?",
         "Which department is running the smoothest right now?",
         "What would you automate next if you had time?",
         "What's something people don't realize about managing AI agents?"],
        ["What was the hardest part of today?",
         "Did anything break or go wrong with your agents?",
         "What did you learn from the mistake?",
         "If you could talk to yourself one month ago, what would you say?"],
        ["What are your three biggest wins this week?",
         "What are you most proud of?",
         "What will you focus on next week?",
         "What advice would you give to someone starting as an AI VA?"],
    ],
    "justin": [
        ["What business decision did you make today?",
         "How are your team members progressing with AI?",
         "What's one thing that went better than expected?",
         "What numbers are you tracking this week?"],
        ["What did you build or ship today?",
         "How is the bootcamp going? Any standout students?",
         "What's the biggest challenge you're facing right now?",
         "What would you tell other CEOs about AI adoption?"],
        ["What's the most interesting thing you learned this week?",
         "How did content creation go? LinkedIn engagement?",
         "What's one thing you'd do differently?",
         "Where are you investing your time next?"],
        ["What's the hiring pipeline looking like?",
         "Any client wins or losses to report?",
         "What tools or workflows saved you time today?",
         "What's the scariest thing about building in public?"],
        ["Weekly recap: revenue, users, content, team growth.",
         "What's the one thing that moved the needle most?",
         "What are your goals for next week?",
         "What would you tell someone who wants to start an AI business?"],
    ],
}

# ---------------------------------------------------------------------------
# Database helpers
# ---------------------------------------------------------------------------
def get_db():
    db = sqlite3.connect(str(DB_PATH))
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA journal_mode=WAL")
    return db

def init_db():
    db = get_db()
    db.executescript("""
    CREATE TABLE IF NOT EXISTS episodes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        series TEXT NOT NULL,
        episode_num INTEGER NOT NULL,
        title TEXT NOT NULL,
        script_file TEXT,
        scheduled_date TEXT,
        status TEXT DEFAULT 'draft',
        host TEXT,
        created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS checklist (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user TEXT NOT NULL,
        date TEXT NOT NULL,
        task TEXT NOT NULL,
        completed INTEGER DEFAULT 0,
        completed_at TEXT,
        UNIQUE(user, date, task)
    );
    CREATE TABLE IF NOT EXISTS chat_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user TEXT,
        message TEXT,
        response TEXT,
        created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS daily_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user TEXT NOT NULL,
        date TEXT NOT NULL,
        notes TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        UNIQUE(user, date)
    );
    CREATE TABLE IF NOT EXISTS eod_submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user TEXT NOT NULL,
        date TEXT NOT NULL,
        tasks TEXT,
        accomplishments TEXT,
        help_needed TEXT,
        loom_url TEXT,
        transcript TEXT,
        airtable_record_id TEXT,
        processing_status TEXT DEFAULT 'pending',
        created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS eod_summaries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        eod_id INTEGER NOT NULL,
        user TEXT NOT NULL,
        date TEXT NOT NULL,
        tasks_extracted TEXT,
        accomplishments_extracted TEXT,
        projects TEXT,
        project_details TEXT,
        issues TEXT,
        issue_details TEXT,
        solutions TEXT,
        solution_details TEXT,
        airtable_record_id TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (eod_id) REFERENCES eod_submissions(id)
    );
    CREATE TABLE IF NOT EXISTS generated_scripts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        eod_id INTEGER NOT NULL,
        user TEXT NOT NULL,
        date TEXT NOT NULL,
        title TEXT,
        series TEXT,
        script_content TEXT,
        status TEXT DEFAULT 'generated',
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (eod_id) REFERENCES eod_submissions(id)
    );
    CREATE TABLE IF NOT EXISTS content_ideas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        series TEXT,
        priority TEXT DEFAULT 'normal',
        source_urls TEXT,
        notes TEXT,
        status TEXT DEFAULT 'idea',
        created_at TEXT DEFAULT (datetime('now'))
    );
    """)
    db.commit()

    # Seed episodes if empty
    count = db.execute("SELECT COUNT(*) FROM episodes").fetchone()[0]
    if count == 0:
        seed_episodes(db)
    db.close()

def seed_episodes(db):
    """Populate initial episodes from content files + schedule."""
    schedule = [
        # Week 1
        ("diary-of-an-ai-va",  1, "Hired as an AI VA — My First Week",         "ep01-hired-as-ai-va-first-week.md",       "2026-03-16", "Audrey"),
        ("diary-of-an-ai-ceo", 1, "I Hired a VA for $5/hr — She Runs 5 Depts", "ep01-hired-va-five-dollars-five-departments.md", "2026-03-17", "Justin"),
        ("diary-of-an-ai-va",  2, "My 5 Agent Teams Explained",                "ep02-my-5-agent-teams.md",                "2026-03-18", "Audrey"),
        ("diary-of-an-ai-ceo", 2, "Developer Built a Full CRM in 48 Hours",    "ep02-developer-built-crm-48-hours.md",    "2026-03-19", "Justin"),
        ("diary-of-an-ai-va",  3, "$5/Hour, 5 Departments — The Real Math",    "ep03-five-dollars-five-departments.md",    "2026-03-20", "Audrey"),
        ("10x-va-training",    1, "Train Your VA on AI in 5 Days",             "ep01-train-your-va-on-ai-5-days.md",      "2026-03-21", "Justin"),
        # Week 2
        ("diary-of-an-ai-va",  4, "What Went Wrong This Week",                "ep04-what-went-wrong-this-week.md",        "2026-03-23", "Audrey"),
        ("diary-of-an-ai-ceo", 3, "10,000 LinkedIn Views in 3 Days",          "ep03-linkedin-10k-views-3-days.md",        "2026-03-24", "Justin"),
        ("diary-of-an-ai-va",  5, "Taking Over Social Media",                 "ep05-taking-over-social-media.md",         "2026-03-25", "Audrey"),
        ("diary-of-an-ai-ceo", 4, "What I Learned Teaching 30 People AI",     "ep04-teaching-30-people-ai.md",            "2026-03-26", "Justin"),
        ("diary-of-an-ai-ceo", 5, "Building a Marketplace App — Week 1",      "ep05-building-marketplace-app-week-1.md",  "2026-03-27", "Justin"),
        ("10x-va-training",    2, "AI for Business Owners: Where to Start",   "ep02-ai-for-business-owners-where-to-start.md", "2026-03-28", "Justin"),
        # Week 3
        ("10x-va-training",    3, "5 AI Workflows Every Business Should Automate", "ep03-five-ai-workflows-every-business.md", "2026-03-30", "Justin"),
    ]
    for series, ep, title, script, date, host in schedule:
        db.execute(
            "INSERT INTO episodes (series, episode_num, title, script_file, scheduled_date, host) VALUES (?,?,?,?,?,?)",
            (series, ep, title, script, date, host),
        )
    db.commit()

# ---------------------------------------------------------------------------
# Content helpers
# ---------------------------------------------------------------------------
def load_content_file(series, filename):
    """Read a markdown file from the content directory."""
    path = CONTENT_DIR / series / "scripts" / filename
    if not path.exists():
        path = CONTENT_DIR / series / filename
    if path.exists():
        return path.read_text(encoding="utf-8")
    return None

def load_all_content_summary():
    """Load brief summary of all content for chat context."""
    summaries = []
    for series_key, meta in SERIES_META.items():
        series_dir = CONTENT_DIR / series_key
        if not series_dir.exists():
            continue
        # Foundation
        foundation = series_dir / "SERIES_FOUNDATION.md"
        if foundation.exists():
            text = foundation.read_text(encoding="utf-8")
            summaries.append(f"## {meta['label']} — Series Foundation\n{text[:2000]}")
        # Scripts
        scripts_dir = series_dir / "scripts"
        if scripts_dir.exists():
            for f in sorted(scripts_dir.glob("*.md")):
                text = f.read_text(encoding="utf-8")
                summaries.append(f"### {meta['label']} — {f.stem}\n{text[:1500]}")
    return "\n\n---\n\n".join(summaries)

# ---------------------------------------------------------------------------
# Airtable helpers
# ---------------------------------------------------------------------------
def airtable_headers():
    return {"Authorization": f"Bearer {AIRTABLE_PAT}", "Content-Type": "application/json"}

def discover_airtable_base():
    """Find the EOD base ID automatically."""
    global AIRTABLE_BASE_ID
    if AIRTABLE_BASE_ID or not AIRTABLE_PAT or not http_requests:
        return AIRTABLE_BASE_ID
    try:
        resp = http_requests.get("https://api.airtable.com/v0/meta/bases",
                                 headers=airtable_headers(), timeout=10)
        if resp.status_code == 200:
            for base in resp.json().get("bases", []):
                if "eod" in base["name"].lower():
                    AIRTABLE_BASE_ID = base["id"]
                    print(f"[Airtable] Found EOD base: {base['name']} ({AIRTABLE_BASE_ID})")
                    return AIRTABLE_BASE_ID
    except Exception as e:
        print(f"[Airtable] Base discovery error: {e}")
    return ""

def push_to_airtable(table_name, fields):
    """Create a record in an Airtable table. Returns record ID or None."""
    base_id = AIRTABLE_BASE_ID or discover_airtable_base()
    if not base_id or not AIRTABLE_PAT or not http_requests:
        return None
    try:
        url = f"{AIRTABLE_API}/{base_id}/{table_name}"
        payload = {"records": [{"fields": fields}]}
        resp = http_requests.post(url, headers=airtable_headers(), json=payload, timeout=15)
        if resp.status_code in (200, 201):
            records = resp.json().get("records", [])
            if records:
                return records[0]["id"]
        else:
            print(f"[Airtable] Push error {resp.status_code}: {resp.text[:200]}")
    except Exception as e:
        print(f"[Airtable] Push exception: {e}")
    return None

# ---------------------------------------------------------------------------
# Email notifications
# ---------------------------------------------------------------------------
def send_eod_notification_email(eod_data, summary_data=None, script_data=None):
    """Send email via Resend HTTP API when an EOD report is submitted."""
    if not RESEND_API_KEY or not NOTIFY_EMAIL or not http_requests:
        print("[Email] Resend not configured, skipping email")
        return
    try:
        user = eod_data.get("user", "someone").capitalize()
        date = eod_data.get("date", "unknown date")

        subject = f"EOD Report: {user} - {date}"

        # Build HTML email body
        body_parts = [
            "<div style='font-family:-apple-system,BlinkMacSystemFont,sans-serif;max-width:680px;margin:0 auto;color:#1a1a2e'>",
            f"<h2 style='color:#6366f1;margin:0 0 4px'>{user}'s End of Day Report</h2>",
            f"<p style='color:#888;margin:0 0 20px'>Submitted {date}</p>",
        ]

        # Loom video link
        loom_url = eod_data.get("loom_url", "")
        if loom_url:
            body_parts.append(f"<div style='background:#eef2ff;padding:12px 16px;border-radius:8px;margin:0 0 16px'><strong>Video Recap:</strong> <a href='{loom_url}' style='color:#6366f1'>{loom_url}</a></div>")

        # Raw EOD data
        body_parts.append("<h3 style='color:#333;border-bottom:2px solid #e2e8f0;padding-bottom:6px;margin:20px 0 12px'>Submitted Report</h3>")
        body_parts.append(f"<p><strong>Tasks:</strong><br>{eod_data.get('tasks', 'N/A')}</p>")
        body_parts.append(f"<p><strong>Accomplishments:</strong><br>{eod_data.get('accomplishments', 'N/A')}</p>")
        help_needed = eod_data.get("help_needed", "")
        if help_needed:
            body_parts.append(f"<p><strong>Needs Help With:</strong><br>{help_needed}</p>")

        # AI Summary
        if summary_data:
            body_parts.append("<h3 style='color:#333;border-bottom:2px solid #e2e8f0;padding-bottom:6px;margin:20px 0 12px'>AI Extracted Summary</h3>")
            for key in ["tasks_extracted", "accomplishments_extracted", "projects", "project_details", "issues", "issue_details", "solutions", "solution_details"]:
                val = summary_data.get(key, "")
                if val:
                    label = key.replace("_", " ").title()
                    # Parse JSON arrays for cleaner display
                    try:
                        parsed = json.loads(val)
                        if isinstance(parsed, list):
                            val = "<ul style='margin:4px 0 0 20px'>" + "".join(f"<li>{item}</li>" for item in parsed) + "</ul>"
                    except:
                        pass
                    body_parts.append(f"<p><strong>{label}:</strong><br>{val}</p>")

        # Script
        if script_data:
            body_parts.append("<h3 style='color:#333;border-bottom:2px solid #e2e8f0;padding-bottom:6px;margin:20px 0 12px'>Generated Script</h3>")
            body_parts.append(f"<p><strong>Title:</strong> {script_data.get('title', 'N/A')}</p>")
            body_parts.append(f"<p><strong>Series:</strong> {script_data.get('series', 'N/A')}</p>")
            script_content = script_data.get("content", "")
            if script_content:
                html_script = script_content.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                html_script = html_script.replace("\n\n", "</p><p>").replace("\n", "<br>")
                body_parts.append(f"<div style='background:#f8f9fa;padding:16px;border-radius:8px;margin:12px 0;font-size:13px;line-height:1.6;border:1px solid #e2e8f0'><p>{html_script}</p></div>")

        body_parts.append("<hr style='margin:24px 0;border:none;border-top:1px solid #e2e8f0'>")
        body_parts.append("<p style='color:#888;font-size:12px'>Sent from the <a href='http://YOUR_SERVER_IP:3000' style='color:#6366f1'>10X VA Content Dashboard</a></p>")
        body_parts.append("</div>")

        html_body = "".join(body_parts)

        # Send via Resend HTTP API
        payload = {
            "from": "10X VA Dashboard <onboarding@resend.dev>",
            "to": [NOTIFY_EMAIL],
            "subject": subject,
            "html": html_body,
        }

        resp = http_requests.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {RESEND_API_KEY}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=15,
        )

        if resp.status_code in (200, 201):
            email_id = resp.json().get("id", "unknown")
            print(f"[Email] Sent via Resend for {user} ({date}) - id: {email_id}")
        else:
            print(f"[Email] Resend error {resp.status_code}: {resp.text[:200]}")
    except Exception as e:
        print(f"[Email] Error sending via Resend: {e}")


def send_eod_notification(eod_data, summary_data=None, script_data=None):
    """Send push notification via ntfy.sh when an EOD report completes processing."""
    if not NTFY_TOPIC or not http_requests:
        print("[Notify] ntfy topic not configured, skipping")
        return
    try:
        user = eod_data.get("user", "someone").capitalize()
        date = eod_data.get("date", "unknown date")

        title = f"EOD Report: {user} - {date}"

        lines = [f"{user}'s End of Day Report - {date}", ""]

        loom_url = eod_data.get("loom_url", "")
        if loom_url:
            lines.append(f"Video: {loom_url}")
            lines.append("")

        lines.append("TASKS:")
        lines.append(eod_data.get("tasks", "N/A"))
        lines.append("")
        lines.append("ACCOMPLISHMENTS:")
        lines.append(eod_data.get("accomplishments", "N/A"))
        lines.append("")

        help_needed = eod_data.get("help_needed", "")
        if help_needed:
            lines.append("NEEDS HELP:")
            lines.append(help_needed)
            lines.append("")

        if summary_data:
            lines.append("AI INSIGHTS:")
            try:
                projects = json.loads(summary_data.get("projects", "[]"))
                if projects:
                    lines.append(f"  Projects: {', '.join(projects[:5])}")
            except:
                pass
            try:
                issues = json.loads(summary_data.get("issues", "[]"))
                if issues:
                    lines.append(f"  Issues: {', '.join(issues[:3])}")
            except:
                pass
            try:
                solutions = json.loads(summary_data.get("solutions", "[]"))
                if solutions:
                    lines.append(f"  Solutions: {', '.join(solutions[:3])}")
            except:
                pass
            lines.append("")

        if script_data:
            lines.append(f"SCRIPT: {script_data.get('title', 'N/A')}")
            lines.append(f"  Series: {script_data.get('series', 'N/A')}")
            lines.append("")

        lines.append("View full report: http://YOUR_SERVER_IP:3000")

        body = "\n".join(lines)

        headers = {
            "Title": title,
            "Priority": "high" if user.lower() == "audrey" else "default",
            "Tags": "clipboard,chart_with_upwards_trend",
            "Click": "http://YOUR_SERVER_IP:3000",
        }

        resp = http_requests.post(
            f"https://ntfy.sh/{NTFY_TOPIC}",
            data=body.encode("utf-8"),
            headers=headers,
            timeout=10,
        )
        if resp.status_code == 200:
            print(f"[Notify] EOD notification sent for {user} ({date})")
        else:
            print(f"[Notify] ntfy error {resp.status_code}: {resp.text[:100]}")
    except Exception as e:
        print(f"[Notify] Error sending notification: {e}")


# ---------------------------------------------------------------------------
# AI Pipeline: EOD extraction + script generation
# ---------------------------------------------------------------------------
def extract_eod_summary(eod_data):
    """Use AI to extract structured data from EOD submission."""
    if not API_KEY:
        return None
    try:
        import anthropic
        client = anthropic.Anthropic(api_key=API_KEY)

        prompt = f"""Analyze this End-of-Day report and extract structured information.

EOD REPORT:
- Name: {eod_data['user']}
- Date: {eod_data['date']}
- Tasks today: {eod_data.get('tasks', 'N/A')}
- Accomplishments: {eod_data.get('accomplishments', 'N/A')}
- Need help with: {eod_data.get('help_needed', 'N/A')}
- Transcript/Notes: {eod_data.get('transcript', 'N/A')}

Extract the following into JSON format:
{{
  "tasks": ["list of specific tasks mentioned"],
  "accomplishments": ["list of specific accomplishments"],
  "projects": ["list of project names mentioned"],
  "project_details": "paragraph summarizing project work",
  "issues": ["list of issues/problems encountered"],
  "issue_details": "paragraph detailing the issues",
  "solutions": ["list of solutions applied or proposed"],
  "solution_details": "paragraph detailing solutions"
}}

Return ONLY valid JSON, no markdown formatting."""

        resp = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=2048,
            messages=[{"role": "user", "content": prompt}],
        )
        raw = resp.content[0].text.strip()
        # Clean potential markdown wrapping
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[-1].rsplit("```", 1)[0]
        return json.loads(raw)
    except Exception as e:
        print(f"[AI Extract] Error: {e}")
        return None

def generate_diary_script(eod_data, summary_data, user):
    """Generate a diary episode script from EOD data."""
    if not API_KEY:
        return None
    try:
        import anthropic
        client = anthropic.Anthropic(api_key=API_KEY)

        # Determine series
        if user == "audrey":
            series = "diary-of-an-ai-va"
            series_label = "Diary of an AI VA"
            persona = """You are writing a script for Audrey, an AI Virtual Assistant who manages 5 AI agent teams.
Her series is raw, honest, day-in-the-life content about running departments with AI.
Tone: personal, vulnerable, real. Like talking to a friend. She shares what worked and what didn't."""
        else:
            series = "diary-of-an-ai-ceo"
            series_label = "Diary of an AI CEO"
            persona = """You are writing a script for Justin, CEO of 10X VA, who builds with AI and runs a business.
His series is about hiring, building products, teaching AI, and growing a company.
Tone: entrepreneurial, honest, educational. He shares the real numbers and real lessons."""

        # Load series foundation for context
        foundation_path = CONTENT_DIR / series / "SERIES_FOUNDATION.md"
        foundation = ""
        if foundation_path.exists():
            foundation = foundation_path.read_text(encoding="utf-8")[:3000]

        summary_text = json.dumps(summary_data, indent=2) if isinstance(summary_data, dict) else str(summary_data)

        prompt = f"""{persona}

SERIES FOUNDATION:
{foundation}

TODAY'S EOD REPORT ({eod_data['date']}):
- Tasks: {eod_data.get('tasks', 'N/A')}
- Accomplishments: {eod_data.get('accomplishments', 'N/A')}
- Challenges/Help needed: {eod_data.get('help_needed', 'N/A')}
- Raw notes/transcript: {eod_data.get('transcript', 'N/A')}

EXTRACTED SUMMARY:
{summary_text}

Write a complete diary episode script based on this EOD report. The script should:

1. Start with the STANDARD CHANNEL INTRO (provided below) — this goes FIRST in every script
2. Then a hook that grabs attention (reference something specific from today)
3. Walk through the day's highlights naturally, like telling a friend
4. Include specific numbers, names, tools, and details from the EOD
5. Have honest moments — what went wrong, what was hard
6. End with a takeaway or lesson learned
7. Include [TALKING HEAD] and [SCREEN SHARE] markers where relevant
8. Keep it 5-8 minutes when read aloud (roughly 800-1200 words)

STANDARD CHANNEL INTRO (include this verbatim at the top of every script):
{CHANNEL_INTRO}

FORMAT:
# Episode Title (create a catchy, YouTube-friendly title)

## Intro
[the standard channel intro above — copy it exactly]

## Hook (30 seconds)
[opening lines specific to this episode]

## Main Content (5-6 minutes)
[the story of the day]

## Takeaway (1 minute)
[lesson learned, call to action]

---
*Episode generated from {eod_data['date']} EOD report*"""

        resp = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=3000,
            messages=[{"role": "user", "content": prompt}],
        )
        script_text = resp.content[0].text.strip()

        # Extract title from the script
        title = f"Day Report — {eod_data['date']}"
        for line in script_text.split("\n"):
            if line.startswith("# "):
                title = line[2:].strip()
                break

        return {"title": title, "series": series, "content": script_text}
    except Exception as e:
        print(f"[AI Script] Error: {e}")
        traceback.print_exc()
        return None

def process_eod_async(eod_id):
    """Background thread: extract summary → push to Airtable → generate script."""
    time.sleep(1)  # small delay to let DB commit settle
    try:
        db = get_db()
        row = db.execute("SELECT * FROM eod_submissions WHERE id=?", (eod_id,)).fetchone()
        if not row:
            return
        eod_data = dict(row)
        user = eod_data["user"]
        date = eod_data["date"]

        # Step 1: AI extraction
        db.execute("UPDATE eod_submissions SET processing_status='extracting' WHERE id=?", (eod_id,))
        db.commit()

        summary = extract_eod_summary(eod_data)
        if summary:
            tasks_str = json.dumps(summary.get("tasks", []))
            accomp_str = json.dumps(summary.get("accomplishments", []))
            projects_str = json.dumps(summary.get("projects", []))
            issues_str = json.dumps(summary.get("issues", []))
            solutions_str = json.dumps(summary.get("solutions", []))

            # Save to local DB
            db.execute("""INSERT INTO eod_summaries
                (eod_id, user, date, tasks_extracted, accomplishments_extracted,
                 projects, project_details, issues, issue_details, solutions, solution_details)
                VALUES (?,?,?,?,?,?,?,?,?,?,?)""",
                (eod_id, user, date, tasks_str, accomp_str,
                 projects_str, summary.get("project_details", ""),
                 issues_str, summary.get("issue_details", ""),
                 solutions_str, summary.get("solution_details", "")))
            db.commit()

            # Step 2: Push summary to Airtable "EOD Summary" table (exact field names)
            # NOTE: "Name" is a singleSelect with preset options (Brenn, Claire, Matt, Lex)
            # Audrey/Justin are not in the list and PAT can't create new options.
            # We skip "Name" and put user identity in "Notes" instead.
            at_summary_fields = {
                "User-Specified EOD Date": date,
                "Video Link": eod_data.get("loom_url", ""),
                "Tasks": tasks_str,
                "Accomplishments": accomp_str,
                "Project": projects_str,
                "Project Details": summary.get("project_details", ""),
                "Issues": issues_str,
                "Issue Details": summary.get("issue_details", ""),
                "Solutions": solutions_str,
                "Solution Details": summary.get("solution_details", ""),
                "Video Transcription Summary": eod_data.get("transcript", "")[:1000],
                "Notes": f"[{user.capitalize()}] Auto-extracted via AI from EOD submitted {date}",
            }
            at_summary_id = push_to_airtable("EOD Summary", at_summary_fields)
            if at_summary_id:
                db.execute("UPDATE eod_summaries SET airtable_record_id=? WHERE eod_id=?",
                           (at_summary_id, eod_id))
                db.commit()

        # Step 3: Generate diary script
        db.execute("UPDATE eod_submissions SET processing_status='generating_script' WHERE id=?", (eod_id,))
        db.commit()

        script_result = generate_diary_script(eod_data, summary or {}, user)
        if script_result:
            db.execute("""INSERT INTO generated_scripts
                (eod_id, user, date, title, series, script_content)
                VALUES (?,?,?,?,?,?)""",
                (eod_id, user, date,
                 script_result["title"], script_result["series"], script_result["content"]))
            db.commit()

        # Done
        db.execute("UPDATE eod_submissions SET processing_status='complete' WHERE id=?", (eod_id,))
        db.commit()

        # Send email notification (always send for Audrey, optionally for Justin)
        try:
            summary_row = db.execute("SELECT * FROM eod_summaries WHERE eod_id=?", (eod_id,)).fetchone()
            summary_dict = dict(summary_row) if summary_row else None
            script_dict = {"title": script_result["title"], "series": script_result["series"], "content": script_result["content"]} if script_result else None
            send_eod_notification(eod_data, summary_dict, script_dict)
            send_eod_notification_email(eod_data, summary_dict, script_dict)
        except Exception as email_err:
            print(f"[EOD Pipeline] Email notification error: {email_err}")

        db.close()
        print(f"[EOD Pipeline] Complete for {user} on {date}")
    except Exception as e:
        print(f"[EOD Pipeline] Error: {e}")
        traceback.print_exc()
        try:
            db2 = get_db()
            db2.execute("UPDATE eod_submissions SET processing_status='error' WHERE id=?", (eod_id,))
            db2.commit()
            db2.close()
        except:
            pass

# ---------------------------------------------------------------------------
# Flask app
# ---------------------------------------------------------------------------
app = Flask(__name__)
app.secret_key = SECRET_KEY

# Auth middleware
def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if not session.get("authed"):
            if request.path.startswith("/api/"):
                return jsonify({"error": "unauthorized"}), 401
            return redirect(url_for("login"))
        return f(*args, **kwargs)
    return decorated

# ---------------------------------------------------------------------------
# Auth routes
# ---------------------------------------------------------------------------
@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        pin = request.form.get("pin", "").strip()
        if pin == DASH_PIN:
            session["authed"] = True
            session["user"] = request.form.get("user", "justin")
            return redirect(url_for("dashboard"))
        return render_template("login.html", error="Wrong PIN")
    return render_template("login.html", error=None)

@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))

# ---------------------------------------------------------------------------
# Main page
# ---------------------------------------------------------------------------
@app.route("/")
@require_auth
def dashboard():
    return render_template("index.html",
                           user=session.get("user", "justin"),
                           series_meta=SERIES_META)

# ---------------------------------------------------------------------------
# API: Episodes
# ---------------------------------------------------------------------------
@app.route("/api/episodes")
@require_auth
def api_episodes():
    db = get_db()
    rows = db.execute("SELECT * FROM episodes ORDER BY scheduled_date, episode_num").fetchall()
    db.close()
    episodes = []
    for r in rows:
        d = dict(r)
        meta = SERIES_META.get(d["series"], {})
        d["series_label"] = meta.get("label", d["series"])
        d["series_color"] = meta.get("color", "#666")
        episodes.append(d)
    return jsonify(episodes)

@app.route("/api/episodes/<int:eid>/status", methods=["POST"])
@require_auth
def api_update_episode(eid):
    data = request.json
    status = data.get("status", "draft")
    db = get_db()
    db.execute("UPDATE episodes SET status=? WHERE id=?", (status, eid))
    db.commit()
    db.close()
    return jsonify({"ok": True})

# ---------------------------------------------------------------------------
# API: Content viewer
# ---------------------------------------------------------------------------
@app.route("/api/content/<series>/<filename>")
@require_auth
def api_content(series, filename):
    content = load_content_file(series, filename)
    if content is None:
        return jsonify({"error": "not found"}), 404
    return jsonify({"content": content, "series": series, "filename": filename})

@app.route("/api/foundation/<series>")
@require_auth
def api_foundation(series):
    path = CONTENT_DIR / series / "SERIES_FOUNDATION.md"
    if path.exists():
        return jsonify({"content": path.read_text(encoding="utf-8")})
    return jsonify({"error": "not found"}), 404

# ---------------------------------------------------------------------------
# API: Checklist
# ---------------------------------------------------------------------------
DEFAULT_TASKS = {
    "audrey": ["Review today's script", "Record episode", "Upload raw footage", "Post to LinkedIn"],
    "justin": ["Review today's script", "Record episode", "Upload raw footage", "Post to LinkedIn", "Check bootcamp"],
}

@app.route("/api/checklist/<user>/<date>")
@require_auth
def api_checklist(user, date):
    db = get_db()
    rows = db.execute("SELECT * FROM checklist WHERE user=? AND date=?", (user, date)).fetchall()
    if not rows:
        # Seed default tasks
        for task in DEFAULT_TASKS.get(user, DEFAULT_TASKS["justin"]):
            db.execute("INSERT OR IGNORE INTO checklist (user, date, task) VALUES (?,?,?)",
                       (user, date, task))
        db.commit()
        rows = db.execute("SELECT * FROM checklist WHERE user=? AND date=?", (user, date)).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/checklist/toggle", methods=["POST"])
@require_auth
def api_toggle_checklist():
    data = request.json
    db = get_db()
    row = db.execute("SELECT * FROM checklist WHERE id=?", (data["id"],)).fetchone()
    if row:
        new_val = 0 if row["completed"] else 1
        ts = datetime.datetime.now().isoformat() if new_val else None
        db.execute("UPDATE checklist SET completed=?, completed_at=? WHERE id=?",
                   (new_val, ts, data["id"]))
        db.commit()
    db.close()
    return jsonify({"ok": True})

# ---------------------------------------------------------------------------
# API: Daily Log / Diary
# ---------------------------------------------------------------------------
@app.route("/api/daily-log/<user>/<date>", methods=["GET"])
@require_auth
def api_get_log(user, date):
    db = get_db()
    row = db.execute("SELECT * FROM daily_log WHERE user=? AND date=?", (user, date)).fetchone()
    db.close()
    return jsonify(dict(row) if row else {"user": user, "date": date, "notes": ""})

@app.route("/api/daily-log", methods=["POST"])
@require_auth
def api_save_log():
    data = request.json
    db = get_db()
    db.execute("""INSERT INTO daily_log (user, date, notes) VALUES (?,?,?)
                  ON CONFLICT(user, date) DO UPDATE SET notes=excluded.notes""",
               (data["user"], data["date"], data["notes"]))
    db.commit()
    db.close()
    return jsonify({"ok": True})

# ---------------------------------------------------------------------------
# API: Diary Prompts
# ---------------------------------------------------------------------------
@app.route("/api/prompts/<user>")
@require_auth
def api_prompts(user):
    dow = datetime.date.today().weekday()  # 0=Mon
    prompts = DIARY_PROMPTS.get(user, DIARY_PROMPTS["justin"])
    return jsonify({"prompts": prompts[dow % len(prompts)], "day": dow})

# ---------------------------------------------------------------------------
# API: Chat (Anthropic) — with smart content idea detection
# ---------------------------------------------------------------------------
def extract_content_ideas_from_chat(user_msg, current_user):
    """Use AI to detect if message contains content ideas and extract them."""
    if not API_KEY:
        return None
    try:
        import anthropic
        client = anthropic.Anthropic(api_key=API_KEY)
        resp = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=2048,
            system="""You analyze messages to detect video content ideas for a YouTube channel.

The channel has 4 series:
- diary-of-an-ai-va (host: audrey) — personal diary, raw, honest, day-in-the-life running AI agent teams
- diary-of-an-ai-ceo (host: justin) — business diary, hiring, building, lessons learned
- 10x-va-training (host: justin) — structured tutorials on training teams with AI
- straight-ai (host: justin) — pure AI tool reviews, news, demos, no personal angle

RULES:
- If the message contains one or more video/content ideas, extract them ALL.
- For each idea determine the best series. Default to "straight-ai" for tool/product reviews.
- Determine the host (audrey or justin) based on the series.
- If the user says "for Audrey" or "Audrey should do", assign to audrey.
- If no specific person mentioned, assign based on series (audrey for diary-va, justin for everything else).
- Extract any URLs mentioned in the message as source_urls.
- If the message is NOT about content ideas (just a question, general chat), return {"ideas": []}.
- Set priority to "high" if the user says "today", "tomorrow", "urgent", "ASAP", or "quick turnaround".

Return ONLY valid JSON, no markdown fences:
{"ideas": [{"title": "short punchy video title", "description": "1-2 sentence description of the video concept", "series": "series-slug", "user": "justin or audrey", "priority": "normal or high", "source_urls": "comma separated URLs or empty string", "notes": "any extra context from the message"}]}""",
            messages=[{"role": "user", "content": f"Current user logged in: {current_user}\n\nMessage:\n{user_msg}"}],
        )
        raw = resp.content[0].text.strip()
        # Strip markdown fences if present
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[1] if "\n" in raw else raw[3:]
        if raw.endswith("```"):
            raw = raw[:-3]
        if raw.startswith("json"):
            raw = raw[4:]
        return json.loads(raw.strip())
    except Exception as e:
        print(f"[Chat] Idea extraction error: {e}")
        return None

@app.route("/api/chat", methods=["POST"])
@require_auth
def api_chat():
    if not API_KEY:
        return jsonify({"response": "Chat unavailable — no API key configured.", "ideas_added": []}), 200
    data = request.json
    user_msg = data.get("message", "").strip()
    if not user_msg:
        return jsonify({"response": "Please type a message.", "ideas_added": []}), 200

    current_user = session.get("user", "justin")

    # Step 1: Check if message contains content ideas (parallel-ish: do extraction first)
    ideas_result = extract_content_ideas_from_chat(user_msg, current_user)
    ideas_added = []

    if ideas_result and ideas_result.get("ideas"):
        db = get_db()
        for idea in ideas_result["ideas"]:
            try:
                cur = db.execute(
                    """INSERT INTO content_ideas (user, title, description, series, priority, source_urls, notes, status)
                       VALUES (?,?,?,?,?,?,?,?)""",
                    (idea.get("user", current_user),
                     idea.get("title", "Untitled Idea"),
                     idea.get("description", ""),
                     idea.get("series", "straight-ai"),
                     idea.get("priority", "normal"),
                     idea.get("source_urls", ""),
                     idea.get("notes", ""),
                     "idea"))
                db.commit()
                ideas_added.append({
                    "id": cur.lastrowid,
                    "title": idea.get("title", "Untitled Idea"),
                    "series": idea.get("series", "straight-ai"),
                    "user": idea.get("user", current_user),
                    "priority": idea.get("priority", "normal"),
                })
            except Exception as e:
                print(f"[Chat] Error saving idea: {e}")
        db.close()

    # Step 2: Generate the chat response
    content_ctx = load_all_content_summary()

    # If ideas were added, tell the AI about it so it can confirm
    ideas_context = ""
    if ideas_added:
        ideas_list = "\n".join([f"  - \"{i['title']}\" → {i['series']} ({i['user']}'s tab)" for i in ideas_added])
        ideas_context = f"""
IMPORTANT: I just extracted and saved these content ideas from the user's message to their dashboard:
{ideas_list}

Acknowledge that you've added these ideas to the right person's tab. Be enthusiastic but brief.
If there are URLs or detailed notes, mention you've captured those too.
Then offer to help develop any of these into full scripts or outlines."""

    system_prompt = f"""You are the 10X VA content assistant for the YouTube channel "10X VA — AI workflows that actually work."

You help Justin (CEO) and Audrey (AI VA / Operations Manager) with their content production.
The current user is: {current_user}

CONTENT LIBRARY:
{content_ctx[:8000]}

SERIES:
- Diary of an AI VA (Audrey) — personal diary, raw, honest, 5 agent teams
- Diary of an AI CEO (Justin) — business diary, hiring, building, lessons
- 10X VA Training (Justin) — structured tutorials on AI for teams
- Straight AI (Justin) — pure AI tool content, reviews, news, demos
{ideas_context}

Be helpful, concise, and conversational. Help brainstorm ideas, refine scripts, suggest talking points.
If someone shares diary notes, help them shape it into episode content.
When content ideas are dropped, confirm what was added and offer to develop them further."""

    try:
        import anthropic
        client = anthropic.Anthropic(api_key=API_KEY)
        resp = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1500,
            system=system_prompt,
            messages=[{"role": "user", "content": user_msg}],
        )
        reply = resp.content[0].text

        # Save to DB
        db = get_db()
        db.execute("INSERT INTO chat_messages (user, message, response) VALUES (?,?,?)",
                   (current_user, user_msg, reply))
        db.commit()
        db.close()

        return jsonify({"response": reply, "ideas_added": ideas_added})
    except Exception as e:
        return jsonify({"response": f"Chat error: {str(e)}", "ideas_added": ideas_added}), 200

# ---------------------------------------------------------------------------
# API: Content Ideas
# ---------------------------------------------------------------------------
@app.route("/api/ideas/<user>")
@require_auth
def api_ideas(user):
    db = get_db()
    rows = db.execute(
        "SELECT * FROM content_ideas WHERE user=? ORDER BY CASE priority WHEN 'high' THEN 0 ELSE 1 END, created_at DESC LIMIT 50",
        (user,)
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/ideas/all")
@require_auth
def api_ideas_all():
    db = get_db()
    rows = db.execute(
        "SELECT * FROM content_ideas ORDER BY CASE priority WHEN 'high' THEN 0 ELSE 1 END, created_at DESC LIMIT 50"
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/ideas/<int:idea_id>/status", methods=["POST"])
@require_auth
def api_idea_status(idea_id):
    data = request.json
    status = data.get("status", "idea")
    if status not in ("idea", "scripting", "scheduled", "recorded", "published", "dropped"):
        return jsonify({"error": "invalid status"}), 400
    db = get_db()
    db.execute("UPDATE content_ideas SET status=? WHERE id=?", (status, idea_id))
    db.commit()
    db.close()
    return jsonify({"ok": True})

@app.route("/api/ideas/<int:idea_id>", methods=["DELETE"])
@require_auth
def api_idea_delete(idea_id):
    db = get_db()
    db.execute("DELETE FROM content_ideas WHERE id=?", (idea_id,))
    db.commit()
    db.close()
    return jsonify({"ok": True})

# ---------------------------------------------------------------------------
# API: Channel Intro
# ---------------------------------------------------------------------------
@app.route("/api/channel-intro")
@require_auth
def api_channel_intro():
    return jsonify({"intro": CHANNEL_INTRO})

@app.route("/api/scripts/add-intro", methods=["POST"])
@require_auth
def api_scripts_add_intro():
    """Retroactively add the standard channel intro to all existing scripts."""
    db = get_db()
    scripts = db.execute("SELECT id, script_content FROM generated_scripts").fetchall()
    updated = 0
    intro_section = f"## Intro\n\n{CHANNEL_INTRO}\n\n"
    for s in scripts:
        content = s[1] or ""
        # Skip if intro already present
        if "## Intro" in content and "AI workflows that actually work" in content:
            continue
        # Insert intro after the title line
        lines = content.split("\n")
        new_lines = []
        title_found = False
        for line in lines:
            new_lines.append(line)
            if not title_found and line.startswith("# ") and not line.startswith("## "):
                new_lines.append("")
                new_lines.append(intro_section.rstrip())
                new_lines.append("")
                title_found = True
        if title_found:
            db.execute("UPDATE generated_scripts SET script_content=? WHERE id=?",
                       ("\n".join(new_lines), s[0]))
            updated += 1
    db.commit()
    db.close()
    return jsonify({"ok": True, "updated": updated})

# ---------------------------------------------------------------------------
# API: Stats
# ---------------------------------------------------------------------------
@app.route("/api/stats")
@require_auth
def api_stats():
    db = get_db()
    total = db.execute("SELECT COUNT(*) FROM episodes").fetchone()[0]
    recorded = db.execute("SELECT COUNT(*) FROM episodes WHERE status IN ('recorded','edited','published')").fetchone()[0]
    published = db.execute("SELECT COUNT(*) FROM episodes WHERE status='published'").fetchone()[0]

    today = datetime.date.today().isoformat()
    week_start = (datetime.date.today() - datetime.timedelta(days=datetime.date.today().weekday())).isoformat()
    week_end = (datetime.date.today() + datetime.timedelta(days=6-datetime.date.today().weekday())).isoformat()
    this_week = db.execute(
        "SELECT COUNT(*) FROM episodes WHERE scheduled_date BETWEEN ? AND ? AND status IN ('recorded','edited','published')",
        (week_start, week_end)
    ).fetchone()[0]
    this_week_total = db.execute(
        "SELECT COUNT(*) FROM episodes WHERE scheduled_date BETWEEN ? AND ?",
        (week_start, week_end)
    ).fetchone()[0]

    # Checklist streak
    streak = 0
    d = datetime.date.today()
    while True:
        ds = d.isoformat()
        tasks = db.execute("SELECT COUNT(*) FROM checklist WHERE date=?", (ds,)).fetchone()[0]
        done = db.execute("SELECT COUNT(*) FROM checklist WHERE date=? AND completed=1", (ds,)).fetchone()[0]
        if tasks > 0 and done == tasks:
            streak += 1
            d -= datetime.timedelta(days=1)
        else:
            break

    db.close()
    return jsonify({
        "total": total,
        "recorded": recorded,
        "published": published,
        "this_week": this_week,
        "this_week_total": this_week_total,
        "streak": streak,
    })

# ---------------------------------------------------------------------------
# API: Schedule (this week)
# ---------------------------------------------------------------------------
@app.route("/api/schedule")
@require_auth
def api_schedule():
    today = datetime.date.today()
    week_start = today - datetime.timedelta(days=today.weekday())
    week_end = week_start + datetime.timedelta(days=6)
    db = get_db()
    rows = db.execute(
        "SELECT * FROM episodes WHERE scheduled_date BETWEEN ? AND ? ORDER BY scheduled_date",
        (week_start.isoformat(), week_end.isoformat())
    ).fetchall()
    db.close()
    result = {}
    for r in rows:
        d = dict(r)
        meta = SERIES_META.get(d["series"], {})
        d["series_label"] = meta.get("label", d["series"])
        d["series_color"] = meta.get("color", "#666")
        day = d["scheduled_date"]
        result.setdefault(day, []).append(d)
    return jsonify(result)

# ---------------------------------------------------------------------------
# API: EOD Submissions
# ---------------------------------------------------------------------------
@app.route("/api/eod/submit", methods=["POST"])
@require_auth
def api_eod_submit():
    data = request.json
    user = data.get("user", session.get("user", "justin"))
    date = data.get("date", datetime.date.today().isoformat())
    tasks = data.get("tasks", "")
    accomplishments = data.get("accomplishments", "")
    help_needed = data.get("help_needed", "")
    loom_url = data.get("loom_url", "")
    transcript = data.get("transcript", "")

    db = get_db()

    # Save to local DB
    cur = db.execute("""INSERT INTO eod_submissions
        (user, date, tasks, accomplishments, help_needed, loom_url, transcript, processing_status)
        VALUES (?,?,?,?,?,?,?,?)""",
        (user, date, tasks, accomplishments, help_needed, loom_url, transcript, "pending"))
    eod_id = cur.lastrowid
    db.commit()

    # Push to Airtable "EOD" table (match exact Airtable field names)
    at_fields = {
        "Name": user.capitalize(),
        "date": date,
        "Info for today tasks (input)": tasks,
        "   What you accomplished  (output) ": accomplishments,
        "  what you need help with ": help_needed,
        "  2-5 min video recap  ": loom_url,
        "Drop the transcript of the video as well ": transcript,
        "Notes and Description ": f"Submitted via 10X VA Dashboard on {datetime.datetime.now().isoformat()}",
    }
    at_record_id = push_to_airtable("EOD", at_fields)
    if at_record_id:
        db.execute("UPDATE eod_submissions SET airtable_record_id=? WHERE id=?",
                   (at_record_id, eod_id))
        db.commit()

    db.close()

    # Kick off async AI processing
    t = threading.Thread(target=process_eod_async, args=(eod_id,), daemon=True)
    t.start()

    return jsonify({"ok": True, "eod_id": eod_id, "airtable_synced": bool(at_record_id)})

@app.route("/api/eod/submissions/<user>")
@require_auth
def api_eod_submissions(user):
    db = get_db()
    rows = db.execute(
        "SELECT * FROM eod_submissions WHERE user=? ORDER BY date DESC LIMIT 30", (user,)
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/eod/status/<int:eod_id>")
@require_auth
def api_eod_status(eod_id):
    db = get_db()
    row = db.execute("SELECT id, processing_status FROM eod_submissions WHERE id=?", (eod_id,)).fetchone()
    if not row:
        return jsonify({"error": "not found"}), 404
    # Check if script was generated
    script = db.execute("SELECT id, title FROM generated_scripts WHERE eod_id=?", (eod_id,)).fetchone()
    db.close()
    result = dict(row)
    result["script_ready"] = script is not None
    if script:
        result["script_id"] = script["id"]
        result["script_title"] = script["title"]
    return jsonify(result)

# ---------------------------------------------------------------------------
# API: Generated Scripts
# ---------------------------------------------------------------------------
@app.route("/api/scripts/<user>")
@require_auth
def api_user_scripts(user):
    db = get_db()
    rows = db.execute(
        "SELECT * FROM generated_scripts WHERE user=? ORDER BY date DESC LIMIT 30", (user,)
    ).fetchall()
    db.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/scripts/view/<int:script_id>")
@require_auth
def api_view_script(script_id):
    db = get_db()
    row = db.execute("SELECT * FROM generated_scripts WHERE id=?", (script_id,)).fetchone()
    db.close()
    if not row:
        return jsonify({"error": "not found"}), 404
    return jsonify(dict(row))

@app.route("/api/eod/summary/<int:eod_id>")
@require_auth
def api_eod_summary(eod_id):
    db = get_db()
    row = db.execute("SELECT * FROM eod_summaries WHERE eod_id=?", (eod_id,)).fetchone()
    db.close()
    if not row:
        return jsonify({"error": "not found"}), 404
    return jsonify(dict(row))

# ---------------------------------------------------------------------------
# API: Full EOD Reports (for EOD Reports tab)
# ---------------------------------------------------------------------------
@app.route("/api/eod/reports")
@require_auth
def api_eod_reports():
    """Return all EOD submissions with their summaries and scripts, grouped by user."""
    db = get_db()
    eods = db.execute("""
        SELECT e.*,
               s.tasks_extracted, s.accomplishments_extracted, s.projects,
               s.project_details, s.issues, s.issue_details, s.solutions,
               s.solution_details,
               g.id AS script_id, g.title AS script_title, g.series AS script_series,
               g.status AS script_status
        FROM eod_submissions e
        LEFT JOIN eod_summaries s ON s.eod_id = e.id
        LEFT JOIN generated_scripts g ON g.eod_id = e.id
        ORDER BY e.date DESC, e.created_at DESC
    """).fetchall()
    db.close()
    return jsonify([dict(r) for r in eods])

# ---------------------------------------------------------------------------
# Init & run
# ---------------------------------------------------------------------------
init_db()

# Auto-discover Airtable base on startup
if AIRTABLE_PAT:
    threading.Thread(target=discover_airtable_base, daemon=True).start()

if __name__ == "__main__":
    port = int(os.environ.get("DASH_PORT", 3000))
    app.run(host="0.0.0.0", port=port, debug=os.environ.get("FLASK_DEBUG", "0") == "1")
