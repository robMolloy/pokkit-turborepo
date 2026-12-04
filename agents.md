# Pokkit Turborepo

## This is a turborepo monorepo that holds all "Pokkit" applications and packages

## Agent guidelines

- Responses should be concise
- Readability of code is always more important than performance
- Always raise a PR!
  - Create a PR immediately once you know enough about the upcoming changes to give a clear title, and before any changes have been made
  - Create the PR before committing changes, so the branch exists and CI can run as soon as commits land
  - Even if changes are speculative, tentaive or suggestive do not wait to be told to raise a PR
- Scope-creep is bad
  - Only create the changes that have been requested, don't add anything else
  - Stay within the requested scope even if that causes tests to fail; do not broaden the change to fix failing tests unless the user asked for that
  - For required changes outside of scope
    - Suggest addditional changes are made (do not write the code)
    - Use the todos.md file (do not write the code)
- Cursor does not need to take care of preview deployments;
  - Deployments are set up in dokploy - not in this repo
  - There are dockerfiles in this repo which are relevant to dokploy
- Cursor does not need to take care of running the tests;
  - If it is helpful to run a test suite, ask before doing so - it is helpful to make the changes quickly
  - Tests are run in github actions when a PR is created
    - Create the PR so that the tests run in a visible environment
  - Specific changes may need to be tested so add new tests to an existing test suite in the same module
