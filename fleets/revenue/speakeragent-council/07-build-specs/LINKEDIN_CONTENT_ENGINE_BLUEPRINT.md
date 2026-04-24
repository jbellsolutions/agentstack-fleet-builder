# TenXVA LinkedIn Content Engine — Complete System Blueprint

**Created:** March 12, 2026
**Status:** Production — running autonomously on DigitalOcean VPS
**Purpose:** Full reference document of every agent, tool, config, pipeline, schedule, and data flow in the LinkedIn content machine.

---

## 1. SYSTEM OVERVIEW

An autonomous multi-agent content production system that generates, quality-reviews, fact-checks, and publishes LinkedIn content daily — posts, articles, and newsletters — using Claude API, 10+ specialized agents, and a strategic posting queue.

**Stack:**
- **Runtime:** Python 3.11, systemd service on DigitalOcean VPS (104.131.172.48)
- **AI:** Claude API (Anthropic) via `anthropic` Python SDK, model: `claude-sonnet-4-20250514`
- **Scheduler:** APScheduler (BlockingScheduler), timezone: America/New_York
- **Web Scraping:** Firecrawl API (search + scrape), Apify (LinkedIn data)
- **Publishing:** PhantomBuster API (LinkedIn Auto Poster phantom)
- **Email:** Resend API (primary), Gmail SMTP (fallback)
- **Dashboard:** Built-in HTTP server on port 8080 (password-protected)
- **Visuals:** Pillow (PIL) for image generation, matplotlib for charts
- **Config:** YAML files for business context, content calendar, trend sources

**Daily Output:**
- 2 LinkedIn posts (09:00 + 15:00 ET)
- 1 LinkedIn article (10:30 ET, Mon-Fri)
- 1 LinkedIn newsletter (08:00 ET, Mon/Wed/Fri)

---

## 2. ARCHITECTURE DIAGRAM

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         TENXVA GTM CONTENT AGENT SYSTEM                     │
│                          VPS: 104.131.172.48 (DigitalOcean)                 │
│                          Service: tenxva-gtm (systemd)                      │
│                          Entry: main.py → scheduler.py                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─── SCHEDULER (APScheduler — BlockingScheduler) ────────────────────┐    │
│  │                                                                     │    │
│  │  JOB 1: Content Production    — 5:30 AM ET daily                   │    │
│  │  JOB 2: Influencer Scrape     — 6:00 AM ET daily                   │    │
│  │  JOB 3: Lead Extraction       — 2:00 PM ET daily                   │    │
│  │  JOB 4: Engagement Loop       — Every 2 hrs, 7 AM-9 PM ET         │    │
│  │  JOB 5: Strategic Commenting  — 10:00 AM & 4:00 PM ET             │    │
│  │  JOB 6: Auto-Poster           — Every 15 min, 7 AM-10 PM ET       │    │
│  │  JOB 7: Monthly Profile Audit — 1st of month, 9:00 AM ET          │    │
│  │                                                                     │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  ┌─── DASHBOARD (HTTP, port 8080) ────────────────────────────────────┐    │
│  │  • View daily content by date                                       │    │
│  │  • View posting queue (queued/posting/posted/failed)                │    │
│  │  • Approve/queue content manually                                   │    │
│  │  • Serve visuals (images/PDFs) at /visuals/                        │    │
│  │  • Serve CSV for PhantomBuster at /post-content.csv                │    │
│  │  • Password: tenxva2026                                             │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  ┌─── EMAIL NOTIFIER ─────────────────────────────────────────────────┐    │
│  │  Backend 1: Resend API (HTTP — works on DigitalOcean)              │    │
│  │  Backend 2: Gmail SMTP (fallback — blocked on some VPS)            │    │
│  │  Sends to: jbellsolutions@gmail.com                                │    │
│  │  Subject: "TenXVA Content Ready — {date} — 2/2 posts, 1/1 articles"│    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. CONTENT PRODUCTION PIPELINE (Daily at 5:30 AM ET)

This is the core pipeline. It runs once per day and produces all content.

