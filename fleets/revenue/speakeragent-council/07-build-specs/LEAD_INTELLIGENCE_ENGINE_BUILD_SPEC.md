# Lead Intelligence Engine — Full Build Specification

> **Purpose**: This document is a complete, copy-paste-ready specification for building a LinkedIn Lead Generation Pipeline from scratch. Hand this to Claude Code on any machine, answer the setup questions, and the system will be built automatically.
>
> **Architecture**: 6-module pipeline that discovers LinkedIn influencers, monitors their posts, scrapes engagers, enriches profiles with verified emails, syncs to Google Sheets, and runs multi-channel outreach.
>
> **Expected output**: 100-200 qualified leads/day with verified emails, tracked in Google Sheets, with automated cold email + LinkedIn outreach.

---

## PHASE 0: INTERACTIVE SETUP — ASK THESE QUESTIONS FIRST

Before writing any code, collect ALL of the following from the user. Do not proceed until every required field is answered.

### Required API Keys

```
1. APIFY_API_TOKEN — Get from https://console.apify.com/account/integrations
   (Powers all LinkedIn scraping — posts, profiles, comments, email verification)

2. ANYMAIL_FINDER_API_KEY — Get from https://anymailfinder.com/dashboard
   (Primary email finding service — $0.10/found email, free for not-found)

3. RTRVR_API_KEY — Get from https://rtrvr.ai/dashboard
   (AI agent fallback for email finding — $0.30/task, used only for score-3 leads)
```

### Optional API Keys (enable when ready)

```
4. FIRECRAWL_API_KEY — Get from https://firecrawl.dev/dashboard
   (AI website email extraction — handles JS/Cloudflare sites)

5. AIRTOP_API_KEY — Get from https://portal.airtop.ai
   (LinkedIn browser automation for connect requests + DMs — $0.10/session)

6. AGENT_MAIL_API_KEY — Get from https://agentmail.to/dashboard
   (Cold email sending service — creates disposable inboxes)

7. PHANTOM_BUSTER_API_KEY — (fallback DM service, optional)
```

### Google Sheets Setup

```
8. GOOGLE_SPREADSHEET_ID — The user must:
   a) Create a Google Cloud project at https://console.cloud.google.com
   b) Enable the Google Sheets API and Google Drive API
   c) Create a Service Account and download the JSON key file
   d) Save the JSON key as credentials/service_account.json
   e) Create a Google Sheet manually (name it "Lead Intelligence Engine")
   f) Share the sheet with the service account email as Editor
   g) Copy the spreadsheet ID from the URL (the long string between /d/ and /edit)

   The service account email will look like: name@project.iam.gserviceaccount.com
```

### Server Setup

```
9. SERVER_IP — IP address of the deployment server (Ubuntu/Debian VPS)
   (Recommended: DigitalOcean $6/mo droplet, 1 CPU, 1GB RAM)

10. SERVER_USER — SSH user (default: root)
```

### Campaign Customization

```
11. TARGET_KEYWORDS — Comma-separated keywords to monitor on LinkedIn
    Example: "AI automation,GPT,ChatGPT,n8n,Make,Zapier,lead generation,sales automation"

12. LINKEDIN_SEED_PROFILES — Comma-separated LinkedIn profile URLs of influencers to track
    Example: "https://www.linkedin.com/in/johndoe,https://www.linkedin.com/in/janedoe"

13. DISCOVERY_QUERIES — Search queries for finding new influencers (list of 5-10)
    Example: ["AI automation", "GPT business automation", "AI lead generation"]

14. OUTREACH_CONTEXT — What does the user's business do? (used for email/DM personalization)
    Example: "I build AI-powered automation tools for sales teams"
```

### Budget Limits

```
15. DAILY_ENRICHMENT_BUDGET — Max daily spend on enrichment APIs (default: $15.00)
16. DAILY_EMAIL_LIMIT — Max cold emails per day (default: 50)
17. DAILY_CONNECT_LIMIT — Max LinkedIn connects per day (default: 25)
18. DAILY_DM_LIMIT — Max LinkedIn DMs per day (default: 10)
19. DAILY_OUTREACH_BUDGET — Max daily spend on outreach (default: $5.00)
```

