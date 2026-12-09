# Todos

List todos by app/module/package

## Clean example

- create a react frontend that can be reused for other projects

## Doctor-notify

- doctor-notify-db is deployed on any PR - use preview-labels for the preview deployments
- create a react frontend

## PB config runtime secrets

Scaffold only: copy `modules/user-permissions-global/` → `modules/pb-config-runtime-secrets/`. Do **not** copy `user-permissions-global-docs/` (no docs package for this module). First pass is rename-only—permissions-specific behavior stays as placeholder until a follow-up.

- [ ] Copy module tree: `user-permissions-global-pb-app`, `user-permissions-global-pb-plugin`, `user-permissions-global-ts-helpers`, `user-permissions-global-ts-testing` under `modules/pb-config-runtime-secrets/` with directory prefix `pb-config-runtime-secrets-*` (skip `user-permissions-global-docs`)
- [ ] Rename `package.json` `name` fields and workspace links: `user-permissions-global-*` → `pb-config-runtime-secrets-*`; `@repo/user-permissions-global-pb-ts-helpers` → `@repo/pb-config-runtime-secrets-pb-ts-helpers`
- [ ] Update cross-package path refs in scripts (e.g. testing `build-source` watching `../pb-config-runtime-secrets-pb-app`, workspace `link:` paths)
- [ ] Go plugin entry: rename package/import paths and symbols `userPermissionsPbPlugin` → `pbConfigRuntimeSecretsPbPlugin`; dirs `userPermissionsPbPluginHelpers` / `Hooks` / `Migrations` → `pbConfigRuntimeSecretsPbPlugin*`
- [ ] Go filenames and types: e.g. `GlobalUserPermissionRecordProxy.go` and related identifiers → pb-config-runtime-secrets naming (collection/record proxy names aligned with the new domain)
- [ ] `pb-config-runtime-secrets-pb-app/src/main.go`: wire `pb-config-runtime-secrets-pb-plugin` instead of `user-permissions-global-pb-plugin` (imports + register calls only)
- [ ] TS helpers: rename `collectionNames` / exports (`globalUserPermissions`, payload builders, etc.) to pb-config-runtime-secrets collection and helper names; keep file layout (`index.ts`, `src/helpers/`)
- [ ] TS testing: rename test file prefixes (`user-permissions-global-*` → `pb-config-runtime-secrets-*`), `_testConstants` / `_testsContext` ports and paths pointing at `pb-config-runtime-secrets-pb-app`, and dependency on `@repo/pb-config-runtime-secrets-pb-ts-helpers`
- [ ] Strip or replace README/doc links that point at `user-permissions-global-docs` or permissions-specific docs URLs (minimal placeholder text is fine)
