#!/usr/bin/env bash
# Mark the current (or given) conversation's intake complete. Agents call this after AskQuestion.
set -euo pipefail

ROOT="${CURSOR_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
STATE="$ROOT/.cursor/intake-state"
CONV_ID="${1:-}"

if [[ -z "$CONV_ID" && -f "$STATE/active-conversation-id" ]]; then
  CONV_ID=$(cat "$STATE/active-conversation-id")
fi

if [[ -z "$CONV_ID" ]]; then
  echo "Usage: $0 [conversation_id]  (or set active-conversation-id via a prior prompt submit)" >&2
  exit 1
fi

mkdir -p "$STATE"
touch "$STATE/${CONV_ID}.done"
rm -f "$STATE/${CONV_ID}.pending"
echo "Intake complete for conversation ${CONV_ID}"