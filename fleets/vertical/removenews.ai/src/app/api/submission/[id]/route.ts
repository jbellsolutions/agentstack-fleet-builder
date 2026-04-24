import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const submission = await prisma.submission.findUnique({
      where: { id },
      include: {
        lead: true,
      },
    });

    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: submission.id,
      articleUrl: submission.article_url,
      reasons: submission.reasons,
      contextAnswers: submission.context_answers,
      generatedLetter: submission.generated_letter,
      editorContact: submission.editor_contact,
      editorialDeskContact: submission.editorial_desk_contact,
      scrapeStatus: submission.scrape_status,
      letterStatus: submission.letter_status,
      createdAt: submission.created_at,
      updatedAt: submission.updated_at,
      lead: submission.lead
        ? {
            id: submission.lead.id,
            name: submission.lead.name,
            email: submission.lead.email,
          }
        : null,
    });
  } catch (error) {
    console.error("[submission] Fetch failed:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
