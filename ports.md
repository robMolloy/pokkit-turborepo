# Port registry

Local PocketBase instances, Vite apps, Storybook, Docusaurus, and Vitest integration tests bind to TCP ports on the developer machine. To avoid collisions across the monorepo, **each area owns a contiguous block of 100 ports**.

When you add a new listener or test `portNumber`, choose a free port **inside that area’s block** only. Blocks are reserved by name even if most ports are unused today.

Ranges are **inclusive** on both ends (for example, `1000–1099` is 100 ports).

---

## Modules (`modules/`)

|       Ports | Owner                                                                                                                                                                                                     |
| ----------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1000–1099 | `add-default-superuser` — e.g. `add-default-superuser-pb-plugin`, `add-default-superuser-pb-app`, `add-default-superuser-ts-testing`                                                                      |
|   1100–1199 | `_clean-example` — e.g. `clean-example-pb-plugin`, `clean-example-pb-app`, `clean-example-ts-testing`                                                                                                     |
|   1200–1299 | `doctor-notify` — e.g. `doctor-notify-db`, `doctor-notify-db-ts-testing`                                                                                                                                  |
|   1300–1399 | `pb-config-helpers` — e.g. `pb-config-helpers-pb-plugin`, `pb-config-helpers-pb-app`, `pb-config-helpers-ts-testing`                                                                                      |
|   1400–1499 | `pb-config-write-collections` — e.g. `pb-config-write-collections-pb-plugin`, `pb-config-write-collections-pb-app`, `pb-config-write-collections-ts-testing`                                              |
|   1500–1599 | `pocketbase-helpers` — e.g. `pocketbase-helpers-go`, `pocketbase-helpers-ts`, module docs dev server                                                                                                      |
|   1600–1699 | `pb-config-runtime-secrets` — e.g. `pb-config-runtime-secrets-pb-plugin`, `pb-config-runtime-secrets-pb-app`, `pb-config-runtime-secrets-ts-testing`                                                      |
| 10100–10199 | `user-permissions-global` — e.g. `user-permissions-global-pb-plugin`, `user-permissions-global-pb-app`, `user-permissions-global-ts-testing` (including permissions-matrix tests)                         |
|   1800–1899 | `user-permissions-organisation` — e.g. `user-permissions-organisation-pb-plugin`, `user-permissions-organisation-pb-app`, `user-permissions-organisation-ts-testing` (including permissions-matrix tests) |

---

## Apps (`apps/`)

|     Ports | Owner                                       |
| --------: | ------------------------------------------- |
| 2000–2099 | `pokkit-whisper` / `pokkit-whisper-db`      |
| 2100–2199 | `pokkit-stripe-db`                          |
| 2200–2299 | `pokkit-deployer-ui` / `pokkit-deployer-db` |
| 2300–2399 | `pokkit-components-storybook`               |

---

## Shared packages (`packages/`)

|     Ports | Owner                                                                                             |
| --------: | ------------------------------------------------------------------------------------------------- |
| 2400–2499 | `pokkit-testing` (shared PocketBase fixture used in tests)                                        |
| 2500–2599 | Other shared packages that need a local port (blog/deployments helpers, component previews, etc.) |

---

## Deprecated (`deprecated/`)

|     Ports | Owner                                                                                                                                      |
| --------: | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 2600–2699 | `deprecated-pokkit-starter-db`, `deprecated-pokkit-starter-db-ts-testing`, `deprecated-pokkit-starter-ui`, and related deprecated packages |

---

## Conventional defaults (outside the registry blocks)

Some scripts still hard-code well-known ports for day-to-day app development. Prefer moving new work into the blocks above; these remain common in existing `package.json` and config:

|        Port | Typical use                                                                                                                        |
| ----------: | ---------------------------------------------------------------------------------------------------------------------------------- |
|        3000 | Docusaurus docs (`*-docs` sites)                                                                                                   |
|        5173 | Vite default (`pokkit-deployer-ui`, `pokkit-whisper`)                                                                              |
|        6007 | Storybook (`pokkit-components-storybook` `dev` script)                                                                             |
|        8090 | PocketBase app DB for several production apps and `pokkit-testing`                                                                 |
|        8091 | PocketBase app DB for `pokkit-stripe-db` and some deprecated starters                                                              |
| 8100 / 8101 | Module `*-pb-app` `serve-build` / `serve-dev` scripts (shared defaults today; new module instances should use that module’s block) |

---

## Adding a new module or app

1. Take the next unused **100-port** block in the table for its layer (modules, apps, packages, or deprecated).
2. Document it in this file before merging.
3. Point `_testsContext.ts`, `*_TestsMetadata.ts`, and serve scripts at ports inside the block.
