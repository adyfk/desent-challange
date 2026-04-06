# Contributing

## Principles
- Keep the builder as the primary product surface.
- Prefer clarity and handoff quality over feature sprawl.
- Treat recommendation as autofill, not lock-in.
- Keep Monis assets truthful and avoid fake product invention.

## Local Setup
```bash
pnpm install
pnpm dev
```

If dev mode shows a stale Turbopack session after a restart:

```bash
pnpm dev:reset
```

## Quality Gates
Before opening a PR or handing the project to review, run:

```bash
pnpm validate
pnpm test:e2e
```

## Scripts
- `pnpm lint` runs Biome checks.
- `pnpm lint:fix` applies safe Biome fixes and formatting.
- `pnpm format` formats the codebase with Biome.
- `pnpm typecheck` runs TypeScript without emitting files.
- `pnpm test:unit` runs Vitest.
- `pnpm test:e2e` runs Playwright.
- `pnpm check` runs Turbo across lint, typecheck, and unit tests.
- `pnpm validate` runs the full Turbo validation pipeline including build.
- `pnpm commit` opens the Commitlint prompt CLI.
- `pnpm changeset` creates a release note entry.

## Commit Convention
This repo uses Conventional Commits via `commitlint`.

Examples:
- `feat: add rental review handoff`
- `fix: tighten mobile builder header`
- `docs: align product guide with shipped flow`
- `chore: add biome and commit hooks`

## Pre-commit Hooks
This repo uses `lefthook` for Git hooks, `commitlint` for commit message validation, `turbo` for repeatable local validation, and `changesets` for disciplined release notes.

If you previously installed this repo with npm, clear the old npm artifacts before switching back to the supported pnpm flow:

```bash
rm -rf node_modules package-lock.json
pnpm install
```

## Review Mindset
The best PRs for this repo:
- keep the user journey shorter, not longer
- make selection and pricing easier to understand
- preserve the builder foundation while extending future preview layers
- avoid adding speculative complexity without direct product value
