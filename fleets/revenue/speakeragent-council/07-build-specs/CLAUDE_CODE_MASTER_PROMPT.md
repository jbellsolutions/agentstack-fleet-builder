# SpeakerAgent.AI — Master Build Prompt for Claude Code

> **COPY THIS ENTIRE FILE AND PASTE IT INTO CLAUDE CODE AS YOUR FIRST PROMPT.**
> It contains everything Claude Code needs to build, test, and run SpeakerAgent.AI tonight.

---

## WHAT YOU ARE BUILDING

SpeakerAgent.AI is a Python-based AI agent that finds paid speaking engagements for professional speakers. The first client is Dr. Leigh Vinocur (ER physician, author, media personality). The system will eventually become a SaaS product at $50/month.

**The system does 5 things in order:**
1. **Search** Google for conferences/events matching the speaker's expertise
2. **Scrape** each conference website to extract event details
3. **Score** each lead 0-100% using a weighted formula, then assign RED/YELLOW/GREEN triage
4. **Pitch** — generate a unique outreach hook per lead using Claude API
5. **Push** the scored, triaged, pitched leads to Airtable (the database)

There is also a **Dashboard API** (FastAPI) that the frontend (built separately in Vercel v0) will call to display leads.

**IMPORTANT ARCHITECTURE NOTE:** Speakers are NOT stored in Airtable. Speaker profiles are stored locally (JSON files or in-memory). Only LEADS go into Airtable. Each lead has a `speaker_id` field that links it to the speaker who owns it. The frontend filters all data by `speaker_id`.

---

## YOUR ENVIRONMENT REQUIREMENTS

You need these API keys to make this work. I will provide them when you ask:
- **Anthropic Claude API key** (for hook generation and topic matching)
- **Airtable Personal Access Token** (for database read/write)
- **Airtable Base ID** (the specific base to use)

**Python version:** 3.10+
**Key dependencies:** anthropic, requests, beautifulsoup4, fastapi, uvicorn, python-dotenv, googlesearch-python

---

## CRITICAL CONTEXT: DR. LEIGH VINOCUR'S PROFILE

This is the speaker profile that drives all scoring, topic matching, and hook generation:

```
Full Name: Dr. Leigh Vinocur
Credentials: MD, MS, FACEP
Professional Title: Emergency Medicine Physician, Author, Media Personality
Years Experience: 30
Book Title: Never Let Them See You Sweat
```

**3 Speaking Topics:**
1. **Triage Your Life: ER Strategies for Success** — Using emergency medicine protocols as metaphors for making life decisions, managing chaos, setting priorities, and building resilience
2. **Never Let Them See You Sweat: Performing Under Pressure** — Based on her book; techniques from the ER for handling high-stakes situations in business, leadership, and life
3. **Women in Medicine: Breaking Barriers in Emergency Care** — Her experience as a woman in a male-dominated field, advocacy, and mentorship

**11 Discussion Points (for search query generation):**
Personal Triage framework, ER decision-making under pressure, burnout/resilience in healthcare, women in emergency medicine, media appearances and health communication, opioid crisis frontline experience, telehealth evolution, patient advocacy, medical education reform, work-life integration for physicians, crisis leadership

**Target Industries:** Healthcare, Pharma, Insurance, Corporate Wellness, Medical Associations, Government/Public Health, Media
**Target Geography:** National (US), open to international with travel
**Unique Differentiators:** 30 years ER experience, published author, extensive media (TV, print), "Personal Triage" proprietary framework, MD + MS + FACEP credentials, relatable ER stories

---

## PROJECT STRUCTURE TO CREATE

