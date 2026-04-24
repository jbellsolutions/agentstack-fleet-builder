# Google Sheets Pipeline CRM — Setup Guide

This is the tracking backbone for all of Xander's pipeline work. One sheet, four tabs, zero new software.

---

## Create the Sheet

1. Go to [sheets.google.com](https://sheets.google.com) → Blank
2. Name it: `AI Integraterz Pipeline CRM`
3. Share with your Google service account email (Editor access)
4. Copy the Sheet ID from the URL: `docs.google.com/spreadsheets/d/[THIS_IS_THE_ID]/`
5. Save as `GOOGLE_PIPELINE_SHEET_ID` in your `.env`

---

## Tab 1: Pipeline — All Candidates

Create this tab first. Add headers in Row 1 (bold, freeze row):

```
A: Member Name
B: Source
C: Facebook Joined
D: Skool Joined  
E: Stage
F: Skill Type
G: Last Activity
H: Days Inactive
I: Certified Date
J: Certificate Link
K: Resource Pack Link
L: Jobs Matched
M: Applications Sent
N: Priority
O: Notes
P: At-Risk Flag
```

**Formulas to add (starting in Row 2, drag down 200 rows):**
- Column H (Days Inactive): `=IF(OR(E2="Placed",E2=""),"—",IF(G2="","?",TODAY()-G2))`
- Column P (At-Risk Flag): `=IF(AND(E2<>"Placed",E2<>"",ISNUMBER(H2),H2>3),"⚠️ AT RISK","")`

**Stage dropdown** (Data → Data Validation → Dropdown):
- Values: `Facebook, Skool-Active, Skool-Inactive, In-Certification, Certified, Job-Seeking, Placed, Dropped`

**Skill Type dropdown:**
- Values: `Operations, Recruiting, Software Development, Project Management, Unknown`

**Priority dropdown:**
- Values: `High, Medium, Low`

**Conditional formatting:**
- If Column P contains "AT RISK" → highlight Row red
- If Column E = "Placed" → highlight Row green
- If Column H > 7 → highlight Column H orange

---

## Tab 2: Certified Members

Already created in Automation 1 setup. Leave as-is. This tab is auto-populated by the Certification Factory.

---

## Tab 3: Job Listings

```
A: Date Pulled
B: Platform
C: Job Title
D: Company
E: Skill Type Match
F: Rate/Salary
G: Location
H: Application URL
I: Description (first 200 chars)
J: Fit Score
K: Status
L: Sent To
M: Notes
```

**Status dropdown:** `New, Sent, Expired, Not a Fit`
**Fit Score dropdown:** `High, Medium, Low`

This tab is auto-populated by Automation 3D (job matching).

---

## Tab 4: Content Queue

Already created in Automation 2 setup. Leave as-is.

---

## Dashboard Tab (Optional — Add in Week 2)

Add a `Dashboard` tab with summary formulas:

```
Total candidates: =COUNTA('Pipeline — All Candidates'!A:A)-1
In Skool: =COUNTIF('Pipeline — All Candidates'!E:E,"Skool-Active")
In Certification: =COUNTIF('Pipeline — All Candidates'!E:E,"In-Certification")
Certified: =COUNTA('Certified Members'!A:A)-1
Job Seeking: =COUNTIF('Pipeline — All Candidates'!E:E,"Job-Seeking")
Placed: =COUNTIF('Pipeline — All Candidates'!E:E,"Placed")
At Risk: =COUNTIF('Pipeline — All Candidates'!P:P,"⚠️ AT RISK")
```

---

## Using the CRM

**Xander's daily CRM interaction (< 5 minutes):**
1. Open the sheet — At-Risk column shows who needs attention
2. Update Stage when someone moves forward (Certified → triggers Automation 1 automatically)
3. Check Tab 3 (Job Listings) for today's matches — Automation 3D has already done the analysis
4. Tab 4 (Content Queue) — approve or reject today's social posts

**The automation handles everything else.**
