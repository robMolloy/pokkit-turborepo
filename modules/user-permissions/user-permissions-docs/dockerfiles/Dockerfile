# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:22-alpine AS build

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY modules/user-permissions/user-permissions-docs/package.json ./modules/user-permissions/user-permissions-docs/
RUN pnpm install --frozen-lockfile --filter user-permissions-docs

COPY modules/user-permissions/user-permissions-docs ./modules/user-permissions/user-permissions-docs

WORKDIR /app/modules/user-permissions/user-permissions-docs

ARG VITE_BASE_PATH
ENV VITE_BASE_PATH=${VITE_BASE_PATH}

ARG VITE_DEPLOYMENT_BY
ENV VITE_DEPLOYMENT_BY=${VITE_DEPLOYMENT_BY}

RUN echo "VITE_BASE_PATH=[$VITE_BASE_PATH]"
RUN echo "VITE_DEPLOYMENT_BY=[$VITE_DEPLOYMENT_BY]"

RUN pnpm run build

# ---- Serve stage ----
FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=build /app/modules/user-permissions/user-permissions-docs/build ./build

USER node

EXPOSE 3000

CMD ["serve", "-s", "build", "-l", "3000"]