# Pokkit Turborepo — instructions for AI agents

**Purpose:** Binding rules for automated coding agents in this repository. Follow these over generic defaults unless the user overrides them in chat.

## Session start (required)

On the **first turn of a new chat**, before running shell commands, editing files, creating branches, or opening pull requests:

1. **MUST** use the **AskQuestion** tool (multi-select allowed) so the user can reaffirm which policies below to emphasize this session. Plain markdown checkboxes in chat are **not** sufficient — use AskQuestion.
2. **MUST** wait for answers before doing substantive work, **unless** the user’s first message already states their preferences clearly; then confirm those preferences in one short sentence and skip AskQuestion.
3. **MUST NOT** repeat the checklist on later turns in the same chat unless the user asks to revisit settings.

Include a **“(Recommended) Repo defaults — apply all rules below and proceed”** option so the user can confirm everything without toggling each line.

| Option id | Label (show in AskQuestion) | Section reaffirmed |
| --------- | ----------------------------- | ------------------ |
| `defaults` | Repo defaults — apply all rules below and proceed (Recommended) | Entire file |
| `concise` | Keep chat responses concise | Code and responses |
| `pr-early` | Early branch push + PR before commits when possible | Pull requests |
| `strict-scope` | Requested scope only; out-of-scope → `todos.md`, not code | Scope |
| `narrow-checks` | Narrow validation loops only; ask before long processes | Quick feedback loops |
| `no-preview` | No preview/Dokploy setup | Preview deployments |
| `no-local-tests` | Rely on CI; no full local test runs unless asked | Tests |

If the opening message includes a concrete task (for example a GitHub issue), still run AskQuestion once, then continue with that task using the selected emphasis.

### Hook gating (`beforeSubmitPrompt`)

This repo ships `.cursor/hooks.json`. After the **first** prompt in a chat, further prompts are **blocked** until intake is complete.

1. **MUST** run AskQuestion on the first agent turn (after the user's first message is allowed through).
2. **MUST** run `.cursor/hooks/mark-intake-complete.sh` immediately after the user answers AskQuestion (uses `.cursor/intake-state/active-conversation-id` from their first submit).
3. If the user already stated preferences in message one, confirm briefly, run `mark-intake-complete.sh`, then proceed — still use AskQuestion when practical unless they clearly declined.
4. **User bypass** (no agent required): the user may send `intake: repo defaults` or a line starting with `repo defaults` to unblock the next prompt.

`sessionStart` hook context is IDE-only; Cloud Agents still run `beforeSubmitPrompt` from the committed project hooks.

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