import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createOrUpdateContact } from "@/lib/hubspot";
import { sendSlackAlert } from "@/lib/slack";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  // 10 unlocks per minute per IP
  const limited = rateLimit(req, { maxRequests: 10, windowMs: 60_000 });
  if (limited) return limited;

  try {
    const body = await req.json();
    const { submissionId, name, email, optedIntoFollowup } = body as {
      submissionId: string;
      name: string;
      email: string;
      optedIntoFollowup: boolean;
    };

    if (!submissionId || !name || !email) {
      return NextResponse.json(
        { error: "submissionId, name, and email are required" },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    // Verify submission exists and check if already unlocked
    const existingSubmission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: { lead: true },
    });

    if (!existingSubmission) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      );
    }

    // If already unlocked, return existing data without creating duplicate lead
    if (existingSubmission.lead) {
      return NextResponse.json({
        success: true,
        letter: existingSubmission.generated_letter,
        editorContact: existingSubmission.editor_contact,
        editorialDesk: existingSubmission.editorial_desk_contact,
        articleUrl: existingSubmission.article_url,
      });
    }

    // Find or create lead (dedup by email)
    let lead = await prisma.lead.findFirst({
      where: { email: email.toLowerCase().trim() },
    });

    if (!lead) {
      lead = await prisma.lead.create({
        data: {
          name,
          email: email.toLowerCase().trim(),
          source: "removenews",
          opted_into_followup: optedIntoFollowup ?? false,
        },
      });
    }

    // Link lead to submission
    const submission = await prisma.submission.update({
      where: { id: submissionId },
      data: { lead_id: lead.id },
    });

    // Trigger HubSpot contact creation (async, don't block)
    createOrUpdateContact({
      id: lead.id,
      name: lead.name,
      email: lead.email,
      source: lead.source,
      opted_into_followup: lead.opted_into_followup,
    }).catch((err) =>
      console.error("[unlock] HubSpot sync failed:", err)
    );

    // Trigger Slack alert (async, don't block)
    const editorContact = submission.editor_contact as {
      name: string;
      title: string;
      email: string;
      found?: boolean;
    } | null;
    const editorialDesk = submission.editorial_desk_contact as {
      name: string;
      email: string;
      found?: boolean;
    } | null;

    sendSlackAlert(
      { name: lead.name, email: lead.email },
      {
        id: submission.id,
        article_url: submission.article_url,
        generated_letter: submission.generated_letter,
        editor_contact: editorContact || {
          name: "",
          title: "",
          email: "",
        },
        editorial_desk_contact: editorialDesk || {
          name: "",
          email: "",
        },
        letter_status: submission.letter_status,
      }
    ).catch((err) =>
      console.error("[unlock] Slack alert failed:", err)
    );

    return NextResponse.json({
      success: true,
      letter: submission.generated_letter,
      editorContact: submission.editor_contact,
      editorialDesk: submission.editorial_desk_contact,
      articleUrl: submission.article_url,
    });
  } catch (error) {
    console.error("[unlock] Request failed:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
