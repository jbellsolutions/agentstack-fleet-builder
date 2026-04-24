# Week 1 Build Plan — 50% Automation by Friday

**Goal:** By end of Friday April 18, Xander's role should be 50% automated.  
**Start date:** Wednesday April 16  
**End date:** Friday April 18

---

## Wednesday (Today) — Infrastructure + Automation 1 Start

**Morning (2-3 hours):**

- [ ] **Complete the credentials checklist** (`infrastructure/credentials-checklist.md`)
  - Anthropic API key
  - Slack bot token + signing secret
  - Google service account JSON
  - Confirm Google Workspace access (Drive, Docs, Slides, Sheets)

- [ ] **Set up n8n** (`infrastructure/n8n-setup.md`)
  - Choose: n8n Cloud (faster) or self-hosted (cheaper)
  - Add all credentials to n8n
  - Confirm n8n webhook URL is accessible from the internet

- [ ] **Create Slack channels:**
  - `#certifications` — where certification packages will be posted
  - `#automation-logs` — where routine confirmations go
  - `#automation-alerts` — where errors go

**Afternoon (3-4 hours):**

- [ ] **Build Automation 1 — Step 1-2:** Create Google Slides certificate template + Google Docs resource template
  - Design the certificate (keep it simple — 1 slide, clean layout, placeholder tags)
  - Structure the resource doc template with placeholder tags
  - Copy both IDs to `.env`

- [ ] **Build Automation 1 — Step 3:** Deploy Google Apps Script
  - Copy `automation-1-certification-factory/google-apps-script/cert-generator.gs`
  - Update the ID constants at the top
  - Deploy as Web App
  - Test the health check endpoint: `curl YOUR_APPS_SCRIPT_URL`

---

## Thursday — Automation 1 Complete + Automation 2 Start

**Morning (3-4 hours):**

- [ ] **Build Automation 1 — Steps 4-6:** n8n workflow + Slack command + Sheets CRM
  - Import `automation-1-certification-factory/n8n-workflow.json` into n8n
  - Configure slash command in Slack
  - Create Pipeline CRM Google Sheet
  - Update all IDs and credentials in n8n nodes

- [ ] **Test Automation 1 end-to-end:**
  ```
  /certify Test Member | operations | This is a test run. Member performed excellently.
  ```
  - Confirm: Slack acknowledgment arrives
  - Confirm: PDFs generated and links posted to #certifications
  - Confirm: Row added to Google Sheets
  - Fix any errors, test again

**Afternoon (3-4 hours):**

- [ ] **Get Justin's Skool repos** — this is a blocker for Automation 2
  - If repos not available: use Automation 2 with a manual JSON file as test input
  - Build the `skool-daily-pull.js` wrapper script
  - Test it locally with Skool credentials

- [ ] **Build Automation 2 — Step 3:** Create Content Queue tab in Google Sheets

- [ ] **Set up Airtop sessions** (Steps 4):
  - Create `facebook-xander` browser profile
  - Create `linkedin-xander` browser profile
  - Confirm both are logged in and session is saved

---

## Friday — Automation 2 Live + Week 1 Review

**Morning (3-4 hours):**

- [ ] **Build Automation 2 — Step 5:** Import n8n workflow, configure all nodes

- [ ] **Set up Claude Code Routine** (`automation-2-daily-intelligence/claude-routine-config.md`)
  - Or: set up cron job if Routines don't work with Justin's repo
  - Configure trigger: 7:00 AM EST daily

- [ ] **Test Automation 2 with manual trigger:**
  ```bash
  # Trigger manually with sample data:
  node automation-2-daily-intelligence/skool-daily-pull.js
  ```
  - Confirm: Community briefing arrives in Slack
  - Confirm: 6 posts appear in Content Queue sheet
  - Test approval: change one post to APPROVED → confirm Airtop posts it

**Afternoon:**

- [ ] **Run through Xander's entire automated morning** (dress rehearsal):
  1. Review Slack community briefing
  2. Review Content Queue sheet — approve 2-3 posts
  3. Type a `/certify` command
  - Everything should work. Fix what doesn't.

- [ ] **Week 1 Wrap-Up:**
  - Document any rough edges in the Notes section of each automation README
  - List what's blocked (Justin's repos, Facebook access, etc.)
  - Plan Week 2 priorities

---

## What 50% Automation Looks Like by Friday

| Task | Before | After |
|------|--------|-------|
| Certification package creation | 45 min/cert | 2 min Slack command |
| Morning community monitoring | 30-45 min | 5 min Slack briefing |
| Social media content creation | 60-90 min | 10 min approval in Sheet |
| Social media posting | 20-30 min | Auto (after approval) |
| Interview prep | 15-20 min | Auto-generated script |
| Pipeline tracking | 20-30 min manual | Auto-updated CRM |

**Total time saved by Friday: ~3-4 hours/day**

---

## If You Get Stuck

1. Check the n8n Executions tab — every error is logged there with detail
2. Check Google Apps Script → View → Logs for any doc generation errors
3. Check the `#automation-alerts` Slack channel for any routine failures
4. Open Claude Code with this repo and say "I'm stuck on [specific step], here's the error: [paste error]"
5. If a credential issue: re-read `infrastructure/credentials-checklist.md` step by step

**Common issues:**
- `403 Forbidden` on Apps Script: Re-deploy as Web App with "Anyone" access
- Slack slash command not triggering n8n: Confirm n8n webhook URL is publicly accessible (not localhost)
- Claude returning invalid JSON: The code nodes in n8n handle this — check for markdown code blocks in Claude's response
- Airtop session expired: Re-create the browser profile with a fresh login
