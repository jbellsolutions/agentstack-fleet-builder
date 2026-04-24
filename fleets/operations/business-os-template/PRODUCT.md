# Product Template Manifest

This repo is a **productized AI business operating system** built on Claude Code. It's designed to be configured for any business vertical and sold as a turnkey product.

---

## How It Works

1. You (the builder) configure this template for a specific industry vertical
2. Customer receives the configured repo (download, clone, or airdrop)
3. Opens it in Claude Code (desktop app, CLI, or IDE extension)
4. Says **"set me up"**
5. AI walks them through 10-15 conversational questions
6. AI auto-configures their CRM (GoHighLevel) — pipeline, workflows, automations
7. AI opens their dashboard locally in the browser
8. AI offers custom dashboard option (self-service walkthrough or book a setup call)
9. They're live. They just talk to their business from now on.

**Zero technical knowledge required. No code. No settings. Just conversation.**

---

## Product Architecture

```
business-os-template/
├── CLAUDE.md                    # Brain — all AI behavior, setup wizard, rules (vertical-agnostic)
├── PRODUCT.md                   # This file — product template manifest
├── CLIENT_CONFIG.md             # Generated during setup — the customer's business profile
├── README.md                    # Customer-facing install guide (3 steps)
│
├── setup/
│   ├── vertical-config.json     # CONFIGURE THIS — defines which industry this repo serves
│   ├── ghl-setup.md             # GHL auto-configuration spec (pipeline + workflows)
│   ├── dashboard-offer.md       # Post-setup dashboard customization flow
│   └── CREATE-VERTICAL.md       # How to build a new vertical from this template
│
├── config/
│   ├── niche-presets/           # POPULATE — one JSON per sub-niche in your vertical
│   └── voice-presets/           # Brand voice options (mostly universal across verticals)
│
├── agents/
│   ├── coo/                     # Chief Operating Officer — daily ops, revenue, tasks
│   ├── content/                 # Content Multiplier — Creator/Critic/Approver pipeline
│   │   └── titan-genome/        # Swipe files, style analysis, content DNA
│   ├── ghl-assistant/           # GoHighLevel CRM management
│   │   └── workflows/           # CUSTOMIZE — automation workflows for your vertical
│   └── image-gen/               # AI image generation (Replicate/Flux)
│       └── templates/           # Image prompt templates
│
├── playbooks/
│   ├── organic-marketing/       # CUSTOMIZE — content strategy for your vertical
│   ├── posting/                 # Auto-posting, Metricool, ManyChat (universal)
│   └── client-ops/              # CUSTOMIZE — booking, retention, reviews for your vertical
│
├── funnels/                     # CUSTOMIZE — booking, lead capture, referral funnels
├── templates/                   # CUSTOMIZE — content templates for your vertical
├── heartbeats/                  # Scheduled check-ins (mostly universal)
├── dashboard/                   # Local HTML dashboard (rebrand for your vertical)
├── docs/                        # Getting started, FAQ, troubleshooting
├── training/                    # Video outline for setup walkthrough recording
├── .mcp/
│   └── settings.json            # MCP server configs (GHL, Calendar, Gmail)
│
└── verticals/
    └── beauty/                  # Reference implementation — complete beauty vertical
        ├── CLAUDE.md            # Beauty-specific CLAUDE.md
        ├── CLIENT_CONFIG.md     # Beauty-specific config template
        ├── README.md            # Beauty-specific README
        ├── dashboard.html       # Beauty-branded dashboard
        ├── config/              # Beauty niche + voice presets
        ├── agents/              # Beauty-specific agent configs
        ├── playbooks/           # Beauty marketing playbooks
        ├── funnels/             # Beauty funnels
        ├── templates/           # Beauty content templates
        └── heartbeats/          # Beauty heartbeat schedules
```

---

## How to Build a Vertical

### Quick Version (30 minutes for experienced builders)

