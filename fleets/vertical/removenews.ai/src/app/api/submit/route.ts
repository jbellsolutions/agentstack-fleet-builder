import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { scrapeEditorContacts } from "@/lib/apify";
import { generateRemovalLetter } from "@/lib/anthropic";
import { triggerScrapeWorkflow } from "@/lib/n8n";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  // 5 submissions per minute per IP
  const limited = rateLimit(req, { maxRequests: 5, windowMs: 60_000 });
  if (limited) return limited;

  try {
    const body = await req.json();
    const { articleUrl, reasons, contextAnswers } = body as {
      articleUrl: string;
      reasons: string[];
      contextAnswers: Record<string, string>;
    };

    if (!articleUrl || !reasons?.length) {
      return NextResponse.json(
        { error: "articleUrl and reasons are required" },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(articleUrl);
    } catch {
      return NextResponse.json(
        { error: "Invalid article URL" },
        { status: 400 }
      );
    }

    // Sanitize: trim URL, limit reasons array size
    const sanitizedUrl = articleUrl.trim().slice(0, 2048);
    const sanitizedReasons = reasons.slice(0, 10);

    // Create submission record
    const submission = await prisma.submission.create({
      data: {
        article_url: sanitizedUrl,
        reasons: sanitizedReasons,
        context_answers: contextAnswers || {},
        generated_letter: "",
        scrape_status: "PENDING",
        letter_status: "PENDING",
      },
    });

    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL;

    if (n8nWebhookUrl) {
      // Async processing via n8n
      triggerScrapeWorkflow({
        submissionId: submission.id,
        articleUrl: sanitizedUrl,
      }).catch((err) =>
        console.error("[submit] n8n trigger failed:", err)
      );

      return NextResponse.json({
        submissionId: submission.id,
        status: "processing",
      });
    }

    // Synchronous fallback: scrape + generate letter
    try {
      // Run scrape and update in a single write
      const scrapeResult = await scrapeEditorContacts(sanitizedUrl);

      await prisma.submission.update({
        where: { id: submission.id },
        data: {
          scrape_status: "COMPLETE",
          scrape_data: scrapeResult.rawData as object,
          editor_contact: {
            name: scrapeResult.editorContact.name,
            title: scrapeResult.editorContact.title,
            email: scrapeResult.editorContact.email,
            found: scrapeResult.editorContact.found,
            publication: scrapeResult.publicationName,
          },
          editorial_desk_contact: {
            department: scrapeResult.editorialDesk.name || "Editorial Standards & Corrections",
            name: scrapeResult.editorialDesk.name,
            email: scrapeResult.editorialDesk.email,
            found: scrapeResult.editorialDesk.found,
          },
          letter_status: "GENERATING",
        },
      });

      const letterResult = await generateRemovalLetter({
        articleUrl: sanitizedUrl,
        publicationName: scrapeResult.publicationName,
        editorName: scrapeResult.editorContact.name || "Editor",
        reasons: sanitizedReasons,
        contextAnswers: contextAnswers || {},
        userName: "[Your Name]",
      });

      await prisma.submission.update({
        where: { id: submission.id },
        data: {
          generated_letter: letterResult.letter,
          letter_status: "COMPLETE",
        },
      });

      return NextResponse.json({
        submissionId: submission.id,
        status: "complete",
      });
    } catch (processingError) {
      console.error("[submit] Synchronous processing failed:", processingError);

      // Only update statuses that are still pending (don't overwrite COMPLETE scrape)
      const current = await prisma.submission.findUnique({
        where: { id: submission.id },
        select: { scrape_status: true, letter_status: true },
      });

      await prisma.submission.update({
        where: { id: submission.id },
        data: {
          scrape_status: current?.scrape_status === "COMPLETE" ? "COMPLETE" : "FAILED",
          letter_status: current?.letter_status === "COMPLETE" ? "COMPLETE" : "FAILED",
        },
      });

      return NextResponse.json({
        submissionId: submission.id,
        status: "failed",
        error: "Processing failed. Please try again.",
      });
    }
  } catch (error) {
    console.error("[submit] Request failed:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
