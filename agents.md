# Pokkit Turborepo

## This is a turborepo monorepo that holds all "Pokkit" applications and packages

## Agent guidelines

- Responses should be concise
- Readability of code is always more important than performance
- Always raise a PR!
  - Even if changes are speculative, tentaive or suggestive do not wait to be told to raise a PR
- Scope-creep is bad
  - Only create the changes that have been requested, don't add anything else
  - For required changes outside of scope
    - Suggest addditional changes are made (do not write the code)
    - Use the todos.md file (do not write the code)
- Cursor does not need to take care of preview deployments;
  - Deployments are set up in dokploy - not in this repo
  - There are dockerfiles in this repo which are relevant to dokploy
