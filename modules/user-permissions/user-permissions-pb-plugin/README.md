# user-permissions-pb-plugin

Go library in the `pokkit-turborepo` user-permissions module.

- `RegisterCreateCollectionMigrations()` — creates `globalUserPermissions`, `organisations`, and `organisationUserPermissions` collections
- `BindElevateFirstUserToGlobalSuperAdmin(app)` — after a user is created, provisions the first user as an approved global superadmin in `globalUserPermissions`

**`globalUserPermissions` API rules:** only **approved global superadmins** may mutate records (create, update, delete; not their own row). Any **approved** global user may view and list any record. Any user may view and list **their own** row, including when not approved. See `modules/user-permissions/user-permissions-docs`.
