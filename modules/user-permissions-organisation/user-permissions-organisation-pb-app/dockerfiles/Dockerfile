# syntax=docker/dockerfile:1

FROM golang:1.27-alpine AS build

WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY . .

ENV CGO_ENABLED=0
RUN go build -v -o /pocketbase ./modules/user-permissions-organisation/user-permissions-organisation-pb-app/src

FROM alpine:3.20

WORKDIR /app

COPY --from=build /pocketbase /app/pocketbase

EXPOSE 8090

ENTRYPOINT ["/bin/sh", "-c", "/app/pocketbase superuser upsert \"admin2@admin.com\" \"admin2@admin.com\" && exec /app/pocketbase \"$@\"", "--"]
CMD ["serve", "--http=0.0.0.0:8090"]