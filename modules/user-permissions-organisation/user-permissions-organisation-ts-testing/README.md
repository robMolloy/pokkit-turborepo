# user-permissions-organisation-ts-testing

Vitest integration tests for the `user-permissions-organisation-pb-app` PocketBase app on port **11800** (`src/tests/_testsContext.ts`). From the monorepo root, run `pnpm user-permissions-organisation-test`.

## Permissions matrix scaffolds

`src/tests/permissions-matrix/` contains skipped Vitest cases aligned with the organisation plugin permission docs:

- [`organisations-collection-permissions.mdx`](../user-permissions-organisation-docs/docs/plugin/permissions/organisations-collection-permissions.mdx)
- [`organisation-user-permissions-collection-permissions.mdx`](../user-permissions-organisation-docs/docs/plugin/permissions/organisation-user-permissions-collection-permissions.mdx)

Each `it.skip` title is **`UPP-… — {Allow|Reject|N/a} {action} as {status} {role} user`**. Suite names and PocketBase ports (11810+) live in `_userPermissionsOrganisationMatrixTestsMetadata.ts`. Implementations can mirror the setup used in `deprecated/deprecated-pokkit-starter-db-ts-testing/.../pokkit-db-permissions/`.