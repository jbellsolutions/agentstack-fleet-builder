import { ApifyClient } from "apify-client";

const apifyClient = new ApifyClient({
  token: (process.env.APIFY_TOKEN || process.env.APIFY_API_TOKEN || "").trim(),
});

interface EditorContact {
  name: string;
  title: string;
  email: string;
  found: boolean;
}

interface EditorialDesk {
  name: string;
  email: string;
  found: boolean;
}

interface ScrapeResult {
  articleTitle: string;
  authorName: string;
  publicationName: string;
  editorContact: EditorContact;
  editorialDesk: EditorialDesk;
  rawData: Record<string, unknown>;
}

/**
 * Scrapes editor contact information for a given article URL.
 * Uses the apify/web-scraper actor to extract article metadata and
 * then attempts to find editor/editorial desk contacts from related pages.
 */
export async function scrapeEditorContacts(
  articleUrl: string
): Promise<ScrapeResult> {
  const url = new URL(articleUrl);
  const baseUrl = `${url.protocol}//${url.hostname}`;

  // Pages to check for editor contact info
  const contactPages = [
    articleUrl,
    `${baseUrl}/contact`,
    `${baseUrl}/about`,
    `${baseUrl}/staff`,
    `${baseUrl}/corrections`,
    `${baseUrl}/contact-us`,
  ];

  const token = (process.env.APIFY_TOKEN || process.env.APIFY_API_TOKEN || "").trim();
  if (!token) {
    console.error("[apify] No APIFY_TOKEN found in environment variables");
    return fallbackScrape(articleUrl);
  }

  try {
    console.log(`[apify] Starting scrape for ${articleUrl} with ${contactPages.length} pages`);
    const run = await apifyClient.actor("apify/web-scraper").call({
      startUrls: contactPages.map((u) => ({ url: u })),
      maxCrawlDepth: 0,
      maxPagesPerCrawl: contactPages.length,
      pageFunction: `async function pageFunction(context) {
        const { request, log, jQuery: $ } = context;

        const result = {
          url: request.url,
          title: $('title').text().trim(),
          metaAuthor: $('meta[name="author"]').attr('content') || '',
          metaPublisher: $('meta[property="og:site_name"]').attr('content') || '',
          metaTitle: $('meta[property="og:title"]').attr('content') || '',
          emails: [],
          mailtoLinks: [],
          contactNames: [],
        };

        // Extract all mailto: links
        $('a[href^="mailto:"]').each(function() {
          const email = $(this).attr('href').replace('mailto:', '').split('?')[0].trim();
          const name = $(this).text().trim();
          if (email) {
            result.mailtoLinks.push({ email, name });
          }
        });

        // Regex scan for email patterns in the page text
        const bodyText = $('body').text();
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}/g;
        const foundEmails = bodyText.match(emailRegex) || [];
        result.emails = [...new Set(foundEmails)];

        // Look for editorial-related text near emails
        const editorialPatterns = /editor|editorial|corrections|newsroom/i;
        $('p, li, div, span, td').each(function() {
          const text = $(this).text();
          if (editorialPatterns.test(text)) {
            const localEmails = text.match(emailRegex) || [];
            localEmails.forEach(email => {
              const nameMatch = text.match(/([A-Z][a-z]+ [A-Z][a-z]+)/);
              result.contactNames.push({
                email,
                name: nameMatch ? nameMatch[1] : '',
                context: text.substring(0, 200),
              });
            });
          }
        });

        return result;
      }`,
    });

    console.log(`[apify] Scrape run completed, status: ${run.status}`);

    const { items } = await apifyClient
      .dataset(run.defaultDatasetId)
      .listItems();

    console.log(`[apify] Got ${items.length} items from scrape`);
    for (const item of items) {
      const i = item as Record<string, unknown>;
      console.log(`[apify] Page: ${i.url} | emails: ${(i.emails as string[])?.length || 0} | mailtos: ${(i.mailtoLinks as unknown[])?.length || 0} | contacts: ${(i.contactNames as unknown[])?.length || 0}`);
    }

    // Process scraped data to extract structured contacts
    const articlePage = items.find(
      (item) => (item.url as string) === articleUrl
    );
    const allItems = items as Array<Record<string, unknown>>;

    // Extract article metadata
    const articleTitle =
      (articlePage?.metaTitle as string) ||
      (articlePage?.title as string) ||
      "";
    const authorName = (articlePage?.metaAuthor as string) || "";
    const publicationName = (articlePage?.metaPublisher as string) || url.hostname;

    // Find editor contact from all scraped pages
    const editorContact = findEditorContact(allItems);
    const editorialDesk = findEditorialDesk(allItems);

    console.log(`[apify] Editor contact found: ${editorContact.found} | ${editorContact.name} <${editorContact.email}>`);
    console.log(`[apify] Editorial desk found: ${editorialDesk.found} | ${editorialDesk.name} <${editorialDesk.email}>`);

    // If Apify scrape ran but found no contacts, try the well-known editorial emails
    if (!editorContact.found || !editorialDesk.found) {
      const knownContacts = getKnownEditorialContacts(url.hostname);
      if (!editorContact.found && knownContacts.editor) {
        editorContact.name = knownContacts.editor.name;
        editorContact.title = knownContacts.editor.title;
        editorContact.email = knownContacts.editor.email;
        editorContact.found = true;
        console.log(`[apify] Using known editor contact for ${url.hostname}`);
      }
      if (!editorialDesk.found && knownContacts.desk) {
        editorialDesk.name = knownContacts.desk.name;
        editorialDesk.email = knownContacts.desk.email;
        editorialDesk.found = true;
        console.log(`[apify] Using known desk contact for ${url.hostname}`);
      }
    }

    // Last resort: generate best-guess email patterns from the domain
    if (!editorContact.found || !editorialDesk.found) {
      const guessContacts = generateGuessContacts(url.hostname);
      if (!editorContact.found && guessContacts.editor) {
        editorContact.name = guessContacts.editor.name;
        editorContact.title = guessContacts.editor.title;
        editorContact.email = guessContacts.editor.email;
        editorContact.found = true;
        console.log(`[apify] Using guessed editor contact for ${url.hostname}`);
      }
      if (!editorialDesk.found && guessContacts.desk) {
        editorialDesk.name = guessContacts.desk.name;
        editorialDesk.email = guessContacts.desk.email;
        editorialDesk.found = true;
        console.log(`[apify] Using guessed desk contact for ${url.hostname}`);
      }
    }

    return {
      articleTitle,
      authorName,
      publicationName,
      editorContact,
      editorialDesk,
      rawData: { items: allItems },
    };
  } catch (error) {
    console.error("[apify] Scrape failed, attempting basic fallback:", error);
    return fallbackScrape(articleUrl);
  }
}