---

## PHASE 1: PROJECT STRUCTURE

Create this exact directory structure:

```
lead-intelligence-engine/
├── config.py
├── database.py
├── requirements.txt
├── .env
├── credentials/
│   └── service_account.json      # Google service account key (user provides)
├── data/
│   └── leads.db                  # SQLite database (auto-created)
├── exports/                       # Legacy export dir
├── logs/                          # Auto-created log files
├── modules/
│   ├── __init__.py
│   ├── influencer_tracker.py     # Module 1: Discover LinkedIn influencers
│   ├── post_monitor.py           # Module 2: Monitor LinkedIn posts
│   ├── commenter_scraper.py      # Module 3: Scrape post engagers
│   ├── enrichment_engine.py      # Module 4: Profile enrichment + email finding
│   ├── google_sheets_sync.py     # Module 5: Google Sheets sync
│   └── outreach_engine.py        # Module 6: Email + LinkedIn outreach
├── scripts/
│   ├── __init__.py
│   ├── run_discovery.py          # Runner for Module 1
│   ├── run_monitor.py            # Runner for Module 2
│   ├── run_scraper.py            # Runner for Module 3
│   ├── run_enrichment.py         # Runner for Module 4
│   ├── run_export.py             # Runner for Module 5
│   ├── run_outreach.py           # Runner for Module 6
│   └── run_sheets_sync.py        # Alternate runner for Module 5
└── utils/
    ├── __init__.py
    ├── keyword_matcher.py        # Keyword matching + signal scoring
    ├── linkedin_helpers.py       # LinkedIn URL normalization + Apify parsing
    ├── logger.py                 # Per-module logging setup
    └── rate_limiter.py           # Rate limiting for scraping + outreach
```

---

## PHASE 2: DEPENDENCIES

### requirements.txt

```
python-dotenv>=1.0.0
apify-client>=1.6.0
requests>=2.31.0
gspread>=6.0.0
google-auth>=2.23.0
```

### Server Setup Commands

```bash
# On server (Ubuntu/Debian)
apt update && apt install -y python3 python3-pip python3-venv
mkdir -p /opt/lead-intelligence-engine
cd /opt/lead-intelligence-engine
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

---

## PHASE 3: CONFIGURATION FILES

### .env Template

Replace all placeholder values with answers from Phase 0.

```env
# === Database ===
DATABASE_PATH=data/leads.db

# === Rate Limiting ===
REQUEST_DELAY_MIN=2
REQUEST_DELAY_MAX=5
DAILY_SCRAPE_CAP_LINKEDIN_POSTS=300
DAILY_SCRAPE_CAP_LINKEDIN_ENGAGERS=200

# === Enrichment Budget ===
DAILY_ENRICHMENT_BUDGET={{DAILY_ENRICHMENT_BUDGET}}
ENRICHMENT_COST_PER_CALL=0.05

# === Apify ===
APIFY_API_TOKEN={{APIFY_API_TOKEN}}

# === Email Finding APIs ===
ANYMAIL_FINDER_API_KEY={{ANYMAIL_FINDER_API_KEY}}
FIRECRAWL_API_KEY={{FIRECRAWL_API_KEY}}
RTRVR_API_KEY={{RTRVR_API_KEY}}

# === Outreach APIs ===
AIRTOP_API_KEY={{AIRTOP_API_KEY}}
AGENT_MAIL_API_KEY={{AGENT_MAIL_API_KEY}}
PHANTOM_BUSTER_API_KEY={{PHANTOM_BUSTER_API_KEY}}

# === Outreach Limits ===
DAILY_EMAIL_LIMIT={{DAILY_EMAIL_LIMIT}}
DAILY_CONNECT_LIMIT={{DAILY_CONNECT_LIMIT}}
DAILY_DM_LIMIT={{DAILY_DM_LIMIT}}
DAILY_OUTREACH_BUDGET={{DAILY_OUTREACH_BUDGET}}

