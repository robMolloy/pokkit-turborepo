# deprecated-pokkit-db-permissions-ts-helpers

**Deprecated.** Workspace package `@repo/deprecated-pokkit-db-permissions-ts-helpers` — TypeScript helpers for the legacy pokkit DB permissions collections (test payload builders, collection name constants, and UI helpers such as `createGlobalUserPermissionRecord`).

Do not add new dependencies on this package. Use [`user-permissions-global-ts-helpers`](../../modules/user-permissions-global/user-permissions-global-ts-helpers) from the `user-permissions-global` module for new code.

Existing consumers (`deprecated-pokkit-starter-db-ts-testing`, `deprecated-pokkit-starter-ui`) remain wired to this package until they are migrated.