/**
 * Search through scraped data for an editor-type contact.
 */
function findEditorContact(
  items: Array<Record<string, unknown>>
): EditorContact {
  const editorPatterns = [
    /editor[-\s]?in[-\s]?chief/i,
    /managing\s+editor/i,
    /senior\s+editor/i,
    /editor/i,
  ];

  const editorEmailPatterns = [/^editor@/i, /^editorial@/i, /^editors@/i];

  for (const item of items) {
    const contactNames = (item.contactNames as Array<{
      email: string;
      name: string;
      context: string;
    }>) || [];
    const mailtoLinks = (item.mailtoLinks as Array<{
      email: string;
      name: string;
    }>) || [];

    // Check contact names with editorial context
    for (const contact of contactNames) {
      for (const pattern of editorPatterns) {
        if (pattern.test(contact.context)) {
          const titleMatch = contact.context.match(
            /(?:editor[-\s]?in[-\s]?chief|managing\s+editor|senior\s+editor|editor)/i
          );
          return {
            name: contact.name || "Editor",
            title: titleMatch ? titleMatch[0] : "Editor",
            email: contact.email,
            found: true,
          };
        }
      }
    }

    // Check mailto links for editor patterns
    for (const link of mailtoLinks) {
      for (const pattern of editorEmailPatterns) {
        if (pattern.test(link.email)) {
          return {
            name: link.name || "Editor",
            title: "Editor",
            email: link.email,
            found: true,
          };
        }
      }
    }
  }

  return { name: "", title: "", email: "", found: false };
}

/**
 * Search through scraped data for an editorial desk contact.
 */
