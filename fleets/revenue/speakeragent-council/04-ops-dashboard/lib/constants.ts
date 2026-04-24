export const REPOS = [
  { name: "speakeragent-linkedin", description: "LinkedIn authority engine", owner: "tonydagostino" },
  { name: "speakeragent-waitlist", description: "Waitlist landing page", owner: "tonydagostino" },
  { name: "speakeragent-api", description: "Backend API", owner: "tonydagostino" },
  { name: "speakeragent-frontend", description: "Dashboard frontend", owner: "tonydagostino" },
  { name: "speakeragent-ops", description: "Operations dashboard", owner: "tonydagostino" },
  { name: "titans-content-multiplier-pipeline", description: "Content pipeline", owner: "tonydagostino" },
] as const

export const PILLAR_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  origin: { bg: "bg-pillar-origin/15", text: "text-pillar-origin", dot: "bg-pillar-origin" },
  ai: { bg: "bg-pillar-ai/15", text: "text-pillar-ai", dot: "bg-pillar-ai" },
  speaking: { bg: "bg-pillar-speaking/15", text: "text-pillar-speaking", dot: "bg-pillar-speaking" },
  commentary: { bg: "bg-pillar-commentary/15", text: "text-pillar-commentary", dot: "bg-pillar-commentary" },
  all: { bg: "bg-gold/15", text: "text-gold", dot: "bg-gold" },
}

export const PILLAR_LABELS: Record<string, string> = {
  origin: "Operator's Journey",
  ai: "AI for Operators",
  speaking: "Speaking Industry",
  commentary: "Industry Commentary",
  all: "All Pillars",
}

export const PHASES = [
  {
    id: "phase-1",
    name: "Week 1: Ready to Launch",
    description: "Mar 27 – Apr 2 — Agreement, email setup, alpha invites, infra confirmed",
    color: "#f472b6",
  },
  {
    id: "phase-2",
    name: "Weeks 2–12: Authority Content + Engagement",
    description: "Apr 3 – Jun 18 — Daily LinkedIn posts, commenting, DMs, connections (runs all 90 days)",
    color: "#60a5fa",
  },
  {
    id: "phase-3",
    name: "Weeks 2–12: Soft Launch + Beta (Parallel)",
    description: "Apr 3 – Jun 18 — Email live Week 2, beta selection Weeks 3–5+, cold email engine, onboarding",
    color: "#34d399",
  },
  {
    id: "phase-4",
    name: "Month 2: Full GTM Execution",
    description: "May 1 – Jun 25 — All engines full throttle, case studies, podcast outreach, revenue",
    color: "#C9A84C",
  },
  {
    id: "kpis",
    name: "90-Day KPI Milestones",
    description: "Day 30 / Day 60 / Day 90 — Measurable targets for each checkpoint",
    color: "#a78bfa",
  },
]
