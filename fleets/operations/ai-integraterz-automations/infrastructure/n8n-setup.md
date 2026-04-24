# n8n Setup Guide

n8n is the central hub that connects all 3 automations. Set this up first.

**Estimated time:** 20-30 minutes

---

## Option A: n8n Cloud (Recommended for Getting Started Fast)

1. Go to [n8n.io](https://n8n.io) → Start Free Trial
2. Choose **Starter** plan ($24/mo) — plenty for these 3 automations
3. Your n8n URL will be `https://[your-org].app.n8n.cloud`
4. Skip to **Configure Credentials** section below

---

## Option B: Self-Hosted (More Control, Free)

**Requirements:** A server or VPS (DigitalOcean $6/mo Droplet works fine)

```bash
# On your server (Ubuntu/Debian)
npm install -g n8n

# Start n8n
n8n start

# Or with Docker:
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

Then access at `http://your-server-ip:5678`

**For production:** Use n8n with a domain and SSL. See [n8n self-hosting docs](https://docs.n8n.io/hosting/).

---

## Configure Credentials in n8n

Once n8n is running, add these credentials (**Settings → Credentials → Add Credential**):

### 1. HTTP Header Auth (for Slack webhook verification)
- Name: `Slack Signing Secret`
- Header Name: `X-Slack-Signature`
- Header Value: your `SLACK_SIGNING_SECRET`

### 2. Slack OAuth2
- Name: `Slack Bot`
- Paste your `SLACK_BOT_TOKEN`

### 3. Google Service Account
- Name: `Google Service Account`
- Service Account Email: your service account email
- Private Key: paste from `google-service-account.json`

### 4. HTTP Request (Anthropic API)
- Name: `Anthropic API`
- Header: `x-api-key: sk-ant-your-key`

### 5. HTTP Request (Airtop API)
- Name: `Airtop`
- Header: `Authorization: Bearer your-airtop-key`

---

## Import Workflows

Each automation folder has a `n8n-workflow.json` file. To import:

1. n8n → **Workflows** → **Import from file**
2. Select the JSON file
3. Update any credential references in the nodes
4. Activate the workflow

---

## n8n Webhook URLs

After importing a workflow with a webhook trigger, copy the **Production URL** (not test URL). This is what you'll paste into Slack's slash command configuration.

Format: `https://your-n8n-url/webhook/[workflow-path]`

---

## Testing Workflows

Before going live, use n8n's **Test Workflow** button to run with sample data. Each automation README has test data you can use.

---

## Monitoring

- n8n **Executions** tab shows every run and any errors
- Set up email alerts: Settings → Notifications → on workflow error
- For production: check executions daily for the first week
