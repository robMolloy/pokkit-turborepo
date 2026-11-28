# add-default-superuser-pb-app-ts-testing

Vitest integration tests against a built `add-default-superuser-pb-app` binary; test context pins PocketBase to port **9001** (`src/tests/_testsContext.ts`). Run from the monorepo with `pnpm add-default-superuser-test` (or `vitest` here after `pre-test` builds the app).