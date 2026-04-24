# Automation 1: Certification Factory

**Status:** Build first — no external dependencies, highest ROI  
**Build time:** ~6 hours  
**Time saved:** ~45 minutes per certified member  
**Automation level:** 95%

---

## What It Does

Xander types one Slack command. The system generates a complete certification package and posts it back to Slack within 60 seconds.

**Input (Xander types):**
```
/certify Maria Santos | operations | Completed all 5 modules in 8 days. 
Excellent English, strong attention to detail, background in VA work for a US e-commerce brand.
```

**Output (system generates and posts to Slack):**
1. **Certificate PDF** — Formal AI Integraterz certification with member name, date, skill type
2. **Resource Document PDF** — Personalized guide with job scraper instructions, email templates, skill-specific tools
3. **Interview Script** — Second interview rundown: congratulatory opener, feedback questions, ops dashboard handoff steps
4. **Skool Announcement** — Ready-to-paste post celebrating the certification
5. **Pipeline Update** — Member automatically logged in Google Sheets CRM

---

## Architecture

```
Xander types /certify in Slack
        │
        ▼
n8n Webhook (receives Slack slash command)
        │
        ├─► Parse: name, skill type, blurb
        │
        ▼
Claude API (Managed Agent)
        │
        ├─► Generate cert text
        ├─► Generate resource doc content
        ├─► Generate interview script
        └─► Generate Skool announcement
        │
        ▼
Google Apps Script
        │
        ├─► Fill Google Slides cert template → export PDF
        └─► Fill Google Docs resource template → export PDF
        │
        ▼
Google Drive
        │
        └─► Upload both PDFs → get shareable links
        │
        ▼
n8n → Slack
        │
        └─► Post package to #certifications channel
        │
        ▼
Google Sheets
        └─► Log: name, skill type, date, package link
```

---

## Build Steps

### Step 1: Create the Google Slides Certificate Template (30 min)

