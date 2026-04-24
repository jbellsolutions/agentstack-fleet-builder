import { NextRequest, NextResponse } from "next/server";
import { recommendFleet } from "@/lib/recommender";
import { saveRecommendation, updateSessionData } from "@/lib/db";
import type { IntakeMessage } from "@/lib/types";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const sessionId = body.sessionId as string | undefined;
  const transcript = (body.transcript || []) as IntakeMessage[];
  const answers = (body.answers || {}) as Record<string, string>;

  if (!sessionId) {
    return NextResponse.json({ error: "sessionId is required" }, { status: 400 });
  }

  const recommendation = recommendFleet({ transcript, answers });
  await updateSessionData(sessionId, answers, transcript);
  await saveRecommendation({
    sessionId,
    primaryFleet: recommendation.primaryFleet.id,
    secondaryFleet: recommendation.secondaryFleet?.id || null,
    summary: recommendation.summary,
    projectSpecs: recommendation.projectSpecs,
    planMarkdown: recommendation.planMarkdown,
  });

  return NextResponse.json(recommendation);
}

