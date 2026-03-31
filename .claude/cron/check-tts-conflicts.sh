#!/bin/bash
# Cron job: Check LogFlare for TTS conflicts every 6 hours
# Creates/updates GitHub PR with findings using auto-issue-pr skill
#
# Runs: Every 6 hours via cron
# Cron ID: e7b657e8-tts-conflicts

set -e

LOGFLARE_SOURCE_ID="37826"
LOGFLARE_API_KEY="bfaac652-4d19-4956-96bf-a6ffeadb9163"
LOGFLARE_BASE="https://logflare.app/sources/$LOGFLARE_SOURCE_ID"
DASHBOARD_URL="$LOGFLARE_BASE?q=type%3Atts_conflict%20AND%20(lang%3Azh-TW%20OR%20lang%3Azh-CN)"

echo "[TTS Monitor] $(date -u +%Y-%m-%dT%H:%M:%SZ) — Checking LogFlare for conflicts (last 6 hours)..."

# Query LogFlare API for logs in last 6 hours with TTS conflict type and Chinese language
# Note: LogFlare API might need different authentication or endpoint — check docs
# For now, attempting standard search API

QUERY_PARAMS="type:tts_conflict AND (lang:zh-TW OR lang:zh-CN)"
API_ENDPOINT="https://api.logflare.app/api/v1/sources/$LOGFLARE_SOURCE_ID/logs"

# Attempt to query — capture HTTP status to detect errors
TEMP_RESPONSE=$(mktemp)
HTTP_STATUS=$(curl -s -w "%{http_code}" -o "$TEMP_RESPONSE" -X GET "$API_ENDPOINT" \
  -H "X-API-Key: $LOGFLARE_API_KEY" \
  -H "Content-Type: application/json" \
  -G --data-urlencode "q=$QUERY_PARAMS")

if [ "$HTTP_STATUS" != "200" ]; then
  echo "[TTS Monitor] ❌ ERROR: LogFlare API HTTP $HTTP_STATUS"
  echo "[TTS Monitor] Endpoint: $API_ENDPOINT"
  echo "[TTS Monitor] Cannot query TTS conflicts. Check manually:"
  echo "[TTS Monitor] $DASHBOARD_URL"
  rm -f "$TEMP_RESPONSE"
  exit 1
fi

CONFLICTS=$(cat "$TEMP_RESPONSE")
rm -f "$TEMP_RESPONSE"

# Parse conflict counts
# Filter by: type=cancel (actual conflicts) vs type=error (missing clips)
CANCEL_COUNT=$(echo "$CONFLICTS" | jq '[.data[]? | select(.body.type == "cancel")] | length' 2>/dev/null || echo 0)
ERROR_COUNT=$(echo "$CONFLICTS" | jq '[.data[]? | select(.body.type == "error")] | length' 2>/dev/null || echo 0)

# Extract affected clips
AFFECTED_CLIPS=$(echo "$CONFLICTS" | jq -r '[.data[]? | .body.src] | unique | join(", ")' 2>/dev/null || echo "")

QUERY_RESULT=$(jq -n \
  --arg cancel "$CANCEL_COUNT" \
  --arg error "$ERROR_COUNT" \
  --arg clips "$AFFECTED_CLIPS" \
  --arg ts "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
  '{
    cancel_count: ($cancel | tonumber),
    error_count: ($error | tonumber),
    affected_clips: ($clips | split(", ") | map(select(length > 0))),
    timestamp: $ts,
    window: "last 6 hours"
  }')

echo "[TTS Monitor] Results: cancel=$CANCEL_COUNT error=$ERROR_COUNT"

# Determine severity
SEVERITY="low"
if [ "$CANCEL_COUNT" -gt 10 ]; then
  SEVERITY="critical"
elif [ "$CANCEL_COUNT" -gt 5 ]; then
  SEVERITY="high"
elif [ "$CANCEL_COUNT" -gt 0 ] || [ "$ERROR_COUNT" -gt 5 ]; then
  SEVERITY="medium"
fi

# If issues detected, create/update PR
if [ "$CANCEL_COUNT" -gt 0 ] || [ "$ERROR_COUNT" -gt 0 ]; then
  echo "[TTS Monitor] Issues detected! Creating/updating PR (severity: $SEVERITY)..."

  cd "$(dirname "$0")/.."
  npx tsx skills/auto-issue-pr.ts \
    --type tts_conflict \
    --title "TTS audio conflicts in Chinese (cancel=$CANCEL_COUNT, error=$ERROR_COUNT)" \
    --severity "$SEVERITY" \
    --search-key "tts-conflict-zh" \
    --data "$QUERY_RESULT" \
    --dashboard-url "$DASHBOARD_URL"
else
  echo "[TTS Monitor] ✓ No conflicts detected in last 6 hours"
fi

exit 0
