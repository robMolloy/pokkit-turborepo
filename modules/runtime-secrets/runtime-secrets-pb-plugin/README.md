# runtime-secrets-pb-plugin

Go library in the `pokkit-turborepo` runtime-secrets module.

- `RegisterCreateCollectionMigrations()` — schema migration for the `runtime_secrets` collection (`key`, `value`, unique index on `key`).
- `BindMigration()` — seeds the default superuser `admin@admin.com` on up and removes that record on down.
