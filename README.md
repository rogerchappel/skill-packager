# skill-packager

Scaffold and validate reusable agent skill packages.

Development and release checks support Node.js 22 and 24 (the maintained LTS
lines covered by CI). Each CI matrix job installs the exact committed
dependency graph with `npm ci` before running the complete release checks.

## Quickstart

```bash
npm test
npm run smoke
skill-packager --help
skill-packager init ./my-skill --name my-skill
skill-packager check ./my-skill
```

## What It Does

Package agent skills with manifests, examples, tests, and docs so they are reusable instead of loose prompt snippets.

The package is local-only. `init <dir>` creates the target directory and writes `SKILL.md`, `skill.json`, `examples/basic.md`, and `tests/basic.test.md`. It does not publish, post, sync, or write to external accounts.

The `--name` value must be a non-empty string containing at least one non-whitespace character. Invalid names are rejected before the target directory or any scaffold file is created, including when `--force` is supplied.

`init` refuses to run if any scaffold file already exists. If you intentionally want to replace the generated files in an existing package, pass `--force`:

```bash
skill-packager init ./my-skill --name my-skill --force
```

Only `SKILL.md`, `skill.json`, `examples/basic.md`, and `tests/basic.test.md` are replaced. Other files are left untouched.
Before replacing anything, `--force` verifies that every existing scaffold destination is a writable regular file (symbolic links are rejected, not followed). If any destination cannot be replaced, `init` exits nonzero with an `Error:` diagnostic and leaves all scaffold files unchanged.

`check` is read-only: it never repairs or generates files. It requires those four paths to be readable regular files and `skill.json` to be a JSON object with non-empty string `name` and `version` fields.

Both successful commands print one JSON validation object to standard output. The JSON report is the only supported renderer: there is no Markdown output mode, alternate format, or output-path option. Validation failures use the same JSON shape and make the CLI exit with status 1. Validation failures are printed as JSON in the `failures` array and make the command exit with status 1; invalid packages do not produce filesystem or JSON stack traces.

```json
{
  "ok": false,
  "missing": [],
  "failures": [
    { "path": "skill.json", "code": "invalid_json", "message": "manifest contains invalid JSON" }
  ],
  "warnings": []
}
```

## Examples

See [examples/basic.md](examples/basic.md), the fixture-backed tests in [tests/core.test.js](tests/core.test.js), and the executable documentation tests in [tests/cli-docs.test.js](tests/cli-docs.test.js).

## Report formats

`check <dir> --format json|markdown` selects the report rendered to stdout; omitting the option preserves the original JSON bytes. JSON contains `ok`, `missing`, `failures`, and `warnings`. Markdown summarizes the result, missing paths, failures with stable codes, and warnings. Neither format writes a report file, and `check` remains read-only. Executable documentation tests cover valid and invalid reports and ensure invalid formats do not change files.

## Limitations

- V1 uses local fixtures and static checks only.
- Live provider integrations require a separate approval and adapter layer.
- Generated plans are review artifacts, not authorization to perform external writes.

## Verification

```bash
npm ci
npm test
npm run check
npm run build
npm run smoke
npm run package:smoke
npm run release:check
bash scripts/validate.sh
```

## Release Package Contents

`npm run package:smoke` verifies that the package includes the CLI, source modules, validation scripts, docs, examples, fixtures, and maintainer policy files while excluding development-only build output.
