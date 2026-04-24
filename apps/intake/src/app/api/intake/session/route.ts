import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { createSession } from "@/lib/db";
import { INTAKE_QUESTIONS } from "@/lib/intake-flow";

export async function POST() {
  const sessionId = crypto.randomUUID();
  await createSession(sessionId);

  return NextResponse.json({
    sessionId,
    openingQuestion: INTAKE_QUESTIONS[0].prompt,
  });
}

