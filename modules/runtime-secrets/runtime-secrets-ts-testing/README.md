# runtime-secrets-pb-app-ts-testing

Vitest integration tests for the default-superuser PocketBase plugin against a built `runtime-secrets-pb-app` instance on ports **9003** / **9004** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm runtime-secrets-test`.

## Permissions matrix

`src/tests/permissions-matrix/` exercises **`runtimeSecrets`** API rules from **runtime-secrets-docs** (approved superadmin creates, lists, views, updates, and deletes other users' rows; users may self-create once as `standard`/`pending`; list is superadmin-only; view own is always allowed).

Suite names and PocketBase ports (9100+) live in `_runtimeSecretsMatrixTestsMetadata.ts`. Test IDs use the `UPP-GUP-*` prefix. Matrix tests that need rows bypassing API rules authenticate as the PocketBase superuser inline and create or look up `runtimeSecrets` records in the test body.