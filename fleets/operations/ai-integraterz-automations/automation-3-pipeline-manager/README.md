# Automation 3: Pipeline Stage Manager

**Status:** Build in Week 2 — depends on Automations 1 & 2 being stable  
**Build time:** ~12 hours  
**Time saved:** 1-2 hours/day  
**Automation level:** 85%

---

## What It Does

Tracks every candidate from first contact to job placement. Automatically handles:
- **New member detection** → adds to CRM → drafts personal welcome DM for Xander
- **Dropout risk detection** → flags silent members → drafts re-engagement message
- **Certification trigger** → when Xander marks someone as certified, fires Automation 1
- **Job matching** → pulls scraped Indeed/Upwork listings → matches to certified candidates by skill type → notifies Xander

---

## Architecture

```
Daily Schedule (7:30 AM — runs after Automation 2)
        │
        ├─► Skool: Get new members → Add to CRM → Draft welcome DMs → Slack to Xander
        │
        ├─► CRM: Scan for at-risk members (no activity 3+ days) → Draft nudges → Slack to Xander
        │
        ├─► CRM: Detect newly certified rows → Auto-fire Automation 1 (Certification Factory)
        │
        └─► Job Scraper: Pull new listings → Match to certified members → Slack summary to Xander

Google Sheets CRM (real-time via n8n triggers)
        │
        └─► On status change to "Certified" → trigger Automation 1
```

---

## Google Sheets CRM Schema

### Tab 1: Pipeline — All Candidates

| Column | Header | Notes |
|--------|--------|-------|
| A | Member Name | Full name |
| B | Source | Facebook / Online Jobs / Referral / Other |
| C | Facebook Joined | Date they engaged on Facebook |
| D | Skool Joined | Date added to Skool group |
| E | Stage | `Facebook` / `Skool-Active` / `Skool-Inactive` / `Certified` / `Job-Seeking` / `Placed` |
| F | Skill Type | Operations / Recruiting / Software Dev / Project Management |
| G | Last Activity | Date of last Skool post or check-in |
| H | Days Inactive | Formula: `=IF(E2="Placed","—",TODAY()-G2)` |
| I | Certified Date | |
| J | Certificate Link | From Automation 1 output |
| K | Resource Pack Link | From Automation 1 output |
| L | Jobs Matched | Count of job listings sent to them |
| M | Applications Sent | Self-reported or tracked via daily check-ins |
| N | Priority | High / Medium / Low (for job matching queue) |
| O | Notes | Freeform |
| P | At-Risk Flag | Formula: `=IF(AND(E2<>"Placed",H2>3),"⚠️ AT RISK","")` |

### Tab 2: Certified Members (already set up in Automation 1)

### Tab 3: Job Listings (for job matching)

| Column | Header | Notes |
|--------|--------|-------|
| A | Date Pulled | |
| B | Platform | Indeed / Upwork / LinkedIn |
| C | Job Title | |
| D | Company | |
| E | Skill Type Match | Operations / Recruiting / Software Dev / PM |
| F | Salary/Rate | |
| G | Location | Remote / Hybrid / Location |
| H | Application URL | |
| I | Description Snippet | First 200 chars |
| J | Status | New / Sent / Expired |
| K | Sent To | Member names who received this listing |

### Tab 4: Content Queue (from Automation 2)

Already set up in Automation 2.

---

## Build Steps

### Step 1: Update the Google Sheets CRM (30 min)

Your CRM from Automation 1 has the `Certified Members` tab. Now expand it:

1. Rename the sheet to `Pipeline — All Candidates` (or add it as a new tab)
2. Add all columns from the schema above
3. Add the formulas for Days Inactive (Column H) and At-Risk Flag (Column P)
4. Add the `Job Listings` tab with its schema
5. Format: freeze Row 1, add filters, color-code the Stage column

### Step 2: Configure New Member Detection (2 hrs)

In n8n, create a new workflow: `3A — New Member Welcome`

