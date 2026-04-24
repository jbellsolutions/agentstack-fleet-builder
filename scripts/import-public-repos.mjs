import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const generatedPath = path.join(root, "catalog", "repos.generated.json");

if (!fs.existsSync(generatedPath)) {
  throw new Error("Missing catalog/repos.generated.json. Run npm run catalog:generate first.");
}

const repos = JSON.parse(fs.readFileSync(generatedPath, "utf8"));
const importable = repos.filter((repo) => repo.importable);

for (const repo of importable) {
  const target = path.join(root, repo.import_path);
  if (fs.existsSync(target) && fs.readdirSync(target).length > 0) {
    console.log(`Skipping ${repo.name}; already imported.`);
    continue;
  }

  fs.mkdirSync(path.dirname(target), { recursive: true });
  console.log(`Importing ${repo.name} -> ${repo.import_path}`);
  execSync(`git clone --depth 1 ${repo.original_url} "${target}"`, {
    cwd: root,
    stdio: "inherit",
  });

  fs.rmSync(path.join(target, ".git"), { recursive: true, force: true });
  const githubDir = path.join(target, ".github");
  if (fs.existsSync(githubDir)) {
    console.log(`Keeping .github for ${repo.name}`);
  }
}

console.log(`Imported ${importable.length} public repos.`);

