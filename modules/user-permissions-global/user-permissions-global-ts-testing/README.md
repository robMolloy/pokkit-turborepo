# user-permissions-global-ts-testing

Vitest integration tests for the default-superuser PocketBase plugin against a built `user-permissions-global-pb-app` instance on port **9001** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm user-permissions-test`.

## Permissions matrix

`src/tests/permissions-matrix/` holds integration tests for this plugin’s collections. Suite names and dedicated PocketBase ports (9100+) live in `_userPermissionsMatrixTestsMetadata.ts`. Matrix case titles use **`UPP-… — {Allow|Reject|Default|N/a} {action} as {status} {role} user`**.

### Implemented

- **`globalUserPermissions`** (other users’ rows): create, create-own, delete, delete-own, list, list-own, update, update-own, view, view-own — ports **9100–9109**.
- **`users`** collection: planned matrix cases `UPP-USR-*-PLANNED-01` … `PLANNED-05` — port **9126** (`user-permissions-global-users-collection-permissions.test.ts`).
- **`plugin-tests/`**: first-user superadmin elevation and plugin wiring on port **9001**.

Organisation collections and cross-module matrix rows live under **`user-permissions-organisation-ts-testing`**, not here.