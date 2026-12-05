# user-permissions-pb-app-ts-testing

Vitest integration tests for the default-superuser PocketBase plugin against a built `user-permissions-pb-app` instance on port **9001** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm user-permissions-test`.

## Permissions matrix tests

`src/tests/permissions-matrix/` holds integration tests generated from **all-permissions-converted-matrix.mdx** (matrix rows plus organisation isolation and organisation-user-permissions identity-lock notes). Each case title is **`UPP-… — {Allow|Reject|Default|N/a} {action} as {status} {role} user`**. Suite names and dedicated PocketBase ports (9100+) live in `_userPermissionsMatrixTestsMetadata.ts`. Behaviour can be cross-checked against `apps/pokkit-starter/.../pokkit-db-permissions/`.

### Implementation style

- **Do not add file-local or suite-local helpers** (no `givenAdminUser()`, shared setup factories, etc.). Repeat setup inline in each `it` so the test reads as a standalone matrix row.
- **Use only imported helpers** from `@repo/pokkit-testing`, `@repo/pocketbase-ts-helpers`, `@repo/user-permissions-pb-ts-helpers`, and `@repo/add-default-superuser-pb-ts-helpers`, plus wiring constants (`_userPermissionsMatrixTestsMetadata`, `_testConstants`). The only in-file function is typically `createPbConnection`.