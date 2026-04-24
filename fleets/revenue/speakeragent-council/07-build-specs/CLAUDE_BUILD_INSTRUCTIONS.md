# CLAUDE.md — Lead Intelligence Engine Auto-Build Instructions

> **For Claude Code**: When this file is loaded, you are building a LinkedIn Lead Generation Pipeline.
> Follow these instructions exactly. Read `LEAD_INTELLIGENCE_ENGINE_BUILD_SPEC.md` for the full specification.

## Step 1: Ask Setup Questions

Before writing ANY code, ask the user these questions in order. Use the AskUserQuestion tool or ask directly. Do NOT proceed until you have answers for all required fields.

**Required (must have before building)**:
1. "What is your Apify API token?" (get from https://console.apify.com/account/integrations)
2. "What is your Anymail Finder API key?" (get from https://anymailfinder.com/dashboard)
3. "What target keywords should we monitor on LinkedIn?" (comma-separated, e.g., "AI automation,GPT,lead generation")
4. "What LinkedIn influencer profiles should we seed? Provide LinkedIn URLs." (comma-separated)
5. "What does your business do? (one sentence for email/outreach personalization)"
6. "What server IP will this deploy to? (Ubuntu VPS recommended, e.g., DigitalOcean $6/mo)"

**Optional (can be added later)**:
7. "Do you have a Rtrvr.ai API key?" (for AI-powered email finding on high-value leads)
8. "Do you have a Firecrawl API key?" (for AI website email extraction)
9. "Do you have an Airtop API key?" (for LinkedIn connect/DM automation)
10. "Do you have an Agent Mail API key?" (for cold email sending)
11. "Do you have a Google service account JSON file?" (for Sheets sync)
12. "What is your Google Spreadsheet ID?" (if you've already created and shared a sheet)

**Budget defaults (confirm or override)**:
- Daily enrichment budget: $15.00
- Daily email limit: 50
- Daily connect limit: 25
- Daily DM limit: 10
- Daily outreach budget: $5.00

## Step 2: Build the Project

Read `LEAD_INTELLIGENCE_ENGINE_BUILD_SPEC.md` and build every file described in Phases 1-4. Build in this exact order:

1. Create directory structure
2. Write `requirements.txt`
3. Write `.env` with user's answers
4. Write `config.py`
5. Write `database.py`
6. Write `utils/__init__.py`, `utils/logger.py`, `utils/rate_limiter.py`, `utils/keyword_matcher.py`, `utils/linkedin_helpers.py`
7. Write `modules/__init__.py`
8. Write `modules/influencer_tracker.py`
9. Write `modules/post_monitor.py`
10. Write `modules/commenter_scraper.py`
11. Write `modules/enrichment_engine.py`
12. Write `modules/google_sheets_sync.py`
13. Write `modules/outreach_engine.py`
14. Write all `scripts/run_*.py` files
15. Customize outreach message templates using the user's business context

## Step 3: Deploy to Server

Follow Phase 5 of the spec exactly:
1. SCP files to server
2. Create venv and install deps
3. Upload credentials
4. Initialize database
5. Test each module in order
6. Set up crontab

## Step 4: Verify

Run the verification script from Phase 5, Step 6 to confirm data is flowing.

## Critical Implementation Notes

- The Apify comments actor (`datadoping/linkedin-post-comments-scraper`) expects `{"posts": [url]}` NOT `{"postUrls": [url]}`
- Comment response: `item["author"]["profile_url"]` NOT `item["author"]["linkedinUrl"]`
- Service accounts CANNOT create Google Sheets — user must create and share manually
- `run_enrichment()` takes NO arguments
- Always normalize LinkedIn URLs to `https://www.linkedin.com/in/username` format
- Email double verification requires 2 of 3 independent sources to confirm
- Filter out noreply, github.com, and social media URLs before email processing
