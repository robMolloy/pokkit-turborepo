# user-permissions-global-pb-app-ts-testing

Vitest integration tests for the default-superuser PocketBase plugin against a built `user-permissions-global-pb-app` instance on port **10100** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm user-permissions-global-test`.

## Permissions matrix

`src/tests/permissions-matrix/` exercises **`globalUserPermissions`** API rules from **user-permissions-global-docs** (approved superadmin creates, lists, views, updates, and deletes other users' rows; users may self-create once as `standard`/`pending`; list is superadmin-only; view own is always allowed).

Suite names and PocketBase ports (10110+) live in `_testsContext.ts`. Test IDs use the `UPP-GUP-*` prefix. Matrix tests that need rows bypassing API rules authenticate as the PocketBase superuser inline and create or look up `globalUserPermissions` records in the test body.