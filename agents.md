# Pokkit Turborepo

Turborepo monorepo for all Pokkit applications and packages.

## Agent guidelines

- Keep responses concise.
- Prefer code readability over micro-optimizations.
- Always open a pull request when you make changes, including speculative or suggestive work—do not wait to be asked.
- Avoid scope creep:
  - Change only what was requested.
  - For work outside that scope, suggest follow-ups in `todos.md` instead of implementing them.

## Deployments

Preview and production deployments are handled in Dokploy, not in this repository. Dockerfiles in this repo are used by Dokploy.

<!-- test change -->