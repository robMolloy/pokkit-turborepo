# Pokkit Turborepo

Turborepo monorepo for all Pokkit applications and packages.

## Agent guidelines

- Keep responses concise.
- Prefer code readability over performance.
- Always open a pull request, including for speculative or tentative changes—do not wait to be asked.
- Avoid scope creep:
  - Change only what was requested.
  - For work outside that scope, suggest follow-ups in `todos.md` instead of implementing them.
- Preview deployments are handled outside this repo:
  - Dokploy manages deployments.
  - Dockerfiles in this repo are relevant to Dokploy.