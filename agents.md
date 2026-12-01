# Pokkit Turborepo

Turborepo monorepo for all Pokkit applications and packages.

## Agent guidelines

### Code and communication

- Keep responses concise.
- Prefer readable code over micro-optimizations.

### Pull requests

- Always open a PR—even for speculative or tentative changes. Do not wait to be asked.

### Scope

- Avoid scope creep: implement only what was requested.
- For work outside the requested scope:
  - Suggest additional changes instead of implementing them.
  - Record follow-ups in [`todos.md`](./todos.md); do not write that code here.

### Deployments

- Do not set up preview deployments in this repo.
- Deployments are managed in Dokploy (not in this repository).
- Dockerfiles in this repo are relevant to Dokploy.