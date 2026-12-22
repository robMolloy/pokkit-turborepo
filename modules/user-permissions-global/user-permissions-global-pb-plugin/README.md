# user-permissions-global-pb-plugin

PocketBase plugin (`userPermissionsPbPlugin`) that adds **`globalUserPermissions`** — one row per user with global role (`standard` | `admin` | `superadmin`) and status (`pending` | `approved` | `blocked`). Permission matrices and setup: **user-permissions-global-docs** ([getting started](https://github.com/robMolloy/pokkit-turborepo/tree/main/modules/user-permissions-global/user-permissions-global-docs/docs/plugin/getting-started.mdx), [how permissions work](https://github.com/robMolloy/pokkit-turborepo/tree/main/modules/user-permissions-global/user-permissions-global-docs/docs/plugin/how-permissions-work.mdx)).

## API

- `RegisterCreateCollectionMigrations()` — registers collection migrations **A1** then **A2** (see below).
- Collection migrations live in `RegisterMigration{A}{N}_*.go` files: **A** = global user permissions (first in the Pokkit migration letter order, before organisation **B** and Sport Monks **C+**). **A1** creates the `globalUserPermissions` schema; **A2** applies its PocketBase API rules. Further global migrations continue **A3**, **A4**, …
- `BindElevateFirstUserToGlobalSuperAdmin(app)` — optional hook: the **first** auth user becomes an approved global superadmin (server-side; bypasses API rules).

Also exports collection name constants and `GlobalUserPermissionRecordProxy` helpers.

## Rules (summary)

- Self-service: users may **create** their own row once as `standard` / `pending` (cannot choose elevated roles or statuses). They always **view** their own row; use fetch-by-id rather than list for self.
- **Other users' rows:** only **approved** global users get API access; **create**, **update**, and **delete** require approved **superadmin**. Approved superadmins cannot **update** or **delete** their **own** row via the API (use the PocketBase superuser in the admin UI).
- Does not create `organisations` or `organisationUserPermissions` — pair with **user-permissions-organisation-pb-plugin** when you need org-scoped access.

Wire-up reference: [`user-permissions-global-pb-app/src/main.go`](../user-permissions-global-pb-app/src/main.go).