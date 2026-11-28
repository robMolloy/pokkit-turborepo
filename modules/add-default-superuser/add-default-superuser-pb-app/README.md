# add-default-superuser-pb-app

PocketBase application binary that embeds the **add-default-superuser** migration plugin. Running migrations on this app creates the default superuser (`admin@admin.com` / `admin@admin.com`).

## What it does

`src/main.go` builds a standard PocketBase instance, calls `addDefaultSuperuserPbPlugin.BindMigration()` from [`add-default-superuser-pb-plugin`](../add-default-superuser-pb-plugin/README.md), registers the migrate command (with automigrate when using `go run`), and starts the server.

## Scripts

Run from this directory (or via Turbo / pnpm filters):

| Script       | Description                                              |
| ------------ | -------------------------------------------------------- |
| `pnpm build` | Build binary to `./build/app-db`                         |
| `pnpm dev`   | `go run` serve on `0.0.0.0:8101` (automigrate enabled) |
| `pnpm serve-build` | Serve the built binary on `0.0.0.0:8100`         |
| `pnpm build:no-cache` | Full rebuild with `-a` to `./build`              |

Go tests are not configured yet (`test-NOT-SETUP-YET`).

## Integration tests

The [`add-default-superuser-pb-app-ts-testing`](../add-default-superuser-pb-app-ts-testing/README.md) package builds this app into `.test-environments/source-test-build` and runs Vitest against a live PocketBase process.

## Monorepo commands

From the repository root:

- `pnpm add-default-superuser-dev` — dev and typecheck for `add-default-superuser-*` packages
- `pnpm add-default-superuser-test` — build source and run integration tests