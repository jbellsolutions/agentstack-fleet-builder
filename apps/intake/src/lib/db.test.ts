import test from "node:test";
import assert from "node:assert/strict";

process.env.TURSO_DATABASE_URL = ":memory:";

let dbModule: typeof import("./db");

async function getDbModule() {
  if (!dbModule) {
    dbModule = await import("./db");
  }
  return dbModule;
}

test("stores session, recommendation, lead, conversation, and consent", async () => {
  const db = await getDbModule();
  const sessionId = `session-${Date.now()}`;

  await db.createSession(sessionId);
  await db.updateSessionData(sessionId, { goal: "Book more meetings" }, [{ role: "user", content: "I need more meetings." }]);
  await db.saveRecommendation({
    sessionId,
    primaryFleet: "sdr-fleet",
    secondaryFleet: "gtm-fleet",
    summary: "SDR fleet is the best fit.",
    projectSpecs: "Goal: Book more meetings",
    planMarkdown: "# SDR Fleet",
  });

  const lead = await db.upsertLead({
    name: "Jordan Bell",
    email: `jordan+${Date.now()}@example.com`,
  });

  await db.saveConversation({
    leadId: Number(lead.id),
    sessionId,
    transcript: [{ role: "user", content: "I need more meetings." }],
    summary: "Need more meetings",
    projectSpecs: "Goal: Book more meetings",
  });

  await db.saveConsent({
    leadId: Number(lead.id),
    optedIn: true,
    consentTextVersion: "v1",
  });

  const recommendation = await db.getLatestRecommendationBySession(sessionId);
  const conversation = await db.getLatestConversationForLead(Number(lead.id));

  assert.equal(recommendation?.primary_fleet, "sdr-fleet");
  assert.equal(conversation?.session_id, sessionId);
});

test("upsertLead updates the existing lead for duplicate email", async () => {
  const db = await getDbModule();
  const email = `duplicate+${Date.now()}@example.com`;
  const first = await db.upsertLead({ name: "First Name", email });
  const second = await db.upsertLead({ name: "Updated Name", email });
  const stored = await db.getLeadByEmail(email);

  assert.equal(first.id, second.id);
  assert.equal(stored?.name, "Updated Name");
});
