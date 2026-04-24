# Home Services AI Business Model — Full Spec
## HVAC, Plumbing, Roofing & General Home Services
### For Claude Code / Paperclip Deployment

**Purpose**: This spec defines every major problem home services companies face and exactly how an AI-powered system solves each one. This document is designed to be handed to Claude Code to build the full product — including both a Paperclip (9-agent) deployment and a Claude Code standalone deployment.

**Target Companies**: HVAC, plumbing, roofing, electrical, pest control, restoration, landscaping, garage door, painting, solar, commercial cleaning — any field-service business with 5–100 employees doing $500K–$20M in revenue.

---

## THE 10 CORE PROBLEMS (And How AI Solves Each One)

---

### PROBLEM 1: SCHEDULING & DISPATCH

**What's Broken**:
- Owner or office manager manually scheduling jobs from phone calls, voicemails, and web forms
- Double-bookings happen weekly
- Techs are routed inefficiently — driving 45 minutes between jobs that should be 10 minutes apart
- No real-time visibility into where techs are or job status
- Emergency/priority jobs disrupt the entire day's schedule
- After-hours calls go to voicemail and get lost
- Customers calling back asking "when is my tech arriving?" and nobody knows

**AI Solution — Scheduling & Dispatch Agent**:

*Capabilities*:
- Automated intake from ALL channels: phone (AI voice agent or transcription), web forms, text messages, email, Google Business messages
- Intelligent scheduling based on: tech skills/certifications, location/proximity, job type, priority level, existing route, equipment on truck
- Real-time route optimization — when a new job comes in, recalculates optimal routing for all techs
- Automated "tech is on the way" notifications to customers (ETA based on real GPS or estimated drive time)
- Priority queue management — emergency calls auto-escalate and trigger re-routing
- After-hours booking — AI handles calls/texts 24/7, books next available slot, sends confirmation
- Drag-and-drop override for manual adjustments by office manager
- Integration with ServiceTitan, Housecall Pro, Jobber, or standalone

*Automation Flows*:
1. Inbound call/form → AI extracts: customer name, address, service type, urgency, preferred time
2. System checks tech availability, skills match, proximity
3. Auto-assigns optimal tech, sends customer confirmation (text + email)
4. Morning of: sends tech their daily route with job details, customer notes, equipment needed
5. 30 min before arrival: auto-texts customer with tech name, photo, and ETA
6. Job complete: triggers invoice, review request, and follow-up sequence

*Key Integrations*: Google Calendar, ServiceTitan, Housecall Pro, Jobber, Google Maps API, Twilio (SMS), VoIP system

---

### PROBLEM 2: ESTIMATE FOLLOW-UP (THE MONEY LEAK)

**What's Broken**:
- Techs write up estimates on-site, hand them to the customer, and nobody follows up
- Industry average: 40-60% of estimates are never followed up on
- For a company doing $2M/year, that's $800K–$1.2M in estimates sitting in a drawer
- No system tracks which estimates are aging, which customers went cold, which need a second touch
- By the time someone remembers to follow up, the customer already called a competitor
- Seasonal work (AC installs, roof replacements) has a window — miss it and the sale is gone

**AI Solution — Estimate Follow-Up Agent**:

*Capabilities*:
- Auto-captures every estimate the moment it's created (from ServiceTitan, Jobber, or manual entry)
- Triggers immediate follow-up sequence: thank you text within 1 hour, email with estimate recap within 4 hours
- Automated multi-touch follow-up cadence:
  - Day 1: Thank you + estimate recap (text + email)
  - Day 3: "Any questions about the estimate?" (text)
  - Day 7: "Just checking in — ready to get this scheduled?" (text + email)
  - Day 14: Value-add touch — "Here's why [service] matters before [season]" (email)
  - Day 21: "We're booking up for [month] — want to lock in your spot?" (text)
  - Day 30: Final touch — special offer or financing option (email)
