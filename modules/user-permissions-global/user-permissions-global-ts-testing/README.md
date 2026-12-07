# user-permissions-global-ts-testing

Vitest integration tests for the default-superuser PocketBase plugin against a built `user-permissions-global-pb-app` instance on port **9001** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm user-permissions-test`.

## Permissions matrix

`src/tests/permissions-matrix/` holds integration tests for this plugin’s collections. Suite names and dedicated PocketBase ports (9100+) live in `_userPermissionsMatrixTestsMetadata.ts`. Matrix case titles use **`UPP-… — {Allow|Reject|Default|N/a} {action} as {status} {role} user`** (for example, `UPP-GUP-CREATE-OTHER-01 — Allow create as approved superadmin user`).

### Implemented

- **`globalUserPermissions`** (other users’ rows): create, create-own, delete, delete-own, list, list-own, update, update-own, view, view-own — ports **9100–9109**.
- **`plugin-tests/`**: first-user superadmin elevation and plugin wiring on port **9001**.

Implementations can mirror the setup used in `apps/pokkit-starter/.../pokkit-db-permissions/`.

### Skipped (25)

Only the PocketBase **`users`** collection matrix is still a scaffold. Every case is an empty `it.skip` in `user-permissions-global-users-collection-permissions.test.ts` (port **9126**, suite `userPermissionsMatrixUsersCollectionPermissions`):

| IDs | Actor | Actions (all skipped) |
|-----|--------|------------------------|
| `UPP-USR-*-PLANNED-01` | pending superadmin | create (allow), view/list (default), update/delete (allow) |
| `UPP-USR-*-PLANNED-02` | approved superadmin | same five CRUD cases |
| `UPP-USR-*-PLANNED-03` | blocked superadmin | same five CRUD cases |
| `UPP-USR-*-PLANNED-04` | any global admin | create, view, list, update, delete (all default) |
| `UPP-USR-*-PLANNED-05` | any global standard user | same five default CRUD cases |

Organisation collections and cross-module matrix rows live under **`user-permissions-organisation-ts-testing`**, not here.