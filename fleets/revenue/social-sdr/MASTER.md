# Social SDR System — Master Architecture

**Version**: 1.0 | **Date**: 2026-03-27
**Owner**: Justin Bellware / AI Integrators

---

## What This Is

A unified, self-healing, self-improving Social SDR system that mimics a real human sales rep across Facebook, Instagram, and LinkedIn. It doesn't sell or promote — it engages with high-quality content, builds genuine connections, and naturally generates leads through authority and presence.

## The 3 Channels

| Channel | Engine | Why |
|---------|--------|-----|
| **Facebook** | Browser Use (local) | Groups, friend requests, DMs, posting, commenting |
| **Instagram** | Browser Use (local) | Follow, comment, like, DM, content posting |
| **LinkedIn** | Airtop (cloud) | Connection requests, engagement capture, signal detection |

**Plus email**: When the SDR finds a good prospect and can grab their email, it sends a quick personalized email through the cold email system on VPS (134.122.17.43).

---

## Architecture

```
┌──────────────────────────────────────────────────────┐
│                   YOU (Dashboard)                      │
│          http://134.122.17.43/?key=...                │
└───────────────────────┬──────────────────────────────┘
                        │
┌───────────────────────▼──────────────────────────────┐
│              ORCHESTRATOR (run.py)                     │
│  Self-healing loop · Daily scheduler · State manager  │
│  Error classification · Circuit breakers · Reporting  │
└──┬────────────┬────────────┬────────────┬────────────┘
   │            │            │            │
   ▼            ▼            ▼            ▼
┌────────┐ ┌────────┐ ┌──────────┐ ┌───────────┐
│FACEBOOK│ │INSTAGRAM│ │ LINKEDIN │ │ EMAIL     │
│Agent   │ │Agent    │ │ Agent    │ │ Bridge    │
│        │ │         │ │          │ │           │
│Browser │ │Browser  │ │ Airtop   │ │ VPS API   │
│Use     │ │Use      │ │ Cloud    │ │ SmartLead │
│Local   │ │Local    │ │ Agents   │ │           │
└────────┘ └─────────┘ └──────────┘ └───────────┘
   │            │            │            │
   └────────────┴────────────┴────────────┘
                        │
              ┌─────────▼─────────┐
              │    LEAD DATABASE   │
              │ SQLite + CSV sync  │
              │ → VPS Dashboard    │
              │ → Google Sheets    │
              └────────────────────┘
```

---

## What the SDR Actually Does (Daily Rhythm)

### Morning Session (7-9 AM) — Content + Posting
1. **Create content** for Facebook profile, Facebook groups, and Instagram
   - Authority posts, engagement questions, connection posts
   - Images generated via AI (Canva API or DALL-E)
   - Intentional minor typos/imperfections for human feel
   - NOT selling — educational, relatable, conversation-starting
2. **Post to Facebook profile** (1 post)
3. **Post to 1-3 Facebook groups** (different content per group)
4. **Post to Instagram** (1 post + story)

### Mid-Morning Session (9-11 AM) — Engagement
5. **Facebook group engagement** — Browse 5 hot groups
   - Comment on 5 posts per group (quality, value-adding)
   - Like relevant posts
   - Save good posts for future reference
   - Share relevant posts to profile
   - Find ICP-matching people from comments/likes
6. **Instagram engagement** — Browse target accounts
   - Like 30-50 posts from ICP-matching accounts
   - Comment on 15-20 posts (genuine, relevant)
   - Follow 25-30 new ICP-matching accounts
   - Watch stories of existing connections

### Afternoon Session (12-2 PM) — Outreach
7. **Respond to all comments** on your posts (fast — algorithm boost)
8. **Facebook friend requests** (up to 20/day) from engaged group members
9. **Facebook DMs** (up to 30/day) — opener → rapport → qualify → CTA
10. **Instagram DMs** (up to 30/day) — to engaged followers
11. **LinkedIn** (via Airtop) — connection requests, DMs to accepted connections