- Estimate aging dashboard — shows all open estimates by age, value, and status
- Auto-flags "hot" estimates: customer opened email, clicked link, or responded
- Seasonal urgency triggers — "AC season starts in 3 weeks, your estimate from February is still open"
- Financing offer automation — if estimate is over $X, auto-include financing options in follow-up
- Win/loss tracking — when an estimate converts or is lost, logs the reason for future optimization
- Revenue recovery reporting: "This month, follow-up sequences recovered $47,000 in estimates that would have died"

*The Math*:
- Company does $2M/year, writes $3.5M in estimates
- Currently closing 57% = $2M
- AI follow-up improves close rate by just 10% = $350,000 additional revenue
- That alone pays for the entire AI system 35x over

---

### PROBLEM 3: CUSTOMER COMMUNICATION

**What's Broken**:
- 30-40% of inbound calls go unanswered during business hours (techs are in the field, office is slammed)
- After-hours = straight to voicemail = lost leads
- Customers have no idea when their tech is coming
- Post-job communication is nonexistent — no follow-up, no check-in, no upsell
- Text communication is manual and inconsistent
- Review requests are forgotten
- Warranty information is never proactively communicated
- Maintenance reminders don't exist (leaving recurring revenue on the table)

**AI Solution — Customer Communication Agent**:

*Capabilities*:
- AI-powered call handling: answers overflow calls, captures info, books appointments, escalates emergencies
- 24/7 text-based booking and support
- Automated appointment lifecycle messages:
  - Booking confirmation (immediate)
  - Day-before reminder with prep instructions
  - "Tech is on the way" with ETA, name, photo
  - "Job complete" summary with invoice link
  - 24-hour post-job check-in
  - 7-day follow-up for satisfaction
  - Review request (timed for peak satisfaction — usually 2-3 days post-job)
- Maintenance reminder engine:
  - HVAC: "Your AC tune-up is due — last service was [date]"
  - Plumbing: "Annual water heater flush reminder"
  - Roofing: "Annual inspection due — last checked [date]"
  - Customizable by service type and interval
- Warranty tracking and proactive communication:
  - "Your [equipment] warranty expires in 60 days — schedule an inspection?"
  - "Your labor warranty on the [job] we did in [month] covers you until [date]"
- Seasonal campaign automation:
  - Spring: AC tune-up campaign to all past HVAC customers
  - Fall: Heating system check campaign
  - Storm season: Roof inspection campaign
  - Winter: Pipe insulation / freeze prevention tips + service offers
- Customer portal: simple web page where customers can see upcoming appointments, past invoices, request service

*Revenue Impact*: Maintenance reminders alone typically generate $50K–$150K/year in recurring service revenue that didn't exist before.

---

### PROBLEM 4: LEAD GENERATION & MARKETING

**What's Broken**:
- Most home services companies rely on: word of mouth, Angi/HomeAdvisor (expensive, shared leads), Google Ads (expensive, competitive), yard signs
- No consistent social media presence
- No email marketing to existing customers
- No system to capture and nurture leads from website
- Google Business Profile is set up but not optimized or actively managed
- No before/after content strategy
- No video content (huge missed opportunity)
- Facebook/Instagram posting is sporadic at best

**AI Solution — Lead Generation & Marketing Agent**:

*Capabilities*:
- **Google Business Profile Optimization & Management**:
  - Auto-respond to Google reviews (positive and negative, personalized)
  - Post weekly updates, offers, and photos to GBP
  - Monitor and respond to Google Q&A
  - Track ranking for target keywords by zip code
  - Optimize profile: categories, attributes, service areas, photos

- **Social Media Automation**:
  - Auto-generate posts from job photos (before/after with captions)
  - Schedule 3-5 posts/week across Facebook and Instagram
  - Content templates by type: before/after, tip of the week, team spotlight, seasonal reminder, customer testimonial, behind-the-scenes
  - Auto-create Facebook/Instagram Stories from job site photos
  - Hashtag optimization by market and service type
  - Community engagement: auto-comment on relevant local posts, respond to comments on own posts
  - Monthly content calendar generation