1. Go to [slides.google.com](https://slides.google.com) → Blank
2. Name it: `AI Integraterz Certificate Template`
3. Design the certificate layout. Required elements with these exact placeholder tags:
   - `{{MEMBER_NAME}}` — large, centered, prominent font
   - `{{SKILL_TYPE}}` — e.g., "Operations Specialist"
   - `{{CERT_DATE}}` — e.g., "April 18, 2026"
   - `{{CERT_TEXT}}` — 2-3 sentence formal certification statement
   - AI Integraterz logo (upload from assets)
4. Copy the Slide Deck ID from the URL → save to `.env` as `GOOGLE_CERT_TEMPLATE_ID`

**Design tip:** Keep it professional. Black/white or brand colors. One slide. No clutter.

### Step 2: Create the Google Docs Resource Template (30 min)

1. Go to [docs.google.com](https://docs.google.com) → Blank
2. Name it: `AI Integraterz Resource Pack Template`
3. Structure (use these exact placeholder tags):
```
AI INTEGRATERZ RESOURCE PACK
Certified {{SKILL_TYPE}}
Prepared for {{MEMBER_NAME}} | {{CERT_DATE}}

CONGRATULATIONS
{{PERSONALIZED_INTRO}}

YOUR TOOLS & ACCESS
{{TOOLS_SECTION}}

JOB SEARCH GUIDE
{{JOB_SEARCH_SECTION}}

EMAIL TEMPLATES
{{EMAIL_TEMPLATES}}

YOUR NEXT STEPS
{{NEXT_STEPS}}

Support: [Justin's contact or Skool group link]
```
4. Copy the Doc ID → save to `.env` as `GOOGLE_RESOURCE_DOC_TEMPLATE_ID`

### Step 3: Deploy the Google Apps Script (45 min)

1. Go to [script.google.com](https://script.google.com) → New Project
2. Name it: `AI Integraterz Cert Generator`
3. Replace the default code with the contents of `google-apps-script/cert-generator.gs`
4. In the script, update the placeholder variables at the top:
   - `CERT_TEMPLATE_ID` — from Step 1
   - `RESOURCE_TEMPLATE_ID` — from Step 2
   - `OUTPUT_FOLDER_ID` — create a Google Drive folder called "Certifications" and paste its ID
5. Deploy → **New deployment** → Type: **Web app**
   - Execute as: Me
   - Who has access: Anyone (n8n will call this via HTTP)
6. Copy the Web App URL → save as `APPS_SCRIPT_WEBHOOK_URL`

### Step 4: Configure the Slack Slash Command (20 min)

1. Go to [api.slack.com/apps](https://api.slack.com/apps) → your app → **Slash Commands**
2. Create command `/certify`
3. **Request URL:** `https://your-n8n-url/webhook/certify` *(update after Step 5)*
4. Description: `Generate a full certification package for a new AI Integrator`
5. Usage hint: `@Name | skill-type | 2-line blurb`
6. Save → Reinstall app to workspace

### Step 5: Import and Configure the n8n Workflow (60 min)

1. In n8n → **Workflows** → **Import from file** → select `n8n-workflow.json`
2. Open the workflow. Update these nodes:
   - **Webhook node**: Copy the production URL → paste into Slack slash command (Step 4)
   - **HTTP Request (Claude)**: Set credential to `Anthropic API`
   - **HTTP Request (Apps Script)**: Paste `APPS_SCRIPT_WEBHOOK_URL`
   - **Slack node**: Set credential to `Slack Bot`
   - **Google Sheets node**: Set credential to `Google Service Account`, paste Sheet ID
3. Activate the workflow (toggle in top right)

### Step 6: Create the Google Sheets Pipeline CRM (20 min)

1. Create a new Google Sheet: `AI Integraterz Pipeline CRM`
2. First tab: name it `Certified Members`
3. Add these headers in Row 1:
   ```
   A: Member Name
   B: Skill Type
   C: Certified Date
   D: Certificate Link
   E: Resource Pack Link
   F: Interview Script Link
   G: Skool Announcement
   H: Status
   I: Notes
   ```
4. Copy Sheet ID from URL → save as `GOOGLE_PIPELINE_SHEET_ID`
5. Share the sheet with your Google service account email (Editor access)

### Step 7: Test It (30 min)

In Slack, type:
```
/certify Test Member | operations | This is a test certification. 
Member completed all requirements with excellent performance.
```

Expected result within 60 seconds:
- Message in `#certifications` channel with PDF links
- New row in Google Sheets CRM
- All 4 outputs present (cert, resource pack, interview script, Skool post)

If something fails, check:
1. n8n Executions tab for the error
2. Apps Script editor → View → Logs for any script errors
3. Slack API → Event subscriptions for webhook delivery failures

---

## The Claude Prompts

All prompts are in the `prompts/` folder. They're called by the n8n workflow automatically. Review and customize them with Xander before going live — especially the resource doc prompt which contains skill-specific tool recommendations.

| File | What It Generates |
|------|------------------|
| `prompts/cert-content.md` | Formal certification text + Skool announcement |
| `prompts/resource-doc.md` | Full personalized resource document |
| `prompts/interview-script.md` | Second interview script for Xander to run |

---

## n8n Workflow JSON

Import `n8n-workflow.json` into n8n. It contains the complete workflow with all nodes pre-configured (you'll just need to add credentials and IDs).

---

## Skill Types Reference

When Xander uses `/certify`, the `skill-type` field should be one of:
- `operations` — VA operations, project management, admin
- `recruiting` — talent sourcing, screening, outreach
- `software-development` — coding, automation, technical work
- `project-management` — PM, coordination, client management

The Claude prompts automatically customize the resource document based on the skill type.

---

## Cost Estimate

Per certification run:
- Claude API: ~$0.05-0.10 (generating 4 documents)
- Google Apps Script: free
- n8n execution: included in plan
- **Total: ~$0.10 per certification**
