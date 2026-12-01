# Pokkit Turborepo

Turborepo monorepo for all Pokkit applications and packages.

## Agent guidelines

### Communication and code style

- Keep responses concise.
- Prefer readable code over micro-optimizations.

### Pull requests

- Open a pull request for your work without waiting to be asked, including speculative or suggestive changes.

### Scope

- Change only what was requested; avoid scope creep.
- For required work that is out of scope, note it in `todos.md` or suggest it in the PR—do not implement it in the same change set.

### Deployments

- Do not configure preview deployments in this repo; Dokploy handles deployments.
- Dockerfiles in this repo are relevant to Dokploy and should be maintained here when deployment needs change.