# Social SDR

An autonomous AI-powered Social Sales Development Representative that works Facebook, Instagram, and LinkedIn like a real human — building genuine relationships that naturally generate leads.

**It doesn't spam. It doesn't pitch in public. It engages, creates authority content, builds connections, and starts real conversations.**

```
┌─────────────┐   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│  FACEBOOK    │   │  INSTAGRAM  │   │  LINKEDIN   │   │   EMAIL     │
│  Browser Use │   │  Browser Use│   │   Airtop    │   │  SmartLead  │
│  (local)     │   │  (local)    │   │   (cloud)   │   │   (VPS)     │
└──────┬───────┘   └──────┬──────┘   └──────┬──────┘   └──────┬──────┘
       │                  │                  │                  │
       └──────────────────┴──────────────────┴──────────────────┘
                                    │
                          ┌─────────▼─────────┐
                          │    ORCHESTRATOR    │
                          │  Self-Healing      │
                          │  Self-Improving    │
                          │  Circuit Breakers  │
                          └─────────┬─────────┘
                                    │
                          ┌─────────▼─────────┐
                          │   LEAD DATABASE    │
                          │   + Dashboard      │
                          └───────────────────┘
```

---

## What It Does

### Daily Rhythm (Mimics a Real SDR)

| Time | Activity | Details |
|------|----------|---------|
| **7-9 AM** | Content + Posting | Create authority posts with AI-generated images, post to FB profile, FB groups, IG |
| **9-11 AM** | Engagement | Comment on 25+ posts across 5 FB groups, like/comment on IG, watch stories |
| **12-2 PM** | Outreach | Friend requests, DMs (opener → rapport → qualify → CTA over days) |
| **3-5 PM** | Lead Work | Follow up conversations, qualify leads, scrape emails, push to email system |
| **6 PM** | Reporting | Daily stats, self-improvement check, database sync |

### Platform Capabilities

**Facebook** (via Browser Use — runs locally, free):
- Join and engage in groups (comment, like, share)
- Send friend requests to ICP-matching members
- Multi-stage DM conversations (opener → rapport → qualify → soft CTA)
- Post content to profile and groups
- Respond to all comments on your posts (algorithm boost)
- Find and save relevant posts

**Instagram** (via Browser Use — runs locally, free):
- Follow ICP-matching accounts
- Like and comment on target posts
- DM engaged followers
- Post content + stories
- Watch stories of connections

**LinkedIn** (via Airtop — cloud, $26/mo):
- Capture engagement signals from high-value posts
- Score leads against ICP criteria
- Send personalized connection requests
- Monitor competitors and industry trends
- Detect hiring/buying signals

### Safety Limits (Hard-Coded, Non-Negotiable)

| Platform | Action | Daily Max |
|----------|--------|-----------|
| Facebook | Friend requests | 20 |
| Facebook | DMs | 30 |
| Facebook | Comments/group | 5 |
| Instagram | Follows | 50 |
| Instagram | DMs | 30 |
| Instagram | Comments | 40 |
| LinkedIn | Connection requests | 10 |

---

## Self-Healing

The system monitors itself and recovers from failures automatically.

**Preflight Health Checks** — Before every session:
- Browser session alive?
- Platform login valid?
- Daily limits not exceeded?
- API keys valid?
- Database accessible?

**Error Classification + Auto-Fix:**

| Error Type | Example | Auto-Fix |
|------------|---------|----------|
| Transient | Network timeout | Retry after 30s (max 2) |
| Environmental | Browser crash | Restart session |
| Data | Missing profile | Skip + log + continue |
| Resource | Rate limited | Pause channel 2hrs |
| Logic | Unexpected state | Screenshot + alert owner |

**Circuit Breakers:**
- 3 consecutive errors → pause channel for 1 hour
- Platform "too fast" warning → pause 2 hours
- Account restriction → STOP ALL + alert owner immediately
- Recovery: resume at 50% speed for 30 min after any pause

---

## Self-Improving

