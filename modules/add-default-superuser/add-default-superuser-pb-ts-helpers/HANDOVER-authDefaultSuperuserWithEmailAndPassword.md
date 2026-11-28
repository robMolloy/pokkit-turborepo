# Handover: `authDefaultSuperuserWithEmailAndPassword`

Scope: the TypeScript auth helper added in `add-default-superuser-pb-ts-helpers` (`index.ts`). Does not cover unit tests, Vite/Vitest wiring, or broader module refactors.

## Why it exists

PocketBase apps that use the **add-default-superuser** Go plugin get a seeded `_superusers` record. Tests and tooling already import `superuserEmail` / `superuserPassword` from this package so TypeScript matches the plugin. The helper removes repeated `pb.collection("_superusers").authWithPassword(...)` boilerplate for that **default** account only.

**PR:** [robMolloy/pokkit-turborepo#27](https://github.com/robMolloy/pokkit-turborepo/pull/27)  
**Branch:** `cursor/auth-superuser-helper-4939`

## API (final contract)

```ts
import type PocketBase from "pocketbase";

export const superuserEmail = "admin@admin.com";
export const superuserPassword = "admin@admin.com";
export const superusersCollectionName = "_superusers";

export const authDefaultSuperuserWithEmailAndPassword = (p: { pb: PocketBase }) =>
  p.pb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);
```

| Export | Role |
|--------|------|
| `superuserEmail` / `superuserPassword` | Same values as Go `add-default-superuser-pb-plugin` (`main.go`). |
| `superusersCollectionName` | `"_superusers"` — duplicated from `@repo/pokkit-testing` on purpose so this package does not depend on testing utilities. |
| `authDefaultSuperuserWithEmailAndPassword` | Password-auth the **default** seeded superuser on the given client. |

**Parameters:** single object `{ pb }`. No `email` or `password` fields — by design.

**Return value:** Promise from PocketBase SDK `authWithPassword` (same as calling it directly). On success, `pb.authStore` is updated.

## Source of truth

| Layer | Location |
|-------|----------|
| Seed on migrate up | `modules/add-default-superuser/add-default-superuser-pb-plugin/main.go` — `email` and `pass` both `"admin@admin.com"`. |
| TS constants | `add-default-superuser-pb-ts-helpers/index.ts` — must stay identical. |

If the Go defaults change, update `index.ts` (and any tests that assert the literal).

## Design decisions (conversation on PR #27)

1. **Object argument** — `(p: { pb })`, not positional `pb`, to match helpers elsewhere in the monorepo (e.g. `createUserAndPermissions`).
2. **No credential overrides** — Name says “default superuser”; callers must not pass other emails/passwords. Other superusers use raw `authWithPassword` on `_superusers`.
3. **Rename from `authSuperuserWithEmailAndPassword`** — “Default” makes the fixed-credentials behavior obvious and avoids implying generic superuser auth.
4. **`superusersCollectionName` exported** — Lets consumers auth or CRUD without importing `@repo/pokkit-testing` when they only need this module.

## Usage

```ts
import { authDefaultSuperuserWithEmailAndPassword } from "add-default-superuser-pb-ts-helpers";

const pb = new PocketBase(baseUrl);
await authDefaultSuperuserWithEmailAndPassword({ pb });
// pb.authStore.isValid === true when credentials match seeded user
```

**When not to use it:** authenticating a **different** superuser (e.g. one created in a test). Use:

```ts
pb.collection("_superusers").authWithPassword(email, password);
```

## Out of scope for this handover

- `index.test.ts` and `package.json` `test` / `test-once` scripts (separate commit on the same PR).
- Replacing duplicated `superuserEmail` / `superuserPassword` in `pokkit-starter-db-ts-testing/_constants.ts` (different setup: CLI upsert vs plugin seed).
- Changing `@repo/pokkit-testing` `truncatePbCollections` to call this helper (dependency direction: testing → module is undesirable).
- Dogfooding in `add-default-superuser.test.ts` (optional follow-up; not required for the helper to ship).

## Suggested follow-ups (optional)

- Use `authDefaultSuperuserWithEmailAndPassword` in `add-default-superuser-pb-app-ts-testing` where tests auth as the **default** user only.
- One-line note in package `README.md` that the helper mutates `authStore` (no extra props).
- Remove unused `zod` dependency from `package.json` if nothing else in the package needs it.

## Verification

```bash
pnpm exec tsc -p modules/add-default-superuser/add-default-superuser-pb-ts-helpers --noEmit
cd modules/add-default-superuser/add-default-superuser-pb-ts-helpers && pnpm test-once
```

Integration coverage remains in `add-default-superuser-pb-app-ts-testing` (plugin + live PocketBase).