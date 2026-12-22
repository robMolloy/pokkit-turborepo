# user-permissions-organisation-pb-plugin

PocketBase plugin (`userPermissionsOrganisationPbPlugin`) that adds **`organisations`** and **`organisationUserPermissions`** (per-user, per-organisation role and status). API rules reference `globalUserPermissions`, so register **user-permissions-global-pb-plugin** migrations first. Permission matrices, getting started, and terminology: **user-permissions-organisation-docs** (`docs/plugin/`).

## API

- `RegisterCreateCollectionMigrations()` — registers collection migrations **B1**–**B4** (see below).
- Collection migrations live in `RegisterMigration{B}{N}_*.go` files: **B** = organisation permissions (after global **A**, before Sport Monks **C+**). **B1** / **B2** create `organisations` and `organisationUserPermissions` schema; **B3** / **B4** apply their PocketBase API rules.

Also exports `OrganisationRecordProxy`, `OrganisationUserPermissionRecordProxy`, and collection name constants (`userPermissionsOrganisationPbPluginHelpers`, `userPermissionsOrganisationPbPluginMigrations`).

## Rules (summary)

- **Global** approved **superadmin** (from the global plugin) can create organisations; that does **not** grant org-level admin elsewhere.
- **Organisation** approved **superadmin** administers only that organisation and **other users'** `organisationUserPermissions` rows there. Roles and statuses do not carry across organisations (`userId` + `organisationId` is unique).
- Any **approved** global user may self-request membership via **create** as `standard` / `pending`. No user may **update** or **delete** their **own** membership row via the API.

Register global migrations and `BindElevateFirstUserToGlobalSuperAdmin` alongside this plugin. Wire-up reference: [`user-permissions-organisation-pb-app/src/main.go`](../user-permissions-organisation-pb-app/src/main.go).