function findEditorialDesk(
  items: Array<Record<string, unknown>>
): EditorialDesk {
  const deskEmailPatterns = [
    /^corrections@/i,
    /^newsroom@/i,
    /^editorial@/i,
    /^news@/i,
    /^letters@/i,
  ];

  for (const item of items) {
    const emails = (item.emails as string[]) || [];
    const mailtoLinks = (item.mailtoLinks as Array<{
      email: string;
      name: string;
    }>) || [];

    for (const email of emails) {
      for (const pattern of deskEmailPatterns) {
        if (pattern.test(email)) {
          return {
            name: "Editorial Desk",
            email,
            found: true,
          };
        }
      }
    }

    for (const link of mailtoLinks) {
      for (const pattern of deskEmailPatterns) {
        if (pattern.test(link.email)) {
          return {
            name: link.name || "Editorial Desk",
            email: link.email,
            found: true,
          };
        }
      }
    }
  }

  return { name: "", email: "", found: false };
}

/**
 * Known editorial contacts for major news organizations.
 * These are publicly available contact addresses from their websites.
 * Used as a fallback when scraping doesn't find contacts.
 */
interface KnownContacts {
  editor?: { name: string; title: string; email: string };
  desk?: { name: string; email: string };
}

function getKnownEditorialContacts(hostname: string): KnownContacts {
  // Normalize hostname (strip www.)
  const domain = hostname.replace(/^www\./, "").toLowerCase();

  const knownContacts: Record<string, KnownContacts> = {
    "bbc.com": {
      desk: { name: "BBC Complaints", email: "complaints@bbc.co.uk" },
    },
    "bbc.co.uk": {
      desk: { name: "BBC Complaints", email: "complaints@bbc.co.uk" },
    },
    "washingtonpost.com": {
      editor: { name: "Corrections Desk", title: "Corrections Editor", email: "corrections@washpost.com" },
      desk: { name: "Reader Representative", email: "readers@washpost.com" },
    },
    "nytimes.com": {
      editor: { name: "Corrections Editor", title: "Corrections Editor", email: "nytnews@nytimes.com" },
      desk: { name: "Reader Center", email: "readers@nytimes.com" },
    },
    "cnn.com": {
      desk: { name: "CNN Feedback", email: "feedback@cnn.com" },
    },
    "reuters.com": {
      desk: { name: "Reuters Editorial", email: "editorial@reuters.com" },
    },
    "apnews.com": {
      desk: { name: "AP News Tips", email: "info@ap.org" },
    },
    "foxnews.com": {
      editor: { name: "Corrections Desk", title: "Managing Editor", email: "newsmanager@foxnews.com" },
      desk: { name: "Fox News Feedback", email: "comments@foxnews.com" },
    },
    "nbcnews.com": {
      desk: { name: "NBC News Tips", email: "tips@nbcuni.com" },
    },
    "usatoday.com": {
      editor: { name: "Accuracy & Ethics Editor", title: "Accuracy Editor", email: "accuracy@usatoday.com" },
    },
    "latimes.com": {
      editor: { name: "Readers' Representative", title: "Readers' Representative", email: "readers.rep@latimes.com" },
    },
    "chicagotribune.com": {
      desk: { name: "Editorial", email: "editorial@chicagotribune.com" },
    },
    "nypost.com": {
      desk: { name: "Editorial", email: "letters@nypost.com" },
    },
    "dailymail.co.uk": {
      editor: { name: "Corrections", title: "Managing Editor", email: "corrections@dailymail.co.uk" },
    },
    "theguardian.com": {
      editor: { name: "Corrections & Clarifications", title: "Readers' Editor", email: "corrections@theguardian.com" },
      desk: { name: "Editorial Complaints", email: "complaints@theguardian.com" },
    },
    "patch.com": {
      desk: { name: "Patch Editorial", email: "support@patch.com" },
    },
    "huffpost.com": {
      desk: { name: "HuffPost Tips", email: "tips@huffpost.com" },
    },
    "buzzfeednews.com": {
      desk: { name: "BuzzFeed News Tips", email: "tips@buzzfeed.com" },
    },
    "vice.com": {
      desk: { name: "VICE News Tips", email: "news@vice.com" },
    },
    "bloomberg.com": {
      desk: { name: "Bloomberg Editorial", email: "letters@bloomberg.net" },
    },
    "wsj.com": {
      editor: { name: "Corrections Desk", title: "Corrections Editor", email: "wsj.ltrs@wsj.com" },
    },
    "forbes.com": {
      editor: { name: "Corrections", title: "Managing Editor", email: "corrections@forbes.com" },
    },
    "businessinsider.com": {
      desk: { name: "BI Editorial", email: "corrections@businessinsider.com" },
    },
    "insider.com": {
      desk: { name: "Insider Editorial", email: "corrections@insider.com" },
    },
    "politico.com": {
      editor: { name: "Corrections", title: "Corrections Editor", email: "corrections@politico.com" },
    },
    "thehill.com": {
      desk: { name: "The Hill Editorial", email: "letters@thehill.com" },
    },
    "thedailybeast.com": {
      desk: { name: "Daily Beast Tips", email: "tips@thedailybeast.com" },
    },
  };

  // Exact match
  if (knownContacts[domain]) {
    return knownContacts[domain];
  }

  // Try matching without subdomains (e.g., news.bbc.co.uk → bbc.co.uk)
  const parts = domain.split(".");
  for (let i = 1; i < parts.length - 1; i++) {
    const parent = parts.slice(i).join(".");
    if (knownContacts[parent]) {
      return knownContacts[parent];
    }
  }

  return {};
}

