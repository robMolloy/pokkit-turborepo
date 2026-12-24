# Pre-warmed dev image: monorepo source + pnpm and Go module caches at merge to main.
# Consumed from GHCR (tag `main`) by Cloud Agent environments or CI `container:` jobs.
FROM ubuntu:24.04

ARG NODE_VERSION=22.24.0
ARG GO_VERSION=1.27.0
ARG PNPM_VERSION=12.23.0

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    git \
    xz-utils \
    build-essential \
    python3 \
  && rm -rf /var/lib/apt/lists/* \
  && curl -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-linux-x64.tar.xz" \
    | tar -xJ -C /usr/local --strip-components=1 --no-same-owner \
  && corepack enable \
  && curl -fsSL "https://go.dev/dl/go${GO_VERSION}.linux-amd64.tar.gz" \
    | tar -C /usr/local -xzf - \
  && ln -sf /usr/local/go/bin/go /usr/local/bin/go

ENV PATH="/usr/local/go/bin:${PATH}"
ENV GOMODCACHE=/home/ubuntu/go/pkg/mod
ENV PNPM_HOME=/home/ubuntu/.local/share/pnpm
ENV PATH="${PNPM_HOME}:${PATH}"

USER ubuntu
WORKDIR /agent/repos/pokkit-turborepo

COPY --chown=ubuntu:ubuntu . .

RUN corepack prepare "pnpm@${PNPM_VERSION}" --activate \
  && pnpm install --frozen-lockfile \
  && go mod download