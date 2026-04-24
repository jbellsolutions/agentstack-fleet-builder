# SpeakerAgent.AI — Changes from Tony & Justin Feedback
**February 24, 2026**

---

## What Changed (Summary for Justin to read into Claude Code)

Hey — we got feedback from Tony this morning plus your notes. Here's everything that's been updated and what needs to happen next.

### From Tony's Feedback:
1. **Auto-expanding input fields** — Key Credentials, Grit Factor, Differentiators, and Pro Bio input boxes now auto-expand when text exceeds the default height. No more clipped text.
2. **Resume / CV upload** — Added a file upload field under Supporting Materials for PDF/DOC resume.
3. **Media Kit upload** — Added a separate file upload for their media kit PDF.
4. **Social media handles** — Added fields for X/Twitter, Instagram, TikTok, LinkedIn URL, and YouTube channel URL in Step 3 of registration.

### From Justin's Notes:
5. **"Gathering Your Leads" screen** — After a new speaker registers, they see a full-page interstitial with an animated hourglass/loader, text saying "Your AI Scout is Working...", and a 5-minute auto-redirect to the dashboard. It also polls the API every 30 seconds — if leads appear before the 5 minutes, it redirects immediately with a "Your first leads are ready!" toast.
6. **Speakers NOT in Airtable** — Removed the Speakers table from Airtable entirely. Speaker profiles are stored as local JSON files on the backend. Only leads go into Airtable. This simplifies the architecture and avoids the Airtable push issues we had before.
7. **Speaker ID prominently displayed** — Moved from just bottom-left sidebar to: (a) sidebar under their name in teal monospace with click-to-copy, AND (b) a welcome banner at the top of the dashboard page.
8. **Speaker ID emailed on registration** — When a new speaker registers, the backend sends them a welcome email with their speaker_id. For testing, it logs the email content if SMTP isn't configured.
9. **Background scout trigger** — Registration now kicks off a scout run in a background thread automatically, so by the time the "gathering" screen times out, leads should be ready.

### Files Updated:
- **v0 Dashboard Chunks** — Now 7 chunks (was 6). New chunk for registration form and gathering screen. All chunks updated with the changes above.
- **Claude Code Master Prompt** — Updated to remove Speakers table from Airtable, add registration endpoint with email + background scout trigger, clarify speaker profiles are local JSON only.

### What You Need to Do:
1. Paste the 7 updated v0 chunks into v0 (they're in the folder)
2. Give Claude Code the updated master prompt (also in the folder)
3. The test speaker ID is still `leigh_vinocur` with 21 leads
