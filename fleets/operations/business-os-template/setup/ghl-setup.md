# GHL Auto-Configuration Spec

This file tells the AI how to automatically configure GoHighLevel during the "set me up" flow. The AI reads this after collecting the user's business info in the Setup Wizard.

---

## Prerequisites

Before running GHL setup:
1. Confirm GHL API key is present in `.mcp/settings.json` → `mcpServers.ghl.env.GHL_API_KEY`
2. If not present, ask the user: "Do you have a GoHighLevel account? If so, I can set up your entire CRM automatically."
3. If they say yes, guide them: "Go to GHL → Settings → Business Profile → API Keys. Copy the key and paste it here."
4. If they say no or want to skip, mark GHL as `not_connected` in CLIENT_CONFIG.md and move on

---

## Step 1: Create Pipeline

Read `setup/vertical-config.json` → `vertical.pipeline_stages` to get the stages for this business type.

**GHL MCP calls:**
- Use `ghl.pipelines.create` or equivalent to build the pipeline
- Name it: "{business_name} Client Pipeline"
- If a pipeline already exists, ask: "You already have a pipeline set up. Want me to add these stages to it, or create a new one?"

**Confirm to user:** "Your client pipeline is set up with [X] stages — from [first stage] all the way to [last stage]. Every new inquiry will flow through this automatically."

---

## Step 2: Deploy Core Workflows

Set up 5 automation workflows. Read detailed specs from `agents/ghl-assistant/workflows/`.

### Workflow 1: Lead Response
- **Trigger:** New contact enters pipeline at first stage
- **Action 1:** Immediately send SMS acknowledgment (personalized with business name)
- **Action 2:** Wait 5 minutes → Send email with service menu + booking link
- **Move to:** Second pipeline stage

### Workflow 2: No-Show Follow-Up
- **Trigger:** Appointment marked as no-show
- **Action 1:** Wait 1 hour → Send friendly SMS
- **Action 2:** Wait 24 hours → Send rebooking email
- **Tag:** Add "no-show" tag

### Workflow 3: Review Request
- **Trigger:** Contact moves to "Service Completed" (or equivalent) stage
- **Action 1:** Wait 24 hours → Send SMS with Google review link
- **Action 2:** Wait 48 hours → If no review → Follow-up email

### Workflow 4: Abandoned Booking
- **Trigger:** Contact starts booking but doesn't complete
- **Action 1:** Wait 1 hour → SMS reminder
- **Action 2:** Wait 24 hours → Email with social proof

### Workflow 5: Nurture Sequence
- **Trigger:** No rebook within 7 days of service
- **Day 7:** Educational email
- **Day 14:** SMS with limited-time offer
- **Day 21:** Email with testimonial/results
- **Day 30:** Final SMS with urgency
- **After 30 days:** Move to "Lost" stage, add to 90-day win-back

**Confirm to user:** "Your automations are live — lead response, no-show recovery, review requests, abandoned booking rescue, and client nurture. All on autopilot."

**If MCP can't create workflows directly:** Document as specs and walk user through manual setup in GHL.

---

## Step 3: Create Tags

### Service Tags
One per service from CLIENT_CONFIG.md (e.g., `facial-client`, `lash-client`)

### Status Tags (Standard)
- `new`, `returning`, `vip`, `lapsed`, `no-show`, `referral`

### Source Tags
Based on lead sources: `source-instagram`, `source-tiktok`, `source-google`, etc.

**Confirm to user:** "I've set up your tagging system — every client gets tagged by service, how they found you, and their status."

---

## Step 4: Configure Calendar

- **Name:** "{business_name} Bookings"
- **Timezone:** Based on location
- **Hours:** Default Mon-Sat 9-6 (ask if different)
- **Services:** One per service in CLIENT_CONFIG.md with name, duration, price
- **Buffer:** 15 min between appointments (default)

**Confirm to user:** "Your booking calendar is live with [X] services."

---

## Step 5: Final Summary

Summarize everything configured:
- Pipeline: stages and name
- Automations: 5 workflows
- Tags: service + status + source
- Calendar: services and hours

---

## Error Handling

- **Invalid API key:** Guide user to re-copy from GHL settings
- **Rate limit:** Space calls by 500ms, inform user of brief delay
- **MCP unavailable:** Fall back to documented specs with manual walkthrough (~10 min)
- **Partial failure:** Continue with remaining steps, note what needs manual completion

---

## Vertical Customization

The workflow messaging should match your vertical's terminology. Read `setup/vertical-config.json` for the current vertical's context and adapt SMS/email language accordingly. The 5 workflow types (lead response, no-show, review, abandoned, nurture) are universal — only the wording changes per vertical.
