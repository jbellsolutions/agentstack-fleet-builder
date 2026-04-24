# AI Integraterz Automations — Claude Code Instructions

## What This Repo Is

This repo contains everything needed to automate 80% of Xander's role at AI Integraterz. There are 3 core automations, each in its own folder. Each one has a detailed README with exact build steps.

**Your job:** Help Xander build and deploy each automation in order. Start with Automation 1.

## Role Context

Xander is the Community Growth & Social Media Lead for AI Integraterz — a program that certifies Filipino virtual assistants as AI Integrators for U.S. businesses. His day involves:
- Managing the Skool group (check-ins, Q&A, member progress)
- Interviewing candidates 3x/week
- Issuing certifications + resource packages to graduates
- Posting content to Facebook and LinkedIn (two tracks: PH recruit-facing + US client-facing)
- Tracking the candidate pipeline from Facebook → Skool → Certified → Placed

The automations here reduce that 8-hour manual day to ~2 hours of supervision.

## Build Order & Priority

| Order | Automation | Target | Why First |
|-------|-----------|--------|-----------|
| 1 | Certification Factory | Thursday | Highest ROI, self-contained, zero external dependencies |
| 2 | Daily Intelligence + Content Pipeline | Friday | Biggest daily time save, builds on infra from #1 |
| 3 | Pipeline Stage Manager | Week 2 | Depends on #2 being stable |

## How to Use This Repo

When Xander says "let's build automation 1" — read `automation-1-certification-factory/README.md` completely before writing any code. Every README has:
- What it does
- Exact build steps with commands
- All required credentials
- The n8n workflow to import
- The Claude prompts to use
- How to test it

## Tech Stack

- **n8n**: Central automation orchestrator. Self-hosted or n8n Cloud. See `infrastructure/n8n-setup.md`
- **Claude API (Managed Agents)**: AI intelligence for content generation, cert packages. Uses Anthropic API key
- **Google Apps Script**: Certificate and resource document generation (Google Workspace)
- **Google Sheets**: CRM/tracking backbone for the candidate pipeline
- **Airtop**: Cloud browser automation for social media posting (Facebook, LinkedIn)
- **Justin's Skool repos**: Browser automation for reading/writing to the Skool group
- **Slack**: Xander's control surface — all outputs and approvals go here

## Credentials Needed

See `infrastructure/credentials-checklist.md` for the complete list. Do not proceed with any build until the required credentials for that automation are confirmed.

## Important Principles

- Never build for hypothetical use cases. Build exactly what's in the README, nothing more
- Test each step before moving to the next
- All AI prompts are in the `prompts/` folder — use them verbatim, then refine with Xander
- When something breaks, diagnose before switching approaches
- The goal is simple automations that work reliably, not complex ones that break
