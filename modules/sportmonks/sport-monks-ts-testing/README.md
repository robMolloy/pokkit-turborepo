# sport-monks-pb-app-ts-testing

Vitest integration tests for the default-superuser PocketBase plugin against a built `sport-monks-pb-app` instance on port **11900** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm sport-monks-test`.

For plugin request tests, set `VITE_SPORTMONKS_API_TOKEN` in `sport-monks-ts-testing/.env` locally. In CI, an optional repository secret `SPORTMONKS_API_TOKEN` (or `VITE_SPORTMONKS_API_TOKEN`) overrides `.env`; otherwise tests use the checked-in `.env` value.
