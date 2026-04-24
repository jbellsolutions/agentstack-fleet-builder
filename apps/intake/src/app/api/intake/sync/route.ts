import { NextRequest, NextResponse } from "next/server";
import { syncLead } from "@/lib/sync";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const leadId = Number(body.leadId);
  const sessionId = body.sessionId as string | undefined;

  if (!leadId || !sessionId) {
    return NextResponse.json({ error: "leadId and sessionId are required" }, { status: 400 });
  }

  const syncResults = await syncLead(leadId, sessionId);
  return NextResponse.json({ syncResults });
}

