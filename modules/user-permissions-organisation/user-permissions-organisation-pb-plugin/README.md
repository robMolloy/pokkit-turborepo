# user-permissions-organisation-pb-plugin

Go library in the `pokkit-turborepo` user-permissions module.

- `RegisterCreateCollectionMigrations()` — creates `organisations` and `organisationUserPermissions` collections (register `user-permissions-global-pb-plugin` migrations separately for `globalUserPermissions`)
- `BindElevateFirstUserToGlobalSuperAdmin(app)` — after a user is created, provisions the first user as an approved global superadmin in `globalUserPermissions`
