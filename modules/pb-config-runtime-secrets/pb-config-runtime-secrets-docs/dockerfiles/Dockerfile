# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:22-alpine AS build

WORKDIR /app

RUN corepack enable

COPY . .

RUN pnpm install --frozen-lockfile --filter pb-config-runtime-secrets-docs

WORKDIR /app/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-docs

RUN pnpm run build

# ---- Serve stage ----
FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=build /app/modules/pb-config-runtime-secrets/pb-config-runtime-secrets-docs/build ./build

USER node

EXPOSE 3000

CMD ["serve", "-s", "build", "-l", "3000"]