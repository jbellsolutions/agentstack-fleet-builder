# Automation 2: Daily Intelligence + Content Pipeline

**Status:** Build second — depends on n8n and Slack from Automation 1  
**Build time:** ~8 hours  
**Time saved:** 2-3 hours/day  
**Automation level:** 80% (Xander reviews, system creates and posts)

---

## What It Does

Every morning, the system:
1. Reads the Skool group via Justin's browser automation repo
2. Identifies community wins, unanswered questions, new members, and at-risk dropouts
3. Drafts 6 social media posts (3 recruit-facing PH, 3 client-facing US) from real Skool content
4. Sends Xander a 5-minute briefing in Slack
5. Puts the content batch in a Google Sheet for 10-minute approval
6. Auto-posts approved content to Facebook and LinkedIn via Airtop

**Xander's total daily involvement: ~15-20 minutes instead of 2-3 hours.**

---

## Architecture

```
Claude Code Routine (runs 7:00 AM EST daily, cloud-hosted)
        │
        ▼
Justin's Skool Repo (browser automation)
        │ Reads: posts, check-ins, new members, wins, inactive members
        ▼
n8n Webhook (receives Skool data)
        │
        ├─► Claude API: Community Briefing generation
        │         └─► Slack DM to Xander (5-min action list)
        │
        └─► Gemini Vision API: Screenshot → Caption analysis  
                  └─► Claude API: Social Post generation (6 posts)
                            └─► Google Sheets: Content Queue tab
                                      │
                                      └─► Xander approves in Sheet
                                                │
                                                ▼
                                         n8n Polling (every 30 min)
                                                │
                                      When status = APPROVED
                                                │
                                                ▼
                                         Airtop API: Post to Facebook/LinkedIn
```

---

## Build Steps

### Step 1: Set Up Justin's Skool Repo (30 min + Justin's help)

1. Get the repo from Justin (GitHub URL or zip file)
2. Review the repo structure — understand what data it returns
3. The key outputs you need from it:
   - New posts (last 24 hours): author, content, timestamp, like count
   - New members (last 24 hours): name, join date, source
   - Unanswered posts: posts with zero replies older than 4 hours
   - Inactive members: members with no post in last 3 days
   - Screenshots: any available screenshot capability for win posts

4. Create a wrapper script `skool-daily-pull.js` that:
   - Runs the browser automation
   - Returns a clean JSON object with all 5 data categories
   - Sends the JSON to an n8n webhook via HTTP POST

```javascript
// skool-daily-pull.js (wrapper — modify based on Justin's repo structure)
const skoolBot = require('./path/to/justins/skool-module');

async function dailyPull() {
  const session = await skoolBot.login({
    email: process.env.SKOOL_EMAIL,
    password: process.env.SKOOL_PASSWORD
  });

  const [newPosts, newMembers, unanswered, inactive] = await Promise.all([
    session.getRecentPosts({ hours: 24 }),
    session.getNewMembers({ hours: 24 }),
    session.getUnansweredPosts({ hours: 4 }),
    session.getInactiveMembers({ days: 3 })
  ]);

  const payload = {
    timestamp: new Date().toISOString(),
    new_posts: newPosts,
    new_members: newMembers,
    unanswered_posts: unanswered,
    inactive_members: inactive,
    summary_stats: {
      total_new_posts: newPosts.length,
      total_new_members: newMembers.length,
      unanswered_count: unanswered.length,
      inactive_count: inactive.length
    }
  };

  // Send to n8n
  await fetch(process.env.N8N_SKOOL_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  await session.close();
}

dailyPull().catch(console.error);
```

### Step 2: Set Up Claude Code Routine (20 min)

Claude Code Routines run on Anthropic's cloud — your Mac doesn't need to be on.

