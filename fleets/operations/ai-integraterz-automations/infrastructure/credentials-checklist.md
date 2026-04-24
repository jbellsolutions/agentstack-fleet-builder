# Credentials & API Keys Checklist

Get every credential on this list BEFORE starting any build. Missing a key mid-build is the #1 cause of wasted time.

---

## Required for ALL Automations

| Service | What You Need | Where to Get It | Status |
|---------|--------------|-----------------|--------|
| **Slack** | Bot token (`xoxb-...`) + Signing secret | Create app at api.slack.com/apps → OAuth & Permissions → Bot Token Scopes: `chat:write`, `commands`, `files:write` | ☐ |
| **Anthropic API** | API key | platform.anthropic.com → API Keys | ☐ |
| **n8n** | Running instance URL + credentials | See `n8n-setup.md` | ☐ |
| **Google Workspace** | Google account with Drive + Docs + Sheets | Justin's company Google account — confirm with Justin | ☐ |

---

## Required for Automation 1 (Certification Factory)

| Service | What You Need | Where to Get It | Status |
|---------|--------------|-----------------|--------|
| **Google Drive** | Service account JSON key OR OAuth credentials | Google Cloud Console → IAM → Service Accounts → Create Key | ☐ |
| **Google Slides** | Template Slide Deck ID (create during setup) | From the URL: `docs.google.com/presentation/d/[THIS_IS_THE_ID]/` | ☐ |
| **Google Docs** | Template Doc ID (create during setup) | From the URL: `docs.google.com/document/d/[THIS_IS_THE_ID]/` | ☐ |
| **Slack Slash Command** | `/certify` command configured | api.slack.com/apps → Your app → Slash Commands → Create | ☐ |
| **Slack Webhook URL** | Incoming webhook for output channel | api.slack.com/apps → Incoming Webhooks → Add New | ☐ |

---

## Required for Automation 2 (Daily Intelligence + Content Pipeline)

| Service | What You Need | Where to Get It | Status |
|---------|--------------|-----------------|--------|
| **Justin's Skool Repos** | GitHub repo URL + access | Ask Justin to share the repo | ☐ |
| **Airtop** | API key | airtop.ai → Settings → API Keys | ☐ |
| **Airtop** | Facebook session (browser profile with saved login) | Airtop dashboard → Profiles → Create new with Facebook logged in | ☐ |
| **Airtop** | LinkedIn session (browser profile with saved login) | Airtop dashboard → Profiles → Create new with LinkedIn logged in | ☐ |
| **Google Sheets** | Content Queue Sheet ID (create during setup) | From Sheet URL | ☐ |
| **Claude Code** | Pro/Max/Team plan with Routines enabled | claude.ai → Settings → Claude Code | ☐ |
| **Gemini API** | API key (for screenshot-to-caption vision tasks) | aistudio.google.com → API Keys | ☐ |

---

## Required for Automation 3 (Pipeline Stage Manager)

| Service | What You Need | Where to Get It | Status |
|---------|--------------|-----------------|--------|
| **Google Sheets** | Pipeline CRM Sheet ID (create during setup) | From Sheet URL | ☐ |
| **Facebook Page Access** | Xander needs page admin/editor access | Justin to grant in Facebook Business Suite | ☐ |
| **Indeed/Upwork scraper** | Justin's existing job scraper output format + location | Ask Justin — he owns this | ☐ |

---

## Slack Bot Setup (Step-by-Step)

1. Go to [api.slack.com/apps](https://api.slack.com/apps) → **Create New App** → **From scratch**
2. Name: `AI Integraterz Bot` | Workspace: your workspace
3. **OAuth & Permissions** → Add Bot Token Scopes:
   - `chat:write` — post messages
   - `chat:write.public` — post to channels bot hasn't joined
   - `commands` — slash commands
   - `files:write` — attach files
   - `im:write` — send DMs
4. **Install App** → Copy **Bot User OAuth Token** (`xoxb-...`) → save as `SLACK_BOT_TOKEN`
5. **Basic Information** → Copy **Signing Secret** → save as `SLACK_SIGNING_SECRET`
6. **Slash Commands** → Create Command:
   - Command: `/certify`
   - Request URL: `https://your-n8n-url/webhook/certify` (update after n8n is running)
   - Description: `Certify a member and generate their full package`
   - Usage hint: `@MemberName | skill-type | 2-line blurb about them`
7. **Incoming Webhooks** → Turn on → Add New Webhook → Select `#certifications` channel (create this channel first)

---

## Google Service Account Setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create project: `ai-integraterz`
3. Enable APIs: Google Drive API, Google Slides API, Google Docs API, Google Sheets API
4. IAM & Admin → Service Accounts → Create Service Account
   - Name: `n8n-automation`
   - Role: Editor
5. Create Key → JSON → Download → save as `google-service-account.json`
6. Share your Google Drive folder with the service account email (looks like `n8n-automation@ai-integraterz.iam.gserviceaccount.com`)

---

## Environment Variables Template

Save this as `.env` in your n8n config (never commit to Git):

```bash
ANTHROPIC_API_KEY=sk-ant-...
SLACK_BOT_TOKEN=xoxb-...
SLACK_SIGNING_SECRET=...
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
GOOGLE_SERVICE_ACCOUNT_EMAIL=n8n-automation@ai-integraterz.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n..."
GOOGLE_CERT_TEMPLATE_ID=...
GOOGLE_RESOURCE_DOC_TEMPLATE_ID=...
GOOGLE_CONTENT_QUEUE_SHEET_ID=...
GOOGLE_PIPELINE_SHEET_ID=...
AIRTOP_API_KEY=...
GEMINI_API_KEY=...
```
