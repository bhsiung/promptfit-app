# Skill: auto-issue-pr

Create or update GitHub PRs for production issues detected by cron jobs. Deduplicates automatically.

## Usage

```bash
# From cron job or CLI
claude auto-issue-pr \
  --type tts_conflict \
  --title "TTS audio conflicts in Chinese (last 6h)" \
  --severity high \
  --search-key "tts-zh-TW-conflict" \
  --data '{
    "cancel_count": 4,
    "error_count": 2,
    "affected_clips": ["push_up_tip_zh-TW", "arnold_press_20s_zh-CN"],
    "time_window": "last 6 hours",
    "timestamp": "2026-03-31T04:57Z"
  }' \
  --dashboard-url "https://logflare.app/sources/37826?q=type%3Atts_conflict"
```

## Parameters

| Flag | Required | Description |
|------|----------|-------------|
| `--type` | ✅ | Issue category: `tts_conflict`, `db_error`, `api_timeout`, `performance_regression`, `missing_asset`, `memory_leak`, etc. |
| `--title` | ✅ | Short title (< 80 chars) |
| `--severity` | ✅ | `critical`, `high`, `medium`, `low` |
| `--search-key` | ✅ | Unique identifier for deduplication (e.g., `tts-zh-TW` or `api-5xx-latency`) |
| `--description` | ❌ | Long-form details (default: auto-generated from data) |
| `--data` | ❌ | JSON with diagnostic details (displays in PR body) |
| `--dashboard-url` | ❌ | Link to monitoring dashboard or logs |
| `--dry-run` | ❌ | Don't create PR, just report what would happen |

## Behavior

### Case 1: New Issue
- No existing PR with this `search-key`
- **Action:** Create new PR with:
  - Branch: `auto/issue-{type}-{timestamp}`
  - Label: `auto-issue`, `severity-{high|medium|...}`, `type-{tts_conflict|...}`
  - Title: `[AUTO] {type} — {title}`
  - Body: diagnostic data, dashboard link, timestamp
- **Return:** `{ action: "created", pr_number: 123, url: "..." }`

### Case 2: Existing PR for Same Issue
- Found PR with same `search-key`
- PR is still `open`
- **Action:** Add comment with:
  - Updated timestamp
  - New findings
  - Diff from previous report
- **Return:** `{ action: "updated", pr_number: 123, comment_id: 456, url: "..." }`

### Case 3: Duplicate Recently Closed
- Found closed PR with same `search-key`
- Closed less than 24 hours ago
- **Action:** Reopen with comment "Issue recurred"
- **Return:** `{ action: "reopened", pr_number: 123, url: "..." }`

### Case 4: Issue Resolved & Stale
- Found closed PR with same `search-key`
- Closed > 24 hours ago
- **Action:** Create new PR (treat as fresh incident)
- **Return:** `{ action: "created", pr_number: 124, url: "..." }`

## Response Format

```json
{
  "action": "created|updated|reopened|dry-run",
  "pr_number": 123,
  "url": "https://github.com/bhsiung/promptfit-app/pull/123",
  "message": "Created PR #123 for tts_conflict in last 6h. Severity: high",
  "timestamp": "2026-03-31T04:57:32Z"
}
```

## Examples

### TTS Conflicts
```bash
claude auto-issue-pr \
  --type tts_conflict \
  --title "Chinese TTS audio overlaps (pro tip + encouragement)" \
  --severity high \
  --search-key "tts-conflict-zh" \
  --data '{
    "cancel_count": 4,
    "error_count": 0,
    "duration": "last 6 hours",
    "affected": ["push_up_tip_zh-TW", "arnold_press_20s_zh-CN"]
  }' \
  --dashboard-url "https://logflare.app/sources/37826"
```

### API Latency Regression
```bash
claude auto-issue-pr \
  --type api_timeout \
  --title "GET /api/plan/{id} latency spike to 2.5s (p99)" \
  --severity high \
  --search-key "api-plan-latency" \
  --data '{
    "endpoint": "/api/get-plan/{id}",
    "p99_latency_ms": 2500,
    "baseline_ms": 200,
    "requests_affected": 1247,
    "duration": "last 1 hour"
  }' \
  --dashboard-url "https://example.com/grafana/latency"
```

### Missing Asset
```bash
claude auto-issue-pr \
  --type missing_asset \
  --title "404 on exercise animation WebP (dead_bug_512_f0_2x)" \
  --severity medium \
  --search-key "missing-dead-bug-webp" \
  --data '{
    "path": "/images/exercises/dead_bug_512_f0_2x.webp",
    "error_count": 47,
    "user_impact": "exercises fail to load for ~2% of sessions"
  }'
```

## Design Notes

- **Idempotent:** Running multiple times with same `--search-key` won't create duplicates
- **Stateless:** Cron job doesn't need to remember what it did last time
- **Observable:** Each PR includes timestamp, so you can see issue frequency
- **Actionable:** You review PRs, comment, close when fixed
- **Auto-cleanup:** Closed PRs for resolved issues create new ones if issue recurs (after 24h)

## Integration with Cron Jobs

Cron job template:
```bash
#!/bin/bash
# Run every 6 hours
result=$(claude auto-issue-pr --type tts_conflict ...)

if [ $? -eq 0 ]; then
  echo "Issue PR processed: $(echo $result | jq -r .url)"
  exit 0
else
  echo "CRON FAILED: Failed to create issue PR"
  exit 1
fi
```

