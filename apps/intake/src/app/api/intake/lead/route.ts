import { NextRequest, NextResponse } from "next/server";
import {
  getLatestRecommendationBySession,
  getSession,
  saveConsent,
  saveConversation,
  upsertLead,
} from "@/lib/db";
import { syncLead } from "@/lib/sync";
import type { IntakeMessage } from "@/lib/types";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const sessionId = body.sessionId as string | undefined;
  const name = body.name as string | undefined;
  const email = body.email as string | undefined;
  const optedIn = Boolean(body.optedIn);
  const consentTextVersion = (body.consentTextVersion as string | undefined) || "v1-single-opt-in";

  if (!sessionId || !name || !email) {
    return NextResponse.json(
      { error: "sessionId, name, and email are required" },
      { status: 400 }
    );
  }

  const session = await getSession(sessionId);
  const recommendation = await getLatestRecommendationBySession(sessionId);

  if (!session || !recommendation) {
    return NextResponse.json(
      { error: "Session or recommendation not found" },
      { status: 404 }
    );
  }

  const lead = await upsertLead({ name, email });
  await saveConversation({
    leadId: Number(lead.id),
    sessionId,
    transcript: JSON.parse(String(session.transcript_json || "[]")) as IntakeMessage[],
    summary: String(recommendation.summary),
    projectSpecs: String(recommendation.project_specs),
  });
  await saveConsent({
    leadId: Number(lead.id),
    optedIn,
    consentTextVersion,
  });

  const syncResults = optedIn ? await syncLead(Number(lead.id), sessionId) : [];

  return NextResponse.json({
    leadId: Number(lead.id),
    message: "Your plan is saved. If webhooks are configured, the lead has also been synced outward.",
    syncResults,
  });
}

