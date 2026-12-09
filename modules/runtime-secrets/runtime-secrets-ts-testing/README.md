# runtime-secrets-ts-testing

Vitest integration tests for the runtime-secrets PocketBase plugin against a built `runtime-secrets-pb-app` instance (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm runtime-secrets-test`.

`src/tests/permissions-matrix/` exercises placeholder **`runtimeSecrets`** API rules carried over from the user-permissions-global scaffold. Suite names and PocketBase ports live in `_runtimeSecretsMatrixTestsMetadata.ts`.