```
PHASE 1: INTELLIGENCE
━━━━━━━━━━━━━━━━━━━━
  TrendAnalyst
    • Scrapes configured URLs via Firecrawl API
    • Runs web searches for trending AI topics
    • Deduplicates against last 7 days of angles
    • Claude analysis → 10 trend objects (JSON array)
    • Output: data/trend-intel/{date}_trends.json

PHASE 2: THREE SUB-PIPELINES (each with retry loop)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  2a: POST PIPELINE (quota: 2/day)
  ┌─────────────────────────────────────────────────┐
  │ SwipeStrategist → post briefs                    │
  │ PostWriter → writes posts (7 format styles)      │
  │ QualityEditor → reviews, approves/rejects        │
  │ RETRY: if approved < 2, regenerate (+1 buffer)   │
  │ Max retries: 3                                   │
  └─────────────────────────────────────────────────┘

  2b: ARTICLE PIPELINE (quota: 1/day, Mon-Fri only)
  ┌─────────────────────────────────────────────────┐
  │ SwipeStrategist → article brief                  │
  │ ArticleResearcher → deep research (SEO, proof)   │
  │ LongFormWriter → writes article (1000-1500w)     │
  │ QualityEditor → reviews, approves/rejects        │
  │ RETRY: up to 3 attempts                          │
  └─────────────────────────────────────────────────┘

  2c: NEWSLETTER PIPELINE (quota: 1, Mon/Wed/Fri)
  ┌─────────────────────────────────────────────────┐
  │ SwipeStrategist → newsletter brief               │
  │ NewsletterResearcher → deep research (stats, fw)  │
  │ LongFormWriter → writes newsletter (800-1200w)   │
  │ QualityEditor → reviews, approves/rejects        │
  │ RETRY: up to 3 attempts                          │
  └─────────────────────────────────────────────────┘

PHASE 3: POST-PIPELINE PROCESSING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  3a: FactChecker
      • Verifies statistics, company names, tool claims, dates
      • Verdicts: PASS (continue), FLAG (add caveat), FAIL (demote to REJECTED)

  3b: Influencer Tagger
      • Adds strategic @mentions to posts (max 2 per post)
      • Uses configured influencer list

  3c: Visual Generator
      • Generates branded images for ~30-40% of posts
      • Types: quote_card, stat_card, tip_list, insight_card, comparison, carousel, chart
      • Saves to data/visuals/, served at http://104.131.172.48:8080/visuals/

  3d: Publisher
      • Routes approved content to posting queue
      • Assigns time slots by content type (post→09:00/15:00, article→10:30, newsletter→08:00)
      • Handles duplicate detection and slot overflow (rolls to next day)

  3e: Email Notifier
      • Sends pipeline completion report with quota status
      • Subject: "TenXVA Content Ready — {date} — 2/2 posts, 1/1 articles, 1 newsletter"
      • Includes approved post text, scores, editor notes, fact check summary
```

### 3.1 Retry Loop Logic

Each sub-pipeline uses the same retry pattern:

```python
while len(approved) < quota and attempt < max_retries:
    attempt += 1
    needed = quota - len(approved)
    briefs = strategist.run(trends)          # Generate briefs
    content = writer.run(briefs)             # Write content
    reviews = editor.run(content)            # Quality review
    newly_approved = [r for r in reviews if r["verdict"] == "APPROVED"]
    approved.extend(newly_approved)
    if len(approved) >= quota:
        break
return approved[:quota]
```

Config (from content_calendar.yaml):
- `max_retries: 3`
- `posts_per_attempt: 3` (generate 3, hope 2 pass)
- `articles_per_attempt: 2`
- `newsletters_per_attempt: 2`

---

## 4. AGENT INVENTORY

### 4.1 Content Production Agents (10 agents)

| # | Agent | Class | Prompt File | Purpose | Temperature |
|---|-------|-------|-------------|---------|-------------|
| 1 | TrendAnalyst | BaseAgent | trend_analyst.md | Scrape news + identify 10 daily trends | 0.5 |
| 2 | SwipeStrategist | BaseAgent | swipe_strategist.md | Match trends to briefs using swipe file + copywriter DNA | 0.5 |
| 3 | PostWriter | BaseAgent | post_writer.md | Write short posts (200-400 words, 7 format styles) | 0.7 |
| 4 | LongFormWriter | BaseAgent | longform_writer.md | Write newsletters (800-1200w) + articles (1000-1500w) | 0.7 |
| 5 | QualityEditor | BaseAgent | quality_editor.md | Review/approve/reject all content, content-type-aware | 0.5 |
| 6 | FactChecker | BaseAgent | fact_checker.md | Verify factual claims in approved content | 0.3 |
| 7 | NewsletterResearcher | BaseAgent | newsletter_researcher.md | Deep research for newsletters (stats, sources, frameworks) | 0.5 |
| 8 | ArticleResearcher | BaseAgent | article_researcher.md | Deep research for articles (SEO keywords, mechanisms, proof) | 0.5 |
| 9 | Publisher | (code only) | — | Route approved content to posting queue | N/A |
| 10 | InfluencerTagger | (tool) | — | Add strategic @mentions | N/A |

### 4.2 Engagement Agents (4 agents)

| # | Agent | Purpose | Schedule |
|---|-------|---------|----------|
| 1 | CommentMonitor | Detect new comments on Justin's posts | Every 2 hrs, 7 AM-9 PM |
| 2 | ReplyComposer | Draft intelligent replies to comments | Every 2 hrs |
| 3 | ReplyPoster | Post replies via PhantomBuster | Every 2 hrs |
| 4 | StrategicCommenter | Post strategic comments on influencer posts | 10 AM + 4 PM |

### 4.3 Influencer Intelligence Agents (3 agents)

| # | Agent | Purpose | Schedule |
|---|-------|---------|----------|
| 1 | InfluencerScraper | Scrape influencer posts | Daily 6 AM |
| 2 | ContentAnalyzer | Analyze content patterns + what works | Daily 6 AM |
| 3 | LeadExtractor | Extract leads from post commenters | Daily 2 PM |

### 4.4 Profile Agent (1 agent)

| # | Agent | Purpose | Schedule |
|---|-------|---------|----------|
| 1 | ProfileAuditor | Monthly LinkedIn profile audit + optimization | 1st of month, 9 AM |

---

## 5. BASE AGENT CLASS

All agents inherit from `BaseAgent` in `agents/base.py`:

```python
class BaseAgent:
    model = "claude-sonnet-4-20250514"
    max_tokens = 4096

    def __init__(self, name, prompt_file=None):
        self.name = name
        self.client = Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
        self.system_prompt = self._load_prompt(prompt_file or f"{name}.md")
        self.business = load_config("business.yaml")

    def call(self, user_message, temperature=0.7) -> str:
        # Single Claude API call with system prompt

    def call_json(self, user_message, temperature=0.5) -> dict | list:
        # Claude call expecting JSON, with robust parsing
        # Handles: markdown fences, extra text, nested JSON extraction

    def save_output(self, data, subdir, filename=None):
        # Save to data/ directory

    def load_latest(self, subdir, prefix=None):
        # Load most recent JSON from data subdirectory
```

Key features:
- Auto-loads system prompt from `prompts/{name}.md`
- Auto-loads business config from `config/business.yaml`
- `call_json()` has robust JSON extraction (handles markdown fences, extra text, nested brackets)
- Built-in `save_output()` and `load_latest()` for data persistence

---

## 6. PROMPT SYSTEM (11 prompt files)

All prompts live in `prompts/` directory. Each is a detailed markdown file loaded as the Claude system prompt.

### 6.1 Content Production Prompts

**trend_analyst.md** — Identifies 6-10 actionable trends
- Focus: pure value, use cases, industry insight, limited business (1-2)
- Every trend includes: specificity_stack (tools, people, numbers, timeline)
- Output: JSON array of trend objects

**swipe_strategist.md** — Creates content briefs from trends
- Enforces content mix in every batch (40/25/20/15)
- Embeds Mueller principles in every brief
- Assigns format styles (no repeats in same batch)
- Perspective rotation: 75% first-person, 25% third-person case study
- Visual type assignment: 40-50% of briefs get visuals
- 9 copywriter DNA patterns applied
- Output: JSON array of brief objects

**post_writer.md** — Writes LinkedIn posts (200-400 words)
- 7 format styles: story_driven, big_idea, framework_system, myth_busting, behind_the_curtain, curated_lesson, blog_style
- Mueller storytelling (scene first, insight after)
- Todd Brown E5 method + unique mechanism
- NO hashtags, NO markdown, NO hard CTAs
- AI detection mitigation (no "let's dive in", use contractions)
- Output: JSON with body (plain text), format_style, copywriter_dna_applied, mueller_principle_used

**longform_writer.md** — Writes newsletters (800-1200w) + articles (1000-1500w)
- Mueller 5-phase narrative (Scene Entry → Escalation → Pivot → Insight → Clean Close)
- Todd Brown unique mechanism principle
- Format rotation: Mueller 5-Phase, Legend Story, Deep Dive Mechanism, etc.
- Output: JSON with type, body (plain text), mueller_phases, save_worthy_element

**quality_editor.md** — Reviews ALL content before publishing
- Core question: "Would I save this post?" NOT "Does this sell?"
- Content-type-aware standards (posts vs articles vs newsletters)
- Checks: Mueller storytelling, specificity stack, CTA appropriateness, formatting
- NO markdown, NO AI-telltale phrases, NO hard CTAs
- Output: JSON with verdict (APPROVED/REJECTED), score, final_text, notes

**fact_checker.md** — Verifies approved content
- Verifies: statistics, company/product names, tool features, dates, attributions
- Verdicts: PASS (publish), FLAG (add caveat language), FAIL (reject)
- Output: JSON array with verdict, issues, corrected_text

### 6.2 Research Prompts

**newsletter_researcher.md** — Deep research for newsletters
- 3-5 key statistics from 2025-2026 sources
- 3-5 authority sources (experts, companies, studies)
- Named framework creation (e.g., "4-Stage AI Trust Ladder")
- Visual suggestions (stat_card, comparison, tip_list)
- Contrarian angle identification

**article_researcher.md** — Deep research for articles
- 5-8 SEO keywords with search intent alignment
- Unique mechanism identification (Todd Brown style)
- 3-5 proof points with statistics and case studies
- Article structure recommendation with H2 sections

### 6.3 Engagement Prompts

**reply_composer.md** — Replies to comments on Justin's posts
- Make commenter feel SEEN and VALUED
- Brief (1-3 sentences max), warm but genuine
- Add value where possible (new angle, specific detail)
- Never pitch services in replies

**strategic_commenter.md** — Comments on influencer posts
- ONLY goal: add genuine value to conversation
- Never mention TenXVA or services
- 6 comment formulas: Yes And, Data Drop, Contrarian Add, Question, Story, Tool Insight
- "Invisible Test": would someone think Justin is smart knowing nothing about his business?

**profile_optimizer.md** — LinkedIn profile audit
- 360 Brew algorithm alignment (profile-content topic match)
- Headline max 220 chars, About max 2,000 chars
- Lead with what Justin DOES and KNOWS, not what he sells

---

## 7. TOOLS INVENTORY

### 7.1 Content Pipeline Tools