### Late Afternoon Session (3-5 PM) — Lead Work
12. **Work conversations** — Follow up on open DM threads across all platforms
13. **Qualify leads** — Score based on ICP match, engagement, signals
14. **Scrape emails** — When a prospect looks promising, find their email
15. **Send personalized email** — Push to cold email system for custom outreach
16. **Update database** — Log all contacts, conversations, lead scores

### Evening (6 PM) — Reporting
17. **Daily summary** — Stats on engagement, leads generated, conversations started
18. **Self-improvement check** — What worked, what didn't, adjust for tomorrow
19. **Database sync** — Push leads to Google Sheets and VPS dashboard

---

## Self-Healing Framework

Adapted from self-healing-template (52 operational rules).

### Two-Layer Architecture

**Layer 1: Preflight Health Checks** (before every session)
- Browser session alive? If not → restart
- Platform login valid? If not → re-authenticate
- Daily limits not exceeded? If exceeded → skip channel
- API keys valid? If not → alert and pause
- Database accessible? If not → repair

**Layer 2: Auto-Fix Loop** (during execution)
```
detect error → classify → attempt fix → recheck → retry (max 2)
```

Error classifications:
- **Transient**: Network timeout, page load failure → retry after delay
- **Environmental**: Browser crash, session expired → restart session
- **Data**: Invalid profile, missing field → skip + log
- **Logic**: Unexpected page state → screenshot + escalate
- **Resource**: Rate limited, daily cap hit → pause channel + continue others

### Circuit Breakers
| Trigger | Action |
|---------|--------|
| FB friend request blocked | Pause FB friends for 24hrs |
| IG follow limit hit | Pause IG follows for 24hrs |
| Any platform ban warning | STOP ALL on that platform, alert owner |
| 3+ errors in 10 min on one channel | Pause that channel for 1hr |
| Browser crash 3x in a row | Restart entire browser, alert owner |

---

## Self-Improving Framework

Weekly optimization cycle (inspired by Karpathy autoresearch, from OpenClaw SDR Agent):

### Metrics Tracked
- **Engagement rate**: Comments/likes received per post
- **Reply rate**: DM responses / DMs sent
- **Conversation rate**: Qualified leads / conversations started
- **Booking rate**: Calls booked / qualified leads
- **Hot group score**: Which groups yield the most leads
- **Best posting times**: When engagement peaks
- **Best comment styles**: Which comment approaches get most replies
- **Best DM openers**: Which templates convert best

### Weekly Improvement Loop
1. **Analyze**: Pull last 7 days of metrics from database
2. **Identify winners**: Which posts, comments, DMs performed best
3. **Generate variants**: Create 2-3 new variations of winning templates
4. **Retire losers**: Downweight or remove underperforming templates
5. **Update configs**: Write new templates to config files
6. **Log changes**: Record what changed and why in improvement_log.md

---

## Content Quality Rules

### What the SDR Posts
- Educational tips about AI, business efficiency, delegation
- Engagement questions ("What's your biggest challenge with X?")
- Connection posts ("Let's network! What do you do?")
- Wins/stories (case studies without naming clients)
- Industry observations and trends

### What the SDR NEVER Posts
- Direct sales pitches
- Price mentions
- "DM me for more info"
- Spammy calls to action
- Identical posts across groups on same day
- Emojis overload (max 1-2 per post)
- Links in first post (add in comments if needed)

### Comment Quality Standard
Every comment must:
1. Be relevant to the post topic
2. Add genuine value or ask a thoughtful question
3. Be 1-3 sentences (not essays)
4. Open a conversation loop (question or insight that invites response)
5. Never mention your business or service
6. Sound like a real person — contractions, casual tone, occasional typo

### DM Quality Standard
- Reference something specific (their post, their profile, shared group)
- Never pitch in the first 3 messages
- Follow the sequence: Opener → Rapport → Qualify → CTA (over multiple messages/days)
- CTA is always a soft ask: "Would you be open to a quick call?"
- If they say no, thank them and move on gracefully

---

## File Structure

