import { createClient } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";
import type { IntakeMessage } from "./types";

let db: ReturnType<typeof createClient>;
let initialized = false;

function getDb() {
  if (!db) {
    const url = process.env.TURSO_DATABASE_URL || "file:data/agentstack-fleet-builder.db";

    if (url.startsWith("file:")) {
      const filePath = url.slice("file:".length);
      if (filePath && filePath !== ":memory:") {
        const resolved = path.isAbsolute(filePath)
          ? filePath
          : path.join(/* turbopackIgnore: true */ process.cwd(), filePath);
        fs.mkdirSync(path.dirname(resolved), { recursive: true });
      }
    }

    db = createClient({
      url,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return db;
}

async function ensureTables() {
  if (initialized) {
    return;
  }

  await getDb().batch([
    `CREATE TABLE IF NOT EXISTS intake_sessions (
      id TEXT PRIMARY KEY,
      source TEXT DEFAULT 'web',
      status TEXT DEFAULT 'active',
      answers_json TEXT DEFAULT '{}',
      transcript_json TEXT DEFAULT '[]',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS lead_recommendations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      primary_fleet TEXT NOT NULL,
      secondary_fleet TEXT,
      summary TEXT NOT NULL,
      project_specs TEXT NOT NULL,
      plan_markdown TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      source TEXT DEFAULT 'agentstack-fleet-builder',
      status TEXT DEFAULT 'new',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS lead_conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      session_id TEXT NOT NULL,
      transcript_json TEXT NOT NULL,
      summary TEXT NOT NULL,
      project_specs TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS lead_consents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      opted_in INTEGER NOT NULL,
      consent_text_version TEXT NOT NULL,
      captured_at TEXT DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS lead_sync_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lead_id INTEGER NOT NULL,
      destination TEXT NOT NULL,
      payload_hash TEXT NOT NULL,
      status TEXT NOT NULL,
      last_error TEXT,
      response_code INTEGER,
      synced_at TEXT DEFAULT (datetime('now'))
    )`,
  ]);

  initialized = true;
}

export async function createSession(id: string, source = "web") {
  await ensureTables();
  await getDb().execute({
    sql: "INSERT INTO intake_sessions (id, source) VALUES (?, ?)",
    args: [id, source],
  });
}

export async function updateSessionData(id: string, answers: Record<string, string>, transcript: IntakeMessage[]) {
  await ensureTables();
  await getDb().execute({
    sql: "UPDATE intake_sessions SET answers_json = ?, transcript_json = ?, updated_at = datetime('now') WHERE id = ?",
    args: [JSON.stringify(answers), JSON.stringify(transcript), id],
  });
}

export async function getSession(id: string) {
  await ensureTables();
  const result = await getDb().execute({
    sql: "SELECT * FROM intake_sessions WHERE id = ?",
    args: [id],
  });
  return result.rows[0] || null;
}

export async function saveRecommendation(input: {
  sessionId: string;
  primaryFleet: string;
  secondaryFleet: string | null;
  summary: string;
  projectSpecs: string;
  planMarkdown: string;
}) {
  await ensureTables();
  await getDb().execute({
    sql: `INSERT INTO lead_recommendations
      (session_id, primary_fleet, secondary_fleet, summary, project_specs, plan_markdown)
      VALUES (?, ?, ?, ?, ?, ?)`,
    args: [
      input.sessionId,
      input.primaryFleet,
      input.secondaryFleet,
      input.summary,
      input.projectSpecs,
      input.planMarkdown,
    ],
  });
}

export async function getLatestRecommendationBySession(sessionId: string) {
  await ensureTables();
  const result = await getDb().execute({
    sql: "SELECT * FROM lead_recommendations WHERE session_id = ? ORDER BY id DESC LIMIT 1",
    args: [sessionId],
  });
  return result.rows[0] || null;
}

export async function upsertLead(input: { name: string; email: string; source?: string }) {
  await ensureTables();
  await getDb().execute({
    sql: `INSERT INTO leads (name, email, source)
      VALUES (?, ?, ?)
      ON CONFLICT(email) DO UPDATE SET
        name = excluded.name,
        source = excluded.source,
        updated_at = datetime('now')`,
    args: [input.name, input.email.toLowerCase(), input.source || "agentstack-fleet-builder"],
  });

  const result = await getDb().execute({
    sql: "SELECT * FROM leads WHERE email = ?",
    args: [input.email.toLowerCase()],
  });
  return result.rows[0];
}

export async function getLeadByEmail(email: string) {
  await ensureTables();
  const result = await getDb().execute({
    sql: "SELECT * FROM leads WHERE email = ?",
    args: [email.toLowerCase()],
  });
  return result.rows[0] || null;
}

export async function getLeadById(leadId: number) {
  await ensureTables();
  const result = await getDb().execute({
    sql: "SELECT * FROM leads WHERE id = ?",
    args: [leadId],
  });
  return result.rows[0] || null;
}

export async function saveConversation(input: {
  leadId: number;
  sessionId: string;
  transcript: IntakeMessage[];
  summary: string;
  projectSpecs: string;
}) {
  await ensureTables();
  await getDb().execute({
    sql: `INSERT INTO lead_conversations (lead_id, session_id, transcript_json, summary, project_specs)
      VALUES (?, ?, ?, ?, ?)`,
    args: [
      input.leadId,
      input.sessionId,
      JSON.stringify(input.transcript),
      input.summary,
      input.projectSpecs,
    ],
  });
}

export async function getLatestConversationForLead(leadId: number) {
  await ensureTables();
  const result = await getDb().execute({
    sql: "SELECT * FROM lead_conversations WHERE lead_id = ? ORDER BY id DESC LIMIT 1",
    args: [leadId],
  });
  return result.rows[0] || null;
}

export async function saveConsent(input: {
  leadId: number;
  optedIn: boolean;
  consentTextVersion: string;
}) {
  await ensureTables();
  await getDb().execute({
    sql: "INSERT INTO lead_consents (lead_id, opted_in, consent_text_version) VALUES (?, ?, ?)",
    args: [input.leadId, input.optedIn ? 1 : 0, input.consentTextVersion],
  });
}

export async function logSyncEvent(input: {
  leadId: number;
  destination: string;
  payloadHash: string;
  status: string;
  lastError?: string | null;
  responseCode?: number | null;
}) {
  await ensureTables();
  await getDb().execute({
    sql: `INSERT INTO lead_sync_events
      (lead_id, destination, payload_hash, status, last_error, response_code)
      VALUES (?, ?, ?, ?, ?, ?)`,
    args: [
      input.leadId,
      input.destination,
      input.payloadHash,
      input.status,
      input.lastError || null,
      input.responseCode || null,
    ],
  });
}

export async function getSyncEventsForLead(leadId: number) {
  await ensureTables();
  const result = await getDb().execute({
    sql: "SELECT * FROM lead_sync_events WHERE lead_id = ? ORDER BY id ASC",
    args: [leadId],
  });
  return result.rows;
}
