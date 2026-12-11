# syntax=docker/dockerfile:1

# ---- Build stage ----
FROM node:22-alpine AS build

WORKDIR /app

RUN corepack enable

COPY . .

RUN pnpm install --frozen-lockfile --filter doctor-notify-ui

WORKDIR /app/modules/doctor-notify/doctor-notify-ui

ARG VITE_POCKETBASE_URL
ARG VITE_APP_BASE_URL=
ARG VITE_APP_NAME=doctor-notify
ARG VITE_APP_DISPLAY_NAME=Doctor Notify

ENV VITE_POCKETBASE_URL=$VITE_POCKETBASE_URL \
    VITE_APP_BASE_URL=$VITE_APP_BASE_URL \
    VITE_APP_NAME=$VITE_APP_NAME \
    VITE_APP_DISPLAY_NAME=$VITE_APP_DISPLAY_NAME

RUN pnpm run build

# ---- Serve stage ----
FROM node:22-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=build /app/modules/doctor-notify/doctor-notify-ui/dist ./dist

USER node

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]