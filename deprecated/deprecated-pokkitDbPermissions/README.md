# deprecated-pokkitDbPermissions

**Deprecated.** Legacy Go PocketBase plugin that merged permissions collections from `collectionsSchema.json`, elevated the first user to approved global superadmin, and elevated organisation creators to org admins.

Do not use this package for new work. Use the [`user-permissions`](../../modules/user-permissions/user-permissions-pb-plugin) module instead (`user-permissions-pb-plugin` / `user-permissions-pb-app`).

`deprecated-pokkit-starter-db` still binds `deprecatedPokkitDbPermissions.BindFunctions` for backward compatibility with existing starter tests and deployments.