- **Website Lead Capture**:
  - Chat widget that qualifies leads and books appointments
  - Exit-intent popup with offer
  - Service-specific landing pages (auto-generated for each service + city)
  - Lead magnet: "Home Maintenance Checklist" or "10 Signs You Need [Service]" — auto-delivered
  - Form submission → instant text + email follow-up (under 60 seconds)

- **Email Marketing to Existing Customers**:
  - Monthly newsletter: seasonal tips + special offers
  - Segmented campaigns by service history
  - Re-engagement campaigns for customers who haven't booked in 12+ months
  - Referral program automation: "Refer a friend, get $50 off your next service"
  - Birthday/anniversary emails (move-in anniversary if known)

- **Review Generation Engine**:
  - Automated review request 2-3 days post-job
  - Multi-platform: Google (priority), Yelp, Facebook, BBB, Angi
  - Unhappy customer detection: if rating is below 4, routes to owner/manager instead of posting publicly
  - Review response automation for positive reviews
  - Weekly review report: new reviews, average rating, response rate

- **Paid Ad Management Support**:
  - Google Local Services Ads optimization recommendations
  - Facebook ad creative generation from job photos
  - Ad performance monitoring and alerts
  - Budget pacing and cost-per-lead tracking
  - Competitor ad monitoring

---

### PROBLEM 5: LEAD QUALIFICATION & INTAKE

**What's Broken**:
- Leads come in from 6+ sources (phone, web form, Angi, HomeAdvisor, Google Ads, referrals) with no unified intake
- No qualification process — every lead gets the same treatment whether it's a $200 repair or a $15,000 install
- Response time to web leads averages 4-6 hours (industry data) — by then, they've called 3 competitors
- No lead scoring — company doesn't know which leads are hot and which are tire-kickers
- Office manager is manually entering leads into the system (if they even have a system)
- Phone leads that aren't booked immediately are written on a sticky note and forgotten

**AI Solution — Lead Qualification & Intake Agent**:

*Capabilities*:
- Unified lead inbox: all sources feed into one system
- Instant response to ALL lead sources (under 60 seconds):
  - Web form → auto-text + auto-email
  - Angi/HomeAdvisor → auto-text acknowledging + booking link
  - Google Ads click-to-call → AI answers or instant callback
  - Referral → personalized text mentioning the referrer
- Lead scoring algorithm based on:
  - Service type (install vs. repair — higher ticket = higher score)
  - Property type (commercial vs. residential)
  - Urgency indicators in their message
  - Geographic match to service area
  - Source quality (referral > Google Ads > Angi)
  - Time of inquiry (business hours = more serious)
- Automated qualification questions via text:
  - "What type of service do you need?"
  - "Is this for your home or a commercial property?"
  - "How urgent is this — emergency, this week, or just getting quotes?"
  - "What's the best time for us to come take a look?"
- Smart routing: hot leads go to sales/senior tech, standard leads get auto-booked, low-quality leads get nurture sequence
- Source attribution tracking — know exactly which marketing channel produced each lead and at what cost
- Speed-to-lead dashboard — tracks response time to every lead, alerts if any lead sits more than 5 minutes

---

### PROBLEM 6: RECRUITING & HIRING

**What's Broken**:
- #1 problem in home services: "I can't find good techs"
- Job postings on Indeed/ZipRecruiter get 200 applications, 190 are unqualified
- Nobody screens applications promptly — good candidates get hired elsewhere in 48 hours
- No recruiting pipeline — hiring is reactive (tech quits Friday, scramble starts Monday)
- Interview process is inconsistent
- Onboarding is "ride along with Mike for a week"
- High turnover: industry average is 30-50% annually
- No employer brand presence — candidates can't find any reason to work for you vs. competitors

