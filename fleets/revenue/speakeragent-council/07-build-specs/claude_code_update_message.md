Here are the updates we need to make based on user feedback and testing:

**Triage Color System Change:**
- Switch to traditional colors: GREEN = good match (score >= 65), YELLOW = warm (score 35-64), RED = bad match (score < 35)
- Update everywhere: scoring engine, Airtable select options, dashboard display, lead table dots, stat cards, and all badge colors
- GREEN leads get hooks generated, RED leads skip hook generation

**Speakers NOT in Airtable:**
- Do not store speaker profiles in Airtable. Store them as local JSON files only.
- Only LEADS go into Airtable. Each lead has a speaker_id field that links it to its speaker.
- All dashboard data is filtered by speaker_id.

**Speaker ID Display & Email:**
- Display the speaker_id more prominently — not just buried in the bottom-left sidebar. Show it in the sidebar under their name in a monospace font with click-to-copy, AND in a welcome banner at the top of the dashboard.
- Email the speaker their speaker_id after registration. Use a simple system email or smtplib for testing. The email should say: "Welcome to SpeakerAgent.AI! Your Speaker ID is: {speaker_id}. Save this — you'll use it to log in and view your leads."

**Registration Form Updates:**
- All long-text input fields (Key Credentials, Grit Factor, Unique Differentiators, Pro Bio, etc.) must auto-expand when the text exceeds the default box height. They should grow taller dynamically, not clip or scroll.
- Add a Resume / CV file upload field under Supporting Materials (PDF/DOC)
- Add a Media Kit file upload field (PDF)
- Add social media handle fields: X/Twitter, Instagram, TikTok, LinkedIn URL, YouTube channel URL

**"Gathering Your Leads" Screen:**
- After a new speaker registers, show a full-page interstitial with an animated hourglass or loader
- Title: "Your AI Scout is Working..."
- Subtitle: "We're searching for speaking engagements that match your profile."
- Show their Speaker ID prominently on this screen so they can save it
- Auto-refresh after 5 minutes, redirecting to their dashboard
- Optionally poll the leads stats endpoint every 30 seconds — if leads appear before the 5 minutes, redirect immediately with a toast: "Your first leads are ready!"
- The backend should trigger the scout run in a background thread immediately after registration
