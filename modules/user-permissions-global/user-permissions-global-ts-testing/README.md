# user-permissions-global-ts-testing

Vitest integration tests for the user-permissions-global PocketBase plugin against a built `user-permissions-global-pb-app` instance on port **9001** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm user-permissions-global-test`.

## Permissions matrix

`src/tests/permissions-matrix/` exercises **`globalUserPermissions`** API rules from **user-permissions-global-docs** (approved superadmin creates, lists, views, updates, and deletes other users' rows; users may self-create once as `standard`/`pending`; list is superadmin-only; view own is always allowed).

Suite names and PocketBase ports (9100+) live in `_userPermissionsGlobalMatrixTestsMetadata.ts`. Test IDs use the `UPP-GUP-*` prefix. Matrix tests that need rows bypassing API rules authenticate as the PocketBase superuser inline and create or look up `globalUserPermissions` records in the test body.