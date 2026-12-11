# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:22-alpine AS build

WORKDIR /app

RUN corepack enable

COPY . .

RUN pnpm install --frozen-lockfile --filter clean-example-ui

WORKDIR /app/modules/_clean-example/clean-example-ui

ARG VITE_POCKETBASE_URL
ARG VITE_APP_BASE_URL=
ARG VITE_APP_NAME=clean-example
ARG VITE_APP_DISPLAY_NAME=Clean Example

ENV VITE_POCKETBASE_URL=$VITE_POCKETBASE_URL \
    VITE_APP_BASE_URL=$VITE_APP_BASE_URL \
    VITE_APP_NAME=$VITE_APP_NAME \
    VITE_APP_DISPLAY_NAME=$VITE_APP_DISPLAY_NAME

RUN pnpm run build

# ---- Serve stage ----
FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=build /app/modules/_clean-example/clean-example-ui/dist ./dist

USER node

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]