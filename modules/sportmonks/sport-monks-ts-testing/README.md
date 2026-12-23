# sport-monks-pb-app-ts-testing

Vitest integration tests for the default-superuser PocketBase plugin against a built `sport-monks-pb-app` instance on port **11900** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm sport-monks-test`.

For plugin request tests, set `SPORTMONKS_API_TOKEN` in `sport-monks-ts-testing/.env` locally. CI uses the repository secret `SPORTMONKS_API_TOKEN` (same name as `sport-monks-pb-app` Docker builds).
