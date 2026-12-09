# pb-config-runtime-secrets-pb-plugin

Go library in the `pokkit-turborepo` pb-config-runtime-secrets module.

- `RegisterCreateCollectionMigrations()` — schema migration for the `pb_config_runtime_secrets` collection (`key`, `value`, unique index on `key`).
- `BindMigration()` — seeds the default superuser `admin@admin.com` on up and removes that record on down.
- `BindWriteSecrets(app)` — registers hooks that export `pb_config_runtime_secrets` records to `pb_config/secrets.json` on serve and after record CRUD.
