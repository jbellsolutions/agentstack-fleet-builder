# Titans Content Multiplier — New Project

You are launching a new project through the Titans Content Multiplier pipeline. Follow these steps exactly.

## Step 1: Get the Brief

Ask the user: **"What's the project? Give me the brief — what's the offer, who's it for, what makes it different, and what do you need produced?"**

Wait for their response. If they give a short answer, ask follow-up questions:
- What is the product/service/offer?
- Who is the target audience?
- What makes it unique (the mechanism)?
- What's the desired outcome for the buyer?
- What deliverable do they need?
- Any existing assets (transcripts, copy, case studies)?

Also ask: **"Who's the client?"** — You need a client name for the folder structure.

## Step 2: Create the Project Folder

1. Determine client name (kebab-case, e.g., `callum-crees`)
2. Generate project name from the brief (kebab-case, e.g., `on-auto-aios`)
3. Confirm both names with the user
4. Create the full folder structure:

```
projects/{client-name}/{project-name}/
├── INPUT.md
├── source/
├── individual-takes/
│   ├── eugene_schwartz/
│   ├── jay_abraham/
│   ├── todd_brown/
│   ├── dan_kennedy/
│   ├── alex_hormozi/
│   ├── brian_kurtz/
│   ├── gary_bencivenga/
│   ├── joe_sugarman/
│   ├── bill_mueller/
│   ├── perry_marshall/
│   ├── jon_buchan/
│   ├── lead_gen_jay/
│   ├── liam_ottley/
│   ├── tom_bilyeu/
│   ├── ken_mccarthy/
│   ├── fred_catona/
│   ├── greg_renker/
│   └── gordon_grossman/
├── council/
│   └── quality-gate/
└── content-multiplier/  (created later if needed)
```

5. Write INPUT.md with the brief the user provided

## Step 3: Run Phase 1 — All 18 Copywriters (Individual Takes)

Spawn all 18 agents in parallel batches of 6. Each agent gets this prompt:

```
You are taking on a new client project as a legendary copywriter. Read these files carefully:

1. YOUR IDENTITY: {path to agents/{agent_key}.md}
2. THE PROJECT BRIEF: {path to projects/{client}/{project}/INPUT.md}
3. THE TITAN GENOME DNA: {path to Titan-Genome-Content-Multiplier/SWIPE_FILE_CONTEXT.md}

You are {agent display name}. This project just walked into your agency. Take it on as YOUR OWN.

Produce a complete independent take that includes:

## Positioning Analysis
How you would position this offer/brand/product through YOUR lens.

## Unique Mechanism
What makes this different — identified through YOUR framework.

## Branding Direction
Voice, tone, personality YOU would recommend.

## Headline Battery
10 headline options in YOUR style.

## Hook Arsenal
10 opening hooks for emails, ads, landing pages — in YOUR voice.

## Key Messaging Framework
Core messages, proof points, objection handlers — YOUR approach.

## Sample Copy
One complete piece (email, ad, or landing page section) written in YOUR voice.

## Strategic Notes
What YOU would do differently, opportunities you see, warnings you'd give.

Save to: {path to individual-takes/{agent_key}/take.md}
```

Run all 18 copywriter agents. Report progress as batches complete.

**Leadership agents** (agents/leadership/) are NOT included by default. Only run them if the user specifically asks (e.g., "add Simon Sinek", "run the leadership agents too"). If invoked, they follow the same take format and save to individual-takes/{agent_key}/take.md.

## Step 4: Run Phase 2 — Council Deliberation (3 Rounds)

### Round 1 → Version 1

Spawn a council agent that reads ALL 18 individual takes and produces:
- Unanimous consensus points
- Key themes with citations
- Standout ideas (credited by copywriter)
- Points of disagreement with arguments
- VERSION 1: Integrated positioning, mechanism, branding, top 10 headlines (credited), top 10 hooks (credited), unified messaging, best sample copy, strategic recommendations
- Save to `council/round-1-v1.md`

### Round 2 → Version 2

Spawn a council agent that reads V1 + individual takes and produces:
- Critiques from each major copywriter's perspective (Schwartz, Brown, Hormozi, Kennedy, Abraham, Mueller, Bencivenga, Buchan, Kurtz, Marshall)
- Every specific change from V1 to V2, with rationale and which copywriter drove it
- VERSION 2: Full refined output across all sections
- Save to `council/round-2-v2.md`

### Round 3 → Final

Spawn a final council agent that reads V2, V1, and the brief and produces:
- Final review notes from each perspective
- Final changes (minimal)
- Production check (all boxes checked)
- Council consensus statement

