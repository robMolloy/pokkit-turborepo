# add-default-superuser-pb-app-ts-testing

Vitest integration tests for the **add-default-superuser** PocketBase app. Tests start a real PocketBase binary (built from [`add-default-superuser-pb-app`](../add-default-superuser-pb-app/README.md)), exercise the HTTP API via the PocketBase JS SDK, and validate default superuser auth and migration rollback.

## Test suite

Main file: `src/tests/plugin-tests/add-default-superuser.test.ts`

| Test | What it checks |
| ---- | -------------- |
| Connection health | PocketBase health endpoint returns 200 |
| Default superuser auth | `superuserEmail` / `superuserPassword` from [`add-default-superuser-pb-ts-api`](../add-default-superuser-pb-ts-api/README.md) authenticate against `_superusers` |
| Create second superuser | Default user can create another superuser; the new account can sign in |
| Migration down | After `migrateDown` (qty 1), default credentials fail; a previously created second superuser can still sign in |

### Harness

- Sandbox: `.test-environments/_sandboxes/addDefaultSuperuser`
- Logs: `.test-environments/_logs/addDefaultSuperuser`
- Port: **9001** (see `src/tests/_testsContext.ts`)
- `beforeAll`: copy staged build, `servePb`
- `beforeEach`: truncate collections (except `_superusers`) using default superuser auth
- Helpers: `@repo/pokkit-testing` (`servePb`, `truncatePbCollections`, `migrateDownFromCli`, etc.)

## Scripts

| Script | Description |
| ------ | ----------- |
| `pnpm pre-test` | Build Go app into `.test-environments/source-test-build` |
| `pnpm test` | Vitest watch |
| `pnpm test-once` | Single Vitest run |
| `pnpm test-ui` | Vitest UI |
| `pnpm test-companion` | Rebuild app on `add-default-superuser-pb-app` source changes (nodemon) |

## Running from the monorepo

```bash
pnpm add-default-superuser-test
```

This runs `pre-test`, `test-companion`, and `test` across all `add-default-superuser-*` packages via Turbo.

## Layout

```
src/
  config/pocketbaseConfig.ts   # PocketBase client setup
  tests/
    _testConstants.ts
    _testsContext.ts
    plugin-tests/add-default-superuser.test.ts
```