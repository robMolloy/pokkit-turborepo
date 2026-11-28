# add-default-superuser-pb-ts-api

Small TypeScript workspace package that exposes the default superuser credentials used by the Go migration in [`add-default-superuser-pb-plugin`](../add-default-superuser-pb-plugin/README.md).

## Exports

```ts
export const superuserEmail = "admin@admin.com";
export const superuserPassword = "admin@admin.com";
```

Import these in apps, tests, or scripts so login flows stay aligned with the seeded PocketBase record. If the Go plugin credentials change, update `index.ts` in the same change.

## Usage

```ts
import { superuserEmail, superuserPassword } from "add-default-superuser-pb-ts-api";
```

The package name on npm/workspace is `add-default-superuser-pb-app-ts-api` (see `package.json` `name` field); consumers in this repo typically resolve it via the workspace alias above.

## Scripts

| Script   | Description                          |
| -------- | ------------------------------------ |
| `pnpm tsc` | Typecheck in watch mode (via root `tsc`) |

## Related packages

- [`add-default-superuser-pb-app-ts-testing`](../add-default-superuser-pb-app-ts-testing/README.md) — uses these constants for auth in Vitest integration tests.