# User Permissions Docs

Documentation for the user-permissions PocketBase plugin, built with [Docusaurus](https://docusaurus.io/).

## Installation

From the monorepo root:

```bash
pnpm install
```

Dependencies for this site are installed with the workspace; you normally do not need a separate install in this folder.

## Local Development

From the monorepo root (runs the docs site with the rest of the module):

```bash
pnpm user-permissions-dev
```

Or only this package:

```bash
cd modules/user-permissions/user-permissions-docs && pnpm run start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

## Build

```bash
npm run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

## Deployment

Using SSH:

```bash
USE_SSH=true npm run deploy
```

Not using SSH:

```bash
GIT_USER=<Your GitHub username> npm run deploy
```

If you are using GitHub Pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.
