# AI Daily Tutor

A fully automated AI briefing system that runs every morning at 6:30 AM, pulls from multiple sources, and delivers a structured daily update to Slack — with audio lessons, social media posts, and a Dragon Ball Z progression system.

## What It Does

Every morning at 6:30 AM ET, the system:

1. **Scrapes** AI news from YouTube channels, official blogs, and DuckDuckGo web search
2. **Synthesizes** the most important updates across 6 content buckets
3. **Posts to Slack** in 3 layers:
   - Layer 1: 10-second signal scan (1 line per bucket + XP badge)
   - Layer 2: Full rundown with social media posts ready to copy
   - Layer 3: Deep-dive audio lesson (Mon–Thu) or avatar video (Friday)
4. **Auto-posts** to LinkedIn and Facebook (if Chrome is running locally)
5. **Tracks XP** via the Dragon Ball Z level system
6. **Saves** everything to a knowledge base for weekly/monthly digests

## Content Buckets

| Bucket | What It Tracks |
|--------|---------------|
| `claude` | Anthropic / Claude updates |
| `codex` | OpenAI / Codex updates |
| `perplexity` | Perplexity AI updates |
| `gemini` | Google DeepMind / Gemini updates |
| `open_source` | Open-source LLMs (productivity impact only) |
| `builder` | Workflow design, prompt engineering, automation wins |

## Dragon Ball Z Level System

| Level | Name | XP Required |
|-------|------|-------------|
| 1 | 🥋 Novice | 0 |
| 2 | ⚡ Beginner | 7 XP |
| 3 | 🔥 Practitioner | 30 XP |
| 4 | 💥 Over 9000 | 90 XP |
| 5 | 🌟 Super Saiyan | 180 XP |

Earn +1 XP each day the pipeline runs with new content.

## Architecture

```
06:30 AM daily (GitHub Actions cron)
  ↓
INGEST (parallel)
  ├── YouTube RSS (6 named channels)
  ├── Blog RSS (Anthropic, OpenAI, Perplexity, Google DeepMind, HuggingFace)
  ├── DuckDuckGo web search (1 query per bucket, no API key)
  └── GitHub watcher (earlyaidopters/second-brain)

SYNTHESIZE
  ├── Deduplicate + score by recency, bucket priority, novelty
  ├── Top item per bucket → ConceptOfTheDay
  └── Weekly/monthly digest on Fridays / 1st of month

LEVEL SYSTEM
  ├── Award XP, update streak
  └── Detect level-up → special Slack notification

SLACK LAYER 1 (main message)
  Signal scan: 1 line per bucket + level badge

SOCIAL MEDIA
  Claude Haiku → LinkedIn (150-300 words) + Facebook (100-200 words) posts

SLACK LAYER 2 (thread)
  Full rundown + social posts block + weekly/monthly digest

LESSON
  ├── Mon–Thu: ElevenLabs TTS → MP3 audio lesson
  └── Friday: HeyGen avatar video (weekly highlight)

KNOWLEDGE BASE
  Append-only JSON store for weekly/monthly digests

SLACK LAYER 3 (thread)
  Lesson text + audio/video attachment

BROWSER POST (silent fail if Chrome not running)
  Playwright CDP → LinkedIn + Facebook
```

## Setup

### 1. Fork and Clone

```bash
git clone https://github.com/YOUR_USERNAME/ai-research-engine.git
cd ai-research-engine
pip install -r requirements.txt
playwright install chromium
```

### 2. Create GitHub Secrets

In your GitHub repo → **Settings → Secrets and variables → Actions**, add:

| Secret | Where to get it |
|--------|----------------|
| `ANTHROPIC_API_KEY` | console.anthropic.com |
| `ELEVENLABS_API_KEY` | elevenlabs.io/app/api-key |
| `HEYGEN_API_KEY` | app.heygen.com/api-key |
| `SLACK_BOT_TOKEN` | api.slack.com/apps → your app → OAuth tokens |

### 3. Configure Sources

Edit `config/youtube_channels.yaml` to add/remove YouTube channels by bucket.

Edit `config/lesson_style.yaml` to change the lesson format, ElevenLabs voice, or backend selection.

### 4. Enable GitHub Actions

Push to `main` — the workflow triggers automatically at 6:30 AM ET daily.

To trigger manually: **GitHub → Actions → AI Daily Tutor → Run workflow**.

## Slack Setup

The bot needs these OAuth scopes:
- `chat:write` — post messages
- `files:write` — upload audio files
- `channels:read` — find channel IDs

Invite the bot to your `#ai-daily` channel and update `SLACK_CHANNEL` in `src/tutor_main.py` with your channel ID.

## Social Media Auto-Posting (Optional)

For auto-posting to LinkedIn and Facebook, launch Chrome with remote debugging before the pipeline runs:

```bash
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --remote-debugging-port=9222
```

If Chrome isn't running, the pipeline continues silently — posts appear in Slack for manual copy-paste.

## Local Development

```bash
# Dry run (no Slack posts, no API calls for audio/video)
python src/tutor_main.py --dry-run

# Force Friday mode (HeyGen video) for testing
python src/tutor_main.py --force-heygen
```

Set env vars in `.env.tutor` (gitignored):

```
ANTHROPIC_API_KEY=...
ELEVENLABS_API_KEY=...
HEYGEN_API_KEY=...
SLACK_BOT_TOKEN=...
```

## Cost Estimate

| Component | Cost |
|-----------|------|
| ElevenLabs audio (Mon–Thu) | ~$0.10/day |
| HeyGen avatar video (Friday) | ~$2.00/week |
| Anthropic API (Claude Haiku) | ~$0.01/day |
| **Monthly total** | **~$12–15** |

## File Structure

```
ai-research-engine/
├── .github/workflows/daily-tutor.yml   # GitHub Actions cron job
├── config/
│   ├── youtube_channels.yaml           # Named YouTube channels per bucket
│   ├── lesson_style.yaml               # ElevenLabs/HeyGen backend config
│   ├── levels.yaml                     # DBZ level definitions + tips
│   ├── learning_sources.yaml           # RSS feed sources
│   └── github_watch.yaml              # GitHub repos to watch
├── src/
│   ├── tutor_main.py                   # Main entry point
│   ├── ingest/
│   │   ├── youtube.py                  # YouTube RSS + transcript fetch
│   │   ├── blog_rss.py                 # Official platform blog RSS
│   │   ├── web_search.py               # DuckDuckGo search (no API key)
│   │   └── github_watch.py             # GitHub commit/release watcher
│   ├── analyze/
│   │   └── tutor_synthesizer.py        # Score, deduplicate, rank items
│   └── output/
│       ├── video_lesson.py             # HeyGen + ElevenLabs backends
│       ├── elevenlabs_backend.py       # ElevenLabs TTS → MP3 → Slack
│       ├── social_media.py             # Claude Haiku → LinkedIn/Facebook posts
│       ├── browser_post.py             # Playwright CDP → auto-post
│       ├── knowledge_base.py           # Append-only lesson store
│       └── level_tracker.py            # XP system + DBZ levels
├── requirements.txt
└── README.md
```