# === Cost per API call ===
ANYMAIL_FINDER_COST_PER_FOUND=0.10
RTRVR_COST_PER_TASK=0.30
AIRTOP_COST_PER_SESSION=0.10

# === Webhook (optional) ===
WEBHOOK_URL=

# === Export ===
EXPORT_DIR=exports
LOG_DIR=logs

# === Target Keywords ===
TARGET_KEYWORDS={{TARGET_KEYWORDS}}

# === LinkedIn Seed Profiles ===
LINKEDIN_SEED_PROFILES={{LINKEDIN_SEED_PROFILES}}

# === Google Sheets ===
GOOGLE_SHEETS_CREDENTIALS_FILE=credentials/service_account.json
GOOGLE_SPREADSHEET_NAME=Lead Intelligence Engine
GOOGLE_SPREADSHEET_ID={{GOOGLE_SPREADSHEET_ID}}
```

---

## PHASE 4: CORE FILES — BUILD THESE IN ORDER

### File 1: config.py — Central Configuration Loader

This file reads all settings from `.env` and provides typed access. It also defines the Apify actor IDs used by every module.

**Critical Apify Actor IDs** (these are the exact actors that work without cookies/login):

| Actor | Purpose | Input Format |
|-------|---------|-------------|
| `harvestapi/linkedin-post-search` | Search posts by keyword | `{"searchQueries": [...], "maxPosts": N, "sortBy": "date", "postedLimit": "week"}` |
| `harvestapi/linkedin-profile-posts` | Get posts from a profile | `{"profileUrls": [...], "maxPosts": N}` |
| `datadoping/linkedin-post-comments-scraper` | Get comments on a post | `{"posts": [url], "maxComments": N}` |
| `dev_fusion/linkedin-profile-scraper` | Scrape profile data | `{"profileUrls": [url]}` |
| `vdrmota/contact-info-scraper` | Crawl website for emails | `{"startUrls": [{"url": url}], "maxRequests": 10}` |
| `louisdeconinck/email-validator` | Email verification (source 1) | `{"emails": [email]}` |
| `fatihtahta/email-verifier-free-to-use` | Email verification (source 2) | `{"emails": [email]}` |

**Important notes on Apify actors**:
- The comments actor (`datadoping/linkedin-post-comments-scraper`) expects the key `"posts"` NOT `"postUrls"` — this is a critical detail
- Comment response format: `item["author"]["profile_url"]` (NOT `linkedinUrl`), `item["author"]["name"]`, `item["author"]["headline"]`, `item["text"]`
- Profile scraper input uses `"profileUrls"` (plural, array)
- Post search uses `"searchQueries"` (plural, array)
- None of these actors require LinkedIn cookies or login credentials

---

### File 2: database.py — SQLite Database Layer

**5 tables**:

1. **influencers** — LinkedIn profiles that post about target keywords
   - `linkedin_url` (UNIQUE), `name`, `headline`, `follower_count`, `engagement_avg`, `niche_tags`, `active`

2. **posts** — LinkedIn posts discovered via keyword search or influencer monitoring
   - `post_url` (UNIQUE), `post_urn`, `author_name`, `author_url`, `content_snippet`, `like_count`, `comment_count`, `keyword_flagged`, `scraped`

3. **raw_leads** — People who engaged with posts (commenters/likers)
   - `linkedin_profile_url`, `display_name`, `headline`, `engagement_type`, `comment_text`, `signal_score`, `enriched`
   - UNIQUE on (linkedin_profile_url, post_id)

4. **qualified_leads** — Enriched leads with profile data + optional verified email
   - `full_name`, `email`, `email_verified`, `company`, `title`, `linkedin_url`, `signal_score`, `outreach_status`, `sheets_synced`

5. **outreach_log** — Track all outreach attempts per lead per channel
   - `channel` (email/linkedin_connect/linkedin_dm), `status`, `message_id`, `sent_at`
   - UNIQUE on (qualified_lead_id, channel)

**Key database helpers to implement**:
- `add_influencer()`, `get_active_influencers()`, `update_last_checked()`
- `add_post()`, `get_unscraped_posts()`, `mark_post_scraped()`, `get_recent_posts()`
- `add_raw_lead()` with dedup + score update on conflict
- `get_leads_for_enrichment()`, `mark_lead_enriched()`, `get_engagement_count()`
- `add_qualified_lead()`, `is_duplicate_qualified_lead()`, `get_unsynced_qualified_leads()`, `mark_leads_sheets_synced()`
- `add_outreach_log()`, `get_leads_for_outreach()`, `mark_lead_contacted()`

**Signal scoring** (stored in raw_leads.signal_score):
- **Score 1**: Engaged on relevant post (liked/commented, no keyword match in comment)
- **Score 2**: Comment contains target keyword match
- **Score 3**: Keyword match + repeat engagement (seen on 2+ different posts)

---

### File 3: utils/keyword_matcher.py — Signal Scoring

Uses regex word-boundary matching against TARGET_KEYWORDS from config. Functions:
- `has_keyword_match(text)` — quick boolean check
- `count_keyword_matches(text)` — count distinct keyword hits
- `calculate_signal_score(comment_text, repeat_count)` — returns 1/2/3

---

### File 4: utils/linkedin_helpers.py — LinkedIn URL Normalization

Canonical form: `https://www.linkedin.com/in/username` (no trailing slash, no query params, always https://www.)

