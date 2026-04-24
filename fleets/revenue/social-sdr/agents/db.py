"""
Social SDR Database Layer
SQLite database for tracking all social engagement activity.
"""

import sqlite3
import json
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional
from config import DB_PATH, LIMITS


def get_connection(db_path: Path = DB_PATH) -> sqlite3.Connection:
    """Get a SQLite connection with row factory."""
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def init_db(db_path: Path = DB_PATH):
    """Create all tables if they don't exist."""
    conn = get_connection(db_path)
    cursor = conn.cursor()

    cursor.executescript("""
        -- Platform accounts being managed
        CREATE TABLE IF NOT EXISTS platforms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            platform TEXT NOT NULL,          -- 'facebook' or 'instagram'
            account_name TEXT NOT NULL,
            account_url TEXT,
            active INTEGER DEFAULT 1,
            created_at TEXT DEFAULT (datetime('now')),
            UNIQUE(platform, account_name)
        );

        -- Facebook groups and Instagram hashtags/accounts we target
        CREATE TABLE IF NOT EXISTS groups (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            platform TEXT NOT NULL,
            group_name TEXT NOT NULL,
            group_url TEXT NOT NULL,
            industry TEXT,
            member_count INTEGER,
            engagement_score REAL DEFAULT 0.0,
            joined INTEGER DEFAULT 0,
            last_engaged TEXT,
            created_at TEXT DEFAULT (datetime('now')),
            UNIQUE(platform, group_url)
        );

        -- Posts we've made or engaged with
        CREATE TABLE IF NOT EXISTS posts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            platform TEXT NOT NULL,
            group_id INTEGER,
            post_url TEXT,
            post_type TEXT,                  -- 'our_post', 'engaged_post'
            post_content TEXT,
            author_name TEXT,
            author_url TEXT,
            likes_count INTEGER DEFAULT 0,
            comments_count INTEGER DEFAULT 0,
            engagement_score REAL DEFAULT 0.0,
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (group_id) REFERENCES groups(id)
        );

        -- Comments we've made
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            platform TEXT NOT NULL,
            post_id INTEGER,
            group_id INTEGER,
            comment_text TEXT NOT NULL,
            author_name TEXT,                -- person we replied to
            is_reply INTEGER DEFAULT 0,      -- 1 if reply to a comment
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (post_id) REFERENCES posts(id),
            FOREIGN KEY (group_id) REFERENCES groups(id)
        );

        -- Friend requests sent (Facebook)
        CREATE TABLE IF NOT EXISTS friend_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            platform TEXT DEFAULT 'facebook',
            target_name TEXT NOT NULL,
            target_url TEXT,
            source TEXT,                     -- where we found them (group, post)
            status TEXT DEFAULT 'sent',      -- 'sent', 'accepted', 'declined', 'cancelled'
            sent_at TEXT DEFAULT (datetime('now')),
            accepted_at TEXT,
            dm_sent INTEGER DEFAULT 0
        );

        -- Follows (Instagram)
        CREATE TABLE IF NOT EXISTS follows (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            platform TEXT DEFAULT 'instagram',
            target_name TEXT NOT NULL,
            target_url TEXT,
            source TEXT,
            followed_at TEXT DEFAULT (datetime('now')),
            followed_back INTEGER DEFAULT 0,
            unfollowed_at TEXT,
            status TEXT DEFAULT 'following'  -- 'following', 'unfollowed', 'mutual'
        );

        -- Direct messages sent
        CREATE TABLE IF NOT EXISTS dms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            platform TEXT NOT NULL,
            target_name TEXT NOT NULL,
            target_url TEXT,
            message_text TEXT NOT NULL,
            dm_type TEXT,                    -- 'opener', 'rapport', 'qualify', 'cta'
            conversation_id INTEGER,
            sent_at TEXT DEFAULT (datetime('now')),
            got_reply INTEGER DEFAULT 0,
            reply_text TEXT,
            reply_at TEXT
        );

        -- DM conversation threads
        CREATE TABLE IF NOT EXISTS dm_conversations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            platform TEXT NOT NULL,
            target_name TEXT NOT NULL,
            target_url TEXT,
            stage TEXT DEFAULT 'opener',     -- 'opener', 'rapport', 'qualify', 'cta', 'booked', 'dead'
            messages_sent INTEGER DEFAULT 0,
            messages_received INTEGER DEFAULT 0,
            started_at TEXT DEFAULT (datetime('now')),
            last_message_at TEXT,
            notes TEXT
        );

        -- Engagement metrics (aggregated daily)
        CREATE TABLE IF NOT EXISTS engagement_metrics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            platform TEXT NOT NULL,
            metric_type TEXT NOT NULL,        -- 'comments_made', 'likes_given', 'dms_sent', etc.
            count INTEGER DEFAULT 0,
            details TEXT,                     -- JSON blob for extra data
            UNIQUE(date, platform, metric_type)
        );

        -- Daily action counts (for hard-stop enforcement)
        CREATE TABLE IF NOT EXISTS daily_counts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            platform TEXT NOT NULL,
            action_type TEXT NOT NULL,        -- 'friend_request', 'dm', 'follow', 'comment', 'post', 'like'
            count INTEGER DEFAULT 0,
            UNIQUE(date, platform, action_type)
        );
    """)

    conn.commit()
    conn.close()


