import crypto from "node:crypto";
import { getLatestConversationForLead, getLatestRecommendationBySession, getLeadById, getSyncEventsForLead, logSyncEvent } from "./db";
import type { LeadSyncResult } from "./types";

function payloadHash(payload: unknown) {
  return crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

export async function syncLead(leadId: number, sessionId: string): Promise<LeadSyncResult[]> {
  const lead = await getLeadById(leadId);
  const conversation = await getLatestConversationForLead(leadId);
  const recommendation = await getLatestRecommendationBySession(sessionId);

  if (!lead || !conversation || !recommendation) {
    throw new Error("Lead bundle is incomplete.");
  }

  const payload = {
    lead,
    conversation,
    recommendation,
  };

  const destinations = [
    { destination: "newsletter", url: process.env.NEWSLETTER_WEBHOOK_URL || "" },
    { destination: "prospecting", url: process.env.PROSPECTING_WEBHOOK_URL || "" },
  ];

  const results: LeadSyncResult[] = [];

  for (const target of destinations) {
    const hash = payloadHash({ destination: target.destination, payload });
    if (!target.url) {
      await logSyncEvent({
        leadId,
        destination: target.destination,
        payloadHash: hash,
        status: "skipped",
        lastError: "Destination not configured",
      });
      results.push({
        destination: target.destination,
        status: "skipped",
        message: "Destination not configured",
      });
      continue;
    }

    try {
      const response = await fetch(target.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const status = response.ok ? "success" : "failed";
      const message = response.ok ? "Synced successfully" : `Webhook returned ${response.status}`;

      await logSyncEvent({
        leadId,
        destination: target.destination,
        payloadHash: hash,
        status,
        lastError: response.ok ? null : message,
        responseCode: response.status,
      });

      results.push({
        destination: target.destination,
        status,
        message,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown sync error";
      await logSyncEvent({
        leadId,
        destination: target.destination,
        payloadHash: hash,
        status: "failed",
        lastError: message,
      });
      results.push({
        destination: target.destination,
        status: "failed",
        message,
      });
    }
  }

  return results;
}

export async function getLeadSyncSummary(leadId: number) {
  return getSyncEventsForLead(leadId);
}

