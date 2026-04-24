# AgentStack Fleet Builder Intake

This app is the hostable lead-capture and recommendation front door for AgentStack Fleet Builder.

## What It Does

- walks a user through the outcome-first intake flow
- recommends the best fleet from the shared catalog
- stores the transcript and recommendation in Turso / LibSQL
- captures name and email after the plan is ready
- records structured consent
- syncs leads to newsletter and prospecting destinations through webhook endpoints

## Environment

Copy `.env.example` to `.env.local` and set the values you want to use.

```bash
cp .env.example .env.local
```

- `TURSO_DATABASE_URL`: Turso / LibSQL connection string. Local file storage works for development.
- `TURSO_AUTH_TOKEN`: optional auth token for hosted Turso
- `NEWSLETTER_WEBHOOK_URL`: webhook for your newsletter destination
- `PROSPECTING_WEBHOOK_URL`: webhook for your prospecting or CRM destination

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tests

```bash
npm run test
```

## API Routes

- `POST /api/intake/session`
- `POST /api/intake/recommend`
- `POST /api/intake/lead`
- `POST /api/intake/sync`