**AI Solution — Recruiting & Retention Agent**:

*Capabilities*:
- **Automated Job Distribution**: Post to Indeed, ZipRecruiter, Craigslist, Facebook Jobs, LinkedIn simultaneously from one interface
- **Application Screening**:
  - AI reviews every application within 1 hour
  - Scores based on: certifications, experience, location, licensing, availability
  - Auto-rejects clearly unqualified (with polite response)
  - Auto-advances qualified candidates with text: "Hey [name], we reviewed your application and want to talk. Are you available for a 15-min call this week?"
  - Schedules phone screen automatically
- **Interview Scheduling & Prep**:
  - Auto-schedules interviews with hiring manager
  - Sends candidate prep materials
  - Provides interviewer with scored application summary + suggested questions
- **Onboarding Automation**:
  - New hire paperwork delivered digitally
  - Training schedule auto-generated based on role
  - Day 1 checklist for manager
  - 30/60/90-day check-in reminders
  - Equipment and uniform ordering triggered
- **Retention Monitoring**:
  - Anonymous satisfaction surveys at 30/60/90 days and quarterly
  - Flight risk detection: missed shifts, declining performance, job board activity alerts
  - Anniversary and milestone recognition automation
  - Performance tracking dashboards for each tech
- **Employer Brand Content**:
  - Auto-generate "day in the life" social posts
  - Team spotlight content for social media
  - "We're hiring" posts optimized for each platform
  - Employee referral program automation

*The Impact*: Reducing turnover by even 10% saves $15K–$30K per tech (recruiting + training + lost productivity costs).

---

### PROBLEM 7: OPERATIONS & ADMIN (THE BACKEND MESS)

**What's Broken**:
- Invoicing is delayed — techs finish jobs and invoices go out 3-7 days later
- Payment collection is manual — AR aging is typically 30-60 days
- Warranty tracking is a spreadsheet (if it exists)
- Inventory/parts management is "check the truck"
- Permit tracking is manual
- Insurance certificate management is a filing cabinet
- Payroll/timesheet tracking is pen-and-paper or punch clock
- Job costing is a guess — they don't actually know profit margin per job type

**AI Solution — Operations & Admin Agent**:

*Capabilities*:
- **Invoicing & Payments**:
  - Auto-generate invoice when tech marks job complete
  - Send invoice via text + email within 1 hour of job completion
  - Auto-include financing options for invoices over $X
  - Payment reminder sequence: Day 3, Day 7, Day 14, Day 21, Day 30 (escalating tone)
  - Online payment link in every invoice
  - Auto-reconcile payments with accounting system
  - AR aging dashboard with one-click escalation

- **Inventory & Parts**:
  - Track common parts usage by tech and job type
  - Auto-reorder alerts when stock falls below threshold
  - Purchase order generation
  - Vendor price comparison
  - Parts-per-job tracking for accurate job costing

- **Warranty Management**:
  - Auto-log warranty for every install (equipment + labor)
  - Proactive warranty expiration notifications to customers
  - Warranty claim processing workflow
  - Manufacturer warranty registration automation

- **Compliance & Documentation**:
  - Permit tracking: auto-flag jobs that need permits, track status
  - Insurance certificate management: track expiration, auto-request renewals
  - License tracking for techs: certifications, continuing education, expiration alerts
  - Safety compliance: OSHA requirements, incident logging, training tracking

- **Financial Operations**:
  - Job costing by: service type, tech, customer type, source
  - Profit margin tracking per job category
  - Revenue forecasting based on seasonal trends + booked pipeline
  - Expense categorization and tracking
  - Weekly P&L summary auto-generated
  - Commission/bonus calculations for techs

- **Timesheet & Payroll Prep**:
  - GPS-based time tracking (arrive/depart job site)
  - Auto-calculate hours, overtime, drive time
  - Payroll export to QuickBooks, Gusto, or ADP
  - PTO tracking and requests

