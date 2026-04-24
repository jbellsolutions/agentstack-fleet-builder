# SpeakerAgent.AI — AI Council Brief

**Date:** March 27, 2026
**Submitted by:** Justin Bellware (jbellsolutions)
**Project:** SpeakerAgent.AI
**Stage:** Live — Week 1 of 90-Day GTM Sprint

---

## What Is This

SpeakerAgent.AI is an AI-powered business development system purpose-built for professional speakers. It replaces the broken, expensive, manual process of speaker marketing and booking with a fully automated, always-on agent that:

- Finds relevant speaking opportunities across the internet
- Drafts personalized outreach emails in the speaker's voice
- Tracks conversations, follow-ups, and pipeline
- Delivers weekly business intelligence reports

The founder is **Tony (Dr. Leigh)** — a Navy rescue diver turned Wall Street director turned clinical speaker. He is the first customer and the origin story.

---

## Business Model

| Tier | Price | Who |
|---|---|---|
| Alpha Founding | Free forever | First 50 by invite only |
| Beta | TBD | Waitlist, Weeks 3–5 |
| Pro | Paid (MRR) | Opens Month 2 |

Revenue model: SaaS + white-glove onboarding + referral network.

---

## 90-Day GTM Plan (Active)

### Parallel Execution Structure

**Track 1: Authority Content + Engagement (Weeks 2–12)**
- Daily LinkedIn posts in Tony's voice (Powell, Marquet, Sinek profiles)
- Strategic commenting, DMs, connection campaigns
- The Operator's Edge newsletter

**Track 2: Soft Launch + Beta (Weeks 2–12, parallel)**
- Email system live Week 2 — nurture to waitlist
- Beta selection: 20–40 users from waitlist, Weeks 3–5+
- Cold email engine activated Week 3
- White-glove onboarding: first match in 24 hours

**Track 3: Full GTM Execution (Month 2)**
- All engines firing simultaneously
- Podcast outreach (Tony as guest — AI + speaking + leadership)
- 3+ case studies collected
- Pro paid tier opens

### 90-Day KPI Checkpoints

| Checkpoint | Date | Targets |
|---|---|---|
| Day 30 | Apr 26 | 20 alpha onboarded, 50+ waitlist, 12+ posts, cold email live |
| Day 60 | May 26 | 40+ beta active, 100+ waitlist, 3+ case studies, inbound leads |
| Day 90 | Jun 25 | 3+ podcast bookings, first MRR, 5K+ followers, GTM autonomous |

---

## What's Been Built

### Live Systems
- **Ops Dashboard** — Next.js app deployed on Railway with: GTM plan tracker, content calendar, LinkedIn analytics stub, Jira/GitHub sync, AI assistant (Tony's voice), task management
- **Waitlist + Beta Page** — Deployed and capturing signups
- **Alpha Program** — Fully scoped: invite flow, onboarding call framework, founding member structure
- **Tony's Voice System** — Three voice profiles active (Powell urgency, Marquet authority, Sinek purpose)

### Strategy Documents
- GTM Agreement (ready to sign)
- Competitive analysis
- Full GTM strategy (one-pager + detailed)
- LinkedIn content plan (30 days, post-by-post)
- Alpha invite email (3 versions)
- Lead targeting guide
- Newsletter plan

### Product Docs
- Founder's Master Manual
- SaaS inputs architecture
- Workforce architecture
- Pricing model
- User profile schema
- Terms of Service + Privacy Pledge

### Emails + Copy
- Recruitment email sequences
- Welcome email
- Follow-up (The Bump)
- Weekly client report template
- Beta announcement post
- FAQ

---

## Repo Structure

```
speakeragent-council/
├── COUNCIL_BRIEF.md          ← This document
├── README.md                 ← Navigation guide
├── 01-gtm/                   ← Agreement, strategy, content plan, emails
├── 02-product-docs/          ← Product specs, pricing, ToS, architecture
├── 03-emails-and-copy/       ← All email templates and copy assets
├── 04-ops-dashboard/         ← Full Next.js source code (Railway-deployed)
├── 05-conversation-history/  ← Full Claude build conversation logs
├── 06-media-and-assets/      ← PDFs, decks, screenshots
└── 07-build-specs/           ← Technical build instructions and blueprints
```

---

## Key Questions for the Council

1. **GTM sequencing** — Is the parallel execution (content + soft launch + beta simultaneously from Week 2) the right call, or should one track lead?
2. **Pricing** — When does Pro tier open and at what price point? What signals trigger the gate?
3. **Cold email** — Scale and targeting strategy for Week 3 activation. Who to hit first?
4. **Voice + positioning** — Is "operator-builder in AI + speaking" the right niche claim, or does it need sharpening?
5. **90-day exit** — What does success look like at Day 90 beyond the KPIs? What does a Series A seed round look like from here?

---

## Links

- **Ops Dashboard (Live):** Deployed on Railway (see `04-ops-dashboard/railway.toml`)
- **GitHub (Dashboard):** `jbellsolutions/speakeragent-ops`
- **Waitlist Page:** Deployed alongside dashboard

---

*Package assembled March 27, 2026. All systems live.*
