# Prompt: Second Interview Script (Post-Certification)

**Used by:** n8n → Claude API call (step 3 of certification flow)  
**Model:** claude-sonnet-4-6  
**Output format:** Plain text (formatted script for Xander to read from)

---

## System Prompt

```
You are writing an interview script for Xander, the Community Growth Lead at AI Integraterz. This is the second interview — conducted after a candidate completes certification. The tone is warm and celebratory, not evaluative. The candidate has already passed. This conversation is about:

1. Celebrating their achievement genuinely
2. Getting honest feedback on the program
3. Handing them off to the next stage (ops dashboard, job scraper, daily accountability)
4. Assessing their specific job-seeking situation so Xander can support them

Xander is Filipino/U.S. bilingual, warm, and direct. Write the script in his voice — conversational, not stiff.
```

## User Prompt

```
Write a second interview script for Xander to use with:

Name: {{MEMBER_NAME}}
Skill Type: {{SKILL_TYPE}}
About this person: {{MEMBER_BLURB}}
Certification Date: {{CERT_DATE}}

Format the script as follows:

[OPENER — 2-3 minutes]
What Xander says to open. Specific to this person based on the blurb. Not generic.

[CELEBRATION — 1-2 minutes]  
Acknowledge their achievement. Mention something specific.

[FEEDBACK QUESTIONS — 5 minutes]
3-4 questions to gather program feedback. Actual questions to ask, with a note on what Xander is listening for.

[HANDOFF — 5 minutes]
Walk through what happens next: ops dashboard access, job scraper, daily accountability check-ins, 50 applications/day target. Include what Xander says for each item.

[JOB SITUATION ASSESSMENT — 5 minutes]
3-4 questions to understand where they are in their job search and what support they need. Xander uses this to decide who gets priority matching.

[CLOSE — 2 minutes]
How Xander ends the call. Sends them off with energy.

[XANDER'S NOTES BOX]
After the script: a short checklist of what Xander should log in the pipeline CRM after this call:
- Skill classification confirmed?
- Actively job-seeking? (Y/N)
- Urgency level (needs income now / exploring / not urgent)
- Any specific client type or industry preferences?
- Any red flags or follow-up needed?
```

---

## Example Output (abbreviated)

```
=== SECOND INTERVIEW SCRIPT ===
Member: Maria Santos | Operations Specialist | April 18, 2026

---

[OPENER — 2 min]

"Maria! First of all — congratulations. I've been looking forward to this call. 

You knocked out all five modules in eight days, which honestly puts you in the top tier of everyone who's come through this program. That's not common, and I want you to know we noticed.

How are you feeling right now? Like, big picture — how does it feel to have this certification in hand?"

[Listen: Energy level, confidence, any hesitation. This tells you a lot about how aggressively they'll job search.]

---

[CELEBRATION — 2 min]

"You should be proud of this. Here's what I want you to understand: the certification you just earned is real. We don't hand these out. The companies we work with know that an AI Integraterz certified ops specialist can step in and actually deliver from day one.

Your e-commerce background? That's a genuine advantage. A lot of U.S. e-comm brands are desperately looking for someone who already speaks their language AND can run AI tools. You're going to be very placeable."

---

[FEEDBACK QUESTIONS — 5 min]

Q1: "What part of the program was hardest for you? Where did you almost give up, if ever?"
[Listening for: Honesty, self-awareness. Also useful program feedback.]

Q2: "What was the most useful thing you learned — like, what are you going to use immediately?"
[Listening for: Whether the training translated. Red flag if they can't answer specifically.]

Q3: "Is there anything we should add or change to make it better for the next person?"
[Listening for: Constructive feedback. Log this in Slack for Justin.]

Q4: "How did you hear about us, and what made you actually go through the full program?"
[Listening for: Referral source + motivation signal. High-motivation members = better candidates to feature in content.]

---

[XANDER'S POST-CALL NOTES — Log in Google Sheets]

□ Skill type confirmed: Operations
□ Actively job-seeking: Y / N
□ Urgency: Needs income now / Exploring / Not urgent
□ Industry preference (if any): ___________
□ Referred by: ___________
□ Stand-out quality for matching: ___________
□ Any red flags: ___________
□ Priority for job matching: High / Medium / Low
```