| Tool | File | Purpose | External API |
|------|------|---------|-------------|
| **PostingQueue** | tools/posting_queue.py | Queue management with typed time slots | None (local JSON) |
| **AutoPoster** | tools/auto_poster.py | Publishes from queue to LinkedIn | PhantomBuster API |
| **PhantomBusterClient** | tools/phantombuster_client.py | LinkedIn posting, commenting, replying | PhantomBuster API |
| **TextSanitizer** | tools/text_sanitizer.py | Strip markdown, humanize AI patterns, format for LinkedIn | None (regex) |
| **VisualGenerator** | tools/visual_generator.py | Quote cards, stat cards, tip lists, insight cards, comparisons, carousels, charts | Pillow + matplotlib |
| **InfluencerTagger** | tools/influencer_tagger.py | Strategic @mentions (max 2 per post) | None (local config) |
| **EmailNotifier** | tools/email_notifier.py | Pipeline completion email reports | Resend API / Gmail SMTP |

### 7.2 Infrastructure Tools

| Tool | File | Purpose | External API |
|------|------|---------|-------------|
| **Dashboard** | tools/dashboard.py | Web UI for content review + queue management | None (HTTP server) |
| **FirecrawlClient** | tools/firecrawl_client.py | Web search + scrape for trend analysis | Firecrawl API |
| **SwipeReader** | tools/swipe_reader.py | Load copywriter examples from swipe file | None (local files) |
| **ClaudeClient** | tools/claude_client.py | Direct Claude API wrapper (used by some tools) | Anthropic API |
| **ApifyClient** | tools/apify_client.py | LinkedIn data scraping (profiles, posts, comments) | Apify API |
| **RetrieverClient** | tools/retriever_client.py | Contact enrichment (rtrvr.ai) | Retriever API |
| **GDriveClient** | tools/gdrive_client.py | Google Drive upload (optional, currently disabled) | Google Drive API |

### 7.3 Posting Queue Detail

The queue manages all content through a lifecycle:

```
queued → posting → posted
                 → failed
```

**Time slots by content type:**
| Content Type | Slots (ET) | Frequency |
|-------------|------------|-----------|
| post | 09:00, 15:00 | Daily |
| article | 10:30 | Mon-Fri |
| newsletter | 08:00 | Mon/Wed/Fri |

**Queue file:** `data/posting-queue/queue.json`

Each queue item contains:
- `id`: unique identifier (e.g., "post-2026-03-12-0-093015")
- `source_date`: content generation date
- `content_type`: post/article/newsletter
- `text`: sanitized post text
- `score`: quality score from editor
- `status`: queued/posting/posted/failed
- `scheduled_for`: ISO timestamp for when to post
- `image_url`: optional visual URL
- `posted_at`: when it was actually posted
- `post_url`: LinkedIn URL after posting

**Slot assignment logic:**
1. Check which slots are already taken today for this content type
2. Find the next open slot that hasn't passed
3. If all today's slots are taken or past, assign first slot tomorrow

### 7.4 Auto-Poster Detail

Runs every 15 minutes, 7 AM - 10 PM ET:
1. `get_due_posts()` — finds queue items where `scheduled_for <= now` and `status == "queued"`
2. For each due item:
   - Sanitize text via `sanitize_for_linkedin(text, humanize=True)`
   - Write text to CSV file at `data/posting-queue/current_post.csv`
   - Launch PhantomBuster phantom with `spreadsheetUrl` pointing to dashboard CSV endpoint
   - Phantom reads CSV → posts to LinkedIn
   - Update queue status (posted/failed)

### 7.5 Text Sanitizer Detail

Three-stage pipeline applied before publishing:

1. **Strip Markdown** — removes `**bold**`, `#headings`, `` `code` ``, `[links](url)`, blockquotes, horizontal rules, hashtags, HTML tags
2. **Humanize** — replaces AI-telltale patterns:
   - "In today's rapidly evolving" → "These days"
   - "Moreover," → "Plus,"
   - "Furthermore," → "And"
   - "seamlessly" → "smoothly"
   - "leverage" → "use"
   - Adds contractions (I am → I'm, cannot → can't, etc.)
3. **Format for LinkedIn** — normalizes line endings, converts markdown bullets to Unicode bullets, collapses 3+ blank lines to 2, trims whitespace

Validation checks:
- Posts > 500 words flagged
- Newsletters > 1500 words flagged
- Articles > 2000 words flagged
- Posts with 5+ line paragraphs flagged
- Remaining hashtags flagged

### 7.6 Visual Generator Detail

7 visual types, all branded:

| Visual Type | Dimensions | Use Case | Output |
|-------------|-----------|----------|--------|
| quote_card | 1080x1080 | Bold insight on dark background | PNG |
| stat_card | 1080x1080 | Big number with context (most saved format) | PNG |
| tip_list | 1080x1080 | Numbered tips with circles (screenshot-worthy) | PNG |
| insight_card | 1080x1080 | Clean minimalist key takeaway | PNG |
| comparison | 1080x1080 | Before/after or this-vs-that | PNG |
| carousel | 1080x1350 | Multi-slide framework/save-worthy | PDF |
| chart | 1080x1080 | Bar/horizontal bar/comparison data viz | PNG |

Brand colors:
- Primary: `#1a1a2e` (dark navy background)
- Accent: `#0096FF` (electric blue)
- Text: `#ffffff` (white)
- Secondary: `#e94560` (red-orange emphasis)

4 theme variations: dark_navy, gradient_blue, warm_dark, clean_light

Auto-selection logic (`visual_type: "auto"`):
- framework_system + has list → tip_list
- has numbers + short → stat_card
- big_idea / curated_lesson → insight_card
- myth_busting → comparison
- default → quote_card