# =========================================================================
# DAILY COUNT TRACKING WITH HARD STOPS
# =========================================================================

def _today() -> str:
    return datetime.now().strftime("%Y-%m-%d")


def get_daily_count(platform: str, action_type: str, db_path: Path = DB_PATH) -> int:
    """Get the current count for a specific action today."""
    conn = get_connection(db_path)
    row = conn.execute(
        "SELECT count FROM daily_counts WHERE date=? AND platform=? AND action_type=?",
        (_today(), platform, action_type),
    ).fetchone()
    conn.close()
    return row["count"] if row else 0


def increment_daily_count(platform: str, action_type: str, db_path: Path = DB_PATH) -> int:
    """Increment the daily count and return the new value."""
    conn = get_connection(db_path)
    conn.execute("""
        INSERT INTO daily_counts (date, platform, action_type, count)
        VALUES (?, ?, ?, 1)
        ON CONFLICT(date, platform, action_type)
        DO UPDATE SET count = count + 1
    """, (_today(), platform, action_type))
    conn.commit()
    row = conn.execute(
        "SELECT count FROM daily_counts WHERE date=? AND platform=? AND action_type=?",
        (_today(), platform, action_type),
    ).fetchone()
    conn.close()
    return row["count"]


def can_send_friend_request(db_path: Path = DB_PATH) -> bool:
    """Check if we can send another Facebook friend request today."""
    current = get_daily_count("facebook", "friend_request", db_path)
    return current < LIMITS["facebook"]["friend_requests_per_day"]


def can_send_dm(platform: str, db_path: Path = DB_PATH) -> bool:
    """Check if we can send another DM today on the given platform."""
    current = get_daily_count(platform, "dm", db_path)
    return current < LIMITS[platform]["dms_per_day"]


def can_follow(db_path: Path = DB_PATH) -> bool:
    """Check if we can follow another Instagram account today."""
    current = get_daily_count("instagram", "follow", db_path)
    return current < LIMITS["instagram"]["follows_per_day"]


def can_comment(platform: str, db_path: Path = DB_PATH) -> bool:
    """Check if we can post another comment today."""
    if platform == "instagram":
        current = get_daily_count("instagram", "comment", db_path)
        return current < LIMITS["instagram"]["comments_per_day"]
    # Facebook: per-group limit handled in the engager
    return True


def can_post_in_group(group_id: int, db_path: Path = DB_PATH) -> bool:
    """Check if we've already posted in this Facebook group today."""
    conn = get_connection(db_path)
    row = conn.execute("""
        SELECT COUNT(*) as cnt FROM posts
        WHERE group_id=? AND post_type='our_post'
        AND date(created_at) = date('now')
    """, (group_id,)).fetchone()
    conn.close()
    return row["cnt"] < LIMITS["facebook"]["posts_per_group_per_day"]


def get_group_comment_count_today(group_id: int, db_path: Path = DB_PATH) -> int:
    """Get how many comments we've made in a specific group today."""
    conn = get_connection(db_path)
    row = conn.execute("""
        SELECT COUNT(*) as cnt FROM comments
        WHERE group_id=? AND date(created_at) = date('now')
    """, (group_id,)).fetchone()
    conn.close()
    return row["cnt"]


# =========================================================================
# LOGGING ACTIONS
# =========================================================================

