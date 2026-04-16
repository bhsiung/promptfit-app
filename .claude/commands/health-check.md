---
description: Run project health check — pulls Umami, PageSpeed, LogFlare, GSC, GitHub, detects problems, creates issues, alerts Telegram.
---

# Health Check

You are running an automated health check for PromptFit. Pull data from all sources, analyze for problems, create GitHub issues for new problems, and send a concise Telegram alert.

## Mode

$ARGUMENTS defaults to "daily". Accepted: "daily" or "weekly".

- **daily**: PageSpeed (homepage only), LogFlare errors (24h), GitHub open issues. Only alert if NEW problems found.
- **weekly**: All of daily + Umami funnel (7d), GSC search data (7d), all PSI pages. Always send a 5-line weekly summary.

## Step 1: Pull data

Run `python3 tools/health-check.py --mode $ARGUMENTS --dry-run` to collect data from all sources. The script prints detected problems but does NOT create issues or send Telegram in dry-run mode.

## Step 2: Analyze

Review the dry-run output. For each detected problem:
1. Check if there's already an open GitHub issue tracking it (dedup)
2. Assess severity: is this worth creating an issue or is it noise?
3. For new problems, decide on a clear title, label, and actionable description

Use your judgment — the script uses static thresholds, but you can override if context makes a problem more or less important.

## Step 3: Create issues

For each genuinely new problem, create a GitHub issue using `gh issue create`. Include:
- What was detected and the specific numbers
- Why it matters (impact on users, SEO, retention)
- Suggested investigation or fix direction
- Label: `bug`, `performance`, or `enhancement`

Prefix auto-created issue titles with `[auto]` so they're distinguishable.

## Step 4: Send Telegram

Send a concise alert to Telegram using curl:
```
curl -s "https://api.telegram.org/bot$(cat .telegram-bot-token)/sendMessage" \
  -d chat_id=6815525204 \
  -d "text=<your message>"
```

**Daily format** (only if new problems found):
```
🏥 Health Alert — MM/DD
🆕 N new issues created:
  🔴 #XX <title>
  🟡 #YY <title>
⏳ N known issues still open
```

**Weekly format** (always send):
```
📊 Weekly — MM/DD
👥 X visitors / Y pageviews
🏋️ X started → Y completed (Z%)
🔍 GSC: X clicks / Y impressions
📋 N open issues (X new this week)
```

If nothing is wrong, don't send anything on daily. Silence = good news.

## Thresholds

| Metric | Threshold | Severity |
|--------|-----------|----------|
| Mobile LCP | > 2.5s | high |
| Mobile perf score | < 80 | high |
| client_js_error / day | > 5 | high |
| auth_login_failed / day | > 20 | medium |
| Workout completion rate | < 30% | high |
| tts_conflict / day | > 200 | low |
