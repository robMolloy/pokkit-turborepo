# user-permissions-organisation-pb-app-ts-testing

Vitest integration tests for the default-superuser PocketBase plugin against a built `user-permissions-organisation-pb-app` instance on port **9001** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm user-permissions-test`.

## Permissions matrix scaffolds

`src/tests/permissions-matrix/` contains skipped Vitest cases generated from **all-permissions-converted-matrix.mdx** (250 table rows plus organisation isolation and organisation-user-permissions identity-lock notes). Each `it.skip` title is **`UPP-… — {Allow|Reject|Default|N/a} {action} as {status} {role} user`** (for example, `UPP-USR-CREATE-PLANNED-01 — Allow create as approved superadmin user`). Suite names and future PocketBase ports (9100+) live in `_userPermissionsMatrixTestsMetadata.ts`. Implementations can mirror the setup used in `deprecated/deprecated-pokkit-starter-db-ts-testing/.../pokkit-db-permissions/`.
