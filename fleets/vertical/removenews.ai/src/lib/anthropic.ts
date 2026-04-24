import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface GenerateRemovalLetterParams {
  articleUrl: string;
  publicationName: string;
  editorName: string;
  reasons: string[];
  contextAnswers: Record<string, string>;
  userName: string;
}

interface GenerateRemovalLetterResult {
  letter: string;
  subject: string;
}

export async function generateRemovalLetter(
  params: GenerateRemovalLetterParams
): Promise<GenerateRemovalLetterResult> {
  const {
    articleUrl,
    publicationName,
    editorName,
    reasons,
    contextAnswers,
    userName,
  } = params;

  const reasonsList = reasons.map((r) => `- ${r}`).join("\n");

  const contextEntries = Object.entries(contextAnswers)
    .map(([question, answer]) => `Q: ${question}\nA: ${answer}`)
    .join("\n\n");

  const systemPrompt = `You are a professional letter writer specializing in content removal requests. You write polite, professional, and legally-aware (but not threatening) letters requesting the removal or correction of online articles. Letters must be under 300 words, clear, and respectful.`;

  const userPrompt = `Write a professional article removal request letter with the following details:

Recipient: ${editorName} at ${publicationName}
Article URL: ${articleUrl}

Reasons for removal request:
${reasonsList}

Additional context from the requester:
${contextEntries}

Requester name: ${userName}

Guidelines:
- Be professional and polite, not threatening or aggressive
- Reference specific reasons provided without embellishing
- Cite relevant concepts like accuracy, fairness, and right to correction where appropriate
- Keep the letter under 300 words
- Do NOT include a subject line in the letter body
- End the letter with exactly:

Thank you for your time and consideration.

Sincerely,
${userName}
[Your Contact Information]

Also generate a concise, professional email subject line for this letter.

Respond in this exact JSON format:
{
  "letter": "the full letter text",
  "subject": "the email subject line"
}`;

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [{ role: "user", content: userPrompt }],
      system: systemPrompt,
    });

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text response received from Claude");
    }

    const rawText = textBlock.text.trim();

    // Extract JSON from the response (handle markdown code blocks)
    let jsonString = rawText;
    const jsonMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonString = jsonMatch[1].trim();
    }

    let parsed: GenerateRemovalLetterResult;
    try {
      parsed = JSON.parse(jsonString) as GenerateRemovalLetterResult;
    } catch {
      // Claude sometimes returns the letter as plain text without JSON wrapping
      // Treat the entire response as the letter
      console.warn("[anthropic] Response was not valid JSON, using as plain text letter");
      parsed = {
        letter: rawText.replace(/^Subject:.*\n/i, "").trim(),
        subject: `Content Removal Request — ${publicationName}`,
      };
    }

    if (!parsed.letter) {
      throw new Error("Invalid response structure from Claude — empty letter");
    }

    // Ensure subject has a fallback
    if (!parsed.subject) {
      parsed.subject = `Content Removal Request — ${publicationName}`;
    }

    return parsed;
  } catch (error) {
    console.error("[anthropic] Failed to generate removal letter:", error);
    throw new Error(
      `Letter generation failed: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
