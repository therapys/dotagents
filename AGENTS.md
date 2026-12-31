## Stack

- Node.js 18+, ESM, npm, no runtime dependencies for the installer. Use built-in modules and `node:test`.
- `npm run check` validates skills, then `scripts/run-tests.mjs` runs non-ignored `*.test.mjs` files with `node --test`. CI also smoke-tests CLI help/status and scans for secrets.
- `pi/extensions/visual-tools` and `mcp/agent-sessions` have their own manifests. Don't install their dependencies for a skill-only change.

## Repository layout

- `skills/<bucket>/<name>/SKILL.md` is the canonical source shared by Claude Code and pi.
- `bin/dotagents.mjs` manages installation, updates, backups and removal. `bin/skills.mjs` owns discovery and the generated flat links.
- `pi/agents/` and `pi/extensions/` are live directories after installation. `pi/settings.json` is a bootstrap copy.
- `claude/setup.md` documents the separately configured hooks, rules and plugins.

## Skill organization

- Choose one public bucket: `engineering`, `design`, `productivity` (daily), `misc` (occasional), `in-progress` (experimental), `deprecated` (retired).
- Start unproven skills in `in-progress`. Move the whole directory when promoting or retiring a skill. Keep the command name and check sibling references.
- Skill names are globally unique, kebab-case, and match the folder. Nested `references/**/SKILL.md` files belong to their parent, not the public index.
- Link each skill to its `SKILL.md` in its bucket README. Only daily skills also appear in the root README. Separate explicit-only (`disable-model-invocation: true`) from model-invoked entries.
- Keep private work under `skills/private/`. Don't edit or publish account data in `skills/synced/`. Preserve `.gitignore` and `skills/.npmignore` protections.

## Installation and verification

- Never put sources in `.linked-skills/`. It's a shared view of relative links; refresh it via the installer after structural changes.
- Keep support for legacy flat local skills and the two old whole-tree symlinks. `update` must not adopt a previously unmanaged tool directory.
- For installer tests, use a temporary `HOME`, an explicit disposable repo and `--skip-npm`, as in `scripts/skills.test.mjs`. Never run install/uninstall against a developer's real home for a smoke test.
- Check both agents discover the intended names. Run `npm run check` before opening a PR. Use Conventional Commits and follow `CONTRIBUTING.md`.
