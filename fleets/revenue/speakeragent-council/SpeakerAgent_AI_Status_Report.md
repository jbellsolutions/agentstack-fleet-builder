# SpeakerAgent.AI — Full Status Report

**Date:** February 28, 2026
**Prepared for:** Tony D'Agostino & Justin Bell

---

## 1. Platform Overview

SpeakerAgent.AI is an AI-powered lead generation platform for professional speakers. Speakers register, provide their profile data, and the system automatically discovers conference and speaking engagement opportunities tailored to their expertise, geography, and industry.

### Live Production URLs

| Service | URL |
|---------|-----|
| Frontend | https://frontend-production-4a8a.up.railway.app |
| Backend API | https://api-production-d34e.up.railway.app |
| Backend GitHub | https://github.com/jbellsolutions/speakeragent-api |
| Frontend GitHub | https://github.com/jbellsolutions/speakeragent-frontend |

### Current Platform Statistics

| Metric | Value |
|--------|-------|
| Registered Speakers | 6 |
| Total Leads Generated | 241 |
| Average Lead Score | 48.6 / 100 |
| HIGH Quality (GREEN) | 42 leads |
| MEDIUM Quality (YELLOW) | 112 leads |
| LOW Quality (RED) | 31 leads |
| Top Performer | Dr. Leigh Vinocur — 39 leads, 61.9 avg score |
| Second | Tony D'Agostino — 29 leads, 61.0 avg score |

---

## 2. Tech Stack

### Backend (Python / FastAPI)

- **Framework:** FastAPI (Python 3.13)
- **AI Engine:** Anthropic Claude API (Sonnet for scoring/pitch, Haiku for verification)
- **Database:** Airtable (Speakers table + Conferences/Leads table)
- **Web Scraping:** Beautiful Soup + DuckDuckGo Search + Google Search
- **Task Scheduling:** APScheduler (daily cron job at 6 AM EST)
- **Email:** Resend API
- **Hosting:** Railway

### Frontend (Next.js / React)

- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript
- **UI Library:** shadcn/ui (59 reusable components)
- **Styling:** Tailwind CSS
- **Package Manager:** pnpm
- **Hosting:** Railway

### Agent Pipeline Modules

| Module | File | Purpose |
|--------|------|---------|
| Scout | `scout.py` (9.7KB) | Orchestrates the full lead discovery pipeline |
| Scraper | `scraper.py` (13.3KB) | Extracts structured data from conference web pages |
| Scoring | `scoring.py` (8.2KB) | AI-powered relevance scoring (0-100) |
| Verifier | `verifier.py` (8.4KB) | Quality control — catches bad leads before they reach Airtable |
| Pitch | `pitch.py` (4.1KB) | Generates personalized outreach hooks |

### API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/register` | Speaker registration |
| GET | `/api/speaker/{id}` | Get speaker profile |
| PUT | `/api/speaker/{id}` | Update speaker profile |
| GET | `/api/leads/{speaker_id}` | Get leads for a speaker |
| GET | `/api/lead-stats/{speaker_id}` | Lead statistics |
| POST | `/api/scout/run` | Trigger scout manually |
| POST | `/api/admin/login` | Admin authentication |
| GET | `/api/admin/overview` | Admin dashboard metrics |
| GET | `/api/admin/speakers` | All speakers with lead counts |
| GET | `/api/admin/speakers/{id}/leads` | Drill into a speaker's leads |
| GET | `/api/health` | Health check |

---

## 3. Completed Features (Tony Call — Feb 25)

Four features were identified as gaps during the demo call with Tony and have been **fully implemented and deployed to production**.

### Feature 3: Simplified Registration Form

**Status: COMPLETE + DEPLOYED**

- Removed Twitter, Instagram, TikTok, YouTube from the registration form Step 4
- Only LinkedIn remains as a social media field
- Faster signup flow, less friction for speakers
- File changed: `intake-form.tsx`

