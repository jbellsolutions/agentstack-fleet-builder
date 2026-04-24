# How to Create a New Vertical

This guide walks you through configuring the Business OS template for a new industry. The `verticals/beauty/` directory is your reference implementation — every file you need has a working example there.

**Time required:** 2-4 hours for a complete vertical. 30 minutes if you're just swapping content.

---

## What You're Building

A self-contained Claude Code repo where a customer says "set me up" and gets:
1. Industry-expert AI that knows their business type inside and out
2. Auto-configured CRM with the right pipeline and workflows
3. Content engine with industry-relevant hooks, hashtags, and strategies
4. Branded dashboard with relevant metrics
5. Ongoing AI business partner that speaks their language

---

## Step 1: Configure Vertical Identity

Edit `setup/vertical-config.json`:

Replace all `CHANGE_ME` values:
- `current_vertical` — slug (e.g., "recruiting", "real-estate", "fitness")
- `product_name` — display name (e.g., "Recruiting Business OS")
- `vertical.display_name`, `tagline`, `industry`
- `vertical.identity_context` — 2-3 sentences describing what the AI should know
- `vertical.niches` — sub-types of businesses in this vertical
- `vertical.pipeline_stages` — CRM stages for this business type
- `vertical.dashboard_theme` — color palette
- `vertical.seasonality` — key seasonal events

**Reference:** See `verticals/beauty/` config files for the beauty vertical's complete setup.

---

## Step 2: Create Niche Presets

For each niche in your vertical, create a JSON in `config/niche-presets/`:

```json
{
  "niche": "your-niche-slug",
  "display_name": "Your Niche Name",
  "common_services": ["Service 1", "Service 2", "Service 3"],
  "avg_price_range": {"min": 100, "max": 500},
  "content_themes": ["Theme 1", "Theme 2", "Theme 3"],
  "trending_hashtags": ["#hashtag1", "#hashtag2"],
  "seasonal_promos": {
    "q1": "Q1 promo idea",
    "q2": "Q2 promo idea",
    "q3": "Q3 promo idea",
    "q4": "Q4 promo idea"
  },
  "common_supplies": ["Supply 1", "Supply 2"],
  "reorder_cadence_days": 30,
  "ideal_posting_times": {"weekday": "12:00 PM", "weekend": "10:00 AM"},
  "competitor_keywords": ["competitor type 1", "competitor type 2"],
  "client_psychology": "What motivates clients. What they fear. What they value. How trust is built."
}
```

Delete the existing beauty niche presets and add yours:
```bash
rm config/niche-presets/*.json
# Create your niche files
```

**Reference:** `verticals/beauty/config/niche-presets/esthetician.json`

---

## Step 3: Update Voice Presets (If Needed)

The 5 voice presets are fairly universal. You may want to:
- Rename presets (e.g., "fun-girly" → "casual-friendly")
- Update `preferred_terms` with industry vocabulary
- Update `avoided_terms`
- Update `cta_style` with industry CTAs

Or just keep what fits and remove the rest.

**Reference:** `verticals/beauty/config/voice-presets/`

---

## Step 4: Update Agent Configs

### COO Agent (`agents/coo/`)
- Update `SOUL.md` identity and industry expertise
- Update `rules/RULES.md` with vertical-specific business rules

### Content Agent (`agents/content/`)
- Update `CONTENT_AGENT.md` content types and examples
- Update `titan-genome/` swipe files if you have industry-specific copy to reference

### GHL Agent (`agents/ghl-assistant/`)
- Update `GHL_AGENT.md` pipeline stages and terminology
- Update `workflows/*.md` — change SMS/email messaging to match your industry

### Image Agent (`agents/image-gen/`)
- Update `IMAGE_AGENT.md` with industry-appropriate image types
- Update `templates/*.md` prompt templates

**Reference:** `verticals/beauty/agents/`

---

## Step 5: Update Playbooks

### Organic Marketing (`playbooks/organic-marketing/`)
- `PLAYBOOK.md` — Rewrite for your industry's marketing strategy
- `hooks-and-headlines.md` — New hooks for your content types
- `hashtag-sets.md` — Industry hashtag research
- `algorithm-guide.md` — Mostly universal (keep most)
- `content-calendar.md` — Weekly calendar with your content pillars

### Client Ops (`playbooks/client-ops/`)
- `booking-flow.md` — Your industry's booking process
- `client-retention.md` — Retention strategies
- `review-collection.md` — Mostly universal

### Posting (`playbooks/posting/`)
- Keep as-is — Metricool/ManyChat setup is universal

**Reference:** `verticals/beauty/playbooks/`

---

## Step 6: Update Funnels & Templates

### Funnels (`funnels/`)
- Update booking funnel for your conversion flow
- Update lead capture with relevant lead magnets
- Update referral program

### Templates (`templates/`)
- Update examples in each template for your industry
- Keep the template structure the same

**Reference:** `verticals/beauty/funnels/`, `verticals/beauty/templates/`

---

## Step 7: Rebrand Dashboard

Edit `dashboard/index.html`:

1. Product name and tagline in sidebar
2. Onboarding wizard — niche chips, voice cards
3. Color scheme (CSS `:root` variables)
4. Content types in the content studio (platform-specific post types)
5. Stat cards (if your vertical tracks different KPIs)

**Reference:** `verticals/beauty/dashboard.html`

---

## Step 8: Update Docs

- `README.md` — Product name, description, examples
- `docs/GETTING-STARTED.md` — Walkthrough for your industry
- `docs/FAQ.md` — Industry-relevant FAQs
- `docs/TROUBLESHOOTING.md` — Keep mostly as-is
- `training/VIDEO_OUTLINE.md` — Demo script for your industry

---

## Step 9: Update Heartbeats

Edit `heartbeats/*.md` to use your industry's terminology and metrics. The 5 heartbeat types (morning briefing, appointment prep, daily report, weekly review, reorder check) are universal — only the wording and specific metrics change.

---

## Step 10: Clean Up

Remove the beauty reference files from the active directories (they're preserved in `verticals/beauty/`):
```bash
# Only if you haven't already replaced them in Steps 2-6
# The active config/ agents/ playbooks/ etc. should contain YOUR vertical's files
```

---

## Step 11: Test

1. Open the repo in Claude Code
2. Say "set me up"
3. Walk through as a customer
4. Verify:
   - [ ] Questions match your industry
   - [ ] Niche presets load correctly
   - [ ] Voice presets sound right
   - [ ] GHL creates correct pipeline (if connected)
   - [ ] Dashboard shows correct branding
   - [ ] Content generation is industry-relevant
   - [ ] Returning user greeting works

---

## Step 12: Ship It

```bash
git add -A
git commit -m "Configure [industry] vertical"
git remote add origin https://github.com/your-org/[industry]-business-os.git
git push -u origin main
```

---

## Checklist

- [ ] `setup/vertical-config.json` — All CHANGE_ME values replaced
- [ ] `config/niche-presets/` — Your industry's niches
- [ ] `config/voice-presets/` — Updated or filtered
- [ ] `agents/` — All agents updated for your industry
- [ ] `playbooks/organic-marketing/` — Rewritten
- [ ] `agents/ghl-assistant/workflows/` — Messaging updated
- [ ] `funnels/` — Updated for your conversion flow
- [ ] `templates/` — Examples updated
- [ ] `heartbeats/` — Terminology updated
- [ ] `dashboard/index.html` — Rebranded
- [ ] `README.md` — Updated
- [ ] Full "set me up" test passed