```
speakeragent/
├── .env                          # API keys (from .env.example)
├── .env.example                  # Template
├── .gitignore
├── requirements.txt
├── README.md
├── config/
│   ├── settings.py               # Environment config loader
│   └── speaker_profiles/
│       └── leigh_vinocur.json    # Dr. Leigh's full profile
├── src/
│   ├── __init__.py
│   ├── agent/
│   │   ├── __init__.py
│   │   ├── scout.py              # Main orchestrator
│   │   ├── scraper.py            # Web scraping (BeautifulSoup)
│   │   ├── scoring.py            # Weighted scoring + triage
│   │   └── pitch.py              # Claude-powered hook generation
│   └── api/
│       ├── __init__.py
│       ├── airtable.py           # Airtable REST API client
│       └── dashboard_api.py      # FastAPI for frontend
├── scripts/
│   ├── init_airtable.py          # Create Airtable tables
│   ├── seed_speaker.py           # Seed Dr. Leigh's profile
│   └── run_scout.py              # CLI entry point
└── tests/
    ├── __init__.py
    ├── test_scoring.py
    ├── test_airtable.py
    └── test_scout_integration.py
```

---

## STEP-BY-STEP BUILD INSTRUCTIONS

### STEP 1: Project Setup

Create the project directory, virtual environment, and install dependencies:

```bash
mkdir -p speakeragent && cd speakeragent
python3 -m venv venv
source venv/bin/activate
```

**requirements.txt:**
```
anthropic>=0.39.0
requests>=2.31.0
beautifulsoup4>=4.12.0
fastapi>=0.109.0
uvicorn>=0.25.0
python-dotenv>=1.0.0
googlesearch-python>=1.2.0
pydantic>=2.5.0
```

```bash
pip install -r requirements.txt
```

Create `.env` with the API keys I provide.

---

### STEP 2: Config (settings.py)

Create `config/settings.py` that loads all environment variables:

```python
import os
from dotenv import load_dotenv
load_dotenv()

class Settings:
    CLAUDE_API_KEY = os.getenv('CLAUDE_API_KEY', '')
    CLAUDE_MODEL = os.getenv('CLAUDE_MODEL', 'claude-sonnet-4-20250514')
    AIRTABLE_API_KEY = os.getenv('AIRTABLE_API_KEY', '')
    AIRTABLE_BASE_ID = os.getenv('AIRTABLE_BASE_ID', '')
    ENVIRONMENT = os.getenv('ENVIRONMENT', 'development')
    LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
    PORT = int(os.getenv('PORT', 8000))
    MAX_LEADS_PER_RUN = int(os.getenv('MAX_LEADS_PER_RUN', 30))

    def __init__(self):
        missing = []
        if not self.CLAUDE_API_KEY: missing.append('CLAUDE_API_KEY')
        if not self.AIRTABLE_API_KEY: missing.append('AIRTABLE_API_KEY')
        if not self.AIRTABLE_BASE_ID: missing.append('AIRTABLE_BASE_ID')
        if missing:
            raise ValueError(f"Missing required env vars: {', '.join(missing)}")
```

---

### STEP 3: Speaker Profile (leigh_vinocur.json)

Create `config/speaker_profiles/leigh_vinocur.json`:

```json
{
  "full_name": "Dr. Leigh Vinocur",
  "credentials": "MD, MS, FACEP",
  "professional_title": "Emergency Medicine Physician, Author, Media Personality",
  "years_experience": 30,
  "book_title": "Never Let Them See You Sweat",
  "topics": [
    {
      "topic": "Triage Your Life: ER Strategies for Success",
      "description": "Using emergency medicine protocols as metaphors for making life decisions, managing chaos, setting priorities, and building resilience"
    },
    {
      "topic": "Never Let Them See You Sweat: Performing Under Pressure",
      "description": "Based on her book; techniques from the ER for handling high-stakes situations in business, leadership, and life"
    },
    {
      "topic": "Women in Medicine: Breaking Barriers in Emergency Care",
      "description": "Her experience as a woman in a male-dominated field, advocacy, and mentorship"
    }
  ],
  "discussion_points": [
    "Personal Triage framework",
    "ER decision-making under pressure",
    "Burnout and resilience in healthcare",
    "Women in emergency medicine",
    "Media appearances and health communication",
    "Opioid crisis frontline experience",
    "Telehealth evolution",
    "Patient advocacy",
    "Medical education reform",
    "Work-life integration for physicians",
    "Crisis leadership"
  ],
  "target_industries": [
    "Healthcare", "Pharma", "Insurance", "Corporate Wellness",
    "Medical Associations", "Government/Public Health", "Media"
  ],
  "target_geography": "National (US)",
  "min_honorarium": 5000,
  "unique_differentiators": [
    "30 years frontline ER experience",
    "Published author (Never Let Them See You Sweat)",
    "Extensive media: TV, print, digital",
    "Personal Triage proprietary framework",
    "MD + MS + FACEP triple credentials",
    "Relatable ER stories that translate to any audience"
  ]
}
```

