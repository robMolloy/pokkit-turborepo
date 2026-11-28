# Handover: add-default-superuser package READMEs

Use this when you want an agent (or a future you) to document the module in one shot without re-discovering layout.

## One-shot prompt

Copy and paste:

> In `modules/add-default-superuser/`, add or update a **README.md in each package directory** listed below (not a single README only at the module root). Each README should be **very succinct**: a `#` title matching the package folder name, then **one short paragraph** explaining what the package is and does—no tables, long script lists, or cross-link essays unless asked.

## Packages (all must have their own README.md)

| Directory | Package / role |
| --------- | ---------------- |
| `modules/add-default-superuser/add-default-superuser-pb-plugin/` | Go library: PocketBase migration via `BindMigration()`; seeds `admin@admin.com` on up, removes on down. |
| `modules/add-default-superuser/add-default-superuser-pb-app/` | Go PocketBase app binary that wires in the plugin (`src/main.go`). |
| `modules/add-default-superuser/add-default-superuser-pb-ts-api/` | TS workspace package (`package.json` name: `add-default-superuser-pb-app-ts-api`): exports `superuserEmail` and `superuserPassword`. |
| `modules/add-default-superuser/add-default-superuser-pb-app-ts-testing/` | Vitest integration tests against a built pb-app (port **9001** in `src/tests/_testsContext.ts`). |

## Style rules

- **Location:** `README.md` at the **root of each package directory** in the table above (four files total).
- **Length:** One paragraph under the title; optional single line on how to run tests/build only if it fits in that paragraph.
- **Tone:** Factual, minimal; assume monorepo context (`pokkit-turborepo`).
- **Do not** replace this `HANDOVER.md` unless updating the handover itself.

## Optional context for the agent

- Root scripts: `pnpm add-default-superuser-dev`, `pnpm add-default-superuser-test`, `pnpm add-default-superuser-tsc` (Turbo filter `add-default-superuser-*`).
- Primary test file: `add-default-superuser-pb-app-ts-testing/src/tests/plugin-tests/add-default-superuser.test.ts`.
- Credentials source of truth for TS: `add-default-superuser-pb-ts-api/index.ts` (must stay aligned with `add-default-superuser-pb-plugin/main.go`).