/**
 * Generate a best-guess editorial email from the domain when no contacts found.
 * Most news sites use editor@, editorial@, corrections@, or news@ patterns.
 */
function generateGuessContacts(hostname: string): KnownContacts {
  const domain = hostname.replace(/^www\./, "").toLowerCase();

  return {
    editor: {
      name: "Editor",
      title: "Managing Editor",
      email: `editor@${domain}`,
    },
    desk: {
      name: "Editorial Standards & Corrections",
      email: `corrections@${domain}`,
    },
  };
}

/**
 * Fallback scrape using basic fetch + meta tag extraction when Apify fails.
 * Also attempts to find contacts from the known database and email pattern guessing.
 */
async function fallbackScrape(articleUrl: string): Promise<ScrapeResult> {
  const url = new URL(articleUrl);

  // Always try known contacts + guessed contacts as fallback
  const knownContacts = getKnownEditorialContacts(url.hostname);
  const guessContacts = generateGuessContacts(url.hostname);

  const editorContact: EditorContact = knownContacts.editor
    ? { ...knownContacts.editor, found: true }
    : guessContacts.editor
    ? { ...guessContacts.editor, found: true }
    : { name: "", title: "", email: "", found: false };

  const editorialDesk: EditorialDesk = knownContacts.desk
    ? { ...knownContacts.desk, found: true }
    : guessContacts.desk
    ? { ...guessContacts.desk, found: true }
    : { name: "", email: "", found: false };

  try {
    const response = await fetch(articleUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; RemoveNewsAI/1.0; +https://removenews.ai)",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();

    const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i);
    const authorMatch = html.match(
      /<meta\s+name=["']author["']\s+content=["']([^"']+)["']/i
    );
    const siteNameMatch = html.match(
      /<meta\s+property=["']og:site_name["']\s+content=["']([^"']+)["']/i
    );
    const ogTitleMatch = html.match(
      /<meta\s+property=["']og:title["']\s+content=["']([^"']+)["']/i
    );

    // Also try to find emails in the HTML
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const foundEmails = html.match(emailRegex) || [];
    const editorialEmail = foundEmails.find(
      (e) => /editor|editorial|corrections|newsroom|news@/i.test(e)
    );

    if (editorialEmail && !editorContact.found) {
      editorContact.name = "Editor";
      editorContact.title = "Editor";
      editorContact.email = editorialEmail;
      editorContact.found = true;
    }

    console.log(`[apify] Fallback scrape: title=${ogTitleMatch?.[1] || titleMatch?.[1] || "none"}, author=${authorMatch?.[1] || "none"}, editor=${editorContact.email || "none"}`);

    return {
      articleTitle: ogTitleMatch?.[1] || titleMatch?.[1] || "",
      authorName: authorMatch?.[1] || "",
      publicationName: siteNameMatch?.[1] || url.hostname,
      editorContact,
      editorialDesk,
      rawData: { fallback: true, foundEmails: foundEmails.slice(0, 10) },
    };
  } catch (fallbackError) {
    console.error("[apify] Fallback scrape also failed:", fallbackError);
    return {
      articleTitle: "",
      authorName: "",
      publicationName: url.hostname,
      editorContact,
      editorialDesk,
      rawData: { error: "All scrape methods failed", fallbackContactsUsed: true },
    };
  }
}
