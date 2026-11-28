# add-default-superuser-pb-app-ts-testing

Vitest integration tests against a built `add-default-superuser-pb-app` instance (`src/tests/_testsContext.ts`):

- `src/tests/plugin-tests/` — Go plugin behavior (port **9001**)
- `src/tests/ts-helpers/` — `add-default-superuser-pb-ts-helpers` (port **9002**)

From the monorepo root, run `pnpm add-default-superuser-test`.