import test from "node:test";
import assert from "node:assert/strict";
import { recommendFleet } from "./recommender";

test("recommends SDR fleet for meetings and outbound", () => {
  const result = recommendFleet({
    transcript: [{ role: "user", content: "I want more meetings from outbound and cold email." }],
    answers: {
      goal: "Book more sales meetings",
      businessType: "Agency",
      priority: "meetings",
      tools: "Instantly and LinkedIn",
      budgetTimeline: "Need traction this month",
      setupStyle: "guided",
    },
  });

  assert.equal(result.primaryFleet.id, "sdr-fleet");
});

test("recommends ops fleet for command center requests", () => {
  const result = recommendFleet({
    transcript: [{ role: "user", content: "I need a COO dashboard and internal automation." }],
    answers: {
      goal: "Build an ops command center",
      businessType: "Internal ops team",
      priority: "ops",
      tools: "Slack and HubSpot",
      budgetTimeline: "Quarterly rollout",
      setupStyle: "best",
    },
  });

  assert.equal(result.primaryFleet.id, "ops-coo-fleet");
});

test("recommends builder fleet for custom agent requests", () => {
  const result = recommendFleet({
    transcript: [{ role: "user", content: "I want to build custom agents with Codex and Claude Code." }],
    answers: {
      goal: "Build custom agents",
      businessType: "Builder team",
      priority: "custom agent building",
      tools: "Codex and GitHub",
      budgetTimeline: "Ready now",
      setupStyle: "best",
    },
  });

  assert.equal(result.primaryFleet.id, "builder-fleet");
});

test("recommends GTM fleet for LinkedIn plus outbound plus content", () => {
  const result = recommendFleet({
    transcript: [{ role: "user", content: "I want LinkedIn, outbound, and content working together." }],
    answers: {
      goal: "Cross-channel GTM",
      businessType: "Consulting business",
      priority: "content",
      tools: "LinkedIn and email",
      budgetTimeline: "Need a working system this quarter",
      setupStyle: "guided",
    },
  });

  assert.equal(result.primaryFleet.id, "gtm-fleet");
});

test("adds Codex AGI reinforcement details when self-learning and self-healing are requested", () => {
  const result = recommendFleet({
    transcript: [{ role: "user", content: "I want more meetings, but I also want the self-learning and self-healing version." }],
    answers: {
      goal: "Build a reinforced outbound machine",
      businessType: "Agency",
      priority: "meetings",
      tools: "Instantly, LinkedIn, Codex",
      budgetTimeline: "Ready this month",
      setupStyle: "best",
      reinforcement: "Reinforced Codex AGI with self-learning and self-healing",
    },
  });

  assert.equal(result.primaryFleet.id, "sdr-fleet");
  assert.match(result.planMarkdown, /Codex AGI reinforcement/);
  assert.match(result.planMarkdown, /agi-codex/);
  assert.match(result.summary, /reinforced Codex AGI version/);
});