Weekly optimization cycle (inspired by [Karpathy's autoresearch](https://karpathy.ai)):

1. **Analyze** — Pull 7 days of engagement metrics
2. **Identify winners** — Top 3 performing posts, comments, DM openers
3. **Identify losers** — Bottom 3 performers
4. **Generate variants** — Create new variations of winners
5. **Retire losers** — Downweight underperformers
6. **Update configs** — Write new templates automatically
7. **Log changes** — Track what changed and why

Metrics tracked: engagement rate, reply rate, conversation rate, booking rate, hot group scores, best posting times, best comment styles, best DM openers.

---

## Quick Start

### Prerequisites

- Python 3.11+
- [Browser Use](https://github.com/browser-use/browser-use) installed
- Anthropic API key
- Facebook, Instagram, and/or LinkedIn accounts

### Setup

**1. Clone the repo:**
```bash
git clone https://github.com/jbellsolutions/social-sdr.git
cd social-sdr
```

**2. Drop the link into Claude Code and let it walk you through setup:**
```bash
claude
```
Then say:
> "I just cloned the social-sdr repo. Help me get set up."

Claude will read the CLAUDE.md, understand the project, and walk you through:
- Installing dependencies
- Configuring your API keys
- Setting up browser profiles for each platform
- Customizing your persona and ICP
- Running your first test engagement

**3. Or set up manually:**
```bash
# Install dependencies
pip install browser-use pyyaml anthropic

# Install browser
playwright install chromium

# Copy and edit your config
cp config/settings.yaml config/settings.local.yaml
# Edit settings.local.yaml with your API keys

# Initialize the database
python run.py init-db

# Test with one Facebook group
python run.py facebook-engage --test

# Check your stats
python run.py stats
```

### Configuration

Edit `config/persona.yaml` to match your voice and identity.
Edit `config/icp.yaml` to match your ideal customer.
Edit `config/settings.yaml` for API keys, limits, and schedule.

---

## Project Structure

```
social-sdr/
├── README.md                     # You're here
├── CLAUDE.md                     # Agent rules — drop repo link in Claude Code
├── MASTER.md                     # Full architecture bible
│
├── config/
│   ├── settings.yaml             # API keys, limits, schedule, circuit breakers
│   ├── persona.yaml              # SDR identity, voice, tone, expertise
│   ├── icp.yaml                  # Lead scoring criteria + thresholds
│   └── platforms/
│       └── linkedin_agents/      # 7 Airtop agent configs (JSON)
│
├── agents/
│   ├── config.py                 # Shared settings + template pools
│   └── db.py                     # SQLite database layer
│
├── skills/
│   ├── group_engager.py          # FB group commenting + liking
│   ├── friend_requester.py       # FB friend requests + opener DMs
│   ├── post_publisher.py         # FB/IG content posting
│   ├── ig_engager.py             # IG follow/like/comment/DM
│   └── comment_responder.py      # Auto-reply on both platforms
│
├── scripts/
│   ├── self_heal.py              # Health checks, circuit breakers, error recovery
│   └── self_improve.py           # Weekly optimization + A/B testing
│
├── templates/
│   ├── dms/                      # DM sequences + LinkedIn connection messages
│   ├── emails/                   # Email sequences (first touch → breakup)
│   ├── posts/                    # Post templates by type
│   └── comments/                 # Comment templates by context
│
├── state/
│   ├── social_sdr.db             # Lead database (SQLite)
│   └── improvement_log.md        # Self-improvement changelog
│
└── docs/
    └── SETUP.md                  # Detailed setup guide
```

---

## How It Works (Under the Hood)

### The Comment Engine

The SDR doesn't leave generic comments. It uses Claude to generate contextually relevant responses based on:
- The post content
- The poster's profile/industry
- Your persona and expertise areas
- What kind of comment will open a conversation loop

Every comment adds value or asks a thoughtful question. Never mentions your business.

### The DM Engine

Multi-stage conversation system:
```
Day 1: Opener — reference something specific about them
Day 2-3: Rapport — genuine interest in their business
Day 4-5: Qualify — discover if they have a problem you solve
Day 6-7: CTA — soft ask for a call (only if qualified)
```

Never pitches in the first 3 messages. If they're not qualified, thanks them and moves on.

### The Human Mimicry Layer

- Randomized delays (30-120s between actions)
- Variable daily start times (±30 min)
- Session breaks (5-10 min every 30 min)
- Occasional minor typos (1 in 20 messages)
- Mixed sentence lengths and casual grammar
- Per-character typing delays

### Lead Scoring

Every contact is scored 0-100 across 5 dimensions:
- Company size (20 pts)
- Industry match (25 pts)
- Title/role (25 pts)
- Engagement level (15 pts)
- Buying signals (15 pts)

**Hot** (75+) → Full DM sequence + email outreach
**Warm** (50-74) → Engage, friend/follow, DM if they engage back
**Cool** (30-49) → Like their content, wait for signals
**Skip** (<30) → Don't pursue

---

## Integration

### Cold Email System
When the SDR finds a qualified lead with an email, it pushes to the cold email pipeline for hyper-personalized outreach. The prospect gets a LinkedIn connection request on Monday, sees your content on Tuesday, gets a cold email on Wednesday. Surround sound.

### Airtop LinkedIn Agents
7 pre-configured agents for LinkedIn automation during [Airtop's free building window](https://airtop.ai):
1. Engagement Lead Capture
2. ICP Scoring + Enrichment
3. Connection Builder
4. Competitor Monitor
5. Hiring Signal Scraper
6. Post Engagement Automator
7. CRM Sync

### Dashboard
Connects to the monitoring dashboard for real-time stats on engagement, leads, conversations, and bookings.

---

## Cost

| Component | Monthly Cost |
|-----------|-------------|
| Browser Use (local, open source) | Free |
| Anthropic API (Claude for comments/DMs) | ~$20 |
| Airtop (LinkedIn agents) | $26 |
| **Total for social channels** | **~$46/mo** |

Optional add-ons:
| Component | Monthly Cost |
|-----------|-------------|
| SmartLead (cold email) | $94 |
| PrimeForge (pre-warmed inboxes) | $77 |
| VPS (dashboard) | $6 |

---

## Content Rules

### What the SDR Posts
- Educational tips about AI, efficiency, delegation
- Engagement questions ("What's your biggest challenge with X?")
- Connection posts ("Let's network!")
- Industry observations and trends
- Wins and case studies (no client names)

### What the SDR NEVER Does
- Pitches or promotes in comments/posts
- Mentions pricing
- Says "DM me for more info"
- Posts identical content to multiple groups same day
- Sends generic/template messages
- Pushes after rejection
- Exceeds platform limits

---

## Contributing

1. Fork it
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

MIT

---

## Acknowledgments

Built on:
- [Browser Use](https://github.com/browser-use/browser-use) — Open source AI browser automation
- [Airtop](https://airtop.ai) — Cloud browser automation with anti-detection
- [Anthropic Claude](https://anthropic.com) — AI for comment/DM generation
- Self-healing patterns from [self-healing-template](https://github.com/jbellsolutions/self-healing-template)
- Self-improving loop inspired by [Karpathy's autoresearch](https://karpathy.ai)

---

**Built by [Justin Bellware](https://github.com/jbellsolutions) / AI Integrators**
