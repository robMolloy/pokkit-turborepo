# sport-monks-pb-app-ts-testing

Vitest integration tests for the default-superuser PocketBase plugin against a built `sport-monks-pb-app` instance on port **11900** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm sport-monks-test`.

For plugin request tests, set `VITE_SPORTMONKS_API_TOKEN` in `sport-monks-ts-testing/.env` locally. CI maps the repository secret `SPORTMONKS_API_TOKEN` (same as Docker builds) to that `VITE_`-prefixed variable.
