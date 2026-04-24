# 10X VA Content Dashboard

**The AI-powered command center for running a YouTube content operation with a two-person team.**

Built for the [10X VA](https://www.youtube.com/@10xva) YouTube channel, this dashboard turns daily end-of-day reports into fully written video scripts, manages a multi-series content calendar, and keeps a CEO and VA accountable to each other --- all powered by Claude AI.

---

## What This Does

Most content dashboards are glorified spreadsheets. This one actually *produces* content.

When Audrey (the VA) or Justin (the CEO) submits their end-of-day report, the system:

1. **Extracts structured data** from freeform text using Claude AI --- tasks, accomplishments, projects, issues, and solutions
2. **Generates a complete video script** tailored to the person's series, tone, and style guidelines
3. **Syncs everything to Airtable** for external tracking
4. **Sends email and push notifications** with the full report + generated script
5. **Routes content ideas** dropped in chat to the right person's tab automatically

The result: a two-person team producing 5-6 episodes per week across 4 YouTube series, with AI handling the writing, analysis, and coordination.

---

## The Dashboard

### Main View
- **Stats bar** --- episodes recorded, total count, weekly progress, day streak
- **Weekly calendar** --- color-coded schedule across all 4 series
- **Daily checklist** --- task tracking for both team members with cross-visibility
- **Diary prompts** --- rotating daily prompts to spark authentic diary content
- **EOD submission form** --- submit reports with optional Loom video links and transcripts
- **AI-generated scripts** --- scripts produced from EOD reports, ready to record

### Person Tabs (Audrey / Justin)
- Episode list with status tracking (draft -> recorded -> edited -> published)
- Content ideas board with priority levels and source URLs
- Generated script archive per person
- Series foundation documents for reference

### EOD Reports Tab
- Full history of all end-of-day submissions
- AI-extracted insights (expandable per report)
- Links to generated scripts
- Filter by team member

### Chat Tab
- Conversational AI assistant with full context of the content library
- **Smart idea routing** --- drop a video idea in chat and it automatically detects it, assigns it to the right series and person, and adds it to their content ideas board
- Brainstorm, refine scripts, get feedback on talking points

---

## The Content Pipeline

A separate 4-agent pipeline (`pipeline/content_pipeline.py`) that processes topics from a queue:

| Agent | Role | Output |
|-------|------|--------|
| **Topic Researcher** | Takes a topic idea and produces a complete research brief | Research brief with hooks, talking points, SEO terms |
| **Script Writer** | Turns the brief into a ready-to-record script | Full script with screen directions and exact prompts |
| **Script Editor** | Tightens, cuts filler, checks specificity | Polished final script with editor notes |
| **Title Strategist** | Creates YouTube metadata | Title, description, tags, thumbnail concept |

Supports 4 content series with different tones and formats:
- **Diary of an AI VA** --- Audrey's raw, personal diary running 5 AI agent teams
- **Diary of an AI CEO** --- Justin's business diary on hiring, building, and shipping with AI
- **10X VA Training** --- Structured tutorials for training teams on AI
- **Straight AI** --- Pure AI tool reviews, demos, and workflow walkthroughs

---

## Deploy It Yourself

This is designed to run on a single $24/month DigitalOcean droplet. Here's how to get it running from scratch.

### Prerequisites
- A server (Ubuntu 22.04+ recommended) --- DigitalOcean, AWS, Linode, whatever you have
- Python 3.10+
- A Claude API key from [console.anthropic.com](https://console.anthropic.com)

### Step 1: Get the code on your server

```bash
ssh root@your-server-ip

# Clone the repo
git clone https://github.com/jbellsolutions/tenxva-dashboard.git /opt/tenxva

# Or if you just want to copy files manually:
mkdir -p /opt/tenxva
cd /opt/tenxva
# (upload the files however you prefer)
```

### Step 2: Set up your environment

```bash
cd /opt/tenxva

# Copy the example env file and fill in your values
cp .env.example .env
nano .env
```

**The only required value is `ANTHROPIC_API_KEY`.** Everything else has sensible defaults or is optional.

Change `DASH_PIN` to whatever PIN you want to use to log in.

### Step 3: Install dependencies

```bash
pip3 install flask anthropic gunicorn
```

That's it. Three packages. No build step, no Node, no Docker required.

### Step 4: Create content directories

```bash
mkdir -p /opt/tenxva/series
mkdir -p /opt/tenxva/scripts
mkdir -p /opt/tenxva/briefs
mkdir -p /opt/tenxva/metadata
mkdir -p /opt/tenxva/topics
```

### Step 5: Start the dashboard

**Quick start (for testing):**
```bash
cd /opt/tenxva/dashboard
python3 app.py
```

The dashboard will be running at `http://your-server-ip:3000`.

**Production (runs as a system service, auto-restarts):**
```bash
cd /opt/tenxva/dashboard
bash setup.sh
```

This creates a systemd service that:
- Runs Gunicorn with 2 workers on port 3000
- Auto-restarts if it crashes
- Starts on boot
- Opens port 3000 in the firewall

### Step 6: Log in

Open `http://your-server-ip:3000` in your browser. Select your user, enter the PIN you set in `.env`, and you're in.

### Step 7 (Optional): Set up the content pipeline

If you want automated topic-to-script generation:

```bash
# Add topics to the queue
echo "How to use Claude Code without being a developer" >> /opt/tenxva/topics/queue.md
echo "[VA] My first week managing AI agent teams" >> /opt/tenxva/topics/queue.md
echo "[CEO] Why I hired a $5/hr VA to run 5 departments" >> /opt/tenxva/topics/queue.md

# Run the pipeline
cd /opt/tenxva
python3 pipeline/content_pipeline.py

# Or set up a daily cron
crontab -e
# Add: 0 6 * * * cd /opt/tenxva && python3 pipeline/content_pipeline.py >> /opt/tenxva/logs/pipeline.log 2>&1
```

Prefix topics with `[CEO]`, `[VA]`, `[TRAINING]`, or `[AI]` to target a specific series. No prefix defaults to Straight AI.

### Step 8 (Optional): Set up notifications

**Push notifications** via [ntfy.sh](https://ntfy.sh) (free, no account needed):
1. Install the ntfy app on your phone
2. Subscribe to a topic name (e.g., `my-content-dashboard`)
3. Set `NTFY_TOPIC=my-content-dashboard` in your `.env`

**Email notifications** via [Resend](https://resend.com) (free tier: 100 emails/day):
1. Create a free account at resend.com
2. Get your API key
3. Set `RESEND_API_KEY` and `NOTIFY_EMAIL` in your `.env`

**Airtable sync** (optional):
1. Create an Airtable base with tables named "EOD" and "EOD Summary"
2. Generate a Personal Access Token at airtable.com/create/tokens
3. Set `AIRTABLE_PAT` and `AIRTABLE_BASE_ID` in your `.env`

---

## Customizing for Your Team

This was built for a specific two-person team, but the structure adapts easily:

- **Change team members**: Edit the `DIARY_PROMPTS`, `DEFAULT_TASKS`, and `SERIES_META` dictionaries in `dashboard/app.py`
- **Change content series**: Update `SERIES_META` with your own series names, colors, and hosts
- **Change the PIN**: Set `DASH_PIN` in your `.env`
- **Add team members**: Add new entries to the login dropdown in `templates/login.html` and update the matching data structures

---

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Backend | Python / Flask |
| Frontend | Vanilla JS + CSS (no framework, no build step) |
| Database | SQLite (zero config, lives in a single file) |
| AI | Claude API (Anthropic) |
| Server | Gunicorn behind systemd |
| Notifications | ntfy.sh (push) + Resend (email) |
| External sync | Airtable API |

Total dependencies: **3 Python packages** (Flask, Anthropic, Gunicorn).

---

## File Structure

```
tenxva-dashboard/
  dashboard/
    app.py              # Flask backend --- all routes, AI pipeline, database
    setup.sh            # One-command production deploy script
    requirements.txt    # Python dependencies
    templates/
      login.html        # PIN-based login page
      index.html        # Main dashboard SPA
    static/
      app.js            # Frontend logic --- tabs, API calls, chat, EOD forms
      styles.css         # Dark theme UI
  pipeline/
    content_pipeline.py # 4-agent topic-to-script automation
  .env.example          # Environment variable template
  .gitignore
  README.md
```

---

## License

MIT. Use it, modify it, ship it.
