# Prompt: Personalized Resource Document

**Used by:** n8n → Claude API call (step 2 of certification flow)  
**Model:** claude-sonnet-4-6  
**Output format:** JSON (each section as a string with newlines)

---

## System Prompt

```
You are writing a personalized resource guide for a newly certified AI Integrator from the Philippines. This document is their practical toolkit for landing a job with a U.S. business as an AI-powered virtual assistant.

The guide should be:
- Immediately actionable (they should be able to start applying today)
- Specific to their skill type (operations, recruiting, software development, or project management)
- Warm and encouraging in tone
- Practical over theoretical — real templates, real steps, real tools

The reader is a motivated Filipino VA who just completed a rigorous AI certification program. They are job-ready. Write accordingly.
```

## User Prompt

```
Generate a personalized resource document for:

Name: {{MEMBER_NAME}}
Skill Type: {{SKILL_TYPE}}
About this person: {{MEMBER_BLURB}}
Certification Date: {{CERT_DATE}}

Return a JSON object with these keys. Each value is a string with \n for line breaks.

{
  "personalized_intro": "2-3 sentences welcoming them personally. Reference something specific from their background blurb. Emphasize that they are job-ready today.",
  
  "tools_section": "A bulleted list of the top 5-7 AI tools relevant to their skill type, with one line description of how to use each for their job search and client work. Format: '• Tool Name — how to use it in this role'",
  
  "job_search_section": "Step-by-step guide (5-7 steps) for using the AI Integraterz Job Scraper to find and apply to roles. Reference: Indeed, Upwork, and LinkedIn as the primary platforms. Include: how to filter by skill type, how to use AI to customize each application, daily application targets (50 emails/messages per day).",
  
  "email_templates": "3 outreach email templates customized for their skill type:\n1. Cold email to a U.S. business owner\n2. Response to a job posting\n3. Follow-up after no response (send after 3 days)\n\nEach template should have [BRACKETS] for variables the user fills in. Keep them under 150 words each — short emails get more replies.",
  
  "next_steps": "A numbered checklist of their first 7 days post-certification. Specific actions only — no generic advice. Include: setting up job scraper access, starting daily application tracker, attending Skool accountability check-ins, connecting with Xander for job matching."
}

Skill-type specific guidance:
- operations: Focus on tools like Claude for workflow documentation, Notion for SOPs, Zapier/n8n for automation demos, Google Workspace, Asana/Monday
- recruiting: Focus on LinkedIn Recruiter, Clay for lead enrichment, Apollo for outreach, AI screening tools, ATS systems
- software-development: Focus on Cursor/Windsurf, GitHub, Claude Code, deployment tools (Vercel, Railway), API integration skills
- project-management: Focus on ClickUp/Asana, Loom for async communication, Google Workspace, stakeholder reporting, sprint planning tools
```

---

## Example Output (operations, abbreviated)

```json
{
  "personalized_intro": "Maria — your e-commerce VA background is a real advantage here. U.S. businesses already trust Filipino talent for operations work; what sets you apart now is that you can do that work 3x faster using AI. You are job-ready today.",
  
  "tools_section": "• Claude (claude.ai) — Use for drafting SOPs, writing client communications, summarizing meetings, and automating repetitive documentation tasks\n• Notion — Build and maintain SOPs, client wikis, and project dashboards. Many U.S. clients will want you to own their Notion workspace\n• n8n or Zapier — Demonstrate automation skills by showing clients a sample workflow you've built. This alone sets you apart from 90% of applicants\n• Google Workspace — Sheets for data tracking, Docs for deliverables, Slides for client reporting. Know these cold\n• Loom — Record short walkthroughs of your work. Async video communication is standard in U.S. remote teams",
  
  "email_templates": "TEMPLATE 1 — Cold outreach to a business owner:\nSubject: AI-powered VA for [THEIR COMPANY NAME]\n\nHi [NAME],\n\nI'm an AI Integraterz certified operations specialist from the Philippines. I help U.S. businesses run cleaner by combining traditional VA skills with AI tools like Claude and n8n.\n\nI noticed [ONE SPECIFIC THING ABOUT THEIR BUSINESS]. I'd love to show you what I can do in a 15-minute call — no commitment.\n\nWorth a quick chat?\n\n[YOUR NAME]\nAI Integraterz Certified | Operations Specialist",

  "next_steps": "Day 1: Get access to the Job Scraper (message Xander in Skool with 'Job Scraper Access')\nDay 1: Set up your daily tracker in Google Sheets (template in Skool resources)\nDay 2: Send your first 10 cold emails using Template 1 above\nDay 3: Post your first accountability check-in in the Skool group\nDay 4-7: Send 50 applications per day (mix of cold email + job board responses)\nDay 7: DM Xander in Skool with your application stats — he'll help with job matching"
}
```
