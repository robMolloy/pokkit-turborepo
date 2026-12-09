# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:22-alpine AS build

WORKDIR /app

RUN corepack enable

COPY . .

RUN pnpm install --frozen-lockfile --filter write-collections-docs

WORKDIR /app/modules/write-collections/write-collections-docs

RUN pnpm run build

# ---- Serve stage ----
FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=build /app/modules/write-collections/write-collections-docs/build ./build

USER node

EXPOSE 3000

CMD ["serve", "-s", "build", "-l", "3000"]