import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const repos = JSON.parse(fs.readFileSync(path.join(root, "catalog", "repos.generated.json"), "utf8"));
const fleetsYaml = fs.readFileSync(path.join(root, "catalog", "fleets.yaml"), "utf8");

test("featured fleets reference public repos that exist in the repo catalog", () => {
  const repoIds = new Set(repos.map((repo) => repo.id));
  const publicIds = new Set(repos.filter((repo) => repo.visibility === "public").map((repo) => repo.id));

  const matches = [...fleetsYaml.matchAll(/recommended_repos:\n((?:\s+- ".*"\n?)*)/g)];
  assert.ok(matches.length > 0);

  for (const match of matches) {
    const reposBlock = match[1];
    const ids = [...reposBlock.matchAll(/- "([^"]+)"/g)].map((item) => item[1]);
    for (const id of ids) {
      assert.ok(repoIds.has(id), `Missing repo catalog entry for ${id}`);
      assert.ok(publicIds.has(id), `Recommended repo ${id} should be public in v1`);
    }
  }
});

test("all importable repos have a target import path", () => {
  for (const repo of repos.filter((item) => item.importable)) {
    assert.ok(repo.import_path, `Missing import_path for ${repo.id}`);
  }
});

test("reinforcement repos referenced by fleets exist in the repo catalog", () => {
  const repoIds = new Set(repos.map((repo) => repo.id));
  const reinforcementIds = [...fleetsYaml.matchAll(/reinforcement_repo:\s+"([^"]+)"/g)].map((match) => match[1]);

  for (const id of reinforcementIds) {
    assert.ok(repoIds.has(id), `Missing reinforcement repo catalog entry for ${id}`);
  }
});
