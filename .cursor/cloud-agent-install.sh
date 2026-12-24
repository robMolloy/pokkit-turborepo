#!/usr/bin/env bash
set -euo pipefail

[ ! -d '/agent/repos/pokkit-turborepo' ] || cd '/agent/repos/pokkit-turborepo' || exit $?

corepack enable
pnpm install --frozen-lockfile
go mod download