### 7.7 Email Notifier Detail

Dual-format email (plain text + HTML) with:

**Subject line:** `TenXVA Content Ready — 2026-03-12 — 2/2 posts, 1/1 articles, 1 newsletter`

**Body includes:**
- Quota status table (posts, articles, newsletters vs quota)
- Fact check summary (pass/flag/fail counts)
- Total items queued for posting
- Pipeline execution time
- Full text of each approved post with quality score and editor notes
- Rejected posts with reasons
- Newsletter/article previews (first 1500 chars)
- Dashboard link

**Review files read:**
- `data/drafts/{date}/reviews_posts.json`
- `data/drafts/{date}/reviews_articles.json`
- `data/drafts/{date}/reviews_newsletters.json`
- Falls back to `data/drafts/{date}/reviews.json` (legacy)

---

## 8. TEAM ORCHESTRATORS

### 8.1 Content Team (`teams/content_team.py`)

The main pipeline orchestrator. Called by scheduler at 5:30 AM ET.

Function: `run_content_production()`

Flow:
1. Phase 1: `TrendAnalyst().run()` → 10 trends
2. Phase 2a: `_run_post_pipeline(trends)` → approved posts + originals
3. Phase 2b: `_run_article_pipeline(trends)` → approved articles + originals
4. Phase 2c: `_run_newsletter_pipeline(trends)` → approved newsletters + originals
5. Phase 3a: `FactChecker().run(all_approved)` → verified content
6. Phase 3b: `apply_strategic_tags(reviews)` → tagged posts
7. Phase 3c: `_generate_visuals_for_approved(reviews, originals)` → visuals
8. Phase 3d: `Publisher().run(reviews)` → queued for posting
9. Post-pipeline: `send_pipeline_report(result, date)` → email notification

Result dict:
```python
{
    "status": "success",
    "date": "2026-03-12",
    "day": "Thursday",
    "trends": 10,
    "posts_approved": 2,
    "posts_quota": 2,
    "articles_approved": 1,
    "articles_quota": 1,
    "newsletters_approved": 1,
    "newsletter_day": True,
    "fact_check": {"pass": 3, "flag": 1, "fail": 0, "skipped": 0},
    "posts_tagged": 2,
    "visuals_generated": 1,
    "total_queued": 4,
    "elapsed_seconds": 245.7,
}
```

### 8.2 Engagement Team (`teams/engagement_team.py`)

Two functions:

`run_engagement_loop()` — Every 2 hours, 7 AM-9 PM ET
1. CommentMonitor → detect new comments
2. ReplyComposer → draft replies
3. ReplyPoster → post replies via PhantomBuster

`run_strategic_commenting()` — 10 AM + 4 PM ET
1. StrategicCommenter → find influencer posts + write/post comments

### 8.3 Influencer Team (`teams/influencer_team.py`)

Two functions:

`run_influencer_scrape()` — Daily 6 AM ET
1. InfluencerScraper → scrape influencer posts
2. ContentAnalyzer → analyze patterns

`run_lead_extraction()` — Daily 2 PM ET
1. Load today's scraped data
2. LeadExtractor → extract + enrich leads from commenters

### 8.4 Profile Team (`teams/profile_team.py`)

`run_monthly_audit()` — 1st of month, 9 AM ET
1. Profile audit against 360 Brew algorithm
2. Optimization recommendations

---

## 9. SCHEDULER CONFIGURATION

File: `scheduler.py`

```python
scheduler = BlockingScheduler(timezone="America/New_York")

# Content Production — 5:30 AM ET daily
CronTrigger(hour=5, minute=30)

# Influencer Scrape — 6:00 AM ET daily
CronTrigger(hour=6, minute=0)

# Lead Extraction — 2:00 PM ET daily
CronTrigger(hour=14, minute=0)

# Engagement Loop — Every 2 hrs, 7 AM-9 PM ET
CronTrigger(hour="7,9,11,13,15,17,19,21", minute=0)

# Strategic Commenting — 10 AM + 4 PM ET
CronTrigger(hour="10,16", minute=0)

# Auto-Poster — Every 15 min, 7 AM-10 PM ET
CronTrigger(hour="7-22", minute="*/15")

# Monthly Profile Audit — 1st of month, 9 AM ET
CronTrigger(day=1, hour=9, minute=0)
```

All jobs have `misfire_grace_time` set (900s-86400s depending on importance).

---

## 10. CONFIGURATION FILES

### 10.1 business.yaml — Business Context

Key sections:
- **brand**: TenXVA / Using AI to Scale / AI Growth Hackers
- **content_philosophy**: 40% pure value, 25% use cases, 20% industry insight, 15% business
- **storytelling_framework**: Mueller (7 principles)
- **positioning**: AI implementation practitioner, not guru
- **primary_offer**: AI VA Placement ($1,000 fee, $5-10/hr VAs, 30-day bootcamp)
- **training_offer**: $300/month per team member (backend, rarely mentioned)
- **future_platform**: AI Growth Hackers marketplace (launching April 8, 2026)
- **case_studies**: 3 stories (ops manager, startup prototype, insurance CRM)
- **audience**: Business owners wanting practical AI knowledge
- **voice**: Knowledgeable peer sharing what he's learning, not guru, not salesperson
- **never**: DM me [KEYWORD], hard CTAs, hashtags, hype, generic AI advice
- **always**: scene-first storytelling, specific tools/numbers/timelines, personality
- **copywriter_dna**: Mueller, Hormozi, Kurtz, Ottley, Abraham, Brown, Buchan, Bilyeu
- **CTA distribution**: 60% no CTA, 20% genuine question, 15% save prompt, 5% organic DM
- **LinkedIn algorithm 2026**: saves > likes, no hashtags, links OK in post, profile alignment matters

