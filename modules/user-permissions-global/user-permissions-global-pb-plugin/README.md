# user-permissions-global-pb-plugin

**Version 1.0.0** — Go library in the `pokkit-turborepo` user-permissions module.

- `RegisterCreateCollectionMigrations()` — creates the `globalUserPermissions` collection and API rules (self-create as `standard`/`pending`, superadmin-only administration of other users' rows, no self update/delete).
- `BindElevateFirstUserToGlobalSuperAdmin(app)` — after a user is created, provisions the **first** auth user as an approved global superadmin (server-side; bypasses API rules).

See **user-permissions-global-docs** for the permission matrices and onboarding flow.