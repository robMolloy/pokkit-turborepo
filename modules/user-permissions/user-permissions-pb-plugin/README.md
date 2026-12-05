# user-permissions-pb-plugin

Go library in the `pokkit-turborepo` user-permissions module.

- `RegisterCreateCollectionMigrations()` — creates `globalUserPermissions`, `organisations`, and `organisationUserPermissions` collections (including organisation-scoped `superadmin`, `admin`, and `standard` roles)
- `BindElevateFirstUserToGlobalSuperAdmin(app)` — after a user is created, provisions the first user as an approved global superadmin in `globalUserPermissions`
