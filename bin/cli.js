#!/usr/bin/env node
import { scaffoldSkill, validateSkill } from "../src/index.js";
import { requireLocalPath } from "../src/safety.js";

const usage = "Usage: skill-packager <init|check> <dir> [--name my-skill] [--force] [--format json|markdown]";
const args = process.argv.slice(2);
if (args.length === 1 && args[0] === "--help") {
  console.log(usage);
  process.exit(0);
}

function renderMarkdown(result) {
  const lines = [`# Skill check: ${result.ok ? "OK" : "FAILED"}`, "", `- **OK:** ${result.ok}`];
  if (result.missing.length) lines.push(`- **Missing paths:** ${result.missing.join(", ")}`);
  lines.push("", "## Failures");
  if (!result.failures.length) lines.push("- None");
  else for (const failure of result.failures) lines.push(`- \`${failure.path}\` (${failure.code}): ${failure.message}`);
  lines.push("", "## Warnings");
  if (!result.warnings.length) lines.push("- None");
  else for (const warning of result.warnings) lines.push(`- ${warning}`);
  return lines.join("\n");
}

try {
  const [cmd, dirArg, ...options] = args;
  if (!["init", "check"].includes(cmd)) {
    throw new Error(cmd ? `unknown command: ${cmd}` : "command is required");
  }
  const dir = requireLocalPath(dirArg, "skill directory");
  let format = "json";
  let name = "my-skill";
  let force = false;
  for (let index = 0; index < options.length; index += 1) {
    const option = options[index];
    if (option === "--force") {
      force = true;
    } else if (option === "--format" && options[index + 1] && !options[index + 1].startsWith("--")) {
      format = options[index + 1];
      index += 1;
      if (cmd !== "check") throw new Error("--format is only supported by check");
      if (!["json", "markdown"].includes(format)) throw new Error(`invalid format: ${format}`);
    } else if (option === "--format") {
      throw new Error("--format requires a value");
    } else if (option === "--name" && options[index + 1] && !options[index + 1].startsWith("--")) {
      name = options[index + 1];
      index += 1;
    } else {
      throw new Error(option === "--name" ? "--name requires a value" : `unknown option: ${option}`);
    }
  }

  const result = cmd === "init" ? scaffoldSkill(dir, name, { force }) : validateSkill(dir);
  console.log(format === "markdown" ? renderMarkdown(result) : JSON.stringify(result, null, 2));
  if (!result.ok) process.exitCode = 1;
} catch (error) {
  console.error(`Error: ${error.message}`);
  console.error(usage);
  process.exitCode = 1;
}
