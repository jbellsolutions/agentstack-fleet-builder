import test from "node:test";
import assert from "node:assert/strict";

process.env.TURSO_DATABASE_URL = ":memory:";
process.env.NEWSLETTER_WEBHOOK_URL = "https://newsletter.test/hook";
process.env.PROSPECTING_WEBHOOK_URL = "https://prospecting.test/hook";

let dbModule: typeof import("./db");
let syncModule: typeof import("./sync");

async function getModules() {
  if (!dbModule) {
    dbModule = await import("./db");
  }
  if (!syncModule) {
    syncModule = await import("./sync");
  }
  return { db: dbModule, sync: syncModule };
}

test("syncLead records successful newsletter and prospecting syncs", async () => {
  const { db, sync } = await getModules();
  const calls: string[] = [];
  globalThis.fetch = (async (input) => {
    calls.push(String(input));
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }) as typeof fetch;

  const sessionId = `sync-${Date.now()}`;
  await db.createSession(sessionId);
  await db.saveRecommendation({
    sessionId,
    primaryFleet: "builder-fleet",
    secondaryFleet: null,
    summary: "Builder fleet is the best fit.",
    projectSpecs: "Goal: Build custom agents",
    planMarkdown: "# Builder Fleet",
  });

  const lead = await db.upsertLead({
    name: "Sync User",
    email: `sync+${Date.now()}@example.com`,
  });

  await db.saveConversation({
    leadId: Number(lead.id),
    sessionId,
    transcript: [{ role: "user", content: "I want custom agents." }],
    summary: "Needs builder stack",
    projectSpecs: "Goal: Build custom agents",
  });

  const results = await sync.syncLead(Number(lead.id), sessionId);

  assert.equal(results[0].status, "success");
  assert.equal(results[1].status, "success");
  assert.equal(calls.length, 2);
});