def log_action(platform: str, action_type: str, details: dict, db_path: Path = DB_PATH):
    """Log an action and increment the daily count."""
    increment_daily_count(platform, action_type, db_path)

    conn = get_connection(db_path)
    conn.execute("""
        INSERT INTO engagement_metrics (date, platform, metric_type, count, details)
        VALUES (?, ?, ?, 1, ?)
        ON CONFLICT(date, platform, metric_type)
        DO UPDATE SET count = count + 1, details = ?
    """, (_today(), platform, action_type, json.dumps(details), json.dumps(details)))
    conn.commit()
    conn.close()


def log_comment(platform: str, post_id: Optional[int], group_id: Optional[int],
                comment_text: str, author_name: str = "", is_reply: bool = False,
                db_path: Path = DB_PATH) -> int:
    """Log a comment and return its ID."""
    conn = get_connection(db_path)
    cursor = conn.execute("""
        INSERT INTO comments (platform, post_id, group_id, comment_text, author_name, is_reply)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (platform, post_id, group_id, comment_text, author_name, 1 if is_reply else 0))
    comment_id = cursor.lastrowid
    conn.commit()
    conn.close()
    increment_daily_count(platform, "comment", db_path)
    return comment_id


def log_friend_request(target_name: str, target_url: str = "", source: str = "",
                       db_path: Path = DB_PATH) -> int:
    """Log a friend request and return its ID."""
    conn = get_connection(db_path)
    cursor = conn.execute("""
        INSERT INTO friend_requests (target_name, target_url, source)
        VALUES (?, ?, ?)
    """, (target_name, target_url, source))
    req_id = cursor.lastrowid
    conn.commit()
    conn.close()
    increment_daily_count("facebook", "friend_request", db_path)
    return req_id


def log_follow(target_name: str, target_url: str = "", source: str = "",
               db_path: Path = DB_PATH) -> int:
    """Log an Instagram follow and return its ID."""
    conn = get_connection(db_path)
    cursor = conn.execute("""
        INSERT INTO follows (target_name, target_url, source)
        VALUES (?, ?, ?)
    """, (target_name, target_url, source))
    follow_id = cursor.lastrowid
    conn.commit()
    conn.close()
    increment_daily_count("instagram", "follow", db_path)
    return follow_id


def log_dm(platform: str, target_name: str, message_text: str, dm_type: str = "opener",
           target_url: str = "", conversation_id: Optional[int] = None,
           db_path: Path = DB_PATH) -> int:
    """Log a DM and return its ID."""
    conn = get_connection(db_path)
    cursor = conn.execute("""
        INSERT INTO dms (platform, target_name, target_url, message_text, dm_type, conversation_id)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (platform, target_name, target_url, message_text, dm_type, conversation_id))
    dm_id = cursor.lastrowid
    conn.commit()
    conn.close()
    increment_daily_count(platform, "dm", db_path)
    return dm_id


def log_post(platform: str, group_id: Optional[int], post_content: str,
             post_type: str = "our_post", post_url: str = "",
             db_path: Path = DB_PATH) -> int:
    """Log a post and return its ID."""
    conn = get_connection(db_path)
    cursor = conn.execute("""
        INSERT INTO posts (platform, group_id, post_url, post_type, post_content)
        VALUES (?, ?, ?, ?, ?)
    """, (platform, group_id, post_url, post_type, post_content))
    post_id = cursor.lastrowid
    conn.commit()
    conn.close()
    increment_daily_count(platform, "post", db_path)
    return post_id


def add_group(platform: str, group_name: str, group_url: str, industry: str = "",
              member_count: int = 0, db_path: Path = DB_PATH) -> int:
    """Add or update a group and return its ID."""
    conn = get_connection(db_path)
    conn.execute("""
        INSERT INTO groups (platform, group_name, group_url, industry, member_count)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(platform, group_url)
        DO UPDATE SET member_count=excluded.member_count, industry=excluded.industry
    """, (platform, group_name, group_url, industry, member_count))
    conn.commit()
    row = conn.execute(
        "SELECT id FROM groups WHERE platform=? AND group_url=?",
        (platform, group_url),
    ).fetchone()
    conn.close()
    return row["id"]


def update_group_engagement(group_id: int, score_delta: float = 1.0,
                            db_path: Path = DB_PATH):
    """Bump a group's engagement score and last-engaged timestamp."""
    conn = get_connection(db_path)
    conn.execute("""
        UPDATE groups
        SET engagement_score = engagement_score + ?,
            last_engaged = datetime('now')
        WHERE id = ?
    """, (score_delta, group_id))
    conn.commit()
    conn.close()


