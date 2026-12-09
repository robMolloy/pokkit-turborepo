#!/usr/bin/env bash
# Blocks prompt submission after the first message until session intake is complete.
set -euo pipefail

INPUT=$(cat)
CONV_ID=$(echo "$INPUT" | jq -r '.conversation_id // empty')
PROMPT=$(echo "$INPUT" | jq -r '.prompt // ""')

ROOT="${CURSOR_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"
STATE="$ROOT/.cursor/intake-state"

if [[ -z "$CONV_ID" ]]; then
  echo '{"continue": true}'
  exit 0
fi

mkdir -p "$STATE"
echo -n "$CONV_ID" >"$STATE/active-conversation-id"

DONE="$STATE/${CONV_ID}.done"
PENDING="$STATE/${CONV_ID}.pending"
COUNT="$STATE/${CONV_ID}.submit-count"

prompt_grants_intake() {
  local p
  p=$(echo "$PROMPT" | tr '[:upper:]' '[:lower:]')
  [[ "$p" =~ ^intake: ]] && return 0
  [[ "$p" =~ ^repo[[:space:]]+defaults ]] && return 0
  [[ "$p" =~ intake[[:space:]]+complete ]] && return 0
  return 1
}

mark_done() {
  touch "$DONE"
  rm -f "$PENDING"
}

if [[ -f "$DONE" ]]; then
  echo '{"continue": true}'
  exit 0
fi

if prompt_grants_intake; then
  mark_done
  echo '{"continue": true}'
  exit 0
fi

submit_count=0
if [[ -f "$COUNT" ]]; then
  submit_count=$(cat "$COUNT")
fi

if [[ "$submit_count" -eq 0 ]]; then
  echo 1 >"$COUNT"
  touch "$PENDING"
  echo '{"continue": true}'
  exit 0
fi

if [[ -f "$PENDING" ]]; then
  jq -n \
    --arg msg "Session intake is not complete. In chat, answer the AskQuestion checklist (or pick Repo defaults). The agent must run .cursor/hooks/mark-intake-complete.sh after your answers. You can also send: intake: repo defaults" \
    '{continue: false, user_message: $msg}'
  exit 0
fi

echo '{"continue": true}'
exit 0