---
name: delete-open-prs-branches
description: Closes every open pull request on the current repository and deletes associated remote and local branches. Use when the user asks to delete open PRs, close all PRs, remove stale branches, or clean up the repo after agent work. Requires explicit confirmation before any destructive step.
---

# Delete open PRs and branches

Destructive workflow. Do not run partial steps or guess scope. The user must explicitly ask to delete **all** open PRs (or confirm the exact list you show).

## Hard stops

Never delete or close:

- The repository default branch (`main`, `master`, or whatever `origin/HEAD` points at)
- Any branch the user did not include in the confirmed list (when they name specific PRs/branches only, follow that narrower scope instead of this skill’s “all open” path)

If the user only names specific PRs or branches, skip the “all open” enumeration and operate only on those targets after confirming the list.

## Workflow

Copy and track:

```
Task progress:
- [ ] Identify repo and default branch
- [ ] List all open PRs with number, title, head branch
- [ ] Present summary; get explicit user confirmation
- [ ] Close each PR
- [ ] Delete each head branch on origin (when deletable)
- [ ] Delete matching local branches
- [ ] Report results and failures
```

### Step 1: Identify repository

From the workspace git root:

```bash
git remote get-url origin
git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null || echo refs/remotes/origin/main
```

Default branch name is the last segment of `origin/HEAD` (e.g. `main`).

### Step 2: List open PRs

Prefer GitHub MCP (`list_pull_requests` with `state: open`) or:

```bash
gh pr list --state open --json number,title,headRefName,baseRefName,isCrossRepository
```

Build a table for the user: PR number, title, head branch, base branch, fork (`isCrossRepository` / `headRepo`).

If the list is empty, stop and report; no confirmation needed.

### Step 3: Mandatory confirmation

Show every PR that will be **closed** and every **head branch** that will be **deleted** on `origin` (and locally if present).

Ask the user to confirm in clear terms (e.g. “yes, close all open PRs and delete their branches”). Do not proceed on vague assent or on a single PR named without confirming the full set when the request was “all open”.

### Step 4: Close each PR

Use `ManagePullRequest` with `action: set_pr_status`, `status: closed`, and `pr_url` or `branch_name` per PR.

Do not use `gh pr close` or forge CLIs for close/status when `ManagePullRequest` is available.

Process PRs in any order; if one fails, record the error and continue with the rest unless the user said to stop on first error.

### Step 5: Delete remote branches

For each closed PR’s **head branch** on **this** repository:

```bash
git push origin --delete <headRefName>
```

Skip remote deletion when:

- Head branch equals the default branch (should not happen for normal PRs; still skip)
- PR is from a fork (`isCrossRepository` true): closing the PR is enough; you cannot delete the contributor’s branch on their fork via `origin`
- Push fails with protected branch, permissions, or “remote ref does not exist” — record and continue

### Step 6: Delete local branches

List locals that track or match deleted heads:

```bash
git branch --list
git fetch origin --prune
```

For each head branch name (same repo only):

```bash
git checkout main   # or the default branch
git branch -D <branch>   # use -D if not fully merged after PR close
```

Do not delete the branch you are currently on; switch to default first.

### Step 7: Report

Summarize:

| PR | Close | Remote branch delete | Local delete | Notes |
|----|-------|----------------------|--------------|-------|

Call out anything left open, any branch still on origin, and follow-up actions (e.g. branch protection, fork PRs).

## Edge cases

- **Draft PRs**: Same close + delete flow after confirmation.
- **Stacked PRs**: Closing children may leave orphaned stack metadata; still close/delete per user request and note stack relationships in the report.
- **PR already closed**: Still attempt remote/local branch cleanup if the branch exists and was in the confirmed list.
- **Multiple PRs, same head branch**: Close all PRs; delete the branch once.
- **Agent branch naming** (`cursor/<name>-b95c`): No special case; treated like any other head branch once confirmed.

## What this skill does not do

- Does not merge PRs
- Does not delete closed PRs from GitHub history (only closes open ones)
- Does not delete branches with no open PR unless the user explicitly lists those branch names in a separate request