### 10.2 content_calendar.yaml — Content Schedule

Key sections:
- **content_phase**: "phase_1_authority_building" (transitions to phase_2 on April 8, 2026)
- **format_styles**: 7 post formats, 5 newsletter formats, 4 article formats
- **perspective_mix**: 75% first-person, 25% third-person case study
- **visual_strategy**: 30-40% visual ratio, brand colors, 4 visual types
- **daily_quotas**: 2 posts, 1 article (Mon-Fri), 3 newsletters/week (Mon/Wed/Fri)
- **retry_config**: max_retries 3, posts_per_attempt 3, articles/newsletters_per_attempt 2
- **posting_slots**: post→09:00/15:00, article→10:30, newsletter→08:00
- **content_themes**: 8 pure value, 8 use case, 7 industry insight, 5 business themes

### 10.3 trend_sources.yaml — Trend Intelligence

- Web search queries for AI trends
- URLs to scrape for industry news
- Deduplication config (7-day lookback window)

### 10.4 .env — API Keys

```
ANTHROPIC_API_KEY=...
FIRECRAWL_API_KEY=...
APIFY_API_TOKEN=...
PHANTOMBUSTER_API_KEY=...
RETRIEVER_API_KEY=...
RESEND_API_KEY=...
SMTP_EMAIL=...
SMTP_PASSWORD=...
NOTIFY_EMAIL=jbellsolutions@gmail.com
DASHBOARD_URL=http://104.131.172.48:8080
PB_POST_PHANTOM_ID=...
PB_REPLY_PHANTOM_ID=...
PB_COMMENT_PHANTOM_ID=...
```

---

## 11. DATA DIRECTORY STRUCTURE

```
data/
├── trend-intel/                    # TrendAnalyst output
│   └── {date}_trends.json          # 10 trend objects per day
│
├── briefs/                         # SwipeStrategist output
│   └── {date}_briefs.json          # Content briefs with format, style, audience
│
├── drafts/{date}/                  # Writer output + reviews
│   ├── posts.json                  # PostWriter output
│   ├── longform.json               # LongFormWriter output
│   ├── reviews_posts.json          # QualityEditor post reviews
│   ├── reviews_articles.json       # QualityEditor article reviews
│   └── reviews_newsletters.json    # QualityEditor newsletter reviews
│
├── research/{date}/                # Researcher output
│   ├── newsletter_research_*.json  # NewsletterResearcher
│   └── article_research_*.json     # ArticleResearcher
│
├── published/                      # Publisher output
│   └── {date}_queued.json          # Queue summary
│
├── posting-queue/                  # Active posting queue
│   ├── queue.json                  # Queue state (all items)
│   └── current_post.csv            # Current post for PhantomBuster
│
├── visuals/                        # Generated images/PDFs
│   ├── quote_card_*.png
│   ├── stat_card_*.png
│   ├── tip_list_*.png
│   ├── insight_card_*.png
│   ├── comparison_*.png
│   ├── carousel_*.pdf
│   └── chart_*.png
│
├── influencers/                    # Influencer intelligence
│   ├── content/                    # Scraped posts
│   └── analysis/                   # Content pattern analysis
│
└── leads/                          # Extracted leads
    └── {date}_leads.json
```

---

## 12. FILE TREE (Complete Project Structure)