```
Social-SDR-System/
├── MASTER.md                    # This file — architecture bible
├── CLAUDE.md                    # Self-healing rules + agent instructions
├── run.py                       # Main CLI orchestrator
├── config/
│   ├── settings.yaml            # Global settings, API keys, limits
│   ├── persona.yaml             # SDR identity, voice, tone
│   ├── icp.yaml                 # ICP scoring criteria
│   └── platforms/
│       ├── facebook.yaml        # FB-specific config, groups, limits
│       ├── instagram.yaml       # IG-specific config, targets
│       └── linkedin.yaml        # LinkedIn config (Airtop agent refs)
├── agents/
│   ├── facebook_agent.py        # Facebook engagement + outreach
│   ├── instagram_agent.py       # Instagram engagement + outreach
│   ├── linkedin_agent.py        # LinkedIn (Airtop bridge)
│   ├── email_bridge.py          # Push leads to cold email system
│   ├── content_creator.py       # Generate posts + images
│   └── conversation_worker.py   # Work open DM threads
├── skills/
│   ├── group_engager.py         # Comment + like in FB groups
│   ├── friend_requester.py      # Send FB friend requests
│   ├── dm_engine.py             # Multi-stage DM conversations
│   ├── post_publisher.py        # Publish content to FB/IG
│   ├── comment_responder.py     # Auto-reply to comments on your posts
│   ├── lead_scraper.py          # Extract emails/info from profiles
│   └── ig_engager.py            # IG follow/like/comment
├── templates/
│   ├── posts/                   # Post templates by type
│   ├── comments/                # Comment templates by context
│   ├── dms/                     # DM sequence templates
│   └── emails/                  # Email templates for bridge
├── scripts/
│   ├── self_heal.py             # Health check + auto-fix
│   ├── self_improve.py          # Weekly optimization loop
│   ├── db_manager.py            # Database operations
│   └── export_leads.py          # Export to Sheets/VPS
├── state/
│   ├── social_sdr.db            # SQLite database
│   ├── session_state.json       # Current session tracking
│   └── improvement_log.md       # Self-improvement changelog
├── dashboard/
│   └── (future: local web dashboard)
└── docs/
    ├── SETUP.md                 # How to set up from scratch
    ├── PLAYBOOK.md              # The organic engine playbook adapted
    └── TROUBLESHOOTING.md       # Common issues + fixes
```

---

## Integration Points

### Cold Email System (VPS 134.122.17.43)
- When SDR finds a qualified lead with an email → push via API
- Lead goes into enrichment → email generation → SmartLead send
- Dashboard shows both social + email pipeline

### Airtop LinkedIn Agents
- 7 pre-built agent configs in `/airtop_linkedin/`
- LinkedIn engagement capture → feeds lead database
- Connection builder → warm touches before cold email
- Building during free window through April 24, 2026

### Paperclip (Future)
- Orchestration layer for managing multiple SDR instances
- Org chart, budgets, audit trails
- Multi-client deployment

### Google Sheets
- Daily lead export for manual review
- Shared pipeline visibility

---

## Technology Stack

| Component | Tool | Cost |
|-----------|------|------|
| Facebook + Instagram automation | Browser Use (local, open source) | Free (your Anthropic key) |
| LinkedIn automation | Airtop (cloud) | $26/mo starter |
| Cold email sending | SmartLead | $94/mo |
| Pre-warmed email inboxes | PrimeForge | ~$77/mo |
| Email warmup infrastructure | Mailin | $299/mo |
| VPS (dashboard + email pipeline) | DigitalOcean | $6/mo |
| AI (email gen, comments, research) | Claude API | ~$20/mo |
| Browser Use Cloud (backup) | Browser Use | Pay per task |
| **Total** | | **~$522/mo** |

---

## What This Consolidates

This project replaces and unifies:
- `/Sales Offers/social_sdr/` (Browser Use FB/IG scripts)
- `/Sales Offers/airtop_linkedin/` (LinkedIn agent configs)
- `/Orgo Computer Use Agents/` (SDR fleet architecture)
- `/Paperclip Businesses/` (Master plan + FB/IG research)
- `/Desktop - Justin - Main/Claude Code LinkedIn SDR/` (old LinkedIn SDR)
- `/Desktop - Justin's Mac mini/Dream SDR/` (deprecated)
- OpenClaw SDR Agent repo (agent architecture + self-improving loop)
- Self-healing template repo (52 rules + error classification)
