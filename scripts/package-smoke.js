import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const requiredFiles = [
  "bin/cli.js",
  "src/index.js",
  "src/safety.js",
  "scripts/build.js",
  "scripts/smoke.js",
  "docs/API.md",
  "docs/SAFETY.md",
  "examples/basic.md",
  "fixtures/valid-skill/SKILL.md",
  "fixtures/valid-skill/skill.json",
  "SKILL.md",
  "README.md",
  "LICENSE",
];

const result = spawnSync("npm", ["pack", "--json"], {
  encoding: "utf8",
});

if (result.error) {
  throw result.error;
}

if (result.status !== 0) {
  process.stderr.write(result.stderr);
  process.exit(result.status ?? 1);
}

const [packument] = JSON.parse(result.stdout);
const packedFiles = new Set(packument.files.map((file) => file.path));
const missing = requiredFiles.filter((file) => !packedFiles.has(file));

if (missing.length > 0) {
  console.error(`package smoke failed; missing files: ${missing.join(", ")}`);
  process.exit(1);
}

const tempDir = mkdtempSync(join(tmpdir(), "skill-packager-package-smoke-"));
try {
  const tarball = join(process.cwd(), packument.filename);
  const install = spawnSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", "--no-save", "--prefix", tempDir, tarball], {
    encoding: "utf8",
  });
  if (install.error) throw install.error;
  if (install.status !== 0) {
    process.stderr.write(install.stderr);
    process.exit(install.status ?? 1);
  }

  const consumer = join(tempDir, "consumer.mjs");
  writeFileSync(consumer, [
    'import assert from "node:assert/strict";',
    'import { scaffoldSkill, validateSkill, requiredFiles } from "skill-packager";',
    'assert.equal(typeof scaffoldSkill, "function");',
    'assert.equal(typeof validateSkill, "function");',
    'assert.ok(Array.isArray(requiredFiles));',
  ].join("\n"));
  const imported = spawnSync(process.execPath, [consumer], { cwd: tempDir, encoding: "utf8" });
  if (imported.error) throw imported.error;
  if (imported.status !== 0) {
    process.stderr.write(imported.stderr);
    process.exit(imported.status ?? 1);
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

console.log(`package smoke passed; checked ${requiredFiles.length} required files and package root exports`);
