# user-permissions-organisation-pb-app-ts-testing

Vitest integration tests for the default-superuser PocketBase plugin against a built `user-permissions-organisation-pb-app` instance on port **9001** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm user-permissions-test`.

## Permissions matrix scaffolds

`src/tests/permissions-matrix/` contains skipped Vitest cases aligned with the organisation plugin permission docs:

- [`organisations-collection-permissions.mdx`](../user-permissions-organisation-docs/docs/plugin/permissions/organisations-collection-permissions.mdx)
- [`organisation-user-permissions-collection-permissions.mdx`](../user-permissions-organisation-docs/docs/plugin/permissions/organisation-user-permissions-collection-permissions.mdx)

Each `it.skip` title is **`UPP-… — {Allow|Reject|N/a} {action} as {status} {role} user`** (for example, `UPP-ORG-CREATE-GLOBAL-01 — Allow create as approved global superadmin user`). Suite names and PocketBase ports (9110+) live in `_userPermissionsMatrixTestsMetadata.ts`. Implementations can mirror the setup used in `deprecated/deprecated-pokkit-starter-db-ts-testing/.../pokkit-db-permissions/`.