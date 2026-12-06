# user-permissions-global-pb-plugin

Go library in the `pokkit-turborepo` user-permissions module.

- `RegisterCreateCollectionMigrations()` — creates the `globalUserPermissions` collection
- `BindElevateFirstUserToGlobalSuperAdmin(app)` — after a user is created, provisions the first user as an approved global superadmin in `globalUserPermissions`