### Feature 4: Lead Verification Agent

**Status: COMPLETE + DEPLOYED**

A second AI quality check (Claude Haiku — cheap and fast) that runs AFTER scoring but BEFORE pushing leads to Airtable. Catches:

- **Geographic mismatches** — "West Coast" speaker won't see East Coast events. Hard rules define region boundaries (CA/OR/WA/NV/AZ = West Coast)
- **Industry irrelevance** — filters events unrelated to speaker's target industries
- **Content quality** — rejects job boards, course listings, articles misidentified as conferences
- **Date validity** — rejects past events

Scoring weights were also rebalanced:
- Geographic match: 10% → **20%** (doubled)
- Audience size: 15% → 10%
- Budget signals: 15% → 10%

Verification statuses: **Approved**, **Flagged** (shown with amber badge), or **Rejected** (silently dropped)

Files changed: `verifier.py` (new), `scoring.py`, `scout.py`, `api.ts`, `lead-card.tsx`

### Feature 2: Speaker Profile Editing + Re-run Scout

**Status: COMPLETE + DEPLOYED**

- Speakers can view and edit their profile from the dashboard
- New "Profile" tab in dashboard sidebar (UserCog icon)
- Editable fields: name, email, tagline, bio, topics, industries, geography, honorarium, experience, website
- "Save Changes" → updates Airtable immediately
- "Re-run Scout" → triggers a fresh lead generation run with updated profile

Files changed: `speaker-profile.tsx` (new), `dashboard/page.tsx`, `dashboard_api.py`

### Feature 1: Admin Control Dashboard

**Status: COMPLETE + DEPLOYED**

Password-protected admin page at `/admin` giving the business owner full visibility.

- **Login:** Password authentication (password set via Railway environment variable)
- **Overview:** 4 stat cards — Total Speakers, Total Leads, Average Score, Leads Today
- **Speakers Table:** Name, email, speaker ID, lead count, avg score, joined date
- **Drill-Down:** Click any speaker row → see all their leads using the same rich card layout from the speaker dashboard
- **Logout:** Clears session

Admin password is set in Railway: `ADMIN_PASSWORD=SpeakerAgentAI`

Files changed: `admin/page.tsx` (new), `dashboard_api.py`, `settings.py`

### Airtable Updates

Two new fields were added to the Conferences table via API:
- `Verification Status` (text)
- `Verification Notes` (text)

---

## 4. Features Still Needed (Backlog)

### Must-Have (Before Charging Customers)

| # | Feature | Effort | Description |
|---|---------|--------|-------------|
| 1 | **Real Authentication** | Medium | Replace localStorage speaker_id with proper auth (NextAuth.js or Clerk). Currently any user who knows a speaker_id can see that speaker's dashboard. |
| 2 | **Custom Domain** | Small | Point `app.speakeragent.ai` (or similar) at Railway frontend. Currently using `frontend-production-4a8a.up.railway.app`. |
| 3 | **Email Domain Verification** | Small | Verify sending domain in Resend so emails come from `@speakeragent.ai` instead of test sandbox. |
| 4 | **Payment Integration** | Medium | Stripe subscription for speakers. Tie access to payment status. |
| 5 | **Data Quality Cleanup** | Small | Fix duplicate Justin B records, truncated Lisa Joy email, audit 56 orphaned leads. |

### Should-Have (Improved Experience)

| # | Feature | Effort | Description |
|---|---------|--------|-------------|
| 6 | **Approval Queue** | Small | UI component already exists (`approval-queue.tsx`, 8.9KB) but isn't wired up. Let speakers approve/reject leads before outreach. |
| 7 | **Social Media Fields on Profile** | Small | Let speakers add Twitter/Instagram/TikTok/YouTube from their dashboard profile page (after registration, not during). |
| 8 | **Lead Refresh Controls** | Small | Let speakers manually trigger scout runs from dashboard with a "Find New Leads" button. |
| 9 | **Email Notifications** | Medium | Send speakers a digest email when new leads are found (daily or weekly summary). |
| 10 | **Outreach Templates** | Medium | Let speakers customize the pitch/hook templates the AI generates. |