def get_or_create_conversation(platform: str, target_name: str, target_url: str = "",
                               db_path: Path = DB_PATH) -> int:
    """Get or create a DM conversation and return its ID."""
    conn = get_connection(db_path)
    row = conn.execute(
        "SELECT id FROM dm_conversations WHERE platform=? AND target_name=?",
        (platform, target_name),
    ).fetchone()
    if row:
        conv_id = row["id"]
    else:
        cursor = conn.execute("""
            INSERT INTO dm_conversations (platform, target_name, target_url)
            VALUES (?, ?, ?)
        """, (platform, target_name, target_url))
        conv_id = cursor.lastrowid
        conn.commit()
    conn.close()
    return conv_id


def advance_conversation_stage(conversation_id: int, new_stage: str,
                               db_path: Path = DB_PATH):
    """Move a conversation to the next stage."""
    conn = get_connection(db_path)
    conn.execute("""
        UPDATE dm_conversations
        SET stage = ?, last_message_at = datetime('now'), messages_sent = messages_sent + 1
        WHERE id = ?
    """, (new_stage, conversation_id))
    conn.commit()
    conn.close()


# =========================================================================
# REPORTING
# =========================================================================

def get_daily_stats(db_path: Path = DB_PATH) -> dict:
    """Get all daily counts for today."""
    conn = get_connection(db_path)
    rows = conn.execute(
        "SELECT platform, action_type, count FROM daily_counts WHERE date=?",
        (_today(),),
    ).fetchall()
    conn.close()

    stats = {}
    for row in rows:
        key = f"{row['platform']}_{row['action_type']}"
        stats[key] = row["count"]
    return stats


def get_hot_groups(limit: int = 10, db_path: Path = DB_PATH) -> list:
    """Get the top groups by engagement score."""
    conn = get_connection(db_path)
    rows = conn.execute("""
        SELECT group_name, group_url, platform, industry,
               engagement_score, member_count, last_engaged
        FROM groups
        ORDER BY engagement_score DESC
        LIMIT ?
    """, (limit,)).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_pending_unfollows(db_path: Path = DB_PATH) -> list:
    """Get Instagram follows that should be unfollowed (older than 7 days, not mutual)."""
    cutoff = (datetime.now() - timedelta(days=LIMITS["instagram"]["unfollow_after_days"])).isoformat()
    conn = get_connection(db_path)
    rows = conn.execute("""
        SELECT id, target_name, target_url, followed_at
        FROM follows
        WHERE status='following' AND followed_back=0
        AND followed_at < ?
    """, (cutoff,)).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def mark_unfollowed(follow_id: int, db_path: Path = DB_PATH):
    """Mark a follow as unfollowed."""
    conn = get_connection(db_path)
    conn.execute("""
        UPDATE follows SET status='unfollowed', unfollowed_at=datetime('now')
        WHERE id=?
    """, (follow_id,))
    conn.commit()
    conn.close()


def get_accepted_friend_requests_without_dm(db_path: Path = DB_PATH) -> list:
    """Get accepted friend requests where we haven't sent a DM yet."""
    conn = get_connection(db_path)
    rows = conn.execute("""
        SELECT id, target_name, target_url, source
        FROM friend_requests
        WHERE status='accepted' AND dm_sent=0
    """).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def mark_friend_request_dm_sent(request_id: int, db_path: Path = DB_PATH):
    """Mark that we've sent a DM after a friend request was accepted."""
    conn = get_connection(db_path)
    conn.execute("UPDATE friend_requests SET dm_sent=1 WHERE id=?", (request_id,))
    conn.commit()
    conn.close()


def get_our_recent_posts(platform: str, days: int = 3, db_path: Path = DB_PATH) -> list:
    """Get our recent posts to check for new comments."""
    cutoff = (datetime.now() - timedelta(days=days)).isoformat()
    conn = get_connection(db_path)
    rows = conn.execute("""
        SELECT id, platform, group_id, post_url, post_content, created_at
        FROM posts
        WHERE platform=? AND post_type='our_post' AND created_at > ?
        ORDER BY created_at DESC
    """, (platform, cutoff)).fetchall()
    conn.close()
    return [dict(r) for r in rows]


# Initialize DB on import
init_db()