Functions:
- `normalize_linkedin_url(url)` — normalize profile URLs
- `normalize_linkedin_post_url(url)` — normalize post URLs
- `extract_username_from_url(url)` — extract username slug
- `extract_author_info(item)` — parse Apify post result for author data
- `extract_engager_info(item)` — parse Apify comment result for commenter data
- `get_engagement_counts(item)` — extract likes/comments from post item

---

### File 5: utils/rate_limiter.py — Rate Limiting

In-memory daily counters (reset on process restart, fine for cron jobs).
- `check_cap(platform)` / `increment_count(platform)` — for scraping
- `check_outreach_cap(channel)` / `increment_outreach(channel)` — for outreach
- `random_delay()` — sleep 2-5 seconds between API calls

---

### File 6: utils/logger.py — Logging

Each module gets its own dated log file in `logs/` + console output.
Format: `2025-03-12 10:30:00 | module_name | INFO | message`

---

### File 7: modules/influencer_tracker.py — MODULE 1: Influencer Discovery

**What it does**: Searches LinkedIn posts by keyword, extracts post authors as influencer candidates.

**How it works**:
1. If no active influencers exist, seed from `LINKEDIN_SEED_PROFILES` config
2. For each discovery query (10 queries like "AI automation", "GPT business automation"):
   - Call `harvestapi/linkedin-post-search` with `searchQueries=[query]`, `maxPosts=25`, `sortBy=date`, `postedLimit=week`
   - Extract `item["author"]["linkedinUrl"]`, `item["author"]["name"]`, `item["author"]["followerCount"]`
   - Normalize the LinkedIn URL
   - Add to influencers table (dedup by linkedin_url)
3. Tag each influencer with niche tags extracted from post text

**Entry point**: `run_discovery()` — returns count of new influencers added

---

### File 8: modules/post_monitor.py — MODULE 2: Post Monitor

**What it does**: Finds new LinkedIn posts via two strategies.

**Strategy 1 — Keyword Search**:
- For each of 6 monitor queries, call `harvestapi/linkedin-post-search`
- Only store posts with engagement >= 5 (likes + comments)
- Flag posts containing target keywords

**Strategy 2 — Influencer Monitoring**:
- For each active influencer, call `harvestapi/linkedin-profile-posts` with `profileUrls=[url]`, `maxPosts=20`
- Skip posts older than `last_checked` timestamp
- Update `last_checked` after processing

