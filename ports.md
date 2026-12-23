# Port registry

Local PocketBase instances, Vite apps, Storybook, Docusaurus, and Vitest integration tests bind to TCP ports on the developer machine. To avoid collisions across the monorepo, **each area owns a contiguous block of 100 ports**.

When you add a new listener or test `portNumber`, choose a free port **inside that area’s block** only. Blocks are reserved by name even if most ports are unused today.

Ranges are **inclusive** on both ends (for example, `11000–11099` is 100 ports).

### Modules use port 10100 and above

**All new port assignments under `modules/` must live at or above port 10100.** Reserve the next unused **100-port** block in that range (for example `11900–11999` after the highest block in the table below). Do not add new module ports in the old `1000–1899` band—some checkouts still reference those numbers until each module is migrated.

Apps, shared packages, and deprecated trees keep the blocks listed in their sections (many are still below 10100). When you add something there, stay inside that layer’s table—not inside a module block.

---

## Modules (`modules/`)

Blocks are listed in numeric order. The next new module should take the first unused range **≥ 10100** (today that is likely the block after `11800–11899`).

|       Ports | Owner                                                                                                                                                                                                     |
| ----------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 10100–10199 | `user-permissions-global` — e.g. `user-permissions-global-pb-plugin`, `user-permissions-global-pb-app`, `user-permissions-global-ts-testing` (including permissions-matrix tests)                         |
| 11000–11099 | `add-default-superuser` — e.g. `add-default-superuser-pb-plugin`, `add-default-superuser-pb-app`, `add-default-superuser-ts-testing`                                                                      |
| 11100–11199 | `_clean-example` — e.g. `clean-example-pb-plugin`, `clean-example-pb-app`, `clean-example-ts-testing`, `clean-example-ui` (Vite dev, e.g. `11110`; PocketBase dev, e.g. `11101`)                                                                                          |
| 11200–11299 | `doctor-notify` — e.g. `doctor-notify-db`, `doctor-notify-db-ts-testing`, `doctor-notify-ui` (Vite dev, e.g. `11210`)                                                                                                                                  |
| 11300–11399 | `pb-config-helpers` — e.g. `pb-config-helpers-pb-plugin`, `pb-config-helpers-pb-app`, `pb-config-helpers-ts-testing`                                                                                      |
| 11400–11499 | `pb-config-write-collections` — e.g. `pb-config-write-collections-pb-plugin`, `pb-config-write-collections-pb-app`, `pb-config-write-collections-ts-testing`                                              |
| 11500–11599 | `pocketbase-helpers` — e.g. `pocketbase-helpers-go`, `pocketbase-helpers-ts`, module docs dev server                                                                                                      |
| 11600–11699 | `pb-config-runtime-secrets` — e.g. `pb-config-runtime-secrets-pb-plugin`, `pb-config-runtime-secrets-pb-app`, `pb-config-runtime-secrets-ts-testing`                                                      |
| 11800–11899 | `user-permissions-organisation` — e.g. `user-permissions-organisation-pb-plugin`, `user-permissions-organisation-pb-app`, `user-permissions-organisation-ts-testing` (including permissions-matrix tests) |
| 11900–11999 | `sportmonks` — e.g. `sport-monks-pb-plugin`, `sport-monks-pb-app`, `sport-monks-ts-testing` (e.g. `11901`), `sport-monks-ui` (Vite dev `11910`; UI request-collection Vitest PocketBase `11902`)                                                                                                              |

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
| *block* / *block+1* | Module `*-pb-app` `serve-build` / `serve-dev` scripts use that module’s port block base (e.g. `10100` / `10101` for `user-permissions-global`) |

---

## Adding a new module or app

1. **Modules:** pick the next unused **100-port** block **at or above 10100** (see the modules table). **Apps / packages / deprecated:** pick the next unused block in that layer’s table.
2. Document the block in this file before merging.
3. Point `_testsContext.ts`, `*_TestsMetadata.ts`, and serve scripts at ports **inside** the block—not ad hoc ports outside the registry.