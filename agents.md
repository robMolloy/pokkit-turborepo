# Pokkit Turborepo — agent instructions

Turborepo monorepo for Pokkit applications, shared packages, and PocketBase **modules**. Package manager: **pnpm** (`pnpm-workspace.yaml`). Task runner: **Turbo** (`turbo.json`). Node **≥ 18**; many workflows use Node 22.

Human-oriented overview: [README.md](./README.md). Per-app/module architecture lives in each **Docusaurus** `*-docs` package and package READMEs.

## Repository layout

```
apps/           Deployable or product apps (pokkit-starter, pokkit-whisper, pokkit-deployer-*, …)
modules/        Feature modules built around PocketBase (user-permissions, doctor-notify, …)
packages/       Shared libraries (@repo/*, eslint-config, typescript-config, …)
.github/        CI workflows and path-based PR labeler (.github/labeler.yml)
```

Workspace globs nest one level under each app (e.g. `apps/pokkit-starter/pokkit-starter-*`) and each module (e.g. `modules/user-permissions/user-permissions-*`).

Reference template for a new module: `modules/_clean-example/` (prefix `_` — copy patterns, do not treat as a product module).

## Module anatomy (naming pattern)

Most modules under `modules/<name>/` split work across packages with a consistent suffix:

| Suffix | Role |
|--------|------|
| `*-pb-app` | Go PocketBase binary (`go run`, wires plugin, migrations) |
| `*-pb-plugin` | Go plugin loaded by the pb-app |
| `*-ts-helpers` or `*-pb-ts-helpers` | TypeScript helpers published as `@repo/...` where applicable |
| `*-ts-testing` | Vitest + dual PocketBase test harness (app-db + test-db) |
| `*-docs` | Docusaurus site for that module |

When changing behaviour, edit the **smallest package that owns it** (hooks in pb-app/pb-plugin, shared types in ts-helpers, assertions in ts-testing).

## PocketBase testing (modules with `*-ts-testing`)

Dual-database pattern (details in e.g. `apps/pokkit-starter/pokkit-starter-db-ts-testing/.github/copilot-instructions.md`):

- **app-db** — schema, migrations, hooks (source of truth)
- **test-db** — ephemeral clone; reset between runs
- Tests are **not parallel** (`fileParallelism: false`); clear auth after tests.

Module-level `npm run dev*` / `test*` scripts orchestrate multiple processes; prefer the root shortcuts when they exist (see below).

## Common commands (from repo root)

```bash
pnpm install
pnpm run build                    # turbo run build
pnpm run dev -- --filter=<pkg>    # single workspace package
pnpm run tsc
pnpm run test-once -- --filter=<pkg>
```

Root `package.json` defines **module shortcuts** (run pre-dev / test for one module only):

- `pnpm run user-permissions-dev` / `user-permissions-test` / `user-permissions-tsc`
- `pnpm run add-default-superuser-dev` / `add-default-superuser-test` / `add-default-superuser-tsc`
- `pnpm run doctor-notify-dev` / `doctor-notify-test`
- `pnpm run dev-pokkit-starter` / `test-pokkit-starter` / `build-pokkit-starter`
- `pnpm run dev-pokkit-deployer` / `build-pokkit-deployer-db` / …

Turbo filters use **package `name`** from each `package.json` (e.g. `user-permissions-ts-testing`, `@repo/user-permissions-pb-ts-helpers`).

## Pull requests and CI

1. **Always open a PR** for your changes — including speculative or suggestive work; do not wait to be asked.
2. On open/sync, **actions/labeler** applies labels from changed paths (`.github/labeler.yml`). Those labels gate which jobs run (e.g. `user-permissions-ts-testing` workflow runs when the matching label is present).
3. **Tests run in GitHub Actions on the PR**, not as a substitute for opening the PR. Create the PR so results are visible.
4. Do **not** set up preview deployments here — **Dokploy** consumes Dockerfiles in this repo; some labels trigger preview deploys (see `todos.md`).

## Agent guidelines

- Responses should be concise.
- **Readability of code** is more important than micro-optimizations.
- **Avoid scope creep**
  - Implement only what was requested; do not add unrelated refactors or features.
  - Stay within scope even if that leaves tests failing; do **not** broaden the change to fix failures unless the user asked for that.
  - For work **outside** scope: describe it in chat and record follow-ups in **[todos.md](./todos.md)** — do not implement it in the same change unless asked.
- **Running tests locally**
  - CI on the PR is the default verification path.
  - Running full module test harnesses locally is heavy (multiple PocketBase processes). **Ask before** running suites unless the user explicitly wants local verification.
  - When the task requires new behaviour, add cases to the **existing `*-ts-testing` package in the same module** when appropriate.
- **Deployments**: out of scope for agents in this repo (Dokploy + Dockerfiles only).

## Where to look first

| Goal | Start here |
|------|------------|
| Module behaviour & plans | `modules/<name>/<name>-docs/` |
| PocketBase hooks / migrations | `*-pb-app`, `*-pb-plugin` |
| Shared TS types/helpers | `*-ts-helpers` |
| Regression tests | `*-ts-testing` |
| Cross-cutting TS/React UI | `packages/pokkit-components`, `packages/pokkit-shadcn` |
| Go shared code | Root `go.mod` and module `*-pb-*` trees |