### Nice-to-Have (Scale & Polish)

| # | Feature | Effort | Description |
|---|---------|--------|-------------|
| 11 | **Analytics Dashboard** | Large | Conversion tracking — did the speaker actually book the gig? Track from lead → outreach → response → booking. |
| 12 | **Multi-Tenant Admin** | Medium | Role-based access — admin vs speaker vs team member. |
| 13 | **Database Migration** | Large | Move from Airtable to PostgreSQL when record counts exceed ~10K or API rate limits become a problem. |
| 14 | **Mobile App** | Large | React Native wrapper for on-the-go lead management. |
| 15 | **Calendar Integration** | Medium | Sync confirmed events to Google Calendar / Outlook. |

---

## 5. Full Deployment / Productionization Steps

If you want to take this from "working MVP" to "production-ready SaaS," here are the steps:

### Step 1: Custom Domain

1. Purchase domain (e.g., `speakeragent.ai`) if not already owned
2. In Railway frontend service → Settings → Networking → Custom Domain
3. Add `app.speakeragent.ai` → Railway provides CNAME record
4. Add CNAME record in your DNS provider (Namecheap, Cloudflare, etc.)
5. Repeat for API: `api.speakeragent.ai` on the backend service
6. Update frontend `NEXT_PUBLIC_API_URL` env var to `https://api.speakeragent.ai`
7. SSL certificates are automatic via Railway

### Step 2: Authentication

1. Install NextAuth.js or Clerk in frontend
2. Add Google OAuth + email/password login
3. Create `users` table in Airtable (or Postgres) linking auth accounts to speaker records
4. Protect dashboard and API routes with session tokens
5. Replace `speaker_id` localStorage pattern with JWT or session cookies

### Step 3: Email Domain Verification

1. In Resend dashboard → Domains → Add `speakeragent.ai`
2. Add the DNS records Resend provides (SPF, DKIM, DMARC)
3. Verify domain in Resend
4. Update backend email sending to use `noreply@speakeragent.ai`

### Step 4: Payment (Stripe)

1. Create Stripe account and products (e.g., $49/mo speaker plan)
2. Add Stripe Checkout to frontend registration flow
3. Add webhook endpoint to backend for `checkout.session.completed`
4. Gate lead access behind active subscription status
5. Add billing page to dashboard for plan management

### Step 5: Hardening

1. Add rate limiting to all API endpoints (slowapi or similar)
2. Add CORS restrictions (currently open)
3. Add request logging and error monitoring (Sentry)
4. Add database backups (Airtable → periodic JSON export, or migrate to Postgres with pg_dump)
5. Add health check monitoring (UptimeRobot or similar)

### Step 6: Monitoring & Backup

1. Set up uptime monitoring for both frontend and API URLs
2. Configure Airtable automations to send alerts on errors
3. Set up log aggregation (Railway provides basic logs)
4. Create weekly Airtable backup automation

---

## 6. N8N Architecture Alternative

### What Would This Look Like on N8N?

N8N is a visual workflow automation platform. Here's how the SpeakerAgent pipeline would map:

