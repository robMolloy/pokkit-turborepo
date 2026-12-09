#!/usr/bin/env bash
# IDE-only (not Cloud Agents): inject intake reminder into new Composer sessions.
set -euo pipefail
cat >/dev/null

cat <<'EOF'
{
  "env": {
    "POKKIT_SESSION_INTAKE_REQUIRED": "1"
  },
  "additional_context": "New chat: follow AGENTS.md Session start. Use AskQuestion on the first turn, then run .cursor/hooks/mark-intake-complete.sh so beforeSubmitPrompt allows further messages. Until intake is complete, the user's second prompt may be blocked by hooks."
}
EOF
exit 0