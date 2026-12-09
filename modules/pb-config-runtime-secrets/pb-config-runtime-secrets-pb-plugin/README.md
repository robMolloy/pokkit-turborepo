# pb-config-runtime-secrets-pb-plugin

Go library in the `pokkit-turborepo` pb-config-runtime-secrets module.

- `RegisterCreateCollectionMigrations()` — schema migration for the `pb_config_runtime_secrets` collection (`key`, `value`, unique index on `key`).
- `BindMigration()` — seeds the default superuser `admin@admin.com` on up and removes that record on down.
- `LoadSecretsCollectionFromSecretsFile(app)` — reads `pb_config/secrets.json` and upserts `pb_config_runtime_secrets` records by key.
- `SyncSecretsCollectionWithSecretsFileOnServe(app)` — on serve: load from the file when it exists; otherwise write the current collection to the file.
- `WritePbConfigRuntimeSecretsToSecretsFile(app)` — writes current `pb_config_runtime_secrets` records to `pb_config/secrets.json`.
- `BindWriteSecrets(app)` — registers hooks that call `WritePbConfigRuntimeSecretsToSecretsFile` after record CRUD.