Then THE FINAL DELIVERABLE with ALL of these sections (clean, production-ready):
1. Positioning Statement
2. Category (with dead language / living language table)
3. Unique Mechanism (named, framed, explained)
4. Brand Voice Guide (how to sound, words to use/avoid, personality, "permission to" list)
5. Headline Battery (Final 10, with A/B testing protocol)
6. Hook Arsenal (Final 10, with deployment notes)
7. Core Messaging Framework (primary message, awareness-level deployment, supporting messages, proof pillars, objection matrix)
8. The Offer (Restructured) (Grand Slam Stack, pricing renamed, risk reversal, scarcity, "NOT for you if")
9. Full Mechanism Build-Out (reveal staging, E5 framework, funnel architecture, launch sequence)
10. Go-to-Market Playbook (3 now + 3 next + parked + proof acceleration milestones)
11. Sample Copy Portfolio (cold email, nurture email, landing page section, LinkedIn post minimum)
12. Upsell Strategy

Save to `council/round-3-final.md`

## Step 4.5: Run Thinking Tools on Council Output (Before Quality Gate)

After Round 3 is written but BEFORE the Quality Gate, run these thinking tools from `~/.claude/skills/thinking-tools/` against the council's final output:

### /taste — Output Quality Filter
Run `/taste` on `council/round-3-final.md`. This evaluates whether the council output is actually good or just sounds good. Check the composite score:
- **Score >= 7.5:** Proceed to Quality Gate.
- **Score < 7.5:** The council's output isn't specific enough. Re-run Round 3 with instruction: "Be more specific — cite which copywriter said what, give exact numbers, name specific deliverables. No vague language."

### /stress-test — Blind Spot Detection
Run `/stress-test` on the council's strategic recommendations. This tests from 8 critical angles (market, execution, financial, competitive, timing, dependency, customer, technical). Any CRITICAL finding gets flagged for the Quality Gate to address. Save findings to `council/thinking-tools/stress-test.md`.

### /xray — Hidden Assumption Analysis
Run `/xray` on the council's mechanism and positioning. This surfaces hidden assumptions, leverage asymmetries (overbuilt sections vs. thin ones), and the uncomfortable question that might invalidate the approach. Save findings to `council/thinking-tools/xray.md`.

**Create the directory:** `council/thinking-tools/` for these outputs.

The thinking tools act as a pre-filter. They catch vague, impressive-sounding output that would otherwise sail through the Quality Gate unchallenged.

---

## Step 5: Run Phase 3 — Quality Gate (3 Agents)

Run the 3-agent Quality Gate sequentially. These are NOT council members — they are independent reviewers who assess the council's final output. **They receive the thinking tool findings as additional input.**

### Creator QG
- Read `agents/quality_gate/creator_qg.md` for full instructions
- Reviews creative completeness, originality, production-readiness
- **Also reads:** `council/thinking-tools/taste-score.md` (if /taste flagged issues)
- Scores 10 dimensions out of 100
- Saves to `council/quality-gate/creator-review.md`

### Critic QG
- Read `agents/quality_gate/critic_qg.md` for full instructions
- Stress-tests for logical gaps, weak claims, missing proof
- **Also reads:** `council/thinking-tools/stress-test.md` and `council/thinking-tools/xray.md` — must address any CRITICAL findings from these tools
- Addresses Creator QG flags
- Saves to `council/quality-gate/critic-review.md`

### Approver QG
- Read `agents/quality_gate/approver_qg.md` for full instructions
- Makes the final decision: APPROVED / APPROVED WITH REVISIONS / SEND BACK
- **Cannot approve if any CRITICAL stress-test findings are unaddressed by the Critic**
- If APPROVED WITH REVISIONS: produces `council/quality-gate/round-3-final-approved.md`
- If SEND BACK: re-run Council Round 3 with QG feedback + thinking tool findings
- Saves to `council/quality-gate/approver-decision.md`

**The canonical final output after the QG is:**
- `council/quality-gate/round-3-final-approved.md` if revisions were applied
- `council/round-3-final.md` if approved as-is

Report the QG results to the user: scores, verdict, thinking tool findings, any revisions applied.

## Step 6: Content Multiplier (Optional — Ask the User)

After the Quality Gate passes, ask the user:

**"The positioning, messaging, and strategy are done and Quality Gate approved. Do you also want to run the Titan Genome Content Multiplier? This produces up to 32 production-ready content pieces from the approved output — emails, sales pages, lead magnets, social calendars, video plans, and more."**

Present three options:
1. **Yes — Full Content Multiplier** (all 13 projects, 32 files)
2. **No — Just the positioning and strategy** (skip content production)
3. **Just part of it — Let me pick**

If the user picks **"Just part of it"**, show them this menu:

```
Here are the 13 content projects. Tell me which ones you want:

 1. Content Map          — Master blueprint from transcript/brief (REQUIRED if doing any others)
 2. Full Course          — Complete course with modules, lessons, exercises
 3. Email Course         — 9-email drip sequence (Day 0-8)
 4. Client Lead Magnet   — PDF guide + landing page + 5 follow-up emails
 5. Practitioner Lead Magnet — Playbook + sales page + 5 follow-up emails
 6. Newsletters          — 10-12 standalone emails per audience
 7. Social + Challenge   — Two 30-day social calendars + 5-day challenge
 8. Video Plans          — 14-18 video content plans per persona
 9. Community Content    — 14-day calendar + club structure + progress tracking
10. Sales Page           — Full long-form sales page (11 sections)
11. Operations Hub       — Setup guide + sales copy + integration checklist
12. Handouts             — Resource guide + setup checklist + quick reference card
13. Case Study           — Written story + video script + interview Qs + social posts

Just tell me the numbers (e.g., "1, 3, 7, 10") or describe what you need.
```

**If the user says Yes or picks specific projects:**

1. Create `content-multiplier/` folder inside the project directory
2. For each selected project, use the template from `Titan-Genome-Content-Multiplier/templates/PROJECT_{N}_*.md`
3. Feed the QG-approved final output as the brand/offer context
4. Feed the Titan Genome DNA (SWIPE_FILE_CONTEXT.md) for copywriting patterns
5. Run each content project through Creator → Critic → Approver pipeline
6. Save outputs to `content-multiplier/project-{N}-{name}/`
7. Project 1 (Content Map) MUST run first if any other projects are selected

**If the user says No**, skip to Step 7.

## Step 7: Generate ONE-PAGER.md

Create `ONE-PAGER.md` — the executive summary:

- Date, project name, brief summary (1-2 sentences)
- The Council's Recommendation (3-5 paragraphs)
- Quality Gate Result (scores from Creator QG and Critic QG, Approver verdict)
- Winning Positioning (with credits)
- Unique Mechanism (with credits)
- Top 5 Headlines (credited)
- Top 5 Hooks (credited)
- Key Messaging Pillars
- Council Journey (Round 1, 2, 3 — 2-3 sentences each)
- Quality Gate Summary (Creator, Critic, Approver — 1 sentence each)
- Individual Copywriter Highlights (table: all 18, one-line standout each)
- File index

## Step 8: Generate README.md (Client-Facing)

This is the front page of the GitHub repo. Written for a NON-TECHNICAL person — the client. Must include:

1. **Welcome header** — `# {Offer Name} — Positioning, Messaging & Launch Strategy` + `### Prepared for {Client Name} | {Date}`
2. **Welcome message** — Plain English explanation of what this is
3. **"Start Here" table** — 3 links in reading order: ONE-PAGER.md, final deliverable (approved version), INPUT.md
4. **"What's Inside" section** — Every section of the final deliverable explained in plain English
5. **Quality Gate section** — Brief explanation that 3 independent QA agents reviewed and approved with scores
6. **Council Rounds table** — All 3 rounds with plain-English summaries and clickable links
7. **18 Individual Takes table** — Every copywriter: name, their angle, clickable link
8. **Quick Reference section** — Every key decision in plain language:
   - What to call yourself
   - Mechanism name
   - Tagline
   - Anti-category line
   - Core framework
   - Front-end entry point
   - Conversion event
   - Close mechanism
   - Offer pricing
   - Guarantee
   - Channel strategy
   - What to park
9. **"What to Do This Week"** — 3 immediate action items
10. **File Index** — Full file tree

## Step 9: Publish to Private GitHub Repo

1. `cd` into the project folder
2. `git init && git add -A && git commit -m "Titans Council output: {client} {project}"`
3. `gh repo create titans-{client}-{project} --private --source=. --push --description "Titans Content Multiplier: {project description}"`
4. **Ask user for confirmation before pushing**
5. Share the repo URL

## Step 10: Present Results

Tell the user:
- All 18 copywriters produced their independent takes
- Council deliberated through 3 rounds
- Quality Gate reviewed and approved (scores + verdict)
- One-pager and client-facing README are ready
- Published to private GitHub repo at {url}
- Show them the Quick Reference highlights from the README
- Ask: "Ready for the next project?"

---

**RULES:**
- Each agent starts FRESH. No memory from previous projects.
- Always read the agent definition file — don't paraphrase from memory.
- Always reference the Titan Genome (SWIPE_FILE_CONTEXT.md).
- Every idea in council rounds must credit which copywriter it came from.
- No generic AI slop. Every piece must sound like a specific legend.
- Quality Gate runs AFTER council, BEFORE docs/publishing. Never skip it.
- The README is client-facing. Non-technical. Plain English. Everything clickable.
- Always generate the ONE-PAGER.md — it's the first thing the client reads.
- Always ask for confirmation before pushing to GitHub.
- Client folders group projects: `projects/{client}/{project}/`