```
tenxva-gtm/
├── main.py                          # Entry point + manual run CLI
├── scheduler.py                     # APScheduler configuration (7 jobs)
├── .env                             # API keys and config
├── tenxva-gtm.log                   # Runtime log file
│
├── config/
│   ├── business.yaml                # Business context, voice, positioning, case studies
│   ├── content_calendar.yaml        # Quotas, formats, themes, posting schedule
│   └── trend_sources.yaml           # Trend scraping URLs and search queries
│
├── prompts/
│   ├── trend_analyst.md             # 10 trends from web scraping
│   ├── swipe_strategist.md          # Trends → content briefs with DNA
│   ├── post_writer.md               # Short posts (200-400w, 7 formats)
│   ├── longform_writer.md           # Newsletters + articles
│   ├── quality_editor.md            # Review/approve/reject all content
│   ├── fact_checker.md              # Verify claims before publishing
│   ├── newsletter_researcher.md     # Deep research for newsletters
│   ├── article_researcher.md        # Deep research for articles
│   ├── reply_composer.md            # Draft replies to comments
│   ├── strategic_commenter.md       # Comments on influencer posts
│   └── profile_optimizer.md         # Monthly LinkedIn profile audit
│
├── agents/
│   ├── base.py                      # BaseAgent class (Claude API wrapper)
│   ├── __init__.py
│   ├── content/
│   │   ├── trend_analyst.py
│   │   ├── swipe_strategist.py
│   │   ├── post_writer.py
│   │   ├── longform_writer.py
│   │   ├── quality_editor.py
│   │   ├── fact_checker.py
│   │   ├── newsletter_researcher.py
│   │   ├── article_researcher.py
│   │   ├── publisher.py
│   │   └── __init__.py
│   ├── engagement/
│   │   ├── comment_monitor.py
│   │   ├── reply_composer.py
│   │   ├── reply_poster.py
│   │   ├── strategic_commenter.py
│   │   └── __init__.py
│   └── influencer/
│       ├── scraper.py
│       ├── analyzer.py
│       ├── lead_extractor.py
│       └── __init__.py
│
├── teams/
│   ├── content_team.py              # Main pipeline orchestrator (3 sub-pipelines)
│   ├── engagement_team.py           # Comment monitoring + strategic commenting
│   ├── influencer_team.py           # Influencer scraping + lead extraction
│   ├── profile_team.py              # Monthly profile audit
│   └── __init__.py
│
├── tools/
│   ├── posting_queue.py             # Queue management with typed time slots
│   ├── auto_poster.py               # Checks queue → publishes via PhantomBuster
│   ├── phantombuster_client.py      # PhantomBuster API (post, comment, reply)
│   ├── text_sanitizer.py            # Strip markdown, humanize, format for LinkedIn
│   ├── visual_generator.py          # 7 visual types (PIL + matplotlib)
│   ├── influencer_tagger.py         # Strategic @mentions
│   ├── email_notifier.py            # Pipeline completion email (Resend + SMTP)
│   ├── dashboard.py                 # Web UI for content review (port 8080)
│   ├── firecrawl_client.py          # Web search + scrape (Firecrawl API)
│   ├── swipe_reader.py              # Copywriter swipe file reader
│   ├── claude_client.py             # Direct Claude API wrapper
│   ├── apify_client.py              # LinkedIn scraping (Apify API)
│   ├── retriever_client.py          # Contact enrichment (rtrvr.ai)
│   ├── gdrive_client.py             # Google Drive upload (optional, disabled)
│   └── __init__.py
│
└── data/                            # All runtime data (see Section 11)
    ├── trend-intel/
    ├── briefs/
    ├── drafts/
    ├── research/
    ├── published/
    ├── posting-queue/
    ├── visuals/
    ├── influencers/
    └── leads/
```

---

## 13. CONTENT PHILOSOPHY (The Rules)

### 13.1 Content Mix
- **40% Pure Value** — AI discoveries, experiments, tool reviews. ZERO business mention.
- **25% Use Cases** — Real projects with tools, timelines, results. Business context is natural.
- **20% Industry Insight** — Trends, contrarian takes, commentary through Justin's lens.
- **15% Business** — The ONLY content where hiring/placement is mentioned. Insight first.

### 13.2 Storytelling Framework: Mueller
1. Open with scene, not lesson
2. One story, one insight — go deeper, not wider
3. Stay in "I" longer than comfortable
4. Use parenthetical asides to reveal character
5. Trust the reader to scale the story
6. Find uncontrived spectacles
7. Discernment over volume — kill your darlings

### 13.3 Authority Framework: Todd Brown
- Unique Mechanism: Every strategic post names a mechanism and explains WHY
- E5 Method: Engage, Educate, Excite, Establish, Execute

### 13.4 Copywriter DNA (9 Influences)
- **Bill Mueller**: Storytelling, curiosity, scene-first narrative
- **Alex Hormozi**: Direct value, tactical frameworks, specific numbers
- **Brian Kurtz**: Authority through depth, industry stories, curation
- **Liam Ottley**: AI/automation focused, modern, tool-specific
- **Jay Abraham**: Strategic positioning, big-picture frameworks
- **Todd Brown**: Unique mechanisms, E5 structure
- **Jon Buchan**: Pattern interrupts, personality, unconventional angles
- **Tom Bilyeu**: Personal transformation, vulnerability, learning journeys

### 13.5 CTA Rules
- **60%** — No CTA. Just end with a thought or clean close.
- **20%** — Genuine question. Invite real discussion.
- **15%** — Save prompt. When the post has a genuinely saveable element.
- **5% MAX** — DM invite. Only when organically relevant.
- **NEVER:** "DM me [KEYWORD]", "Book a call", "Link in bio", formulaic CTAs

### 13.6 LinkedIn Algorithm 2026
- Saves > likes (write save-worthy content)
- No hashtags (dead — algorithm scans text via interest graphs)
- Links OK in post body (no need to hide in comments)
- Consistency matters more than magic posting hours
- Profile alignment (360 Brew — headline/about/experience must match content topics)
- Human visuals (if it looks like an ad, it gets treated like one)

### 13.7 The Bar
> Would a busy executive save this post? If no, it's not ready.
> Would this post be valuable if TenXVA didn't exist? If no, rewrite it.

---

## 14. CASE STUDIES (Used in Content)

### Story 1: Operations Manager Running 5 AI Agent Teams
- **Scene:** The moment she showed her Claude dashboard with 5 active agent teams running simultaneously
- **Result:** Taking over recruiting operations and project management for entire company
- **Insight:** One trained AI operator can replace what used to take an entire department
- **Specificity:** Claude Code + Claude Cowork, 30 days from onboarding to 5 agent teams

