#!/bin/bash
# PostToolUse hook: rebuild + ensure dev server after UI file changes
FILE=$(jq -r '.tool_input.file_path // .tool_response.filePath')
echo "$FILE" | grep -qE '\.(tsx|css|html|ts)$' || exit 0

cd /Users/bearhsiung/promptfit-app
pnpm build 2>&1 | tail -3

if ! curl -s -o /dev/null --max-time 2 http://localhost:8787/api/health; then
  pkill -f 'wrangler dev' 2>/dev/null
  npx wrangler dev &>/dev/null &
  sleep 5
fi

echo '{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"UI change: rebuilt and dev server at http://localhost:8787"}}'
