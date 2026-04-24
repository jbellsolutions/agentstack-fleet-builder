import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const catalogDir = path.join(root, "catalog");
const htmlPath = "/Users/home/Desktop/AI INtegraterz GTM/Offer 3.0 30 Day AICO /CertificationJourney.html";

const bucketByCategory = {
  sales: "revenue",
  ops: "operations",
  core: "operations",
  infra: "builder",
  content: "content",
  vertical: "vertical",
  cert: "enablement",
};

const explicitFeatured = new Set([
  "autonomous-sdr-agent",
  "linkedin-autopilot",
  "linkedin-autopilot-v2",
  "coo-agent",
  "supercode",
  "codex-supercharge-like-claude-code",
  "paperclip-businesses",
  "tenxva-gtm",
  "recruiterstack",
]);

function safeJson(command) {
  return JSON.parse(execSync(command, { encoding: "utf8" }));
}

function parseHtmlCatalog() {
  if (!fs.existsSync(htmlPath)) {
    return new Map();
  }

  const text = fs.readFileSync(htmlPath, "utf8");
  const regex = /\{n:"([^"]+)",\s*c:"([^"]+)",\s*d:"([^"]+)",\s*p:(true|false)\}/g;
  const results = new Map();
  for (const match of text.matchAll(regex)) {
    const [, name, category, description, priority] = match;
    results.set(name, {
      category,
      description,
      priority: priority === "true",
    });
  }
  return results;
}

function inferBucket(repo, catalogEntry) {
  if (catalogEntry && bucketByCategory[catalogEntry.category]) {
    return bucketByCategory[catalogEntry.category];
  }

  const haystack = `${repo.name} ${repo.description || ""}`.toLowerCase();
  if (/(recruit|staffing|ats|candidate)/.test(haystack)) return "vertical";
  if (/(linkedin|sdr|outbound|prospect|meeting|pipeline|gtm)/.test(haystack)) return "revenue";
  if (/(coo|ops|operations|dashboard|workflow|automation)/.test(haystack)) return "operations";
  if (/(youtube|content|editorial|newsletter|video)/.test(haystack)) return "content";
  if (/(codex|claude code|framework|agent|orchestrator|paperclip|build)/.test(haystack)) return "builder";
  return "enablement";
}

function inferAudience(bucket) {
  switch (bucket) {
    case "revenue":
      return "Founders, agencies, and sales teams";
    case "operations":
      return "Operators, managers, and internal teams";
    case "builder":
      return "Builders and technical operators";
    case "content":
      return "Creators, marketers, and content teams";
    case "vertical":
      return "Industry-specific operators";
    default:
      return "Learners and implementation clients";
  }
}

function inferMaturity(repo, catalogEntry) {
  if (repo.private) return "internal";
  if (catalogEntry?.priority) return "flagship";
  return "public";
}

function importPathFor(bucket, name) {
  if (bucket === "enablement") {
    return `enablement/${name}`;
  }
  return `fleets/${bucket}/${name}`;
}

function quote(value) {
  return JSON.stringify(value ?? "");
}

function emitYaml(items) {
  const lines = ["version: \"1.0\"", "repos:"];
  for (const item of items) {
    lines.push(`  - id: ${quote(item.id)}`);
    lines.push(`    name: ${quote(item.name)}`);
    lines.push(`    original_url: ${quote(item.original_url)}`);
    lines.push(`    visibility: ${quote(item.visibility)}`);
    lines.push(`    bucket: ${quote(item.bucket)}`);
    lines.push(`    maturity: ${quote(item.maturity)}`);
    lines.push(`    audience: ${quote(item.audience)}`);
    lines.push(`    featured: ${item.featured ? "true" : "false"}`);
    lines.push(`    importable: ${item.importable ? "true" : "false"}`);
    lines.push(`    fork: ${item.fork ? "true" : "false"}`);
    lines.push(`    import_path: ${quote(item.import_path)}`);
    lines.push(`    description: ${quote(item.description)}`);
    lines.push(`    updated_at: ${quote(item.updated_at)}`);
  }
  return `${lines.join("\n")}\n`;
}

const htmlCatalog = parseHtmlCatalog();
const repos = safeJson("gh api 'user/repos?per_page=100&type=owner&sort=updated' --paginate");

const normalized = repos
  .filter((repo) => !repo.archived)
  .map((repo) => {
    const catalogEntry = htmlCatalog.get(repo.name);
    const bucket = inferBucket(repo, catalogEntry);
    return {
      id: repo.name,
      name: repo.name,
      original_url: repo.html_url,
      visibility: repo.private ? "private" : "public",
      bucket,
      maturity: inferMaturity(repo, catalogEntry),
      audience: inferAudience(bucket),
      featured: !repo.private && explicitFeatured.has(repo.name),
      importable: !repo.private && !repo.fork,
      fork: repo.fork,
      import_path: !repo.private && !repo.fork ? importPathFor(bucket, repo.name) : "",
      description: catalogEntry?.description || repo.description || "",
      updated_at: repo.updated_at,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

fs.mkdirSync(catalogDir, { recursive: true });
fs.writeFileSync(path.join(catalogDir, "repos.generated.json"), JSON.stringify(normalized, null, 2));
fs.writeFileSync(path.join(catalogDir, "repos.yaml"), emitYaml(normalized));

console.log(`Generated catalog for ${normalized.length} repos.`);

