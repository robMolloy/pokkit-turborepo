# user-permissions-global-pb-app-ts-testing

Vitest integration tests for the default-superuser PocketBase plugin against a built `user-permissions-global-pb-app` instance on ports in the `10100–10199` block (`src/tests/_testsContext.ts`; see repo root `ports.md`). From the monorepo root, run `pnpm user-permissions-global-test`.

## Permissions matrix

`src/tests/permissions-matrix/` exercises **`globalUserPermissions`** API rules from **user-permissions-global-docs** (approved superadmin creates, lists, views, updates, and deletes other users' rows; users may self-create once as `standard`/`pending`; list is superadmin-only; view own is always allowed).

Suite names and PocketBase ports for matrix tests live in `src/tests/_testsContext.ts` (from `10110` upward within the block). Test IDs use the `UPP-GUP-*` prefix. Matrix tests that need rows bypassing API rules authenticate as the PocketBase superuser inline and create or look up `globalUserPermissions` records in the test body.