# Pokkit Turborepo

Turborepo monorepo for Pokkit applications, shared packages, and PocketBase modules.

## Agent guidelines

### Code and responses

- Keep responses concise.
- Prefer readable code over performance optimizations.

### Pull requests

- Always raise a PR; do not wait to be asked, including for speculative or tentative work.
- As soon as you can write a clear PR title from the planned work, open the PR—before making or committing changes—so the branch exists and CI can run when commits land.

### Scope

- Make only the changes that were requested.
- Stay within that scope even if tests fail; do not broaden the change to fix failing tests unless the user asked for that.
- For work that is required but out of scope, suggest it or add an entry to the root `todos.md`; do not implement it in the same change.

### Preview deployments

- Do not set up or manage preview deployments from this repo.
- Deployments run via Dokploy; Dockerfiles here are relevant to that setup.

### Tests

- Tests run in GitHub Actions on PRs; raising a PR is enough for CI in most cases.
- Ask before running a full test suite locally unless the user wants that—it is often faster to rely on CI.
- When the requested change needs coverage, add tests to an existing suite in the same module.