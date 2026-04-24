const HUBSPOT_API_BASE = "https://api.hubapi.com";

function getHeaders(): HeadersInit {
  const apiKey = process.env.HUBSPOT_ACCESS_TOKEN;
  if (!apiKey) {
    console.warn("[hubspot] HUBSPOT_ACCESS_TOKEN not set, skipping");
    return {};
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
  };
}

function isConfigured(): boolean {
  return !!process.env.HUBSPOT_ACCESS_TOKEN;
}

interface LeadData {
  id: string;
  name: string;
  email: string;
  source: string;
  opted_into_followup: boolean;
}

interface SubmissionData {
  id: string;
  article_url: string;
  generated_letter: string;
}

interface HubSpotContactResult {
  contactId: string;
  isNew: boolean;
}

/**
 * Creates or updates a HubSpot contact from lead data.
 * First searches by email; creates if not found, updates if existing.
 */
export async function createOrUpdateContact(
  lead: LeadData
): Promise<HubSpotContactResult> {
  if (!isConfigured()) {
    return { contactId: "", isNew: false };
  }

  try {
    // Search for existing contact by email
    const searchResponse = await fetch(
      `${HUBSPOT_API_BASE}/crm/v3/objects/contacts/search`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          filterGroups: [
            {
              filters: [
                {
                  propertyName: "email",
                  operator: "EQ",
                  value: lead.email,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!searchResponse.ok) {
      throw new Error(`HubSpot search failed: HTTP ${searchResponse.status}`);
    }

    const searchData = (await searchResponse.json()) as {
      total: number;
      results: Array<{ id: string }>;
    };

    const nameParts = lead.name.split(" ");
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    const contactProperties = {
      email: lead.email,
      firstname: firstName,
      lastname: lastName,
      source: lead.source || "removenews",
      opted_into_followup: String(lead.opted_into_followup),
      removenews_lead_id: lead.id,
    };

    if (searchData.total > 0) {
      // Update existing contact
      const contactId = searchData.results[0].id;
      const updateResponse = await fetch(
        `${HUBSPOT_API_BASE}/crm/v3/objects/contacts/${contactId}`,
        {
          method: "PATCH",
          headers: getHeaders(),
          body: JSON.stringify({ properties: contactProperties }),
        }
      );

      if (!updateResponse.ok) {
        throw new Error(
          `HubSpot contact update failed: HTTP ${updateResponse.status}`
        );
      }

      console.log(`[hubspot] Updated existing contact: ${contactId}`);
      return { contactId, isNew: false };
    }

    // Create new contact
    const createResponse = await fetch(
      `${HUBSPOT_API_BASE}/crm/v3/objects/contacts`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ properties: contactProperties }),
      }
    );

    if (!createResponse.ok) {
      const errorBody = await createResponse.text();
      throw new Error(
        `HubSpot contact creation failed: HTTP ${createResponse.status} - ${errorBody}`
      );
    }

    const createData = (await createResponse.json()) as { id: string };
    console.log(`[hubspot] Created new contact: ${createData.id}`);
    return { contactId: createData.id, isNew: true };
  } catch (error) {
    console.error("[hubspot] createOrUpdateContact failed:", error);
    throw error;
  }
}

/**
 * Creates a HubSpot deal associated with a contact for the article removal request.
 */
export async function createDeal(
  lead: LeadData,
  submission: SubmissionData
): Promise<{ dealId: string }> {
  if (!isConfigured()) {
    return { dealId: "" };
  }

  const pipelineId = process.env.HUBSPOT_PIPELINE_ID || "default";
  const stageId = process.env.HUBSPOT_STAGE_ID || "1";

  try {
    // First ensure the contact exists
    const { contactId } = await createOrUpdateContact(lead);

    // Create the deal
    const dealResponse = await fetch(
      `${HUBSPOT_API_BASE}/crm/v3/objects/deals`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          properties: {
            dealname: `Article Removal - ${lead.name}`,
            pipeline: pipelineId,
            dealstage: stageId,
            article_url: submission.article_url,
            removenews_submission_id: submission.id,
            description: `Article removal request for: ${submission.article_url}`,
          },
        }),
      }
    );

    if (!dealResponse.ok) {
      const errorBody = await dealResponse.text();
      throw new Error(
        `HubSpot deal creation failed: HTTP ${dealResponse.status} - ${errorBody}`
      );
    }

    const dealData = (await dealResponse.json()) as { id: string };

    // Associate the deal with the contact
    await fetch(
      `${HUBSPOT_API_BASE}/crm/v3/objects/deals/${dealData.id}/associations/contacts/${contactId}/deal_to_contact`,
      {
        method: "PUT",
        headers: getHeaders(),
      }
    );

    console.log(
      `[hubspot] Created deal ${dealData.id} associated with contact ${contactId}`
    );
    return { dealId: dealData.id };
  } catch (error) {
    console.error("[hubspot] createDeal failed:", error);
    throw error;
  }
}
