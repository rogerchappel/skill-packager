# Tasks

## MVP

- [x] Package metadata and CLI entrypoint
- [x] Core planner and validation library
- [x] Fixtures and tests
- [x] Smoke command
- [x] Skill instructions

## Later

- [ ] Provider-specific adapters behind dry-run gates
- [ ] Add an opt-in Markdown report renderer for `check` while preserving JSON as the default: use a documented `--format json|markdown` option, keep both formats on stdout with no file writes, and test a valid package plus a package with missing/invalid files against exact Markdown fixtures. Verify `--format json` matches current output byte-for-byte, Markdown communicates `ok`, missing paths, failures/codes, and warnings, invalid format values fail without filesystem changes, and `npm run release:check` passes. Update the CLI help, README report-format section, and executable documentation tests.
- [x] CI matrix for maintained Node.js LTS versions (22 and 24)
