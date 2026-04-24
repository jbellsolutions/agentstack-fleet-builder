const N8N_BASE_URL = process.env.N8N_BASE_URL || "https://n8n.removenews.ai";

const WEBHOOK_URLS = {
  SCRAPE: process.env.N8N_WEBHOOK_SCRAPE || `${N8N_BASE_URL}/webhook/scrape`,
  GENERATE_LETTER:
    process.env.N8N_WEBHOOK_GENERATE_LETTER ||
    `${N8N_BASE_URL}/webhook/generate-letter`,
  HUBSPOT_SYNC:
    process.env.N8N_WEBHOOK_HUBSPOT_SYNC ||
    `${N8N_BASE_URL}/webhook/hubspot-sync`,
  SLACK_ALERT:
    process.env.N8N_WEBHOOK_SLACK_ALERT ||
    `${N8N_BASE_URL}/webhook/slack-alert`,
  FOLLOWUP:
    process.env.N8N_WEBHOOK_FOLLOWUP || `${N8N_BASE_URL}/webhook/followup`,
} as const;

interface N8nResponse {
  success: boolean;
  data?: Record<string, unknown>;
  error?: string;
}

/**
 * Triggers an n8n workflow via webhook POST with retry logic.
 * Retries up to 3 times with exponential backoff (1s, 2s, 4s).
 */
export async function triggerN8nWorkflow(
  webhookUrl: string,
  payload: object,
  maxRetries = 3
): Promise<N8nResponse> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(
        `[n8n] Triggering webhook (attempt ${attempt}/${maxRetries}):`,
        webhookUrl
      );

      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.N8N_API_KEY && {
            Authorization: `Bearer ${process.env.N8N_API_KEY}`,
          }),
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`n8n webhook returned HTTP ${response.status}`);
      }

      const data = (await response.json()) as Record<string, unknown>;
      console.log(`[n8n] Webhook triggered successfully`);

      return { success: true, data };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(
        `[n8n] Attempt ${attempt}/${maxRetries} failed:`,
        lastError.message
      );

      if (attempt < maxRetries) {
        const delay = Math.pow(2, attempt - 1) * 1000; // 1s, 2s, 4s
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  console.error(`[n8n] All ${maxRetries} attempts failed`);
  return {
    success: false,
    error: lastError?.message || "Unknown error after retries",
  };
}

// ─── Specific workflow triggers ─────────────────────────────────────────────

export async function triggerScrapeWorkflow(payload: {
  submissionId: string;
  articleUrl: string;
}): Promise<N8nResponse> {
  return triggerN8nWorkflow(WEBHOOK_URLS.SCRAPE, {
    type: "SCRAPE",
    ...payload,
    timestamp: new Date().toISOString(),
  });
}

export async function triggerLetterGeneration(payload: {
  submissionId: string;
  articleUrl: string;
  publicationName: string;
  editorName: string;
  reasons: string[];
  contextAnswers: Record<string, string>;
  userName: string;
}): Promise<N8nResponse> {
  return triggerN8nWorkflow(WEBHOOK_URLS.GENERATE_LETTER, {
    type: "GENERATE_LETTER",
    ...payload,
    timestamp: new Date().toISOString(),
  });
}

export async function triggerHubSpotSync(payload: {
  leadId: string;
  email: string;
  name: string;
  source: string;
  articleUrl: string;
  optedIntoFollowup: boolean;
}): Promise<N8nResponse> {
  return triggerN8nWorkflow(WEBHOOK_URLS.HUBSPOT_SYNC, {
    type: "HUBSPOT_SYNC",
    ...payload,
    timestamp: new Date().toISOString(),
  });
}

export async function triggerSlackAlert(payload: {
  leadId: string;
  leadName: string;
  leadEmail: string;
  articleUrl: string;
  submissionId: string;
  letterGenerated: boolean;
  editorContactFound: boolean;
}): Promise<N8nResponse> {
  return triggerN8nWorkflow(WEBHOOK_URLS.SLACK_ALERT, {
    type: "SLACK_ALERT",
    ...payload,
    timestamp: new Date().toISOString(),
  });
}

export async function triggerFollowUp(payload: {
  leadId: string;
  submissionId: string;
  email: string;
  name: string;
  articleUrl: string;
}): Promise<N8nResponse> {
  return triggerN8nWorkflow(WEBHOOK_URLS.FOLLOWUP, {
    type: "FOLLOWUP",
    ...payload,
    timestamp: new Date().toISOString(),
  });
}
