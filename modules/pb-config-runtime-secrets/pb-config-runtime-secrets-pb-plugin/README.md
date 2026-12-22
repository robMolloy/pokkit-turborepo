# pb-config-runtime-secrets-pb-plugin

Go library in the `pokkit-turborepo` pb-config-runtime-secrets module.

- `RegisterCreateCollectionMigrations()` — registers collection migrations (`RegisterMigration{D}{N}_*.go` naming: letter **D** = pb-config runtime secrets; **D1** creates the `pb_config_runtime_secrets` collection with `key`, `value`, and a unique index on `key`).
- `BindMigration()` — seeds the default superuser `admin@admin.com` on up and removes that record on down.
- `LoadSecretsCollectionFromSecretsFile(app)` — reads `pb_config/secrets.json` and upserts `pb_config_runtime_secrets` records by key.
- `SyncSecretsCollectionWithSecretsFileOnServe(app)` — on serve: load from the file when it exists; otherwise write the current collection to the file.
- `WritePbConfigRuntimeSecretsToSecretsFile(app)` — writes current `pb_config_runtime_secrets` records to `pb_config/secrets.json`.
- `BindWriteSecrets(app)` — registers hooks that call `WritePbConfigRuntimeSecretsToSecretsFile` after record CRUD.
