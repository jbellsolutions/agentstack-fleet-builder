# Agents — Beauty Boss OS

## Agent Roster

| Agent | Role | Definition | Trigger |
|-------|------|-----------|---------|
| **COO** | Daily ops, revenue, scheduling, supplies | `agents/coo/SOUL.md` | "What's on my schedule?" / "How much did I make?" |
| **Content Creator** | Social posts, emails, blog posts, video scripts | `agents/content/CONTENT_AGENT.md` | "Create content" / "What should I post?" |
| **GHL Assistant** | GoHighLevel CRM (leads, bookings, campaigns) | `agents/ghl-assistant/GHL_AGENT.md` | "Follow up with leads" / "Book Sarah" |
| **Image Generator** | AI graphics (promos, before/after, stories) | `agents/image-gen/IMAGE_AGENT.md` | "Make me a promo graphic" |
| **Boss Blowout** | Automated content engine (research → generate → publish) | `blowout/scripts/full-cycle.js` | "Run my Blowout" / "Show my publish queue" |

## Boss Blowout Sub-Agents (Titans Council)

The Blowout engine uses 18 legendary copywriter AI agents routed via `blowout/titans/router.json`:

Hormozi, Kennedy, Schwartz, Ogilvy, Hopkins, Halbert, Carlton, Sugarman, Bencivenga, Collier, Caples, Makepeace, Abraham, Kern, Walker, Nicholas, Powers, Reeves

Each Titan specializes in a different copywriting style. The router assigns content formats to the most appropriate Titan based on format type, audience, and angle.

## Orchestration

Claude (via CLAUDE.md) acts as the primary orchestrator, reading user intent and invoking the appropriate agent. For Blowout operations, Claude triggers `blowout/scripts/full-cycle.js` which orchestrates the 6-phase pipeline internally.

## Data Dependencies

```
All base agents read:
  ├── CLIENT_CONFIG.md
  ├── config/niche-presets/{niche}.json
  └── config/voice-presets/{voice}.json

Boss Blowout also reads:
  ├── blowout/brand-voice/ (auto-generated from config)
  ├── blowout/config/formats.json
  ├── blowout/config/research-config.json
  ├── blowout/config/publish-config.json
  └── blowout/data/ (research results, generated scripts, publish queue)
```

## Handoff Protocols

- **COO → Content Creator:** Gap in schedule → suggest content
- **COO → GHL Assistant:** Leads to follow up → delegate
- **Content Creator → Image Generator:** Post needs graphic → delegate
- **Any Agent → Boss Blowout:** "Run my Blowout" → full automated cycle
- **Boss Blowout → Publisher:** Content produced → auto-post via Browser Use
