# Pokkit Turborepo

Turborepo monorepo for all Pokkit applications and packages.

## Agent guidelines

- Keep responses concise.
- Prefer code readability over performance.
- Always open a pull request for completed work, including speculative or tentative changes—do not wait to be asked.
- Avoid scope creep: implement only what was requested.
  - If related work is required but out of scope, describe it in chat and add items to the root [`todos.md`](./todos.md). Do not implement that work in the same change.
- Preview deployments are managed in Dokploy, not in this repository.
  - Dockerfiles in this repo are relevant to Dokploy; agents do not need to configure or run preview deployments.