---

### PROBLEM 8: REPUTATION & REVIEWS

**What's Broken**:
- Average home services company asks for reviews on maybe 10% of jobs
- Negative reviews sit unanswered for weeks or months
- No system to capture happy customers in the moment
- No strategy for which platforms to prioritize
- Competitors with more reviews win the Google Local Pack
- No process for turning negative experiences around before they become reviews

**AI Solution — Reputation Management Agent**:

*Capabilities*:
- Post-job satisfaction check (text): "How was your experience today? Reply 1-5"
  - Score 4-5: immediate review request with direct Google review link
  - Score 3: "What could we have done better?" → routes to manager
  - Score 1-2: immediate alert to owner/manager for service recovery
- Review request sequence:
  - 2 days post-job: initial request (text + email)
  - 5 days: reminder if no review yet
  - 10 days: final request with different angle ("Your review helps other homeowners find quality service")
- Auto-response to all reviews:
  - Positive: personalized thank you mentioning specific service
  - Negative: empathetic response, take-offline attempt, resolution documentation
- Multi-platform management: Google, Yelp, Facebook, BBB, Angi, NextDoor
- Review analytics: trends, sentiment, tech-specific ratings, service-type ratings
- Competitor review monitoring: track competitors' review volume and rating trends
- Review-to-content pipeline: great reviews auto-become social media testimonial posts

*Revenue Impact*: Moving from 3.8 to 4.5 stars on Google typically increases call volume 15-25%. An additional 50 reviews can move you from position 5 to position 1-2 in the Local Pack.

---

### PROBLEM 9: SALES PIPELINE & CRM

**What's Broken**:
- Most home services companies don't have a CRM (or use ServiceTitan's basic CRM which isn't designed for sales)
- No visibility into the sales pipeline: how many estimates outstanding, what's the total value, what's aging
- No distinction between "needs a repair" (quick close) and "considering a full system replacement" (needs nurturing)
- Commercial prospects get the same treatment as residential
- No referral tracking
- No "customer lifetime value" awareness — they treat a first-time $200 repair the same as a customer who's spent $15K over 5 years
- Sales training is nonexistent — whoever answers the phone IS the sales team

**AI Solution — Sales Pipeline & CRM Agent**:

*Capabilities*:
- Visual pipeline with stages: New Lead → Contacted → Estimate Scheduled → Estimate Given → Follow-Up → Won/Lost
- Deal value tracking: see total pipeline value, weighted forecast, average deal size by service type
- Customer segmentation:
  - By lifetime value (VIP, Regular, New)
  - By service type (repair vs. install vs. maintenance)
  - By property type (residential vs. commercial)
  - By source (referral, Google, Angi, repeat)
- Commercial sales pipeline (separate from residential):
  - Multi-decision-maker tracking
  - Proposal management
  - Contract/agreement workflows
  - Facility management integration
- Referral program management:
  - Track who referred whom
  - Auto-send referral rewards
  - Referral leaderboard
  - "Ask for referral" triggers after positive experiences
- Customer lifecycle automation:
  - New customer welcome sequence
  - Post-first-job survey + upsell (maintenance agreement offer)
  - Annual check-in for repeat service
  - Re-engagement for lapsed customers (no service in 12+ months)
  - VIP customer recognition and priority service
- Sales performance tracking:
  - Close rate by estimator/tech
  - Average ticket size by tech
  - Upsell rate
  - Revenue per lead by source

---

### PROBLEM 10: REPORTING & BUSINESS INTELLIGENCE

**What's Broken**:
- Owner "knows" the business is doing okay but can't tell you exact numbers
- Monthly financials come from the accountant 3 weeks after the month ends
- No dashboards — data is scattered across ServiceTitan, QuickBooks, Google Ads, and 5 other tools
- Can't answer basic questions: "Which marketing channel has the best ROI?" "Which tech is most profitable?" "What's our average ticket this month vs. last month?"
- Decision-making is gut-feel, not data-driven
- No weekly/monthly reporting cadence