**Post storage**: Dedup by post_url, extract post_urn (from URN field or URL activity ID pattern `activity-(\d+)`)

**Entry point**: `run_post_monitor()` — returns count of new posts

---

### File 9: modules/commenter_scraper.py — MODULE 3: Engager Scraper

**What it does**: For each unscraped post, scrapes commenters and stores them as raw leads.

**How it works**:
1. Get all unscraped posts (keyword-flagged first)
2. For each post, call `datadoping/linkedin-post-comments-scraper` with `{"posts": [post_url], "maxComments": 100}`
3. Parse response: `item["author"]["profile_url"]`, `item["author"]["name"]`, `item["author"]["headline"]`, `item["text"]`
4. Calculate signal score using keyword_matcher
5. Store as raw_lead with dedup on (linkedin_profile_url, post_id)
6. Mark post as scraped

**Entry point**: `run_commenter_scraper()` — returns count of raw leads

---

### File 10: modules/enrichment_engine.py — MODULE 4: Enrichment

**What it does**: Takes raw leads and enriches with profile data + verified email.

**Step 1 — LinkedIn Profile Scrape** (FREE):
- Call `dev_fusion/linkedin-profile-scraper` with `{"profileUrls": [url]}`
- Extract: full_name, company, title, bio, website
- Filter out social media URLs from website field (twitter, instagram, github, etc.)

**Step 2 — 4-Tier Email Finding Cascade**:
1. **Anymail Finder** — `POST https://api.anymailfinder.com/v5.1/find-email/person` with `{full_name, domain, company_name}`. Header: `Authorization: API_KEY`. Costs $0.10/found, free for not-found.
2. **Firecrawl** — `POST https://api.firecrawl.dev/v2/extract` with AI schema extraction. Uses website URL.
3. **Apify Contact Scraper** — `vdrmota/contact-info-scraper` crawls website for emails.
4. **Rtrvr.ai** — `POST https://api.rtrvr.ai/scrape` AI agent. Only for score-3 leads ($0.30/task).

**Step 3 — Double Email Verification** (2 of 3 must confirm):
- Source 1: `louisdeconinck/email-validator` — format + DNS check (free)
- Source 2: `fatihtahta/email-verifier-free-to-use` — SMTP + MX check (free)
- Source 3 (fallback): Anymail Finder `/v5.1/verify-email` — 0.2 credits

**Special handling**: Anymail Finder "valid" emails already count as 1 verification source, so only 1 additional Apify check needed.

**Budget guard**: Tracks `_daily_spend` in-memory, stops when `DAILY_ENRICHMENT_BUDGET` hit.

**Blocked email patterns**: Filters out noreply, mailer-daemon, github.com, and other automated addresses before verification.

**Entry point**: `run_enrichment()` — returns count of leads enriched

---

### File 11: modules/google_sheets_sync.py — MODULE 5: Google Sheets Sync

**What it does**: Syncs data to Google Sheets via service account.

**Setup**: Uses `gspread` library with `google.oauth2.service_account.Credentials`.

**IMPORTANT**: Service accounts have 0 GB Drive storage and CANNOT create spreadsheets. The user MUST create the spreadsheet manually from their personal Google account, then share it with the service account email as Editor. Set the spreadsheet ID in `.env`.

**3 tabs**:
1. **Leads** — Full Name, Email, Email Verified, Company, Title, LinkedIn URL, Signal Score, Engagement Type, Post URL, Outreach Status, Created At
2. **Influencers** — Name, LinkedIn URL, Follower Count, Niche Tags, Active, Last Checked, Created At
3. **Posts** — Post URL, Author, Likes, Comments, Keyword Flagged, Scraped, Posted At, Created At

**Dedup**: Checks existing column values before appending (LinkedIn URL for leads/influencers, Post URL for posts).

**Entry point**: `run_google_sheets_sync()` — returns count of rows added

---

### File 12: modules/outreach_engine.py — MODULE 6: Outreach

**What it does**: Multi-channel outreach in priority order.