```
┌─────────────────────────────────────────────────────────────────────┐
│                        N8N WORKFLOW DESIGN                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  [Cron Trigger: 6AM EST]                                           │
│         │                                                           │
│         ▼                                                           │
│  [Airtable Node: Get Active Speakers]                              │
│         │                                                           │
│         ▼                                                           │
│  [Loop: For Each Speaker]                                           │
│         │                                                           │
│         ├──► [HTTP Request: Google Search API]                      │
│         │         │                                                 │
│         │         ▼                                                 │
│         │    [Loop: For Each Result]                                │
│         │         │                                                 │
│         │         ├──► [HTTP Request: Scrape URL]                   │
│         │         │                                                 │
│         │         ├──► [AI Agent: Claude Scoring]                   │
│         │         │         │                                       │
│         │         │         ▼                                       │
│         │         ├──► [AI Agent: Claude Verifier]                  │
│         │         │         │                                       │
│         │         │         ├── Rejected → [Skip]                   │
│         │         │         │                                       │
│         │         │         ├── Approved/Flagged                    │
│         │         │         │         │                             │
│         │         │         │         ▼                             │
│         │         │         │    [AI Agent: Claude Pitch]           │
│         │         │         │         │                             │
│         │         │         │         ▼                             │
│         │         │         │    [Airtable: Create Lead]            │
│         │         │                                                 │
│         │         ▼                                                 │
│         │    [End Loop: Results]                                    │
│         │                                                           │
│         ├──► [Resend: Email Summary]                               │
│         │                                                           │
│         ▼                                                           │
│  [End Loop: Speakers]                                               │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### N8N Pros

- **Visual workflow** — non-developers can see and understand the pipeline
- **Easy to modify** — drag and drop to add/remove steps
- **Built-in integrations** — Airtable, Resend, Google Search nodes pre-built
- **Self-hosted option** — run on your own server for $0 (just hosting costs)
- **N8N Cloud** — managed hosting starting at $20/mo
- **Error handling** — built-in retry logic and error branches per node
- **Webhook triggers** — easy to add new trigger types (form submission, API call, etc.)

### N8N Cons

- **AI agent complexity** — the Claude scoring/verification prompts are complex multi-step operations; N8N's AI nodes are basic
- **Web scraping limits** — N8N's HTTP nodes don't handle JavaScript-rendered pages well; our Beautiful Soup scraper has custom extraction logic
- **Performance** — N8N processes sequentially within workflows; our Python code uses async where possible
- **Custom logic** — geographic region mapping, score calculations, profile rebuilding all require Code nodes (writing JavaScript/Python anyway)
- **Debugging** — harder to debug complex AI prompt chains in a visual tool
- **Version control** — N8N workflows are JSON blobs, not easily diffable in git
- **Cost at scale** — N8N Cloud pricing scales with executions; 6 speakers x daily = manageable, but 100+ speakers x daily = expensive

### Recommendation: Hybrid Approach

**Keep the Python core. Use N8N for peripheral automation.**

The AI agent pipeline (search → scrape → score → verify → pitch) is too complex and custom for N8N to handle well. The Claude prompts, scoring formulas, geographic mapping, and web scraping logic are genuinely better as Python code.

However, N8N is excellent for:

| Use Case | Why N8N |
|----------|---------|
| Daily email digest to speakers | Simple trigger → Airtable query → email template |
| Slack notifications for new leads | Webhook → format → Slack message |
| Weekly admin summary report | Cron → Airtable aggregation → email |
| New speaker welcome sequence | Webhook → delay → email series |
| Lead status change alerts | Airtable trigger → notification |
| CRM sync (HubSpot, etc.) | Airtable trigger → CRM API call |

This gives you the best of both worlds: Python for the heavy AI lifting, N8N for the "glue" automation that connects services.

---

## 7. Architect's Recommendations

### Where We Are

The platform is a **functional MVP**. Speakers can register, the AI finds leads, leads appear on dashboards, and the admin can monitor everything. The code is clean, modular, and well-structured.

### What I Would Do Next (Priority Order)

1. **Fix data quality issues immediately** — Deduplicate Justin B, fix Lisa Joy's email, audit orphaned leads. These are quick wins that improve trust in the platform.

2. **Add real authentication before onboarding paying customers** — The current localStorage approach works for demos but is not secure. NextAuth.js or Clerk can be added in a day.

3. **Custom domain before any marketing** — Nobody will trust `frontend-production-4a8a.up.railway.app`. Get `app.speakeragent.ai` pointed at Railway.

4. **Wire up the approval queue** — The component already exists. This lets speakers feel in control of their outreach rather than the AI acting autonomously.

5. **Add Stripe before scaling** — You need a revenue gate before adding more speakers.

### Deployment Architecture Opinion

**Stay on Railway for now.** Here's why:

- Railway gives you automatic deploys from GitHub push
- SSL certificates are automatic
- Environment variables are easy to manage
- Scaling is one slider (add more RAM/CPU as needed)
- Cost is predictable (~$5-20/mo at current scale)
- No DevOps overhead (no Docker, Kubernetes, etc.)

**When to migrate:**

| Trigger | Action |
|---------|--------|
| > 50 speakers | Consider moving from Airtable to PostgreSQL (Supabase or Railway Postgres) |
| > 1000 daily leads | Add Redis caching layer for API responses |
| > $100/mo Railway bill | Evaluate moving to a VPS (Hetzner, DigitalOcean) with Docker |
| Need real-time features | Add WebSocket support (FastAPI supports this natively) |

### Database Recommendation

Airtable works great as an MVP database:
- Visual interface for manual data inspection
- Built-in views, filters, and automations
- API access is straightforward

**Move to PostgreSQL when:**
- Record counts exceed 10,000 (Airtable gets slow)
- You need complex queries (joins, aggregations)
- API rate limits become an issue (5 requests/sec on Airtable)
- You need transactions or data integrity guarantees

The migration path: Supabase (hosted Postgres with a nice UI) or Railway's built-in Postgres add-on.

---

## 8. Current Known Issues

| Issue | Severity | Fix |
|-------|----------|-----|
| Justin B has duplicate speaker records | Medium | Merge records in Airtable, keep the one with more leads |
| Lisa Joy Greenberg email truncated | Low | Update email field in Airtable Speakers table |
| 56 orphaned leads (no speaker attribution) | Medium | Audit Conference records, re-attribute or archive |
| Zero new leads generated today | Medium | Check Railway logs for cron job errors; may be API rate limits |
| Local git repos have filesystem issues | Low | Disk 94% full — clean up or work via GitHub web interface |

---

## 9. Complete File Inventory

### Backend Files (Modified/Created in This Sprint)

| File | Size | Purpose |
|------|------|---------|
| `speakeragent/src/agent/verifier.py` | 8.4KB | NEW — Lead verification agent |
| `speakeragent/src/agent/scoring.py` | 8.2KB | Updated scoring weights |
| `speakeragent/src/agent/scout.py` | 9.7KB | Integrated verifier into pipeline |
| `speakeragent/src/api/dashboard_api.py` | 27.6KB | Added profile edit + admin endpoints |
| `speakeragent/config/settings.py` | — | Added ADMIN_PASSWORD |

### Frontend Files (Modified/Created in This Sprint)

| File | Size | Purpose |
|------|------|---------|
| `app/admin/page.tsx` | 14.7KB | NEW — Admin dashboard page |
| `components/dashboard/speaker-profile.tsx` | 11.2KB | NEW — Profile editing component |
| `components/intake-form.tsx` | 24KB | Simplified to LinkedIn-only |
| `components/dashboard/lead-card.tsx` | 10.7KB | Added flagged badge |
| `app/dashboard/page.tsx` | 9.4KB | Added Profile tab |
| `lib/api.ts` | — | Added verification fields to interface |

---

## 10. Summary

SpeakerAgent.AI is a working MVP with a solid AI pipeline, clean codebase, and 4 newly deployed features. The immediate path to a paid product requires: authentication, custom domain, Stripe, and data cleanup. The Python/Railway stack is the right choice for now — N8N can complement it for notification and integration workflows but shouldn't replace the core AI pipeline. The architecture is well-positioned to scale to 50+ speakers without major changes.

---

*Report generated February 28, 2026*
