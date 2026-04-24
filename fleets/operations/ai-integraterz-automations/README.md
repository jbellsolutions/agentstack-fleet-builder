# AI Integraterz — Automation Suite

> Automate 80% of Xander's role in 14 days. 50% by Friday.

## The 3 Automations

| # | Name | Time Saved | Live By |
|---|------|-----------|---------|
| 1 | [Certification Factory](./automation-1-certification-factory/README.md) | 45 min/certification | Thursday |
| 2 | [Daily Intelligence + Content Pipeline](./automation-2-daily-intelligence/README.md) | 2-3 hrs/day | Friday |
| 3 | [Pipeline Stage Manager](./automation-3-pipeline-manager/README.md) | 1-2 hrs/day | Week 2 |

## What Gets Automated

**Certification Factory** — Xander types one Slack command (`/certify Name | skill | blurb`). The system generates the full certification package: certificate PDF, resource document, interview script, and a ready-to-paste Skool announcement. Done in 2 minutes instead of 45.

**Daily Intelligence + Content Pipeline** — Every morning, the system reads the Skool group, identifies wins and unanswered questions, drafts 6 social media posts (3 recruit-facing, 3 client-facing), and sends Xander a 5-minute action list. Xander approves content in a Google Sheet. Approved posts publish automatically via Airtop.

**Pipeline Stage Manager** — Tracks every candidate from Facebook → Skool → Certification → Job Placement in a Google Sheet CRM. Auto-welcomes new Skool members, flags at-risk dropouts, matches certified members to scraped job listings, and triggers the Certification Factory when someone passes.

## Quick Start

1. Read `infrastructure/credentials-checklist.md` — get all API keys before touching anything else
2. Follow `infrastructure/n8n-setup.md` — get n8n running (takes ~20 min)
3. Build in order: Automation 1 → 2 → 3
4. Each automation folder has a `README.md` with exact step-by-step build instructions

## Opening in Claude Code

```bash
git clone https://github.com/[your-org]/ai-integraterz-automations
cd ai-integraterz-automations
claude  # Opens Claude Code — it will read CLAUDE.md automatically
```

Then tell Claude: **"Let's build Automation 1."**

## Tech Stack

- **n8n** — Automation orchestrator (the hub)
- **Claude API** — AI content generation (via Managed Agents)
- **Google Apps Script** — Document & PDF generation
- **Google Sheets** — Pipeline CRM
- **Airtop** — Cloud browser automation for social posting
- **Skool browser automation** — Justin's repos for Skool group access
- **Slack** — Xander's control panel

## Daily Workflow After Automation (Target State)

| Time | Action | Time Required |
|------|--------|--------------|
| 9:00 AM | Review Slack morning briefing | 5 min |
| 9:05 AM | Respond to flagged Skool questions | 10 min |
| 9:15 AM | Approve/reject content queue in Google Sheet | 10 min |
| 9:25 AM | Conduct interviews (Mon/Wed/Fri only) | 45-60 min |
| Anytime | `/certify` command in Slack when someone passes | 2 min |
| Anytime | Review auto-drafted welcome DMs | 30 sec each |

**Total: ~1.5 hours on interview days, ~25 minutes on non-interview days.**
