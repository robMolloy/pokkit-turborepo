# syntax=docker/dockerfile:1

FROM node:20-alpine AS build

WORKDIR /app

COPY modules/user-permissions/user-permissions-docs/package.json \
  modules/user-permissions/user-permissions-docs/package-lock.json ./
RUN npm ci

COPY modules/user-permissions/user-permissions-docs/ .

RUN npm run build

FROM nginx:1.27-alpine

COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]