# runtime-secrets-pb-plugin

PocketBase plugin (`runtimeSecretsPbPlugin`) scaffold for the **`runtimeSecrets`** collection. First pass is rename-only from user-permissions-global; permissions-style API rules and hooks are placeholders until a follow-up implements real runtime-secrets behavior.

## API

- `RegisterCreateCollectionMigrations()` — schema migration for `runtimeSecrets`, then a separate rule migration for PocketBase API rules.
- `BindElevateFirstUserToGlobalSuperAdmin(app)` — placeholder hook carried over from the permissions scaffold.

Also exports collection name constants and `RuntimeSecretRecordProxy` helpers.

Wire-up reference: [`runtime-secrets-pb-app/src/main.go`](../runtime-secrets-pb-app/src/main.go).