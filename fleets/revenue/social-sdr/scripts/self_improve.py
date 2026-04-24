"""
Self-Improving Framework for Social SDR
Weekly optimization cycle inspired by Karpathy autoresearch + OpenClaw SDR Agent.

Analyzes performance metrics, identifies winners/losers, generates new variants,
and updates template configs automatically.
"""

import json
import logging
import sqlite3
from datetime import datetime, timedelta
from pathlib import Path

log = logging.getLogger("self_improve")

BASE_DIR = Path(__file__).parent.parent
STATE_DIR = BASE_DIR / "state"
DB_PATH = STATE_DIR / "social_sdr.db"
IMPROVEMENT_LOG = STATE_DIR / "improvement_log.md"


def get_weekly_metrics(days: int = 7) -> dict:
    """Pull engagement metrics for the last N days."""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    cutoff = (datetime.now() - timedelta(days=days)).isoformat()

    metrics = {
        "period_days": days,
        "cutoff": cutoff,
        "posts": {"total": 0, "by_platform": {}, "by_type": {}, "avg_engagement": 0},
        "comments": {"total_sent": 0, "total_replies_received": 0, "reply_rate": 0},
        "dms": {"total_sent": 0, "total_replies": 0, "reply_rate": 0, "conversations_started": 0},
        "leads": {"total_new": 0, "qualified": 0, "calls_booked": 0},
        "friends_follows": {"fb_requests_sent": 0, "fb_accepted": 0, "ig_follows": 0},
    }

    try:
        # Posts performance
        rows = conn.execute("""
            SELECT platform, post_type, COUNT(*) as count,
                   AVG(likes) as avg_likes, AVG(comments_received) as avg_comments
            FROM posts WHERE created_at > ? GROUP BY platform, post_type
        """, (cutoff,)).fetchall()
        for row in rows:
            metrics["posts"]["total"] += row["count"]
            platform = row["platform"]
            if platform not in metrics["posts"]["by_platform"]:
                metrics["posts"]["by_platform"][platform] = {"count": 0, "avg_likes": 0, "avg_comments": 0}
            metrics["posts"]["by_platform"][platform]["count"] += row["count"]
            metrics["posts"]["by_platform"][platform]["avg_likes"] = round(row["avg_likes"] or 0, 1)
            metrics["posts"]["by_platform"][platform]["avg_comments"] = round(row["avg_comments"] or 0, 1)

        # Comment performance
        row = conn.execute("""
            SELECT COUNT(*) as sent,
                   SUM(CASE WHEN got_reply = 1 THEN 1 ELSE 0 END) as replies
            FROM comments_sent WHERE created_at > ?
        """, (cutoff,)).fetchone()
        if row:
            metrics["comments"]["total_sent"] = row["sent"]
            metrics["comments"]["total_replies_received"] = row["replies"] or 0
            metrics["comments"]["reply_rate"] = round(
                (row["replies"] or 0) / max(row["sent"], 1) * 100, 1
            )

        # DM performance
        row = conn.execute("""
            SELECT COUNT(*) as sent,
                   SUM(CASE WHEN got_reply = 1 THEN 1 ELSE 0 END) as replies
            FROM dms_sent WHERE created_at > ?
        """, (cutoff,)).fetchone()
        if row:
            metrics["dms"]["total_sent"] = row["sent"]
            metrics["dms"]["total_replies"] = row["replies"] or 0
            metrics["dms"]["reply_rate"] = round(
                (row["replies"] or 0) / max(row["sent"], 1) * 100, 1
            )

    except sqlite3.OperationalError:
        log.warning("Some tables don't exist yet — metrics will be partial")
    finally:
        conn.close()

    return metrics


