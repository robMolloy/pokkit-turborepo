# Pokkit Turborepo

Turborepo monorepo for all Pokkit applications and packages.

## Agent guidelines

- Keep responses concise.
- Prefer readable code over performance micro-optimizations.
- Always open a pull request for your changes.
  - Do this even when work is speculative, tentative, or suggestive—do not wait to be asked.
- Avoid scope creep.
  - Implement only what was requested; do not add unrelated changes.
  - For needed work outside the request, describe the follow-up instead of implementing it, and record it in [todos.md](todos.md).

## Deployments

Cursor agents do not manage preview deployments here. Deployments run through Dokploy (not this repo). Dockerfiles in this repository are what Dokploy uses.