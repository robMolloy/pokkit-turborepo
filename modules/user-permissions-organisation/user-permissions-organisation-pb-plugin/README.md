# user-permissions-organisation-pb-plugin

PocketBase plugin (`userPermissionsOrganisationPbPlugin`) that adds **`organisations`** and **`organisationUserPermissions`** (per-user, per-organisation role and status). API rules reference `globalUserPermissions`, so register **user-permissions-global-pb-plugin** migrations first. Permission matrices, getting started, and terminology: **user-permissions-organisation-docs** (`docs/plugin/`).

## API

- `RegisterCreateCollectionMigrations()` — registers collection migrations **C1**–**C4** (see below).
- Collection migrations live in `RegisterMigration{C}{N}_*.go` files: **C** = organisation permissions (after global **B**, before Sport Monks **E+**). **C1** / **C2** create `organisations` and `organisationUserPermissions` schema; **C3** / **C4** apply their PocketBase API rules.

Also exports `OrganisationRecordProxy`, `OrganisationUserPermissionRecordProxy`, and collection name constants (`userPermissionsOrganisationPbPluginHelpers`, `userPermissionsOrganisationPbPluginMigrations`).

## Rules (summary)

- **Global** approved **superadmin** (from the global plugin) can create organisations; that does **not** grant org-level admin elsewhere.
- **Organisation** approved **superadmin** administers only that organisation and **other users'** `organisationUserPermissions` rows there. Roles and statuses do not carry across organisations (`userId` + `organisationId` is unique).
- Any **approved** global user may self-request membership via **create** as `standard` / `pending`. No user may **update** or **delete** their **own** membership row via the API.

Register global migrations and `BindElevateFirstUserToGlobalSuperAdmin` alongside this plugin. Wire-up reference: [`user-permissions-organisation-pb-app/src/main.go`](../user-permissions-organisation-pb-app/src/main.go).