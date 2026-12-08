# runtime-secrets-pb-plugin

PocketBase plugin (`runtimeSecretsPbPlugin`) that adds **`runtimeSecrets`** — one row per user with global role (`standard` | `admin` | `superadmin`) and status (`pending` | `approved` | `blocked`). Permission matrices and setup: **runtime-secrets-docs** ([getting started](https://github.com/robMolloy/pokkit-turborepo/tree/main/modules/runtime-secrets/runtime-secrets-docs/docs/plugin/getting-started.mdx), [how permissions work](https://github.com/robMolloy/pokkit-turborepo/tree/main/modules/runtime-secrets/runtime-secrets-docs/docs/plugin/how-permissions-work.mdx)).

## API

- `RegisterCreateCollectionMigrations()` — creates `runtimeSecrets` and its PocketBase API rules.
- `BindElevateFirstUserToRuntimeSecretsSuperAdmin(app)` — optional hook: the **first** auth user becomes an approved global superadmin (server-side; bypasses API rules).

Also exports collection name constants and `RuntimeSecretRecordProxy` helpers.

## Rules (summary)

- Self-service: users may **create** their own row once as `standard` / `pending` (cannot choose elevated roles or statuses). They always **view** their own row; use fetch-by-id rather than list for self.
- **Other users' rows:** only **approved** global users get API access; **create**, **update**, and **delete** require approved **superadmin**. Approved superadmins cannot **update** or **delete** their **own** row via the API (use the PocketBase superuser in the admin UI).
- Does not create `organisations` or `organisationUserPermissions` — pair with **user-permissions-organisation-pb-plugin** when you need org-scoped access.

Wire-up reference: [`runtime-secrets-pb-app/src/main.go`](../runtime-secrets-pb-app/src/main.go).