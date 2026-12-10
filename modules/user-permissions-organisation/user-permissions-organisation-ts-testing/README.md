# user-permissions-organisation-ts-testing

Vitest integration tests for the `user-permissions-organisation-pb-app` PocketBase app on ports in the `11800–11899` block (`src/tests/_testsContext.ts`; see repo root `ports.md`). From the monorepo root, run `pnpm user-permissions-organisation-test`.

## Permissions matrix scaffolds

`src/tests/permissions-matrix/` contains skipped Vitest cases aligned with the organisation plugin permission docs:

- [`organisations-collection-permissions.mdx`](../user-permissions-organisation-docs/docs/plugin/permissions/organisations-collection-permissions.mdx)
- [`organisation-user-permissions-collection-permissions.mdx`](../user-permissions-organisation-docs/docs/plugin/permissions/organisation-user-permissions-collection-permissions.mdx)

Each `it.skip` title is **`UPP-… — {Allow|Reject|N/a} {action} as {status} {role} user`**. Suite names and PocketBase ports for matrix tests live in `_userPermissionsOrganisationMatrixTestsMetadata.ts` (from `11810` upward within the block). Implementations can mirror the setup used in `deprecated/deprecated-pokkit-starter-db-ts-testing/.../pokkit-db-permissions/`.