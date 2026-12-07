# user-permissions-organisation-pb-plugin

Go library (`package userPermissionsOrganisationPbPlugin`) in the `pokkit-turborepo` user-permissions-organisation module. Subpackages: `userPermissionsOrganisationPbPluginHelpers`, `userPermissionsOrganisationPbPluginMigrations`.

- `RegisterCreateCollectionMigrations()` — creates `organisations` and `organisationUserPermissions` collections with null API rules, then applies API rules for each collection in separate migrations (register `user-permissions-global-pb-plugin` migrations separately for `globalUserPermissions` and first-user superadmin elevation)
