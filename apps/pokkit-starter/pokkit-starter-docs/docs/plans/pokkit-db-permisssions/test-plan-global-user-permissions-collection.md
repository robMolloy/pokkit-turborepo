# Test plan: `globalUserPermissions` collection

Aligned with **user-permissions-global** docs: users self-create once as `standard`/`pending`; only **approved superadmins** list, view, update, or delete **other** users' rows; nobody updates/deletes their own row via the API.

See the canonical matrices in **user-permissions-global-docs** (`global-user-permissions-collection-permissions.mdx`).

## Implementation tests

- **UPP-GUP-*** — `modules/user-permissions-global/user-permissions-global-ts-testing` (permissions matrix)
- **PDBP-GUP-*** — `apps/pokkit-starter/pokkit-starter-db-ts-testing` (starter DB sync; update when starter tests are refreshed from UPP matrix)

Fixture rows that bypass API rules use the PocketBase **superuser** (see `_globalUserPermissionsTestHelpers.ts` in the global module).