1. Go to [claude.ai/code](https://claude.ai/code) — make sure you're on Pro, Max, Team, or Enterprise
2. Click **Routines** in the sidebar → **New Routine**
3. Configure:
   - **Name:** `AI Integraterz — Daily Skool Pull`
   - **Trigger:** Schedule → Every day at 7:00 AM EST
   - **Repository:** Point to your fork of Justin's Skool repo (or this repo if the script lives here)
   - **Connectors:** Slack (connect your workspace)
   - **Prompt:** (paste from `claude-routine-config.md`)
4. The routine will run the `skool-daily-pull.js` script and send results to n8n

**Alternative if Routines don't fit Justin's repo structure:** Use a simple cron job on any server that runs `skool-daily-pull.js` at 7 AM EST. Same result.

### Step 3: Set Up Google Sheets Content Queue (20 min)

1. In your Pipeline CRM Google Sheet, add a second tab: `Content Queue`
2. Headers:
   ```
   A: Date
   B: Track (Recruit-PH / Client-US)
   C: Caption
   D: Image Description
   E: Source Post (Skool link or description)
   F: Platform (Facebook / LinkedIn / Both)
   G: Status (PENDING / APPROVED / REJECTED / POSTED)
   H: Scheduled Time
   I: Posted URL
   ```
3. Share with your Google service account (Editor access)

### Step 4: Set Up Airtop Browser Sessions (30 min)

Airtop lets you run a persistent browser session logged into Facebook and LinkedIn. The session stays alive between runs.

1. Go to [airtop.ai](https://airtop.ai) → Dashboard → **Profiles**
2. Create a new profile: `facebook-xander`
   - Open a live session → log into Facebook in the browser that appears
   - Save the session (Airtop preserves cookies)
3. Create another profile: `linkedin-xander`
   - Same process for LinkedIn
4. Note the Profile IDs for each (you'll need them in n8n)
5. Get your Airtop API key → save as `AIRTOP_API_KEY`

### Step 5: Import and Configure the n8n Workflow (90 min)

1. Import `n8n-workflow.json` into n8n
2. The workflow has two triggers:
   - **Webhook** (receives Skool data from the daily pull script)
   - **Schedule/Polling** (checks Content Queue Sheet every 30 min for APPROVED posts)
3. Update all credentials and IDs
4. Activate both workflows

### Step 6: Set Up Gemini Vision API (15 min)

Used to describe Skool screenshots for social content generation.

1. Go to [aistudio.google.com](https://aistudio.google.com) → Get API Key
2. Save as `GEMINI_API_KEY`
3. In n8n, add an HTTP Request credential for Gemini:
   - URL: `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent`
   - API Key as query param: `?key=YOUR_GEMINI_API_KEY`

### Step 7: Test the Full Pipeline (30 min)

Trigger a test run manually:
```bash
# Run the Skool pull script manually
node skool-daily-pull.js

# Or trigger n8n webhook directly with test data:
curl -X POST https://your-n8n-url/webhook/skool-daily \
  -H "Content-Type: application/json" \
  -d @test-data/sample-skool-payload.json
```

Check that:
- [ ] Slack DM arrives with community briefing
- [ ] Google Sheets Content Queue has 6 new rows (3 PH + 3 US)
- [ ] Captions are specific to real Skool content (not generic)
- [ ] Changing status to APPROVED triggers Airtop posting within 30 min

---

## The Claude Prompts

| File | What It Generates |
|------|------------------|
| `prompts/community-briefing.md` | Morning Slack digest for Xander |
| `prompts/content-generation.md` | 6 social posts from Skool data |

---

## Airtop Posting Logic

When n8n detects an APPROVED row in the Content Queue:

1. Call Airtop API to start a browser session using the `facebook-xander` or `linkedin-xander` profile
2. Navigate to the posting page
3. Fill in the caption from Column C
4. If Column D has an image description: Xander needs to manually add the image (or we can automate screenshot download + upload in Week 2)
5. Post
6. Update row: Status = POSTED, Posted URL = the post URL

**Airtop API call structure:**
```javascript
// POST https://api.airtop.ai/v1/sessions
{
  "profileId": "facebook-xander-profile-id",
  "timeoutSeconds": 120,
  "initialUrl": "https://www.facebook.com/[PAGE_ID]/posts/create"
}
// Then use session.type() and session.click() to fill and submit the form
```

---

## Cost Estimate

Per daily run:
- Claude API (briefing + 6 posts): ~$0.15-0.25
- Gemini Vision (screenshot analysis): ~$0.05-0.10
- Airtop (2 browser sessions for posting): ~$0.20-0.30
- Justin's Skool repo (browser time): minimal
- **Total: ~$0.40-0.65/day (~$12-20/month)**