**Trigger:** Webhook (Automation 2's Skool pull sends new member data here)

**Flow:**
1. Receive new member list from Skool pull
2. For each new member:
   - Check if they already exist in the Pipeline sheet (by name)
   - If new: add row with Stage = `Skool-Active`, Source, join date
   - Call Claude to generate a personalized welcome DM
   - Post to Xander's Slack: "New member: [Name] — here's a suggested welcome DM: [text]"
3. Xander copies the DM and sends it in Skool (or we automate this with Airtop in Week 3)

**Claude prompt for welcome DM:**
```
Write a personal Skool welcome DM from Xander to a new AI Integraterz member.

Member name: {{name}}
Join source: {{source}}
Any info from their intro post: {{intro_post}}

The DM should:
- Be 3-4 sentences max
- Feel like it's from a real human, not a bot
- Reference something specific if they posted an intro
- Tell them the one most important next step (start Module 1)
- Sound like Xander — warm, direct, Filipino-American community leader energy

Do NOT start with "Hi" or "Hello" — start with their name or something specific about them.
```

### Step 3: Configure Dropout Risk Detection (1 hr)

In n8n, add to the daily workflow: `3B — At-Risk Member Check`

**Trigger:** Schedule (runs daily at 8:00 AM, after Automation 2)

**Flow:**
1. Read Pipeline CRM — filter where At-Risk Flag = "⚠️ AT RISK" AND Stage ≠ "Placed"
2. For each at-risk member:
   - Call Claude to generate a re-engagement nudge
   - Compile into a single Slack message to Xander: "At-risk members (X): [list with suggested nudges]"
3. Xander sends the nudges manually (or we automate in Week 3)

**Claude prompt for re-engagement nudge:** See `prompts/re-engagement.md`

### Step 4: Configure Auto-Certification Trigger (1 hr)

When Xander changes a member's Stage in the CRM to `Certified`, automatically fire Automation 1.

**In n8n:**
1. Create workflow: `3C — Auto-Certification Trigger`
2. Trigger: Google Sheets → On Row Updated → when Column E (Stage) changes to "Certified"
3. Extract: member name, skill type, notes from that row
4. Call: Automation 1 webhook with these values
5. This way, Xander just updates the sheet — everything else is automatic

**Note:** Google Sheets trigger in n8n requires polling (every 1 min) or a Google Apps Script webhook. The Apps Script approach is more reliable:

```javascript
// Add to cert-generator.gs — triggers n8n when Stage changes to "Certified"
function onEdit(e) {
  const sheet = e.source.getActiveSheet();
  if (sheet.getName() !== 'Pipeline — All Candidates') return;
  
  const range = e.range;
  if (range.getColumn() !== 5) return; // Column E = Stage
  
  const newValue = range.getValue();
  if (newValue !== 'Certified') return;
  
  const row = range.getRow();
  const name = sheet.getRange(row, 1).getValue();
  const skillType = sheet.getRange(row, 6).getValue();
  const notes = sheet.getRange(row, 15).getValue();
  
  // Fire Automation 1
  UrlFetchApp.fetch(PropertiesService.getScriptProperties().getProperty('N8N_CERT_TRIGGER_URL'), {
    method: 'POST',
    contentType: 'application/json',
    payload: JSON.stringify({ member_name: name, skill_type: skillType, member_blurb: notes })
  });
}
```

### Step 5: Configure Job Matching (2 hrs)

**Requires:** Justin's job scraper to output to a known location (Google Sheet, CSV, or API)

1. Understand Justin's scraper output format — ask him to clarify
2. Configure n8n to read new job listings daily
3. For each new listing:
   - Extract skill type match
   - Query Pipeline CRM for certified members with matching skill type AND status = Job-Seeking AND priority = High
   - Claude summarizes the role in 2-3 sentences
   - n8n sends Xander a Slack digest: "New jobs matched (X): [formatted list with member names]"
4. Xander decides who to send to and sends via Skool DM (or Airtop automates in Week 3)

See `prompts/job-matching.md` for the Claude prompt.

---

## Week 3+ Additions (Optional)

Once the core pipeline is stable, these close the remaining 20% manual gap:

- **Auto-send welcome DMs** via Airtop (Skool browser session)
- **Auto-send re-engagement nudges** via Airtop
- **Auto-send job listings** directly to members via Skool DM (Airtop)
- **Facebook → Skool DM pipeline** — auto-DM Facebook group members who comment or engage, invite them to Skool
- **Interview calendar automation** — Cal.com/Calendly integration: when someone is ready for an interview, auto-send booking link, auto-add to calendar, auto-send reminder

---

## Cost Estimate

Per day:
- Claude API (welcome DMs + nudges + job summaries): ~$0.10-0.20
- Google Apps Script triggers: free
- n8n executions: included in plan
- **Total: ~$0.10-0.20/day**