**Channel 1 — Cold Email via Agent Mail**:
- `POST https://api.agentmail.to/v0/inboxes` to create/list inbox
- `POST https://api.agentmail.to/v0/threads` to send email
- Personalized subject + body based on lead's headline/company
- Header: `Authorization: Bearer API_KEY`

**Channel 2 — LinkedIn Connect via Airtop**:
- Create Airtop session: `POST https://api.airtop.ai/api/v1/sessions`
- Create browser window: `POST .../sessions/{id}/windows` with `{"url": linkedin_url}`
- Click/type via: `POST .../sessions/{id}/windows/{wid}/click` and `.../type`
- Uses natural language element descriptions (e.g., "The 'Connect' button on the LinkedIn profile")
- Personalized 300-char connection note
- $0.10/session, max 25/day

**Channel 3 — LinkedIn DM via Airtop** (score-3 only):
- Same Airtop flow but clicks "Message" button
- Max 10 DMs/day

**Outreach order**: Email all with verified email -> Connect all -> DM score-3 only

**Personalization template variables**: `{first_name}`, `{company}`, `{title}`, `{headline}`

**CUSTOMIZE THE OUTREACH MESSAGES**: Replace the email body and connection note templates in `outreach_engine.py` with copy relevant to the user's business (from OUTREACH_CONTEXT question in Phase 0).

**Entry point**: `run_outreach()` — returns dict with email_sent, connects_sent, dms_sent

---

### Files 13-19: scripts/run_*.py — Runner Scripts

Each runner script follows this pattern:

```python
#!/usr/bin/env python3
"""Runner for Module N."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from utils.logger import setup_logger
from modules.MODULE_NAME import RUN_FUNCTION

log = setup_logger("run_NAME")

def main():
    log.info("=== Starting MODULE ===")
    try:
        result = RUN_FUNCTION()
        log.info(f"=== Complete: {result} ===")
    except Exception as e:
        log.exception(f"Failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
```

Create these runners:
| Script | Module Import | Function |
|--------|--------------|----------|
| `run_discovery.py` | `modules.influencer_tracker` | `run_discovery()` |
| `run_monitor.py` | `modules.post_monitor` | `run_post_monitor()` |
| `run_scraper.py` | `modules.commenter_scraper` | `run_commenter_scraper()` |
| `run_enrichment.py` | `modules.enrichment_engine` | `run_enrichment()` |
| `run_export.py` | `modules.google_sheets_sync` | `run_google_sheets_sync()` |
| `run_outreach.py` | `modules.outreach_engine` | `run_outreach()` |
| `run_sheets_sync.py` | `modules.google_sheets_sync` | `run_google_sheets_sync()` |

---

## PHASE 5: DEPLOYMENT

### Step 1: Upload to Server

```bash
# From local machine
scp -r lead-intelligence-engine/ {{SERVER_USER}}@{{SERVER_IP}}:/opt/lead-intelligence-engine/
```

### Step 2: Install Dependencies

```bash
ssh {{SERVER_USER}}@{{SERVER_IP}}
cd /opt/lead-intelligence-engine
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Step 3: Upload Credentials

```bash
# From local machine — upload the Google service account JSON
scp credentials/service_account.json {{SERVER_USER}}@{{SERVER_IP}}:/opt/lead-intelligence-engine/credentials/
```

### Step 4: Initialize Database

```bash
cd /opt/lead-intelligence-engine
source venv/bin/activate
python3 -c "import database; database.init_db(); print('DB initialized')"
```

### Step 5: Test Each Module

Run modules in order. Each should succeed before moving to the next.

```bash
cd /opt/lead-intelligence-engine
source venv/bin/activate

# Module 1: Should add 10-20 influencers
python3 scripts/run_discovery.py

# Module 2: Should find 15-50 posts
python3 scripts/run_monitor.py

# Module 3: Should create 30-100 raw leads
python3 scripts/run_scraper.py

# Module 4: Should enrich leads + find emails
python3 scripts/run_enrichment.py

