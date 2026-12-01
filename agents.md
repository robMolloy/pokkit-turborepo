# Pokkit Turborepo

Turborepo monorepo for all Pokkit applications and packages.

## Agent guidelines

### Code and communication

- Keep responses concise.
- Prefer readable code over performance optimizations.

### Pull requests

- Always open a PR when you make changes.
- Do not wait to be asked, including for speculative, tentative, or suggestive work.

### Scope

- Implement only what was requested; avoid scope creep.
- When other work is required but out of scope, record it in `todos.md` and suggest it—do not implement it in the same change.

### Deployments

- Do not set up or manage preview deployments from this repo.
- Previews run through Dokploy (configured outside this repo).
- Dockerfiles in this repo are used by Dokploy.