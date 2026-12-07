# Test plan: `globalUserPermissions` collection

Aligned with **user-permissions-global** docs: users self-create once as `standard`/`pending`; only **approved superadmins** list, view, create, update, or delete **other** users' rows; nobody updates/deletes their own row via the API.

See the canonical matrices in **user-permissions-global-docs** (`global-user-permissions-collection-permissions.mdx`).

## Implementation tests

- **UPP-GUP-*** — `modules/user-permissions-global/user-permissions-global-ts-testing` (permissions matrix)
- **PDBP-GUP-*** — `deprecated/deprecated-pokkit-starter-db-ts-testing` (starter DB sync; update when starter tests are refreshed from UPP matrix)

Fixture rows that bypass API rules authenticate as the PocketBase **superuser** inline in each matrix test.