# Architecture — Beauty Boss OS

## Overview

Beauty Boss OS is the premium edition of Beauty Business OS. It includes everything from the base product plus the **Boss Blowout** — a fully automated social media content engine powered by the Eddie Vibe Marketer pipeline. This is a Claude Code project with no backend server.

## Directory Layout

```
beauty-boss-os/
├── CLAUDE.md                     # Master AI instructions (base + Boss Blowout setup)
├── CLIENT_CONFIG.md              # Per-user business profile + Blowout config
├── README.md                     # Quick-start guide (Boss edition)
│
├── agents/                       # Specialized AI agents (same as base)
│   ├── coo/                      # COO agent (operations, revenue, scheduling)
│   ├── content/                  # Content Creator (Titan Genome pipeline)
│   ├── ghl-assistant/            # GHL CRM management
│   └── image-gen/                # Image generation (Replicate/Flux)
│
├── blowout/                      # Boss Blowout — Eddie Vibe Marketer
│   ├── scripts/                  # 8 Node.js automation scripts
│   │   ├── full-cycle.js         # Orchestrates all phases
│   │   ├── ad-research.js        # Competitor content scraping (Apify)
│   │   ├── generate-scripts.js   # Content generation (Claude API)
│   │   ├── quality-gate.js       # Content quality validation
│   │   ├── produce-creatives.js  # Creative asset production
│   │   ├── build-publish-queue.js# Scheduling engine
│   │   ├── run-publisher.js      # Triggers auto-posting
│   │   ├── voice-check.js        # Brand voice compliance
│   │   └── lib/                  # Shared utilities
│   ├── publisher/                # Python auto-publisher (Browser Use)
│   │   ├── publish.py            # Main publisher
│   │   └── platforms/            # facebook.py, instagram.py, linkedin.py, tiktok.py
│   ├── titans/                   # 18 copywriter AI agents
│   │   ├── router.json           # Agent routing config
│   │   ├── SWIPE_FILE_CONTEXT.md # Copywriting framework
│   │   └── config/authors.json   # Author profiles
│   ├── brand-voice/              # Auto-generated from Beauty OS config during setup
│   │   ├── voice.md              # From voice preset
│   │   ├── product.md            # From CLIENT_CONFIG services
│   │   ├── icp.md                # From niche preset (2-3 ICPs)
│   │   └── writing-rules.md      # Anti-AI-slop rules
│   ├── config/                   # Blowout configuration
│   │   ├── .env.example          # API keys template
│   │   ├── formats.json          # 7 content formats with tier assignments
│   │   ├── avatar-config.json    # HeyGen avatar mapping
│   │   ├── publish-config.json   # Platform schedule + Chrome profile
│   │   └── research-config.json  # Competitor list
│   ├── BLOWOUT-GUIDE.md          # Customer-facing guide
│   └── package.json              # Node dependencies
│
├── config/                       # Niche + voice presets (same as base)
├── dashboard/                    # Dashboard with Boss Blowout tab
│   └── index.html                # Single-file HTML (includes Blowout pipeline view)
├── docs/, funnels/, heartbeats/, playbooks/, templates/, training/
└── .mcp/                         # MCP server configs
```

## Data Flow — Base System

```
User speaks → Claude reads CLAUDE.md → reads CLIENT_CONFIG.md
    → selects agent (COO/Content/GHL/Image)
    → agent reads niche + voice presets
    → generates response/content
    → output to user + dashboard
```

## Data Flow — Boss Blowout

```
"Run my Blowout" → full-cycle.js orchestrates:

Phase 1: ad-research.js
    → Apify scrapes competitor ads/content
    → Saves to blowout/data/research/

Phase 2: generate-scripts.js
    → Reads research + brand-voice/ + formats.json
    → Claude API generates 50-200+ content scripts
    → Titan council (18 copywriters) routes by format
    → Saves to blowout/data/generated-scripts/

Phase 3: quality-gate.js
    → voice-check.js validates brand voice compliance
    → Scores and filters scripts
    → Top scripts advance

Phase 4: produce-creatives.js
    → Turns scripts into publishable assets
    → Optional: HeyGen/Argil for AI video avatars

Phase 5: build-publish-queue.js
    → Assigns platforms, times, formats
    → Saves to blowout/data/publish-queue.json

Phase 6: run-publisher.js
    → Triggers publisher/publish.py
    → Browser Use auto-posts to Facebook, Instagram, LinkedIn, TikTok
    → Logs to blowout/data/publish-log.json
```

## Key Abstractions

### Boss Blowout Brand Voice Auto-Generation
During Blowout setup (CLAUDE.md Steps 3-9), the AI auto-generates `blowout/brand-voice/` files from existing Beauty OS config:
- `voice.md` ← voice preset JSON
- `product.md` ← CLIENT_CONFIG services/pricing
- `icp.md` ← niche preset client_psychology (creates 2-3 ICPs)
- `writing-rules.md` ← anti-AI-slop defaults + voice preset avoided_terms

### Self-Improving Feedback Loop
Each Blowout cycle tracks performance (engagement, reach, CPA). The next cycle biases content generation toward winning formats, ICPs, and angles.

## Integration Points

| Integration | Method | Required? |
|------------|--------|-----------|
| GoHighLevel | MCP server | Optional |
| Metricool | API | Optional |
| Replicate | API | Optional |
| Apify | API (blowout research) | Required for Blowout |
| OpenAI | API (transcription) | Required for Blowout |
| HeyGen/Argil | API (AI video) | Optional |
| Chrome Profile | Browser Use (publishing) | Required for auto-posting |