# Module 5: Should sync to Google Sheet
python3 scripts/run_export.py

# Module 6: Should send test outreach (only if APIs configured)
python3 scripts/run_outreach.py
```

### Step 6: Verify Results

```bash
python3 -c "
import database
database.init_db()
with database.get_connection() as conn:
    for table in ['influencers', 'posts', 'raw_leads', 'qualified_leads']:
        count = conn.execute(f'SELECT COUNT(*) FROM {table}').fetchone()[0]
        print(f'{table}: {count} rows')
    verified = conn.execute('SELECT COUNT(*) FROM qualified_leads WHERE email_verified = 1').fetchone()[0]
    print(f'Verified emails: {verified}')
"
```

---

## PHASE 6: CRON AUTOMATION

### Crontab (add via `crontab -e`)

```cron
# Lead Intelligence Engine — Daily Pipeline
# All times are server local time

# 6:00 AM — Influencer Discovery (daily)
0 6 * * * cd /opt/lead-intelligence-engine && venv/bin/python3 scripts/run_discovery.py >> logs/cron.log 2>&1

# 7:00 AM — Post Monitor (morning)
0 7 * * * cd /opt/lead-intelligence-engine && venv/bin/python3 scripts/run_monitor.py >> logs/cron.log 2>&1

# 8:30 AM — Engager Scraper (morning)
30 8 * * * cd /opt/lead-intelligence-engine && venv/bin/python3 scripts/run_scraper.py >> logs/cron.log 2>&1

# 10:00 AM — Enrichment (morning)
0 10 * * * cd /opt/lead-intelligence-engine && venv/bin/python3 scripts/run_enrichment.py >> logs/cron.log 2>&1

# 11:00 AM — Outreach (morning, weekdays only)
0 11 * * 1-5 cd /opt/lead-intelligence-engine && venv/bin/python3 scripts/run_outreach.py >> logs/cron.log 2>&1

# 1:00 PM — Post Monitor (afternoon)
0 13 * * * cd /opt/lead-intelligence-engine && venv/bin/python3 scripts/run_monitor.py >> logs/cron.log 2>&1

# 2:30 PM — Engager Scraper (afternoon)
30 14 * * * cd /opt/lead-intelligence-engine && venv/bin/python3 scripts/run_scraper.py >> logs/cron.log 2>&1

# 3:00 PM — Outreach (afternoon, weekdays only)
0 15 * * 1-5 cd /opt/lead-intelligence-engine && venv/bin/python3 scripts/run_outreach.py >> logs/cron.log 2>&1

# 4:00 PM — Enrichment (afternoon)
0 16 * * * cd /opt/lead-intelligence-engine && venv/bin/python3 scripts/run_enrichment.py >> logs/cron.log 2>&1

# 8:00 PM — Enrichment (evening cleanup)
0 20 * * * cd /opt/lead-intelligence-engine && venv/bin/python3 scripts/run_enrichment.py >> logs/cron.log 2>&1

# Every 2 hours (8am-10pm) — Google Sheets Sync
0 8,10,12,14,16,18,20,22 * * * cd /opt/lead-intelligence-engine && venv/bin/python3 scripts/run_export.py >> logs/cron.log 2>&1
```

---

## PHASE 7: PIPELINE DATA FLOW

```
Step 1: Influencer Discovery
   LinkedIn post search by keyword
   ↓ extract post authors
   → influencers table (10-20 new/day)

Step 2: Post Monitor
   Keyword search + influencer profile monitoring
   ↓ filter engagement >= 5
   → posts table (20-50 new/day)

Step 3: Engager Scraper
   For each unscraped post, get commenters
   ↓ score 1/2/3 by keyword match + repeat engagement
   → raw_leads table (50-200 new/day)

Step 4: Enrichment
   LinkedIn profile scrape (name, company, title, website)
   ↓ 4-tier email cascade (Anymail → Firecrawl → Apify → Rtrvr)
   ↓ double verification (2 of 3 independent sources)
   → qualified_leads table (40-150 new/day, ~70% with verified email)