---

### STEP 4: Airtable Client (airtable.py)

Create `src/api/airtable.py`. This is the MOST CRITICAL file — it replaces the broken Relevance.ai Airtable integration.

**Key requirements:**
- Uses direct REST API calls with a Personal Access Token (NOT OAuth, NOT Pipedream)
- All field names must match the Airtable schema EXACTLY
- Date fields must be ISO 8601 (YYYY-MM-DD) or empty — NEVER text like "TBD"
- Numbers must be integers, not strings
- Empty fields must be omitted from the payload entirely (don't send empty strings to date/number fields)
- Deduplication: before every insert, search for existing record with same conference_name + speaker_id

**Airtable Field Names (EXACT — these are what's in the Airtable base):**

| Airtable Field | Type | Rules |
|---|---|---|
| Conference Name | Single line text | Required |
| Date Found | Date | YYYY-MM-DD, always today |
| Triage Status | Single Select | RED, YELLOW, or GREEN only |
| Match Score | Number | Integer 0-100 |
| Pay Estimate | Single line text | "$X,XXX - $XX,XXX" format |
| Event Date | Date | YYYY-MM-DD or OMIT entirely |
| Event Location | Single line text | "City, State" or "Virtual" or omit |
| Conference URL | URL | Must start with https:// |
| Contact Name | Single line text | Omit if not found |
| Contact Title | Single line text | Omit if not found |
| Contact Email | Email | Omit if not found |
| Contact LinkedIn | URL | Omit if not found |
| Suggested Talk | Single line text | Exact topic title |
| The Hook | Long text | 2-3 sentences, unique per lead |
| CTA | Long text | Call to action |
| Status | Single Select | Always "New" on creation |
| speaker_id | Single line text | For multi-tenant filtering |

**CRITICAL RULE:** When building the Airtable payload, use a helper function that strips out any field with an empty/None/blank value. This prevents "invalid value for field" errors:

```python
def clean_payload(fields: dict) -> dict:
    """Remove empty/None fields to prevent Airtable errors."""
    cleaned = {}
    for key, value in fields.items():
        if value is None or value == '' or value == 'TBD' or value == 'N/A':
            continue  # Skip empty fields entirely
        if key in ('Match Score',) and not isinstance(value, (int, float)):
            try:
                value = int(value)
            except (ValueError, TypeError):
                continue
        cleaned[key] = value
    return cleaned
```

**Deduplication function:**
```python
def lead_exists(self, speaker_id: str, conference_name: str) -> bool:
    safe_name = conference_name.replace("'", "\\'")
    formula = f"AND({{speaker_id}} = '{speaker_id}', {{Conference Name}} = '{safe_name}')"
    params = {'filterByFormula': formula, 'pageSize': 1}
    response = requests.get(f'{self.base_url}/Leads', headers=self.headers, params=params)
    return len(response.json().get('records', [])) > 0
```

---

### STEP 5: Web Scraper (scraper.py)

Create `src/agent/scraper.py` using BeautifulSoup4. It should:
- Accept a URL, fetch the page, parse HTML
- Extract: title, theme/description, audience type, dates, location, contact email, LinkedIn links, whether it has a call-for-speakers, whether it mentions speaker payment
- Return all extracted data as a dict
- Handle timeouts gracefully (10 second timeout)
- Return None on failure (don't crash the pipeline)
- Extract up to 2000 chars of full page text for scoring/hook generation

---

### STEP 6: Google Search (inside scraper.py or separate)

Use `googlesearch-python` to search Google. Generate 10 search queries per run using this formula:

```
Queries 1-3: [Topic keyword] + [industry] + "call for speakers" + 2026
Queries 4-6: [Topic keyword] + [audience type] + "keynote speaker" + 2026
Queries 7-9: [Topic keyword] + [geography] + "speaking opportunity" + 2026
Query 10:    [Speaker name] + "type of events" + "looking for speakers"
```

For Dr. Leigh, example queries:
- "emergency medicine burnout call for speakers healthcare conference 2026"
- "women in medicine keynote speaker medical association 2026"
- "crisis leadership speaking opportunity corporate wellness national 2026"
- "Dr. Leigh Vinocur type of events looking for speakers"

Take top 3 results per query. Skip PDFs, job boards, and obvious spam.

**IMPORTANT:** `googlesearch-python` can get rate-limited. Add 1-2 second delays between queries. If it fails, fall back to a simple requests-based approach or use SerpAPI as backup.

---

### STEP 7: Scoring Engine (scoring.py)

Create `src/agent/scoring.py` with this EXACT formula:

**6 Weighted Criteria (each scored 0-10, then weighted):**

| Criterion | Weight | 10 = | 0 = |
|---|---|---|---|
| Topic Relevance | 25% | Exact match to speaker topic | No connection |
| Organization Type | 20% | Hospital/pharma/medical association | Free meetup |
| Audience Size Signals | 15% | National conference (1000+) | Unknown/tiny |
| Budget Signals | 15% | Mentions honorarium/speaker fee | "Volunteer speakers" |
| Geographic Match | 10% | Speaker's preferred region | Mismatch |
| Timing Fit | 15% | 2-6 months out | Already passed |

**Formula:**
```python
match_score = round(
    (topic * 0.25 + org * 0.20 + audience * 0.15 + budget * 0.15 + geo * 0.10 + timing * 0.15) * 10
)
# Result: 0-100 integer
```

**Triage Classification (traditional colors — green = good, red = bad):**
- GREEN = score >= 65% (hot, pursue immediately)
- YELLOW = score 35-64% (warm, follow up)
- RED = score < 35% (cool, log but deprioritize)

**Pay Estimate by Org Type:**
```python
PAY_RANGES = {
    'hospital': '$5,000 - $15,000',
    'pharma': '$10,000 - $25,000',
    'medical_association': '$3,000 - $10,000',
    'corporate_fortune500': '$7,500 - $20,000',
    'corporate_midmarket': '$3,000 - $7,500',
    'government': '$2,000 - $5,000',
    'university': '$1,500 - $5,000',
    'nonprofit': '$500 - $2,000',
    'unknown': '$1,000 - $5,000'
}
```

**The scoring should use the scraped page text + Claude for intelligent evaluation.** Don't just do keyword matching — call Claude with the conference description and speaker profile to get intelligent scores for topic relevance, org type assessment, and timing evaluation.

---

### STEP 8: Hook Generator (pitch.py)

Create `src/agent/pitch.py` using the Anthropic Python SDK.

**Two Claude calls per lead:**
1. **Topic Matching**: Given the 3 speaker topics and the conference theme, which topic is the best fit? Return the topic name + confidence score (0-1).
2. **Hook Generation**: Given the speaker profile, matched topic, and conference details, generate a unique 2-3 sentence pitch hook.

**Hook generation prompt template:**
```
Generate a concise, personalized pitch (50-80 words) for a speaker pitching to a conference.

SPEAKER: {name}, {credentials}, {years} years experience, author of "{book}"
CONFERENCE: {conference_name}
THEME: {conference_theme}
AUDIENCE: {audience_type}
MATCHED TOPIC: {matched_topic}

REQUIREMENTS:
1. Reference the SPECIFIC conference by name
2. Mention a SPECIFIC audience pain point this conference addresses
3. Pick the ONE credential most relevant to THIS event
4. Show how the matched topic applies to THIS conference's theme
5. 2-3 sentences, 50-80 words, professional tone
6. Do NOT use generic phrases like "I'm excited to" or "I'd love to"
7. End with something that creates curiosity

Return ONLY the hook text, nothing else.
```

**Model to use:** `claude-sonnet-4-20250514` (fast, cheap, good enough for hooks)
**Max tokens:** 150
**For RED leads (score < 35%):** Skip hook generation entirely. Set hook to empty string.

---

### STEP 9: Scout Orchestrator (scout.py)

Create `src/agent/scout.py` — this is the main pipeline that ties everything together:

```
1. Load speaker profile from JSON file (or Airtable)
2. Generate 10 search queries
3. Run Google search, collect URLs
4. For each URL:
   a. Scrape the page
   b. Check Airtable for duplicates — skip if exists
   c. Score the lead (call Claude for topic matching + intelligent scoring)
   d. Assign triage color from score
   e. If score >= 35%: generate hook via Claude
   f. If score < 35%: skip hook, set to ""
   g. Build the Airtable payload with EXACT field names
   h. Push to Airtable
   i. Log result
5. Print summary (total found, qualified, RED/YELLOW/GREEN counts)
```

**CLI interface:**
```bash
python -m scripts.run_scout --speaker-profile config/speaker_profiles/leigh_vinocur.json
```

---

### STEP 10: Dashboard API (dashboard_api.py)

Create `src/api/dashboard_api.py` using FastAPI. The frontend (Vercel v0 / Next.js) will call these endpoints:

**Endpoints:**
- `POST /api/speakers/register` — Register a new speaker. Accepts profile JSON. Generates a `speaker_id` (name_slug + short uuid). Saves profile to local JSON. Sends a welcome email with the speaker_id. Triggers a background scout run for the new speaker. Returns `{"speaker_id": "...", "full_name": "...", "message": "Registration complete. Your Speaker ID has been emailed to you."}`
- `GET /api/speaker/{speaker_id}` — Speaker profile (from local JSON, NOT Airtable)
- `GET /api/leads?speaker_id=xxx` — All leads for a speaker, with optional status filter
- `GET /api/leads/stats?speaker_id=xxx` — Aggregated counts (total, by triage, by status, avg score)
- `GET /api/leads/{lead_id}` — Single lead details
- `PUT /api/leads/{lead_id}/status` — Update lead status (New → Contacted → Replied → Booked → Passed)
- `GET /api/dashboard/{speaker_id}` — Combined dashboard data (profile + stats + top 5 leads)
- `GET /health` — Health check

**Registration flow:**
1. Frontend POSTs speaker profile data
2. Backend generates speaker_id: `slugify(full_name) + "_" + short_uuid` (e.g., `leigh_vinocur_a3f9`)
3. Backend saves profile to `config/speaker_profiles/{speaker_id}.json`
4. Backend sends welcome email with speaker_id (use Python smtplib with a system email for now, or log the email contents if SMTP not configured)
5. Backend kicks off scout.py in a background thread for this speaker
6. Returns speaker_id to frontend

**Email on registration:** The system must email the speaker their speaker_id after registration. For testing, use a simple SMTP setup or just print/log the email contents. The email should say: "Welcome to SpeakerAgent.AI! Your Speaker ID is: {speaker_id}. Save this — you'll use it to log in and view your leads."

**CORS:** Allow all origins for now (we'll lock it down later).
**Run with:** `uvicorn src.api.dashboard_api:app --host 0.0.0.0 --port 8000`

---

### STEP 11: Airtable Schema Setup

Create `scripts/init_airtable.py` that creates/verifies the Leads table via the Airtable API.

**IMPORTANT: There is NO Speakers table in Airtable.** Speaker profiles are stored as local JSON files in `config/speaker_profiles/`. Only leads go into Airtable.

**Table: Leads**
(All the fields from the field mapping table in Step 4)

**NOTE:** If the table already exists (it does — Justin's base is `appTbEES6nksXIObC`), just verify the field names match. The Triage Status field must have RED, YELLOW, GREEN as select options.

Also create `scripts/seed_speaker.py` to save Dr. Leigh's profile as a local JSON file at `config/speaker_profiles/leigh_vinocur.json` (this file was already defined in Step 3).

---

### STEP 12: Test and Run

After building everything:

1. **Test Airtable connection:**
```bash
python -c "from src.api.airtable import AirtableAPI; from config.settings import Settings; s = Settings(); a = AirtableAPI(s.AIRTABLE_API_KEY, s.AIRTABLE_BASE_ID); print('OK' if a.health_check() else 'FAIL')"
```

2. **Seed Dr. Leigh's profile:**
```bash
python -m scripts.seed_speaker
```

3. **Run the scout:**
```bash
python -m scripts.run_scout --speaker-profile config/speaker_profiles/leigh_vinocur.json
```

4. **Start the dashboard API:**
```bash
uvicorn src.api.dashboard_api:app --host 0.0.0.0 --port 8000
```

5. **Verify leads in Airtable** — check that records appeared with correct field names, scores, triage colors, and hooks.

---

## KNOWN ISSUES TO AVOID

These are the exact bugs we hit in Relevance.ai. Do NOT repeat them:

1. **NEVER send "TBD", "N/A", "Not Found", or "Manual Research Required" to any field.** Omit the field entirely if there's no data.
2. **NEVER send text to a Date field.** Only YYYY-MM-DD format or omit.
3. **NEVER send a string to the Match Score field.** Integer only (70, not "70%" or "70.0").
4. **Triage Status must be exactly "RED", "YELLOW", or "GREEN"** — case matters, these must exist as select options in Airtable.
5. **Status must be exactly "New"** on creation — not "new", not "NEW".
6. **Every hook must be unique.** Never reuse the same hook for different conferences.
7. **Every lead must check for duplicates before pushing.** Search by Conference Name + speaker_id.
8. **All 3 topics must be evaluated for every lead.** Never default to Topic 1 without checking Topics 2 and 3.

---

## SUCCESS CRITERIA

The build is done when:
- [ ] `python -m scripts.run_scout` runs end-to-end and pushes 5+ leads to Airtable
- [ ] Each lead has a non-zero Match Score (not all 0%)
- [ ] Each lead has the correct Triage Status derived from the score
- [ ] RED/YELLOW leads have unique, conference-specific hooks
- [ ] No Airtable push errors (no field mismatches, no type errors)
- [ ] Duplicate detection works (running scout twice doesn't create duplicate records)
- [ ] `uvicorn src.api.dashboard_api:app` starts and `GET /api/leads?speaker_id=xxx` returns data
- [ ] All 3 topics appear across different leads (not all "Triage Your Life")

---

## WHAT TO DO IF SOMETHING BREAKS

- **Google search rate limited:** Add longer delays (3-5 seconds) between queries, or reduce to 5 queries instead of 10
- **Claude API errors:** The hook generator has a fallback that generates a basic template hook without Claude. Make sure this works.
- **Airtable 422 error:** 99% of the time this means a field name mismatch or wrong data type. Print the exact error message and the payload you tried to send.
- **Scraping fails on a URL:** Skip it and move to the next one. Never let one bad URL crash the whole pipeline.

---

## AFTER THE BUILD

Once it's working, we need:
1. A cron job or scheduler to run the scout daily at 6 AM
2. The Dashboard API deployed (Railway, Render, or Vercel serverless)
3. The v0 frontend connected to the API

But first: **get the scout running and pushing real leads to Airtable tonight.**