def identify_top_performers(metrics: dict) -> dict:
    """Identify top and bottom performing templates."""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    cutoff = metrics["cutoff"]

    performers = {"top_comments": [], "bottom_comments": [], "top_dms": [], "bottom_dms": [], "top_posts": [], "bottom_posts": []}

    try:
        # Top comments by reply rate
        rows = conn.execute("""
            SELECT template_id, template_text, COUNT(*) as uses,
                   SUM(CASE WHEN got_reply = 1 THEN 1 ELSE 0 END) as replies,
                   ROUND(CAST(SUM(CASE WHEN got_reply = 1 THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100, 1) as reply_rate
            FROM comments_sent WHERE created_at > ? AND template_id IS NOT NULL
            GROUP BY template_id HAVING uses >= 5
            ORDER BY reply_rate DESC
        """, (cutoff,)).fetchall()

        if rows:
            performers["top_comments"] = [dict(r) for r in rows[:3]]
            performers["bottom_comments"] = [dict(r) for r in rows[-3:]]

        # Top DMs by reply rate
        rows = conn.execute("""
            SELECT template_id, template_text, COUNT(*) as uses,
                   SUM(CASE WHEN got_reply = 1 THEN 1 ELSE 0 END) as replies,
                   ROUND(CAST(SUM(CASE WHEN got_reply = 1 THEN 1 ELSE 0 END) AS FLOAT) / COUNT(*) * 100, 1) as reply_rate
            FROM dms_sent WHERE created_at > ? AND template_id IS NOT NULL
            GROUP BY template_id HAVING uses >= 5
            ORDER BY reply_rate DESC
        """, (cutoff,)).fetchall()

        if rows:
            performers["top_dms"] = [dict(r) for r in rows[:3]]
            performers["bottom_dms"] = [dict(r) for r in rows[-3:]]

    except sqlite3.OperationalError:
        log.warning("Performance tables not populated yet")
    finally:
        conn.close()

    return performers


def generate_improvement_report(metrics: dict, performers: dict) -> str:
    """Generate a markdown improvement report."""
    now = datetime.now().strftime("%Y-%m-%d")
    report = f"""
## Weekly Improvement Report — {now}

### Metrics Summary
- Posts published: {metrics['posts']['total']}
- Comments sent: {metrics['comments']['total_sent']} (reply rate: {metrics['comments']['reply_rate']}%)
- DMs sent: {metrics['dms']['total_sent']} (reply rate: {metrics['dms']['reply_rate']}%)
- New leads: {metrics['leads']['total_new']}
- Calls booked: {metrics['leads']['calls_booked']}

### Top Performers
"""
    if performers["top_comments"]:
        report += "\n**Best Comments:**\n"
        for c in performers["top_comments"]:
            report += f"- [{c.get('reply_rate', 0)}% reply rate, {c.get('uses', 0)} uses] {c.get('template_text', '')[:80]}...\n"

    if performers["top_dms"]:
        report += "\n**Best DM Openers:**\n"
        for d in performers["top_dms"]:
            report += f"- [{d.get('reply_rate', 0)}% reply rate, {d.get('uses', 0)} uses] {d.get('template_text', '')[:80]}...\n"

    if performers["bottom_comments"]:
        report += "\n### Underperformers (Candidates for Retirement)\n"
        for c in performers["bottom_comments"]:
            report += f"- [{c.get('reply_rate', 0)}% reply rate] {c.get('template_text', '')[:80]}...\n"

    report += "\n---\n"
    return report


def log_improvement(report: str):
    """Append improvement report to the log file."""
    IMPROVEMENT_LOG.parent.mkdir(parents=True, exist_ok=True)
    with open(IMPROVEMENT_LOG, "a") as f:
        f.write(report)
    log.info(f"Improvement report logged to {IMPROVEMENT_LOG}")


def run_weekly_review():
    """Execute the full weekly improvement cycle."""
    log.info("Starting weekly improvement review...")

    # 1. Pull metrics
    metrics = get_weekly_metrics(days=7)
    log.info(f"Metrics: {metrics['posts']['total']} posts, {metrics['comments']['total_sent']} comments, {metrics['dms']['total_sent']} DMs")

    # 2. Identify performers
    performers = identify_top_performers(metrics)

    # 3. Generate report
    report = generate_improvement_report(metrics, performers)

    # 4. Log it
    log_improvement(report)

    # 5. TODO: Auto-generate new template variants from top performers
    # This would use Claude API to create variations of winning templates
    # For now, the report surfaces what's working so you can manually iterate

    log.info("Weekly improvement review complete")
    return {"metrics": metrics, "performers": performers, "report": report}


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    result = run_weekly_review()
    print(result["report"])