### Story 2: Startup — Prototype to Alpha in 5 Days
- **Scene:** Day one — nothing built. Day five — alpha test ready with testers lined up.
- **Result:** One week away from launching with paid subscribers
- **Insight:** An AI-trained developer compresses months of work into days
- **Specificity:** Claude Code + Cursor, 5 days from zero to alpha

### Story 3: Insurance Agency — Custom CRM in 48 Hours
- **Scene:** The agency owner's face when shown the live CRM on day three
- **Result:** Fully custom-built CRM, no SaaS subscription, built exactly to spec
- **Insight:** What agencies quote 6 weeks for, an AI-trained dev delivered in 2 days
- **Specificity:** Claude Code, 48 hours, vs $50K+ agency quote

---

## 15. INFRASTRUCTURE & DEPLOYMENT

### 15.1 VPS Setup
- **Provider:** DigitalOcean
- **IP:** 104.131.172.48
- **OS:** Ubuntu
- **Python:** 3.11 with venv at `/opt/tenxva-gtm/venv/`
- **Project path:** `/opt/tenxva-gtm/`
- **Log file:** `/opt/tenxva-gtm/tenxva-gtm.log`

### 15.2 Systemd Service

File: `/etc/systemd/system/tenxva-gtm.service`

```ini
[Unit]
Description=TenXVA GTM Content Agent System
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/tenxva-gtm
ExecStart=/opt/tenxva-gtm/venv/bin/python main.py
Restart=on-failure
RestartSec=30
Environment=PYTHONUNBUFFERED=1

[Install]
WantedBy=multi-user.target
```

Commands:
```bash
systemctl start tenxva-gtm
systemctl stop tenxva-gtm
systemctl restart tenxva-gtm
systemctl status tenxva-gtm
tail -f /opt/tenxva-gtm/tenxva-gtm.log
```

### 15.3 Deployment Process
```bash
# From local machine:
scp -r . root@104.131.172.48:/opt/tenxva-gtm/
ssh root@104.131.172.48 "systemctl restart tenxva-gtm"
ssh root@104.131.172.48 "systemctl status tenxva-gtm"
```

### 15.4 Manual Testing
```bash
# On VPS:
cd /opt/tenxva-gtm
source venv/bin/activate
python main.py --run content     # Run content pipeline once
python main.py --run engagement  # Run engagement loop once
python main.py --run all         # Run everything once
```

---

## 16. ENVIRONMENT VARIABLES

| Variable | Required | Purpose |
|----------|----------|---------|
| `ANTHROPIC_API_KEY` | Yes | Claude API access |
| `FIRECRAWL_API_KEY` | Optional | Web search + scraping for trends |
| `APIFY_API_TOKEN` | Optional | LinkedIn data scraping |
| `PHANTOMBUSTER_API_KEY` | Optional | LinkedIn posting + commenting |
| `RETRIEVER_API_KEY` | Optional | Contact enrichment |
| `RESEND_API_KEY` | Optional | Email notifications (preferred on VPS) |
| `SMTP_EMAIL` | Optional | Gmail address (fallback email) |
| `SMTP_PASSWORD` | Optional | Gmail app password (fallback email) |
| `NOTIFY_EMAIL` | Optional | Where to send pipeline reports |
| `DASHBOARD_URL` | Optional | Dashboard URL for email links |
| `PB_POST_PHANTOM_ID` | Optional | PhantomBuster poster phantom ID |
| `PB_REPLY_PHANTOM_ID` | Optional | PhantomBuster reply phantom ID |
| `PB_COMMENT_PHANTOM_ID` | Optional | PhantomBuster commenter phantom ID |

---

## 17. POSTING SCHEDULE SUMMARY

| Time (ET) | Content Type | Days | Agent | Tool |
|-----------|-------------|------|-------|------|
| 05:30 | Pipeline runs | Daily | content_team | — |
| 06:00 | Influencer scrape | Daily | influencer_team | Apify |
| 07:00-22:00 | Auto-poster checks | Every 15 min | auto_poster | PhantomBuster |
| 07:00-21:00 | Engagement loop | Every 2 hrs | engagement_team | PhantomBuster |
| 08:00 | Newsletter posted | Mon/Wed/Fri | auto_poster | PhantomBuster |
| 09:00 | Post #1 posted | Daily | auto_poster | PhantomBuster |
| 10:00 | Strategic commenting | Daily | strategic_commenter | PhantomBuster |
| 10:30 | Article posted | Mon-Fri | auto_poster | PhantomBuster |
| 14:00 | Lead extraction | Daily | influencer_team | Retriever |
| 15:00 | Post #2 posted | Daily | auto_poster | PhantomBuster |
| 16:00 | Strategic commenting | Daily | strategic_commenter | PhantomBuster |

---

## 18. KNOWN ISSUES & NOTES

1. **PhantomBuster:** User needs to create LinkedIn Auto Poster phantom + provide ID
2. **Google Drive:** Disabled (user declined Google Cloud project setup — using dashboard instead)
3. **Logs:** Service logs to file (`tenxva-gtm.log`), NOT journald — use `tail` not `journalctl`
4. **Phase Transition:** Content calendar has `phase_transition_date: "2026-04-08"` for AI Growth Hackers marketplace launch

---

*This document is the complete reference for the TenXVA LinkedIn Content Engine as of March 12, 2026. Every agent, tool, config, pipeline phase, data flow, and scheduling detail is captured here.*
