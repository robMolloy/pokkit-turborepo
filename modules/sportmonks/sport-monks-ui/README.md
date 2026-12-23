# sport-monks-ui

React UI for the sportmonks module.

## Tests

Vitest integration tests live in `src/tests/` (port **11902** for request-collection tests in `src/tests/_testsContext.ts`). From the monorepo root:

```bash
pnpm --filter sport-monks-ui run test-once
```

`pre-test` builds `sport-monks-pb-app` into `.test-environments/source-test-build`.

## Docker

From the repository root:

```bash
docker build \
  -f modules/sportmonks/sport-monks-ui/dockerfiles/Dockerfile \
  --build-arg VITE_POCKETBASE_URL=https://your-pocketbase.example \
  -t sport-monks-ui .
```