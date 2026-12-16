import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";

const packageTarball = "skill-packager-0.1.0.tgz";

try {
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

  const result = spawnSync("npm", ["pack", "--dry-run", "--json"], {
    encoding: "utf8",
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.stderr.write(result.stderr);
    process.exitCode = result.status ?? 1;
  } else {
    const [packument] = JSON.parse(result.stdout);
    const packedFiles = new Set(packument.files.map((file) => file.path));
    const missing = requiredFiles.filter((file) => !packedFiles.has(file));

    if (missing.length > 0) {
      console.error(`package smoke failed; missing files: ${missing.join(", ")}`);
      process.exitCode = 1;
    } else {
      console.log(`package smoke passed; checked ${requiredFiles.length} required files`);
    }
  }
} finally {
  rmSync(packageTarball, { force: true });
}
