# user-permissions-organisation-pb-plugin

Go library in the `pokkit-turborepo` user-permissions module.

- `RegisterCreateCollectionMigrations()` — creates `organisations` and `organisationUserPermissions` collections with null API rules, then applies API rules for each collection in separate migrations (register `user-permissions-global-pb-plugin` migrations separately for `globalUserPermissions` and first-user superadmin elevation)
