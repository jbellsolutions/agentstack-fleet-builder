import { getFleetCatalog } from "./catalog";
import type { IntakeMessage, RecommendationResult } from "./types";

function normalize(value: string) {
  return value.toLowerCase();
}

const REINFORCEMENT_SIGNALS = [
  "reinforced",
  "reinforcement",
  "agi",
  "agi codex",
  "codex agi",
  "self-learning",
  "self learning",
  "self-healing",
  "self healing",
  "healing",
  "learning",
  "checkpoint",
  "genome",
  "hooks",
];

function scoreFleet(haystack: string, fleetKeywords: string[]) {
  return fleetKeywords.reduce((score, keyword) => {
    const normalizedKeyword = normalize(keyword);
    return haystack.includes(normalizedKeyword) ? score + Math.max(2, normalizedKeyword.split(" ").length) : score;
  }, 0);
}

function wantsReinforcement(haystack: string, answer: string) {
  const normalized = normalize(`${haystack} ${answer}`);
  return REINFORCEMENT_SIGNALS.some((signal) => normalized.includes(signal));
}

function compileProjectSpecs(answers: Record<string, string>) {
  return [
    `Goal: ${answers.goal || "Not provided"}`,
    `Business / Project Type: ${answers.businessType || "Not provided"}`,
    `Priority: ${answers.priority || "Not provided"}`,
    `Current Tools: ${answers.tools || "Not provided"}`,
    `Budget + Timeline: ${answers.budgetTimeline || "Not provided"}`,
    `Preferred Setup Style: ${answers.setupStyle || "Not provided"}`,
    `Reinforcement Preference: ${answers.reinforcement || "Not provided"}`,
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
  const reinforcementRequested = wantsReinforcement(haystack, input.answers.reinforcement || "");
  const reinforcementSectionTitle =
    reinforcementRequested && primaryFleet.reinforcement_available ? "## Codex AGI reinforcement" : "## Optional reinforcement";
  const reinforcementSectionBody =
    primaryFleet.reinforcement_available && primaryFleet.reinforcement_summary
      ? primaryFleet.reinforcement_summary
      : "A reinforced Codex AGI layer can add checked-in rules, hooks, checkpoints, and local-first learning to this fleet.";
  const summary = `${primaryFleet.title} is the best fit because your answers point to ${primaryFleet.use_cases
    .slice(0, 2)
    .join(" and ")}.${reinforcementRequested && primaryFleet.reinforcement_available ? " You also asked for the reinforced Codex AGI version, so this plan includes the self-learning and self-healing layer." : ""}`;
  const projectSpecs = compileProjectSpecs(input.answers);
  const reinforcementLines = primaryFleet.reinforcement_available
    ? [
        reinforcementSectionTitle,
        reinforcementSectionBody,
        ...(primaryFleet.reinforcement_repo
          ? [`- Reinforcement layer: \`${primaryFleet.reinforcement_repo}\``]
          : []),
        ...((primaryFleet.reinforcement_features || []).map((feature) => `- ${feature}`)),
        reinforcementRequested
          ? "- Recommendation: include the reinforced layer from the start so the fleet can checkpoint, heal, and learn as it runs."
          : "- Recommendation: start standard if speed matters most, or add the reinforced layer when you want the stronger Codex-native operating model.",
        "",
      ]
    : [];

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
    ...reinforcementLines,
    "## Setup path",
    `- **Simplest**: start with the public defaults and one primary repo from ${primaryFleet.title}.`,
    `- **Guided**: add the supporting repos and tailor the workflow around your business context.`,
    `- **Best**: combine the fleet with deeper integrations, operating rules, and${primaryFleet.reinforcement_available ? " the reinforced Codex AGI layer for hooks, checkpoints, and learning state." : " a higher-touch deployment flow."}`,
    "",
    "## Recommended next step",
    `${primaryFleet.cta} Your preferred setup style right now is **${setupStyle}**.${reinforcementRequested && primaryFleet.reinforcement_available ? " We should scope the reinforced agi-codex rollout as part of the first implementation pass." : ""}`,
  ].join("\n");

  return {
    primaryFleet,
    secondaryFleet,
    summary,
    projectSpecs,
    planMarkdown,
  };
}
