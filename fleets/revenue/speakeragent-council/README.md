# SpeakerAgent.AI — Full Project Package

**Status:** Live — Week 1 of 90-Day GTM Sprint
**Date packaged:** March 27, 2026

> AI-powered business development system for professional speakers. Built in public, operated by the founder, 90-day runway to revenue.

---

## Start Here

→ **[COUNCIL_BRIEF.md](./COUNCIL_BRIEF.md)** — Executive summary, business model, GTM plan, key questions for review

---

## Folder Guide

### `01-gtm/` — Go-To-Market
| File | What it is |
|---|---|
| `SpeakerAgent_GTM_Agreement.docx` | Partnership agreement — ready to sign |
| `SpeakerAgent-GTM-Strategy-v2.pdf` | Full strategy PDF |
| `GTM-Detailed-Strategy.docx` | Detailed execution plan |
| `GTM-One-Pager-Overview.docx` | One-page overview |
| `SpeakerAgent-Competitive-Analysis-v2.pdf` | Market + competitor landscape |
| `LINKEDIN_CONTENT_PLAN.md` | 30-day post-by-post plan in Tony's voice |
| `ALPHA_PROGRAM.md` | Alpha founding member program structure |
| `ALPHA_INVITE_EMAIL.md` | Invite email (3 versions) |
| `NEWSLETTER_PLAN.md` | The Operator's Edge newsletter plan |
| `Lead_List_Targeting_Guide.md` | Who to target and how |
| `SESSION_CONTEXT.md` | Build session context and decisions |
| `SpeakerAgent_Leads_Template.xlsx` | Lead list template |

### `02-product-docs/` — Product & Business
| File | What it is |
|---|---|
| `SpeakerAgent.ai - The Founder's Master Manual.docx` | Complete founder's manual |
| `SpeakerAgent.AI.docx` | Core product document |
| `SpeakerAgent_SaaS_Inputs_Architecture.docx` | Technical architecture |
| `SpeakerAgent_Workforce_Architecture.docx` | Agent workforce design |
| `SpeakerAgent_Pricing_Model.xlsx` | Pricing model |
| `Pricing Tiers - simple and high margin.docx` | Tier strategy |
| `User Profile Schema.docx` | Data schema for speaker profiles |
| `Terms of Service.docx` | ToS |
| `Privacy Pledge.docx` | Privacy commitment |
| `DrLeigh_Agent_Manifest_2026.docx` | Tony's agent manifest |

### `03-emails-and-copy/` — Outreach & Messaging
All email templates, the welcome sequence, follow-up (The Bump), beta post, weekly report template, FAQ, case study format.

### `04-ops-dashboard/` — Live Code
Full Next.js source for the ops dashboard deployed on Railway.

```
app/          → Pages: dashboard, plan, content, analytics, alpha, chat
components/   → All UI components
data/         → tasks.json, content-calendar.json, mock-linkedin.json
lib/          → Constants, GitHub/Jira integrations, utilities
```

Run locally: `npm install && npm run dev`

### `05-conversation-history/` — Build Logs
Full conversation history from the Claude Code build sessions. Raw context for how every decision was made.

### `06-media-and-assets/` — Decks & Media
- Dr. Lee Media Kit (PDF)
- SpeakerAgent Knowledge Base (PDF)
- Status report deck (PPTX)
- Dashboard screenshots

### `07-build-specs/` — Technical Blueprints
- `CLAUDE_CODE_MASTER_PROMPT.md` — Master build prompt
- `LEAD_INTELLIGENCE_ENGINE_BUILD_SPEC.md` — Lead engine spec
- `LINKEDIN_CONTENT_ENGINE_BLUEPRINT.md` — Content engine blueprint

---

## The 90-Day Timeline (Active)

```
Week 1  (Mar 27–Apr 2)   Agreement signed, email setup, alpha invites sent
Week 2  (Apr 3–9)        Soft launch + email sequence live — PARALLEL start
Weeks 3–5 (Apr 10–May 1) Beta selection, cold email, white-glove onboarding
Month 2 (May 1–Jun 25)   Full GTM: case studies, podcasts, Pro tier opens
Day 90  (Jun 25)         3+ podcasts, first MRR, 5K+ followers, autonomous GTM
```

---

## Live Systems

- **Ops Dashboard:** `jbellsolutions/speakeragent-ops` → deployed on Railway
- **Waitlist Page:** Deployed alongside dashboard
