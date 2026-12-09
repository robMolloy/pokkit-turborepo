# Pokkit Turborepo — instructions for AI agents

**Purpose:** Binding rules for automated coding agents in this repository. Follow these over generic defaults unless the user overrides them in chat.

## Repository context

| Item              | Value                                                    |
| ----------------- | -------------------------------------------------------- |
| Layout            | Turborepo monorepo                                       |
| Contents          | Pokkit applications, shared packages, PocketBase modules |
| CI                | GitHub Actions on pull requests                          |
| Production deploy | Dokploy; Dockerfiles in this repo are used there         |

## Code and responses

- **MUST** keep agent chat responses concise.
- **MUST** prefer readable, maintainable code over performance micro-optimizations unless the user asks otherwise.

## Pull requests (required)

1. **MUST** open a pull request for all work—including speculative or tentative changes. Do not wait for the user to ask.
2. **MUST** create a branch with a clear name and **push it to `origin` immediately** as soon as that name reflects the planned work—even when the branch has **no commits yet** (same tip as the base branch). Do not wait for a first commit before pushing; the remote branch and PR must exist early so CI and reviewers can attach to them when commits land.
3. **MUST** open the PR right after that push, using a clear title from the planned work—**before** making or committing changes when possible.

## Scope

- **MUST** make only the changes the user requested.
- **MUST NOT** broaden scope to fix failing tests unless the user explicitly asked for test fixes or broader changes.
- If something is important but **out of scope**: describe it to the user **or** add a bullet to root `todos.md`—**MUST NOT** implement it in the same change.

## Quick feedback loops (required)

- **MUST** optimize for short, tight validation loops—read the code, reason about behavior, and use **narrow** checks in the packages you touched (for example `turbo run tsc --filter=<package>`, lint, or a single focused command)—not repo-wide sweeps.
- **MUST NOT** start or keep running long-lived processes unless the user explicitly asked for that workflow in chat.
- If you want to run a long process, **MUST** ask the user before you do so.

Avoid locally (CI and human-operated environments cover these when needed):

| Kind                              | Examples in this repo                                                                                                                                                  |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preview / production deploy       | Dokploy, Docker image builds for deploy                                                                                                                                |
| Full or watch-mode tests          | `pnpm test`, `turbo run test`, `test-once` across the repo, module `*-test` scripts, Vitest watch (`vitest`, `test-ui`), `test-companion` / nodemon test rebuild loops |
| Dev servers and background stacks | `turbo run dev`, root and module `*-dev` scripts, PocketBase `serve-dev` / `serve-build`, Stripe `stripe listen`, long-running `pre-dev` hooks                         |
| Heavy monorepo builds             | `turbo run build` or large filtered builds (for example `build-whisper`, `build-deprecated-pokkit-starter`) when typecheck or a single-package build is enough         |

## Preview deployments

- **MUST NOT** set up or manage preview deployments from this repo.
- (Human context: deployments are handled via Dokploy.)

## Tests

- Raising a PR is usually enough for CI; GitHub Actions runs tests on PRs.
- **MUST NOT** run full or long-running test workflows locally unless the user explicitly asked (see **Quick feedback loops**).
- When the requested change needs coverage: add cases to an **existing** test suite in the **same** module as the change.

## User Checklist

**IMPORTANT** When each chat starts, present the user with a set of checkboxes so they can confirm which of the above they want to emphasise. Each checkbox should be a succinct version of the points above.