**AI Solution — Business Intelligence & Reporting Agent**:

*Capabilities*:
- **Daily Morning Briefing** (auto-sent to owner at 7 AM):
  - Yesterday's revenue, job count, average ticket
  - Today's schedule: jobs booked, tech assignments, open slots
  - Open estimates aging (total $ outstanding)
  - New reviews received
  - Lead count by source
  - AR aging summary

- **Weekly Scorecard** (auto-generated Monday morning):
  - Revenue: this week vs. last week vs. same week last year
  - Job count and average ticket
  - Close rate on estimates
  - Marketing performance: leads by source, cost per lead
  - Review count and average rating
  - Tech performance rankings
  - Open estimate pipeline value
  - Cash collected vs. invoiced

- **Monthly Business Review** (auto-generated on the 1st):
  - Full P&L summary
  - Revenue by service category
  - Profit margin by job type
  - Marketing ROI by channel
  - Customer acquisition cost
  - Customer lifetime value trends
  - Employee performance and retention
  - Year-over-year comparisons
  - Next month forecast based on booked pipeline + seasonal trends

- **Custom Dashboards**:
  - Owner dashboard: revenue, profit, pipeline, cash flow
  - Operations dashboard: schedule, dispatch, tech utilization
  - Marketing dashboard: leads, cost per lead, source performance
  - Tech dashboard (individual): jobs completed, revenue generated, review scores, average ticket

---

## DEPLOYMENT ARCHITECTURES

### Option A: Paperclip Deployment (9-Agent Autonomous Team)

Maps the 10 problem areas to the Paperclip 9-agent org chart:

| Agent Role | Problems Covered | Primary Functions |
|-----------|-----------------|-------------------|
| **CEO Agent** (Orchestrator) | All — coordination | Morning briefing, priority management, escalation routing, weekly planning |
| **COO Agent** (Operations) | #1 Scheduling, #7 Admin, #10 Reporting | Dispatch optimization, invoicing, inventory, compliance, dashboards |
| **CMO Agent** (Marketing) | #4 Lead Gen, #8 Reputation | Social media, GBP management, email marketing, review generation, ad monitoring |
| **SDR Agent** (Sales Development) | #5 Qualification, #2 Estimate Follow-up | Lead scoring, instant response, estimate follow-up sequences, speed-to-lead |
| **Sales Agent** (Closing) | #9 Pipeline/CRM, #2 Estimate Follow-up | Pipeline management, commercial sales, referral program, customer lifecycle |
| **CSM Agent** (Customer Success) | #3 Communication, #8 Reviews | Appointment lifecycle messages, maintenance reminders, warranty tracking, satisfaction surveys |
| **HR Agent** (People) | #6 Recruiting | Job posting, application screening, interview scheduling, onboarding, retention |
| **Finance Agent** (Money) | #7 Admin (financial), #10 Reporting | Invoicing, payment collection, job costing, P&L, AR management, payroll prep |
| **Tech/Product Agent** (Systems) | All — integration | System integrations, data flow management, automation maintenance, tool configuration |

**Paperclip Setup Requirements**:
- Dedicated computer (can be a $300 mini PC or cloud VM)
- OpenClaw installed and configured
- Paperclip 9-agent configuration deployed
- API connections to: ServiceTitan/Housecall Pro/Jobber, QuickBooks/Xero, Google Workspace, Twilio, CRM
- Estimated setup time: 5-7 days with AI integrator
- Ongoing cost: ~$100-200/month (API costs + compute)

### Option B: Claude Code Deployment (GitHub Repo)

A streamlined version the customer can run on their own computer using Claude Code:

**Repository Structure**:
```
home-services-ai/
├── README.md                    # Setup guide
├── .env.example                 # API keys template
├── config/
│   ├── company.yaml             # Company details, services, service area
│   ├── agents.yaml              # Agent configurations
│   ├── integrations.yaml        # Service connections (ServiceTitan, etc.)
│   └── templates/
│       ├── emails/              # Email templates by trigger
│       ├── texts/               # SMS templates by trigger
│       └── social/              # Social media post templates
├── agents/
│   ├── scheduler/               # Scheduling & dispatch agent
│   ├── estimator/               # Estimate follow-up agent
│   ├── communicator/            # Customer communication agent
│   ├── marketer/                # Lead gen & marketing agent
│   ├── qualifier/               # Lead qualification agent
│   ├── recruiter/               # Recruiting agent
│   ├── ops/                     # Operations & admin agent
│   ├── reputation/              # Review & reputation agent
│   ├── sales/                   # Sales pipeline agent
│   └── intel/                   # Reporting & BI agent
├── integrations/
│   ├── servicetitan.py          # ServiceTitan API
│   ├── housecallpro.py          # Housecall Pro API
│   ├── jobber.py                # Jobber API
│   ├── quickbooks.py            # QuickBooks API
│   ├── google_business.py       # Google Business Profile API
│   ├── twilio_sms.py            # Twilio SMS
│   ├── google_calendar.py       # Google Calendar
│   ├── social_media.py          # Facebook/Instagram APIs
│   └── email_sender.py          # Email (SendGrid/Mailgun)
├── dashboards/
│   ├── owner_dashboard.html     # Owner view
│   ├── ops_dashboard.html       # Operations view
│   └── tech_dashboard.html      # Individual tech view
├── cron/
│   ├── morning_briefing.py      # Daily 7am briefing
│   ├── estimate_followup.py     # Hourly estimate check
│   ├── review_requests.py       # Daily review request processor
│   ├── maintenance_reminders.py # Weekly maintenance check
│   └── weekly_scorecard.py      # Monday morning report
└── data/
    ├── leads.db                 # SQLite lead database
    ├── customers.db             # Customer database
    └── jobs.db                  # Job/estimate database
```

**Claude Code Setup**:
1. Clone repo
2. Copy `.env.example` to `.env`, fill in API keys
3. Edit `config/company.yaml` with company details
4. Run `python setup.py` to initialize databases and test connections
5. Run `claude-code deploy` to activate agents
6. Agents run as scheduled tasks + event-driven triggers

**Key Difference from Paperclip**: Claude Code version is more modular — customer can enable/disable individual agents based on what they need. Paperclip is the "full autonomous team" approach. Claude Code is the "pick and choose" approach.

---

## IMPLEMENTATION TIMELINE

### Week 1: Foundation
- Company onboarding: gather all logins, API keys, current tool stack
- Configure core integrations (field service software, accounting, phone/SMS)
- Deploy Scheduling & Dispatch agent
- Deploy Customer Communication agent (appointment lifecycle messages)
- Set up unified lead inbox

### Week 2: Revenue Recovery
- Deploy Estimate Follow-Up agent (this pays for itself fastest)
- Deploy Lead Qualification agent (instant response to all lead sources)
- Configure review request automation
- Import existing customer database for segmentation

### Week 3: Growth Systems
- Deploy Marketing agent (social media, GBP, email marketing)
- Deploy Reputation Management agent
- Set up reporting dashboards
- Configure sales pipeline / CRM

### Week 4: Full Optimization
- Deploy Recruiting agent
- Deploy full Operations & Admin suite (invoicing, payments, inventory)
- Activate Business Intelligence reporting (morning briefing, weekly scorecard)
- Full system testing and optimization
- Handoff to client with training

### Ongoing (Month 2+):
- Weekly optimization calls (first 90 days)
- Monthly performance reviews
- Seasonal campaign deployment
- New integration requests
- Agent tuning based on actual performance data

---

## REVENUE IMPACT CALCULATOR

For a typical home services company doing $1.5M/year:

| Improvement Area | Conservative Estimate | How |
|-----------------|----------------------|-----|
| Estimate follow-up recovery | +$150,000/year | Closing 10% more of existing estimates |
| Missed call capture | +$75,000/year | Answering 30% of currently missed calls, converting 25% |
| Maintenance program revenue | +$60,000/year | Proactive reminders to existing customers |
| Review-driven lead increase | +$45,000/year | More reviews → better ranking → more calls |
| Speed-to-lead improvement | +$40,000/year | Responding in 60 seconds vs. 4 hours |
| Referral program revenue | +$30,000/year | Systematic referral requests + rewards |
| Reduced admin overhead | +$50,000/year | 1 less admin hire needed, or 20 hrs/week freed up |
| **Total Estimated Impact** | **+$450,000/year** | **30% revenue increase** |

**Customer's Investment**: $1,000 setup + $300/month (Tier 1) or $2,000 setup + $300/month (Tier 2 with Operations Hub)

**ROI**: Even at the most conservative estimate, the system pays for itself in the first week of estimate follow-up recovery alone.

---

## SALES POSITIONING

### One-Line Pitch
"We deploy an AI-powered operations system into your [HVAC/plumbing/roofing] company that recovers lost estimates, answers every call, and runs your backend — so you can focus on the work instead of the paperwork."

### The Demo Flow
1. Show them their own Google Business Profile and point out what's not optimized
2. Show them their review velocity vs. top competitor
3. Ask: "How many estimates did you write last month that never closed?" (They'll know the pain)
4. Show the estimate follow-up sequence: "This alone will recover $100K+ this year"
5. Show the morning briefing: "This hits your phone at 7am every day — everything you need to know"
6. Show the scheduling automation: "Your customers get this text automatically" (show the tech-on-the-way message)
7. Close: "We set this all up in 30 days. $1,000 to start. If it doesn't work, money back."

### Objection Handling

**"I already have ServiceTitan/Housecall Pro"**
→ "Great — we plug INTO ServiceTitan. We don't replace it, we make it 10x more powerful. Right now ServiceTitan holds your data. We put it to work."

**"My guys aren't tech-savvy"**
→ "Your techs don't touch this. They keep doing their jobs. The AI integrator we place handles the entire system. Your team just sees the results — texts go out, follow-ups happen, invoices send automatically."

**"I've tried automation before and it didn't work"**
→ "Because you tried to set it up yourself or bought a tool and hoped for the best. We don't sell tools — we place a trained person who builds, configures, and maintains the entire system. That's the difference."

**"$1,000 is a lot for something I haven't seen work"**
→ "You told me you wrote $X in estimates last month that didn't close. If we recover even 5% of that, you've paid for the year in the first month. And if we don't deliver in 30 days, you get your money back."

**"I'm too busy to implement something new"**
→ "That's exactly why this works. We do the implementation. Your AI integrator handles the setup, configuration, and maintenance. You spend 30 minutes on a kickoff call and then you just see results."

---

## WHAT TO BUILD FIRST (MVP)

If building this as a product to deploy for customers, prioritize in this order:

1. **Estimate Follow-Up Agent** — fastest ROI, easiest to prove, most impressive demo
2. **Customer Communication Agent** — appointment lifecycle messages, missed call capture
3. **Review Request Automation** — visible results (more reviews) within first week
4. **Lead Qualification Agent** — instant response to all lead sources
5. **Scheduling & Dispatch** — the most complex but highest ongoing value
6. **Marketing Agent** — social media + GBP management
7. **Reporting/BI Agent** — morning briefing + weekly scorecard
8. **Operations & Admin** — invoicing, payments, inventory
9. **Sales Pipeline/CRM** — pipeline management and tracking
10. **Recruiting Agent** — important but less urgent for initial deployment

The first 4 can be deployed in Week 1-2 and will generate measurable ROI before you even finish the full build.
