# Claude Code Routine Configuration

**Feature:** Claude Code Routines (research preview, launched April 14, 2026)  
**Plan required:** Claude Code Pro, Max, Team, or Enterprise  
**Runs:** 5/day (Pro), 15/day (Max), 25/day (Team/Enterprise)  
**This routine uses:** 1 run per day

---

## What This Routine Does

Runs every day at 7:00 AM EST on Anthropic's cloud infrastructure. Executes the Skool daily pull script, processes results, and fires the n8n webhook. Xander's Mac does not need to be on.

---

## Setup Steps

### 1. Enable Claude Code on the Web

1. Go to [claude.ai](https://claude.ai) → Settings → Claude Code
2. Enable "Claude Code on the web" (required for Routines)
3. Confirm your plan supports Routines (Pro or above)

### 2. Create the Routine

1. Go to [claude.ai/code](https://claude.ai/code)
2. Click **Routines** in the left sidebar
3. Click **New Routine**

### 3. Configure the Routine

**Name:** `AI Integraterz — Daily Skool Pull`

**Repository:** 
- Connect your GitHub account
- Select the `ai-integraterz-automations` repository
- Branch: `main`

**Connectors:**
- Add **Slack** → authorize your AI Integraterz workspace
- (Optional) Add **Google Drive** if you want the routine to also access Sheets directly

**Trigger:**
- Type: Schedule
- Cadence: Daily
- Time: 7:00 AM Eastern Time (adjust to Xander's optimal morning window)

**Prompt** (paste this exactly):
```
Run the daily Skool community intelligence pull for AI Integraterz.

Steps:
1. Execute `node automation-2-daily-intelligence/skool-daily-pull.js`
2. If the script fails, post an error alert to the #automation-alerts Slack channel with the error message
3. If successful, confirm completion by posting to #automation-logs: "✅ Skool daily pull complete — [timestamp] — [X posts, Y members, Z unanswered]"

Environment variables needed:
- SKOOL_EMAIL
- SKOOL_PASSWORD  
- N8N_SKOOL_WEBHOOK_URL
- SLACK_BOT_TOKEN

If any environment variable is missing, post to #automation-alerts and stop.
```

**Environment Variables** (set in Routine settings):
```
SKOOL_EMAIL=xander@aiintegraterz.com
SKOOL_PASSWORD=[Skool account password]
N8N_SKOOL_WEBHOOK_URL=https://your-n8n-url/webhook/skool-daily
SLACK_BOT_TOKEN=xoxb-your-slack-bot-token
```

### 4. Test the Routine

1. After saving, click **Run Now** to test
2. Watch the execution log in Claude Code
3. Confirm:
   - Script runs without errors
   - n8n receives the webhook payload
   - Slack confirmation appears in #automation-logs

### 5. Activate

Toggle the routine to **Active**. It will run automatically every day at 7:00 AM EST.

---

## Monitoring

- Check **Routines → Execution History** weekly to confirm it's running
- Set up n8n error notifications (Settings → Notifications) for failed webhook processing
- If the routine fails 2 days in a row, check: Skool password hasn't changed, n8n is still running

---

## Alternative: Cron Job (if Routines don't work with Justin's repo)

If Justin's Skool repo requires a specific Node environment that Routines can't handle, use a cron job instead:

```bash
# On any server (crontab -e):
0 7 * * * cd /path/to/repo && node automation-2-daily-intelligence/skool-daily-pull.js >> /var/log/skool-pull.log 2>&1
```

This runs at 7 AM server time. Set the server timezone to EST:
```bash
sudo timedatectl set-timezone America/New_York
```