Step 5: Google Sheets Sync
   Push unsynced leads to shared spreadsheet
   → 3 tabs: Leads, Influencers, Posts

Step 6: Outreach
   Email all with verified email → LinkedIn Connect all → DM score-3
   → outreach_log table
```

---

## PHASE 8: COST ESTIMATES

| Service | Cost | Daily Usage | Daily Cost |
|---------|------|------------|------------|
| Apify (scraping) | ~$0.01/run | ~50 runs | ~$0.50 |
| Anymail Finder | $0.10/found | ~50 found | ~$5.00 |
| Rtrvr.ai | $0.30/task | ~5 tasks | ~$1.50 |
| Firecrawl | ~$0.02/extract | ~20 extracts | ~$0.40 |
| Airtop | $0.10/session | ~25 sessions | ~$2.50 |
| Agent Mail | Free tier | ~50 emails | $0.00 |
| DigitalOcean | $6/mo | 24/7 | ~$0.20 |
| **Total** | | | **~$10/day** |

---

## PHASE 9: TROUBLESHOOTING

### Common Issues

1. **Google Sheets "Drive storage quota exceeded" (403)**
   - Service accounts have 0 GB storage. They CANNOT create spreadsheets.
   - Fix: Create the spreadsheet from a personal Google account, share with service account email as Editor, set GOOGLE_SPREADSHEET_ID in .env.

2. **Apify actor returns empty results**
   - Check that APIFY_API_TOKEN is valid
   - Some actors have free tier limits — check usage at console.apify.com
   - Post search returns 0 results = no posts matching keywords this week

3. **Enrichment spending too much**
   - Lower DAILY_ENRICHMENT_BUDGET in .env
   - Anymail Finder charges $0.10/found email (free for not-found)
   - Rtrvr.ai is most expensive at $0.30/task — only used for score-3

4. **No emails found**
   - Most common reason: lead doesn't have a public website
   - Anymail Finder needs either a domain or company name to search
   - Double verification is strict (2 of 3 sources) — some valid emails get rejected

5. **Airtop LinkedIn actions failing**
   - Airtop needs a saved browser profile with LinkedIn logged in
   - Create profile once: login to LinkedIn in Airtop session, save profile as "linkedin-outreach"
   - LinkedIn may show CAPTCHA on first automated login

6. **Rate limiting / daily caps reached**
   - Caps reset on process restart (in-memory counters)
   - Increase caps in .env if needed
   - Default: 300 posts/day, 200 engagers/day, 50 emails/day, 25 connects/day

---

## CONVERSATION SUMMARY

This system was built across multiple Claude Code sessions:

1. **Session 1**: Designed architecture, chose Apify actors, created database schema, built Modules 1-2 (influencer discovery + post monitor)
2. **Session 2**: Built Module 3 (commenter scraper with datadoping actor), Module 4 (enrichment engine with 4-tier email cascade + double verification), deployed to DigitalOcean
3. **Session 3**: Debugged Apify actor input formats (critical: `"posts"` not `"postUrls"` for comments actor, `"profileUrls"` for profile scraper), tested full pipeline end-to-end on server
4. **Session 4**: Built Module 5 (Google Sheets sync), Module 6 (outreach engine with Agent Mail + Airtop), ran enrichment on all leads. Final stats: 20 influencers, 29 posts, 90 raw leads, 89 qualified leads, 64 verified emails. Google Sheets sync blocked by service account storage quota — requires manual spreadsheet creation.

**Key debugging lessons**:
- Always write Python scripts to `/tmp/`, SCP to server, and run there — avoids SSH quote escaping issues
- Apify actor field names vary wildly between actors — always test response format first
- Service accounts cannot create Google Drive files — must share existing files with them
- `run_enrichment()` takes no arguments — it internally calls `get_leads_for_enrichment(min_score=1)`
- Double email verification rejects many valid-looking emails — this is by design for quality
