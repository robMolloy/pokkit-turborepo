# Pokkit Turborepo — instructions for AI agents

**Purpose:** Binding rules for automated coding agents in this repository. Follow these over generic defaults unless the user overrides them in chat.

## Repository context

| Item | Value |
| --- | --- |
| Layout | Turborepo monorepo |
| Contents | Pokkit applications, shared packages, PocketBase modules |
| CI | GitHub Actions on pull requests |
| Production deploy | Dokploy; Dockerfiles in this repo are used there |

## Code and responses

- **MUST** keep agent chat responses concise.
- **MUST** prefer readable, maintainable code over performance micro-optimizations unless the user asks otherwise.

## Pull requests (required)

1. **MUST** open a pull request for all work—including speculative or tentative changes. Do not wait for the user to ask.
2. **MUST** open the PR as soon as you can write a clear title from the planned work—**before** making or committing changes—so the branch exists and CI can run when commits land.

## Scope

- **MUST** make only the changes the user requested.
- **MUST NOT** broaden scope to fix failing tests unless the user explicitly asked for test fixes or broader changes.
- If something is important but **out of scope**: describe it to the user **or** add a bullet to root `todos.md`—**MUST NOT** implement it in the same change.

## Preview deployments

- **MUST NOT** set up or manage preview deployments from this repo.
- (Human context: deployments are handled via Dokploy.)

## Tests

- Raising a PR is usually enough for CI; GitHub Actions runs tests on PRs.
- **MUST** ask the user before running a full test suite locally unless they requested local runs (CI is often faster).
- When the requested change needs coverage: add cases to an **existing** test suite in the **same** module as the change.