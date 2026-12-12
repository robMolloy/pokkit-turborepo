# syntax=docker/dockerfile:1

FROM golang:1.27-alpine AS build

WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY . .

ENV CGO_ENABLED=0
RUN go build -v -o /pocketbase ./modules/sportmonks/sport-monks-pb-app/src

FROM alpine:3.20

WORKDIR /app

COPY --from=build /pocketbase /app/pocketbase

ARG SPORTMONKS_API_TOKEN
RUN mkdir -p /app/pb_config && \
    printf '{"sportmonks_api_token": "%s"}' "$SPORTMONKS_API_TOKEN" > /app/pb_config/secrets.json

EXPOSE 8090

ENTRYPOINT ["/app/pocketbase"]
CMD ["serve", "--http=0.0.0.0:8090"]