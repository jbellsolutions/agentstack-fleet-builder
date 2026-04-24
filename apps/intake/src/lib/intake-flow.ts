import type { IntakeQuestion } from "./types";

export const INTAKE_QUESTIONS: IntakeQuestion[] = [
  {
    id: "goal",
    label: "Goal",
    prompt: "What are you trying to get done?",
    placeholder: "I want more meetings, better ops, content help, or a custom agent setup...",
  },
  {
    id: "businessType",
    label: "Business",
    prompt: "What kind of business or project is this for?",
    placeholder: "Agency, consulting offer, staffing firm, internal ops team...",
  },
  {
    id: "priority",
    label: "Priority",
    prompt: "What matters most right now: leads, meetings, content, ops, recruiting, or building custom agents?",
    placeholder: "Leads, meetings, content, ops, recruiting, or building custom agents...",
  },
  {
    id: "tools",
    label: "Tools",
    prompt: "What tools do you already use?",
    placeholder: "HubSpot, Instantly, LinkedIn, Airtable, Slack, Notion...",
  },
  {
    id: "budgetTimeline",
    label: "Budget + Timeline",
    prompt: "What budget and timeline are you working with?",
    placeholder: "Starter budget this month, ready to move this week...",
  },
  {
    id: "setupStyle",
    label: "Setup Style",
    prompt: "Do you want the simplest path, a guided setup, or the best possible version?",
    placeholder: "Simplest, guided, or best...",
  },
  {
    id: "reinforcement",
    label: "Reinforcement",
    prompt:
      "Do you want the standard version, or the reinforced Codex AGI version with self-learning and self-healing built in?",
    placeholder: "Standard, or reinforced with self-learning and self-healing...",
  },
];
