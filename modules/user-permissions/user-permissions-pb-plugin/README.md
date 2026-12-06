# user-permissions-pb-plugin

Go library in the `pokkit-turborepo` user-permissions module.

- `RegisterCreateCollectionMigrations()` — creates `globalUserPermissions`, `organisations`, and `organisationUserPermissions` collections and their PocketBase API rules
- `BindElevateFirstUserToGlobalSuperAdmin(app)` — after a user is created, provisions the first user as an approved global superadmin in `globalUserPermissions`

## Superadmin-only collection management

The plugin’s migrations define three collections that hold **all** global roles, organisations, and org membership. Via the PocketBase API, **only an approved global superadmin** (role `superadmin`, status `approved` in `globalUserPermissions`) may **create, update, or delete** records in those collections.

Organisation `admin` / `superadmin` roles and global `admin` / `standard` roles do **not** grant write access to `globalUserPermissions`, `organisations`, or `organisationUserPermissions`. Bootstrap with `BindElevateFirstUserToGlobalSuperAdmin`, then manage permissions through that user (or another approved global superadmin).

Docs: [user-permissions module overview](https://github.com/robMolloy/pokkit-turborepo/tree/main/modules/user-permissions/user-permissions-docs/docs) — [How permissions work](../user-permissions-docs/docs/plugin/how-permissions-work.mdx).