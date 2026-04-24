import { getFleetCatalog } from "./catalog";
import type { IntakeMessage, RecommendationResult } from "./types";

function normalize(value: string) {
  return value.toLowerCase();
}

function scoreFleet(haystack: string, fleetKeywords: string[]) {
  return fleetKeywords.reduce((score, keyword) => {
    const normalizedKeyword = normalize(keyword);
    return haystack.includes(normalizedKeyword) ? score + Math.max(2, normalizedKeyword.split(" ").length) : score;
  }, 0);
}

function compileProjectSpecs(answers: Record<string, string>) {
  return [
    `Goal: ${answers.goal || "Not provided"}`,
    `Business / Project Type: ${answers.businessType || "Not provided"}`,
    `Priority: ${answers.priority || "Not provided"}`,
    `Current Tools: ${answers.tools || "Not provided"}`,
    `Budget + Timeline: ${answers.budgetTimeline || "Not provided"}`,
    `Preferred Setup Style: ${answers.setupStyle || "Not provided"}`,
  ].join("\n");
}

export function recommendFleet(input: {
  transcript: IntakeMessage[];
  answers: Record<string, string>;
}): RecommendationResult {
  const fleets = getFleetCatalog();
  const haystack = normalize(
    [...input.transcript.map((message) => message.content), ...Object.values(input.answers)].join(" ")
  );

  const scored = fleets
    .map((fleet) => ({
      fleet,
      score: scoreFleet(haystack, fleet.keywords),
    }))
    .sort((a, b) => b.score - a.score);

  const primaryFleet = scored[0]?.fleet ?? fleets[0];
  const secondaryFleet = scored.find((entry) => entry.fleet.id !== primaryFleet.id && entry.score > 0)?.fleet ?? null;
  const setupStyle = input.answers.setupStyle || "guided";
  const summary = `${primaryFleet.title} is the best fit because your answers point to ${primaryFleet.use_cases
    .slice(0, 2)
    .join(" and ")}.`;
  const projectSpecs = compileProjectSpecs(input.answers);

  const planMarkdown = [
    `# ${primaryFleet.title}`,
    "",
    "## Why this fits",
    summary,
    secondaryFleet ? `A strong secondary option is **${secondaryFleet.title}** if you want to layer in more support.` : "This can start as a single-fleet implementation.",
    "",
    "## Repos included",
    ...primaryFleet.recommended_repos.map((repo) => `- \`${repo}\``),
    "",
    "## What we will customize",
    `- Tailor the fleet to your stated priority: ${input.answers.priority || "your primary outcome"}`,
    `- Connect it to your current tools: ${input.answers.tools || "the tools you already use"}`,
    `- Shape the rollout around your budget and timeline: ${input.answers.budgetTimeline || "your current constraints"}`,
    "",
    "## Setup path",
    `- **Simplest**: start with the public defaults and one primary repo from ${primaryFleet.title}.`,
    `- **Guided**: add the supporting repos and tailor the workflow around your business context.`,
    `- **Best**: combine the fleet with deeper integrations, operating rules, and a higher-touch deployment flow.`,
    "",
    "## Recommended next step",
    `${primaryFleet.cta} Your preferred setup style right now is **${setupStyle}**.`,
  ].join("\n");

  return {
    primaryFleet,
    secondaryFleet,
    summary,
    projectSpecs,
    planMarkdown,
  };
}