1. Edit `setup/vertical-config.json` — set your industry, niches, pipeline stages
2. Replace files in `config/niche-presets/` with your industry's sub-niches
3. Update `playbooks/organic-marketing/` with your industry's content strategy
4. Update `agents/ghl-assistant/workflows/` messaging for your industry
5. Rebrand `dashboard/index.html`
6. Test: say "set me up"

### Full Guide

See `setup/CREATE-VERTICAL.md` for the complete 12-step walkthrough.

### Reference Implementation

The `verticals/beauty/` directory contains the complete Beauty Business OS as a reference. Every file you need to create for your vertical has a working example there.

---

## Vertical System

A **vertical** is a business type this product serves. Each vertical defines:

| Component | What It Is | Where It Lives |
|-----------|-----------|---------------|
| **Vertical Config** | Industry, niches, pipeline, theme | `setup/vertical-config.json` |
| **Niche Presets** | Sub-niche defaults (services, pricing, content themes) | `config/niche-presets/*.json` |
| **Voice Presets** | Brand voice options | `config/voice-presets/*.json` |
| **Pipeline** | CRM stages for this business type | `setup/vertical-config.json` |
| **Workflows** | Automated sequences | `agents/ghl-assistant/workflows/` |
| **Playbooks** | Marketing strategy, hooks, hashtags | `playbooks/` |
| **Funnels** | Booking, lead capture, referral | `funnels/` |
| **Dashboard** | Visual command center | `dashboard/index.html` |

### Built Verticals

| Vertical | Status | Repo |
|----------|--------|------|
| **Beauty** | Live | [beauty-business-os](https://github.com/jbellsolutions/beauty-business-os) |
| **Recruiting** | Next | TBD |

---

## Pricing Model

| Tier | What They Get | Price |
|------|-------------|-------|
| **DIY Install** | Repo + README. They set up themselves. | $500 |
| **Guided Setup** | 30-min screen share. Walk them through it. | $1,000 |
| **Full Service** | We set up everything — GHL, dashboard, content, automations. | $1,500 |
| **Monthly Maintenance** | Ongoing support, updates, content reviews, optimization. | $200/month |

### Custom Dashboard Add-On

| Option | What They Get | Price |
|--------|-------------|-------|
| **DIY Dashboard** | Walkthrough guide to customize colors/branding. Free with any tier. | $0 |
| **Custom Dashboard** | Fully branded dashboard deployed to their own URL. | $300 |

---

## Revenue Math

| Milestone | Customers | One-Time | Monthly Recurring | Total Monthly |
|-----------|-----------|----------|-------------------|---------------|
| Month 3 | 10 | $7,500 | $2,000 | $9,500 |
| Month 6 | 35 | $5,000 | $7,000 | $12,000 |
| Month 9 | 60 | $5,000 | $12,000 | $17,000 |
| Month 12 | 80 | $3,000 | $16,000 | $19,000 |

---

## What Makes This a Product (Not a Project)

1. **Self-contained** — One repo. No external dependencies. No build step.
2. **Self-configuring** — "Set me up" and the AI does everything.
3. **Industry-aware** — Pre-loaded with niche expertise, not generic business advice.
4. **GHL-native** — Auto-configures the customer's CRM.
5. **Dashboard included** — Professional local dashboard, not just terminal.
6. **Scalable** — One template serves unlimited customers across unlimited verticals.
7. **Recurring revenue** — $200/month per customer compounds.

---

## Deployment Checklist (Per Customer)

- [ ] Customer has Claude Code installed (free)
- [ ] Customer has GoHighLevel account ($97/month — their cost, optional)
- [ ] Send them the configured repo (zip, GitHub invite, or Airdrop)
- [ ] They open it, say "set me up" — AI handles the rest
- [ ] AI configures GHL (if connected)
- [ ] AI opens dashboard locally
- [ ] Customer chooses: DIY dashboard customization or book custom setup
- [ ] Monthly maintenance begins

---

*Built with Claude Code. Powered by Titan Genome. Sold by you.*
