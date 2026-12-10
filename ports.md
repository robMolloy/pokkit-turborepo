# Port registry

Local PocketBase instances, Vite apps, Storybook, Docusaurus, and Vitest integration tests bind to TCP ports on the developer machine. To avoid collisions across the monorepo, **each area owns a contiguous block of 100 ports**.

**All TCP ports used in this monorepo must be `10100` or higher.** Do not bind listeners or test `portNumber` values below `10100`. Pick a free port inside the owning area’s block only. Blocks are reserved by name even if most ports are unused today.

Ranges are **inclusive** on both ends (for example, `11000–11099` is 100 ports).

### Conventions inside a block

| Offset from block start | Typical use |
| ----------------------: | ----------- |
| +0 | `*-pb-app` / app DB `serve-build`, or the primary PocketBase used in local dev |
| +1 | `serve-dev`, secondary PocketBase, or paired integration-test instance |
| +10 and up | Vite/Storybook dev servers, permissions-matrix tests, and additional Vitest PocketBase instances |

Module blocks were moved from legacy `1xxx` ranges by adding `10000` (for example, `1000–1099` → `11000–11099`). App, package, and deprecated blocks use the same `+10000` shift from their legacy `2xxx` / `8xxx` ranges.

---

## Modules (`modules/`)

|       Ports | Owner                                                                                                                                                                                                     |
| ----------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 10100–10199 | `user-permissions-global` — e.g. `user-permissions-global-pb-plugin`, `user-permissions-global-pb-app`, `user-permissions-global-ts-testing` (including permissions-matrix tests)                         |
| 11000–11099 | `add-default-superuser` — e.g. `add-default-superuser-pb-plugin`, `add-default-superuser-pb-app`, `add-default-superuser-ts-testing`                                                                      |
| 11100–11199 | `_clean-example` — e.g. `clean-example-pb-plugin`, `clean-example-pb-app`, `clean-example-ts-testing`                                                                                                     |
| 11200–11299 | `doctor-notify` — e.g. `doctor-notify-db`, `doctor-notify-db-ts-testing`                                                                                                                                  |
| 11300–11399 | `pb-config-helpers` — e.g. `pb-config-helpers-pb-plugin`, `pb-config-helpers-pb-app`, `pb-config-helpers-ts-testing`                                                                                      |
| 11400–11499 | `pb-config-write-collections` — e.g. `pb-config-write-collections-pb-plugin`, `pb-config-write-collections-pb-app`, `pb-config-write-collections-ts-testing`                                              |
| 11500–11599 | `pocketbase-helpers` — e.g. `pocketbase-helpers-go`, `pocketbase-helpers-ts`, module docs dev server                                                                                                      |
| 11600–11699 | `pb-config-runtime-secrets` — e.g. `pb-config-runtime-secrets-pb-plugin`, `pb-config-runtime-secrets-pb-app`, `pb-config-runtime-secrets-ts-testing`                                                      |
| 11800–11899 | `user-permissions-organisation` — e.g. `user-permissions-organisation-pb-plugin`, `user-permissions-organisation-pb-app`, `user-permissions-organisation-ts-testing` (including permissions-matrix tests) |

---

## Apps (`apps/`)

|       Ports | Owner                                                                                  |
| ----------: | -------------------------------------------------------------------------------------- |
| 12000–12099 | `pokkit-whisper` / `pokkit-whisper-db` (DB at `12000`, Vite at `12010`)                |
| 12100–12199 | `pokkit-stripe-db`                                                                     |
| 12200–12299 | `pokkit-deployer-ui` / `pokkit-deployer-db` (DB at `12200`, Vite at `12210`)          |
| 12300–12399 | `pokkit-components-storybook`                                                          |

---

## Shared packages (`packages/`)

|       Ports | Owner                                                                                             |
| ----------: | ------------------------------------------------------------------------------------------------- |
| 12400–12499 | `pokkit-testing` (shared PocketBase fixture used in tests)                                        |
| 12500–12599 | Other shared packages that need a local port (blog/deployments helpers, component previews, etc.) |

---

## Deprecated (`deprecated/`)

|       Ports | Owner                                                                                                                                      |
| ----------: | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 12600–12699 | `deprecated-pokkit-starter-db` local `serve-*` scripts                                                                                     |
| 18100–18699 | `deprecated-pokkit-starter-db-ts-testing` Vitest PocketBase instances (legacy `81xx`–`86xx` ports plus `10000`)                              |

---

## Docusaurus docs sites

Each `*-docs` package should use a port in its module’s block (for example `11510` for `pocketbase-helpers-docs` in `11500–11599`), not the old default `3000`.

---

## Adding a new module or app

1. Take the next unused **100-port** block in the table for its layer (modules, apps, packages, or deprecated), starting no lower than `10100`.
2. Document it in this file before merging.
3. Point `_testsContext.ts`, `*_TestsMetadata.ts`, serve scripts, and frontend config at ports inside the block.