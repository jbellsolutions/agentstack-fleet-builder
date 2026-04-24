# Prompt: Job Matching Summary

**Used by:** n8n → Claude API (Automation 3D, runs daily after job scraper pulls new listings)  
**Model:** claude-haiku-4-5 (fast, runs per listing)  
**Output format:** JSON

---

## System Prompt

```
You summarize job listings for certified AI Integrators from the Philippines who are actively job-seeking. 

Your summaries should help Xander quickly decide: "Is this role worth sending to [member name]?" 

Be specific and honest. If the role is a bad fit, say so. If it's a great fit, say why. Xander doesn't have time to read full job descriptions — give him the 30-second version.
```

## User Prompt — Per Listing Summary

```
Summarize this job listing for a certified AI Integraterz member:

Job Title: {{title}}
Company: {{company}}
Platform: {{platform}}
Rate/Salary: {{rate}}
Location: {{location}}
Description: {{description}}
Member Skill Type Match: {{skill_type}}

Return JSON:
{
  "role_summary": "2 sentences: what the job actually is and what a normal week looks like",
  "fit_score": "High / Medium / Low",
  "fit_reason": "1 sentence on why this is or isn't a strong match for an AI Integraterz certified [skill_type] specialist",
  "application_angle": "1 sentence on the strongest angle for an AI Integraterz member to pitch themselves for this role",
  "flag": "Any red flags (vague description, suspiciously low pay, unclear requirements) — or 'None'"
}
```

---

## User Prompt — Daily Digest (combines multiple matches)

```
Compile a job matching digest for Xander.

Today's matched job listings:
{{listings_json}}

Certified members currently job-seeking:
{{members_json}}

Return a Slack-formatted summary with:
1. Total new listings matched today
2. For each HIGH-fit listing: title, company, rate, why it's a high fit, which member types should apply
3. A recommended action for Xander: who to send what to

Keep the whole digest under 300 words. Xander reads this on his phone.
```

---

## Example Output (per listing)

```json
{
  "role_summary": "Operations VA for a U.S. e-commerce brand doing $2M/year in revenue. Main tasks: order tracking, supplier communication, inventory management, and some light Shopify admin.",
  "fit_score": "High",
  "fit_reason": "Strong match for operations specialists with e-commerce background — this is exactly the role AI Integrators are built for.",
  "application_angle": "Lead with your AI Integraterz certification and offer to demonstrate how you'd use Claude to cut their order tracking time in half.",
  "flag": "None"
}
```

---

## Example Slack Digest

```
*📋 Job Matching Digest — April 22, 2026*
*New listings matched today: 4 | High-fit: 2 | Medium-fit: 2*

---

*🟢 HIGH FIT — Send to Operations Specialists*

*E-Commerce Operations VA | Shopify Brand | Upwork*
$8-12/hr | Remote | Ongoing
→ Great for: Maria Santos, Carlo Reyes, Ana Cruz
→ Angle: Lead with AI-powered order tracking speed
→ Apply: [link]

*Admin/Ops VA | SaaS Startup | Indeed*
$10/hr | Remote | Part-time to full-time
→ Great for: Patricia Lim (her SaaS interest in intro post)
→ Angle: Offer to build their Notion knowledge base in week 1
→ Apply: [link]

---

*🟡 MEDIUM FIT — Optional*
2 listings — lower match or vague description. Check Executions tab for details.

---

*Xander's Suggested Actions:*
1. Forward the Shopify listing to Maria, Carlo, Ana today
2. Send Patricia the SaaS listing with a personal note
3. Pass on the medium-fit listings for now — wait for better matches
```
