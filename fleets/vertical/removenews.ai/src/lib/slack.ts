interface LeadInfo {
  name: string;
  email: string;
}

interface SubmissionInfo {
  id: string;
  article_url: string;
  generated_letter: string;
  editor_contact: { name: string; title: string; email: string; found?: boolean };
  editorial_desk_contact: { name: string; email: string; found?: boolean };
  letter_status: string;
}

/**
 * Sends a formatted Slack alert via incoming webhook.
 * Uses Slack Block Kit for rich formatting.
 */
export async function sendSlackAlert(
  lead: LeadInfo,
  submission: SubmissionInfo
): Promise<void> {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) {
    console.warn("[slack] SLACK_WEBHOOK_URL not set, skipping alert");
    return;
  }

  const editorFound = submission.editor_contact?.found ?? !!submission.editor_contact?.email;
  const deskFound = submission.editorial_desk_contact?.found ?? !!submission.editorial_desk_contact?.email;
  const letterGenerated = submission.letter_status === "COMPLETE" && !!submission.generated_letter;

  const blocks = [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: "New Article Removal Request",
        emoji: true,
      },
    },
    {
      type: "section",
      fields: [
        {
          type: "mrkdwn",
          text: `*Lead Name:*\n${lead.name}`,
        },
        {
          type: "mrkdwn",
          text: `*Lead Email:*\n${lead.email}`,
        },
      ],
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Article URL:*\n<${submission.article_url}|${submission.article_url}>`,
      },
    },
    {
      type: "section",
      fields: [
        {
          type: "mrkdwn",
          text: `*Letter Generated:*\n${letterGenerated ? "Yes" : "No"}`,
        },
        {
          type: "mrkdwn",
          text: `*Editor Contact Found:*\n${editorFound ? "Yes" : "No"}`,
        },
      ],
    },
    ...(editorFound
      ? [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: `*Editor:* ${submission.editor_contact.name} (${submission.editor_contact.title}) - ${submission.editor_contact.email}`,
            },
          },
        ]
      : []),
    ...(deskFound
      ? [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text: `*Editorial Desk:* ${submission.editorial_desk_contact.name} - ${submission.editorial_desk_contact.email}`,
            },
          },
        ]
      : []),
    {
      type: "context",
      elements: [
        {
          type: "mrkdwn",
          text: `Submission ID: ${submission.id}`,
        },
      ],
    },
    {
      type: "divider",
    },
  ];

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blocks }),
    });

    if (!response.ok) {
      throw new Error(`Slack webhook returned HTTP ${response.status}`);
    }

    console.log("[slack] Alert sent successfully");
  } catch (error) {
    console.error("[slack] Failed to send alert:", error);
    throw error;
  }
}
