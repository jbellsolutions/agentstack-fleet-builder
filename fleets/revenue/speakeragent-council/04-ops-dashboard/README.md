# Speaker Agent AI — Operations Dashboard

Centralized command center for Speaker Agent AI operations. Built with Next.js 14+, deployed via Docker on DigitalOcean.

## Quick Start

```bash
# Install dependencies
npm install

# Copy env file and configure
cp .env.example .env

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Default password: `speakeragent2026` (change via `OPS_PASSWORD` env var).

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPS_PASSWORD` | Yes | Dashboard login password |
| `GITHUB_TOKEN` | No | GitHub PAT with read scope for repo health cards |
| `ANTHROPIC_API_KEY` | No | Claude API key for AI chat feature |
| `RAILWAY_TOKEN` | No | Railway API token for deploy status |
| `VERCEL_TOKEN` | No | Vercel API token for deploy status |

## Dashboard Tabs

1. **Overview** — Quick stats, repo health cards, integration status
2. **Content** — 30-day LinkedIn content calendar with month/week views
3. **Analytics** — Engagement charts, follower growth, top posts (mock data)
4. **Plan** — GTM phases with task management (4 phases, 30 tasks)
5. **Chat** — Claude-powered AI assistant with full project context
6. **Integrations** — Connected services status

## Production Deployment

```bash
# Build and run with Docker
docker compose up -d --build

# Or build standalone
npm run build
node .next/standalone/server.js
```

### DigitalOcean Deployment

1. Push to GitHub as `speakeragent-ops`
2. SSH into droplet (Ubuntu 24.04, 2GB, $12/mo)
3. Clone repo, copy `.env`, run `docker compose up -d --build`
4. Point DNS to droplet IP
5. SSL via Certbot: `certbot --nginx -d ops.speakeragent.ai`

## Tech Stack

- Next.js 15 (App Router, TypeScript)
- Tailwind CSS v4
- Recharts (analytics charts)
- Claude API (streaming chat)
- Docker + Nginx (production)

## Claude Code Integration

This repo includes `CLAUDE.md` with 52 operational rules. When opened in Claude Code, all MCP integrations (ClickUp, Gmail, Calendar, Slack) are immediately available for natural language commands.
