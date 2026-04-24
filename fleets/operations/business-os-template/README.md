# Business OS — Product Template

The universal template for building AI-powered business operating systems. Configure it for any industry, sell it as a turnkey product.

## For Builders (You)

This is not the customer-facing product. This is the **template** you use to create products.

### How It Works

1. Clone this repo
2. Configure `setup/vertical-config.json` for your target industry
3. Add niche presets, update playbooks, rebrand the dashboard
4. Ship it to customers — they say "set me up" and the AI handles everything

### Reference Implementation

The `verticals/beauty/` directory contains the complete **Beauty Business OS** — a fully built vertical for the beauty & wellness industry (estheticians, lash techs, med spas, etc.). Use it as your blueprint.

Live product: [beauty-business-os](https://github.com/jbellsolutions/beauty-business-os)

### Build a New Vertical

See `setup/CREATE-VERTICAL.md` for the full 12-step guide.

Quick version:
```bash
# 1. Edit setup/vertical-config.json (set industry, niches, pipeline)
# 2. Replace config/niche-presets/ with your industry's niches
# 3. Update playbooks/ with your content strategy
# 4. Update agents/ workflow messaging
# 5. Rebrand dashboard/index.html
# 6. Test: say "set me up"
```

---

## For Customers (What They See)

When you ship a configured vertical to a customer, here's their experience:

### Install (3 Steps)

**Step 1:** Get Claude Code — Download from [claude.ai/download](https://claude.ai/download)

**Step 2:** Open this folder in Claude Code

**Step 3:** Say **"Set me up"** — The AI asks 10-15 questions, configures their CRM, opens their dashboard, and they're live.

### What They Can Say

| What They Want | What They Say |
|--------------|-------------|
| See their day | "What's on my schedule today?" |
| Create content | "Create this week's content" |
| Check revenue | "How much did I make this week?" |
| Follow up leads | "Follow up with yesterday's leads" |
| Schedule posts | "Post this to Instagram at 6pm" |
| Get ideas | "What should I post today?" |
| Plan a promo | "Create a promotion for [event]" |

### What's Inside

- **AI Business Manager** — Morning briefings, revenue tracking, task management
- **Content Creator** — Social posts, emails, video scripts in their brand voice
- **Image Generator** — Promo graphics, templates, story graphics
- **GHL Assistant** — CRM management, lead handling, automations
- **Auto-Posting** — Scheduled posting via Metricool
- **Dashboard** — Visual command center with content studio and calendar

---

## Product Specs

See `PRODUCT.md` for:
- Full product architecture
- Pricing model ($500-$1,500 setup + $200/mo)
- Revenue projections
- Deployment checklist
- What makes this a product vs. a project

---

## File Structure

```
business-os-template/
├── CLAUDE.md              # AI brain (vertical-agnostic)
├── PRODUCT.md             # Product manifest & pricing
├── README.md              # This file
├── CLIENT_CONFIG.md       # Generated during customer setup
├── setup/                 # Configuration & vertical system
├── config/                # Niche presets + voice presets
├── agents/                # COO, Content, GHL, Image agents
├── playbooks/             # Marketing, posting, client ops
├── funnels/               # Booking, lead capture, referral
├── templates/             # Content templates
├── heartbeats/            # Scheduled AI check-ins
├── dashboard/             # Local HTML dashboard
├── docs/                  # Customer-facing docs
├── training/              # Video walkthrough outline
├── .mcp/                  # MCP server configs
└── verticals/
    └── beauty/            # Reference implementation
```

---

*Built with Claude Code. Powered by Titan Genome.*
