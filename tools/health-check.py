#!/usr/bin/env python3
"""PromptFit health monitor — detects problems, creates issues, alerts on Telegram."""

import argparse
import json
import os
import subprocess
import sys
import urllib.request
import urllib.parse
from datetime import datetime, timedelta, timezone

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# --- Config ---

UMAMI_WEBSITE_ID = "2638a737-2e9d-4f8e-af85-46dfcd34bdba"
UMAMI_API = "https://api.umami.is/v1"
LOGFLARE_SOURCE_UUID = "bfaac652-4d19-4956-96bf-a6ffeadb9163"
GSC_PROPERTY = "sc-domain:promptfit.coach"
SITE_URL = "https://promptfit.coach"
TELEGRAM_CHAT_ID = "6815525204"
GH_REPO = "bhsiung/promptfit-app"
PSI_PAGES = ["/", "/train", "/library"]

# Thresholds — cross any of these → create issue + alert
THRESHOLDS = {
    "lcp_mobile_ms": 2500,           # Google CWV good threshold
    "perf_mobile_min": 80,           # Lighthouse score
    "js_errors_daily_max": 5,        # client_js_error events per day
    "completion_rate_min": 0.30,     # workout started → completed
    "bounce_rate_max": 0.50,         # Umami bounce rate
    "login_failed_daily_max": 20,    # suspicious auth failures
    "tts_conflict_daily_max": 200,   # log noise threshold
}


def load_dev_vars():
    path = os.path.join(PROJECT_ROOT, ".dev.vars")
    vals = {}
    if os.path.exists(path):
        for line in open(path):
            line = line.strip()
            if "=" in line and not line.startswith("#"):
                k, v = line.split("=", 1)
                vals[k.strip()] = v.strip()
    return vals


def api_get(url, headers=None):
    hdrs = {"User-Agent": "PromptFit-HealthCheck/1.0"}
    if headers:
        hdrs.update(headers)
    req = urllib.request.Request(url, headers=hdrs)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read())
    except Exception as e:
        return {"error": str(e)}


def api_post(url, data, headers=None):
    body = json.dumps(data).encode()
    hdrs = {"Content-Type": "application/json", "User-Agent": "PromptFit-HealthCheck/1.0"}
    if headers:
        hdrs.update(headers)
    req = urllib.request.Request(url, data=body, headers=hdrs, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read())
    except Exception as e:
        return {"error": str(e)}


# --- Data Sources ---

def fetch_umami(api_key, days=7):
    now_ms = int(datetime.now().timestamp() * 1000)
    start_ms = int((datetime.now() - timedelta(days=days)).timestamp() * 1000)
    base = f"{UMAMI_API}/websites/{UMAMI_WEBSITE_ID}"
    headers = {"x-umami-api-key": api_key}
    stats = api_get(f"{base}/stats?startAt={start_ms}&endAt={now_ms}", headers)
    events = api_get(f"{base}/metrics?startAt={start_ms}&endAt={now_ms}&type=event", headers)
    return {"stats": stats, "events": events}


def fetch_psi(api_key):
    results = {}
    for page in PSI_PAGES:
        url = f"{SITE_URL}{page}"
        psi_url = (
            f"https://www.googleapis.com/pagespeedonline/v5/runPagespeed"
            f"?url={urllib.parse.quote(url, safe='')}"
            f"&strategy=mobile&category=performance&key={api_key}"
        )
        data = api_get(psi_url)
        if "error" not in data:
            audits = data.get("lighthouseResult", {}).get("audits", {})
            cats = data.get("lighthouseResult", {}).get("categories", {})
            lcp_ms = audits.get("largest-contentful-paint", {}).get("numericValue", 0)
            results[page] = {
                "perf": int((cats.get("performance", {}).get("score", 0) or 0) * 100),
                "lcp_ms": lcp_ms,
                "lcp_display": audits.get("largest-contentful-paint", {}).get("displayValue", "?"),
            }
    return results


def fetch_logflare(access_token):
    headers = {"Authorization": f"Bearer {access_token}"}
    endpoint = api_post(
        "https://api.logflare.app/api/endpoints",
        {
            "name": f"hc-{int(datetime.now().timestamp())}",
            "query": (
                "SELECT t.event_message, COUNT(*) as cnt "
                "FROM `promptfit.coach` AS t "
                "WHERE t.timestamp > TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 DAY) "
                "GROUP BY t.event_message ORDER BY cnt DESC LIMIT 20"
            ),
            "source_ids": [LOGFLARE_SOURCE_UUID],
            "language": "bq_sql",
            "cache_duration_seconds": 0,
        },
        headers,
    )
    if "error" in endpoint:
        return {"error": endpoint["error"]}
    token = endpoint.get("token", "")
    result = api_get(f"https://api.logflare.app/api/endpoints/query/{token}", headers)
    eid = endpoint.get("id")
    if eid:
        try:
            req = urllib.request.Request(
                f"https://api.logflare.app/api/endpoints/{eid}",
                headers={**headers, "User-Agent": "PromptFit-HealthCheck/1.0"},
                method="DELETE",
            )
            urllib.request.urlopen(req, timeout=10)
        except Exception:
            pass
    event_map = {r.get("event_message", "?"): r.get("cnt", 0) for r in result.get("result", [])}
    return {"events": event_map}


def fetch_gsc(days=7):
    try:
        token = subprocess.check_output(
            ["gcloud", "auth", "application-default", "print-access-token"],
            stderr=subprocess.DEVNULL,
        ).decode().strip()
    except Exception:
        return {"error": "gcloud ADC not available"}
    start = (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%d")
    end = (datetime.now(timezone.utc) - timedelta(days=1)).strftime("%Y-%m-%d")
    encoded_prop = urllib.parse.quote(GSC_PROPERTY, safe="")
    base = f"https://searchconsole.googleapis.com/webmasters/v3/sites/{encoded_prop}/searchAnalytics/query"
    headers = {"Authorization": f"Bearer {token}", "x-goog-user-project": "promptfit-491209"}
    queries = api_post(base, {"startDate": start, "endDate": end, "dimensions": ["query"], "rowLimit": 15}, headers)
    pages = api_post(base, {"startDate": start, "endDate": end, "dimensions": ["page"], "rowLimit": 10}, headers)
    return {
        "total_impressions": sum(r.get("impressions", 0) for r in queries.get("rows", [])),
        "total_clicks": sum(r.get("clicks", 0) for r in queries.get("rows", [])),
        "top_queries": queries.get("rows", [])[:5],
        "top_pages": pages.get("rows", [])[:5],
    }


def fetch_github():
    try:
        out = subprocess.check_output(
            ["gh", "issue", "list", "--repo", GH_REPO, "--state", "open", "--limit", "50",
             "--json", "number,title,labels"],
            stderr=subprocess.DEVNULL,
        ).decode()
        issues = json.loads(out)
        return {"total": len(issues), "issues": issues}
    except Exception as e:
        return {"error": str(e)}


# --- Problem Detection ---

def detect_problems(umami, psi, logflare, gsc, github):
    """Compare data against thresholds, return list of problems."""
    problems = []

    # Performance
    for page, data in psi.items():
        if data.get("lcp_ms", 0) > THRESHOLDS["lcp_mobile_ms"]:
            problems.append({
                "severity": "high",
                "category": "performance",
                "title": f"Mobile LCP {data['lcp_display']} on {page} (threshold: <2.5s)",
                "detail": f"Perf score: {data['perf']}, LCP: {data['lcp_display']}",
                "label": "performance",
            })

    # JS errors
    js_errors = logflare.get("events", {}).get("client_js_error", 0)
    if js_errors > THRESHOLDS["js_errors_daily_max"]:
        problems.append({
            "severity": "high",
            "category": "stability",
            "title": f"{js_errors} JS errors in 24h (threshold: <{THRESHOLDS['js_errors_daily_max']})",
            "detail": f"client_js_error count: {js_errors}",
            "label": "bug",
        })

    # Auth failures
    login_failed = logflare.get("events", {}).get("auth_login_failed", 0)
    if login_failed > THRESHOLDS["login_failed_daily_max"]:
        problems.append({
            "severity": "medium",
            "category": "security",
            "title": f"{login_failed} login failures in 24h — possible brute force",
            "detail": f"auth_login_failed: {login_failed}",
            "label": "bug",
        })

    # TTS noise
    tts = logflare.get("events", {}).get("tts_conflict", 0)
    if tts > THRESHOLDS["tts_conflict_daily_max"]:
        problems.append({
            "severity": "low",
            "category": "observability",
            "title": f"TTS conflict log noise: {tts}/day (threshold: <{THRESHOLDS['tts_conflict_daily_max']})",
            "detail": f"tts_conflict events flooding LogFlare, crowding out useful data",
            "label": "bug",
        })

    # Funnel (weekly only)
    events = umami.get("events", [])
    if isinstance(events, list):
        event_map = {e["x"]: e["y"] for e in events}
        started = event_map.get("workout_started", 0)
        completed = event_map.get("workout_completed", 0)
        if started > 10:
            rate = completed / started
            if rate < THRESHOLDS["completion_rate_min"]:
                problems.append({
                    "severity": "high",
                    "category": "retention",
                    "title": f"Workout completion rate {rate:.0%} (threshold: >{THRESHOLDS['completion_rate_min']:.0%})",
                    "detail": f"Started: {started}, Completed: {completed}",
                    "label": "enhancement",
                })

    return problems


def dedupe_against_open_issues(problems, github):
    """Skip problems that already have an open issue."""
    open_titles = [i.get("title", "").lower() for i in github.get("issues", [])]
    new_problems = []
    for p in problems:
        already_tracked = any(
            keyword in title
            for title in open_titles
            for keyword in _keywords(p)
        )
        if already_tracked:
            p["status"] = "already_tracked"
        else:
            p["status"] = "new"
        new_problems.append(p)
    return new_problems


def _keywords(problem):
    """Extract dedup keywords from a problem."""
    cat = problem.get("category", "")
    if cat == "performance":
        return ["lcp", "mobile lcp"]
    if cat == "stability":
        return ["hydration", "js error", "react #418"]
    if cat == "security":
        return ["login fail", "brute force", "auth_login_failed"]
    if cat == "observability":
        return ["tts conflict", "log noise", "flooding"]
    if cat == "retention":
        return ["completion rate", "drop-off", "workout drop"]
    return []


def create_issue(problem):
    """Create a GitHub issue and return the URL."""
    title = f"[auto] {problem['title']}"
    body = (
        f"## Auto-detected by health check\n\n"
        f"**Severity:** {problem['severity']}\n"
        f"**Category:** {problem['category']}\n"
        f"**Detail:** {problem['detail']}\n\n"
        f"---\n"
        f"*Auto-created by `tools/health-check.py` on {datetime.now().strftime('%Y-%m-%d %H:%M')}*"
    )
    try:
        result = subprocess.check_output(
            ["gh", "issue", "create", "--repo", GH_REPO,
             "--title", title, "--label", problem.get("label", "bug"), "--body", body],
            stderr=subprocess.DEVNULL,
        ).decode().strip()
        return result
    except Exception as e:
        return f"error: {e}"


# --- Telegram ---

def send_telegram(text, bot_token, chat_id=TELEGRAM_CHAT_ID):
    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    chunks = [text[i:i + 4000] for i in range(0, len(text), 4000)]
    for chunk in chunks:
        result = api_post(url, {"chat_id": chat_id, "text": chunk})
        if not result.get("ok"):
            print(f"  ⚠️  Telegram send failed: {result.get('error', result)}")


def format_alert(problems, created_issues):
    """Format a concise Telegram alert — only problems, not data dumps."""
    new = [p for p in problems if p.get("status") == "new"]
    tracked = [p for p in problems if p.get("status") == "already_tracked"]

    if not new and not tracked:
        return None  # All clear, don't bother the user

    lines = [f"🏥 PromptFit Health Alert — {datetime.now().strftime('%m/%d %H:%M')}"]
    lines.append("")

    if new:
        lines.append(f"🆕 {len(new)} new issue{'s' if len(new)>1 else ''} created:")
        for p, url in zip(new, created_issues):
            icon = "🔴" if p["severity"] == "high" else "🟡" if p["severity"] == "medium" else "⚪"
            issue_num = url.split("/")[-1] if "/" in url else "?"
            lines.append(f"  {icon} #{issue_num} {p['title']}")

    if tracked:
        lines.append(f"\n⏳ {len(tracked)} known issue{'s' if len(tracked)>1 else ''} still open:")
        for p in tracked:
            icon = "🔴" if p["severity"] == "high" else "🟡" if p["severity"] == "medium" else "⚪"
            lines.append(f"  {icon} {p['title']}")

    return "\n".join(lines)


# --- Main ---

def main():
    parser = argparse.ArgumentParser(description="PromptFit health monitor")
    parser.add_argument("--mode", choices=["daily", "weekly"], default="daily")
    parser.add_argument("--dry-run", action="store_true", help="Detect problems but don't create issues or send Telegram")
    parser.add_argument("--force-alert", action="store_true", help="Send Telegram even if no new problems")
    args = parser.parse_args()

    vars_ = load_dev_vars()
    umami_key = vars_.get("UMAMI_API_KEY", "")
    psi_key = vars_.get("PSI_API_KEY", "")
    logflare_token = vars_.get("LOGFLARE_ACCESS_TOKEN", "")
    bot_token_path = os.path.join(PROJECT_ROOT, ".telegram-bot-token")
    bot_token = open(bot_token_path).read().strip() if os.path.exists(bot_token_path) else ""

    days = 1 if args.mode == "daily" else 7

    print(f"🔍 Running {args.mode} health check...")

    print("  → Umami...", end=" ", flush=True)
    umami = fetch_umami(umami_key, days) if umami_key else {"stats": {}, "events": []}
    print("✓")

    print("  → PageSpeed...", end=" ", flush=True)
    psi = fetch_psi(psi_key) if psi_key else {}
    print("✓")

    print("  → LogFlare...", end=" ", flush=True)
    logflare = fetch_logflare(logflare_token) if logflare_token else {"events": {}}
    print("✓" if "error" not in logflare else "✗")

    gsc = {}
    if args.mode == "weekly":
        print("  → GSC...", end=" ", flush=True)
        gsc = fetch_gsc(days)
        print("✓" if "error" not in gsc else "✗")

    print("  → GitHub...", end=" ", flush=True)
    github = fetch_github()
    print("✓")

    # Detect & dedupe
    print("\n🔎 Checking thresholds...")
    problems = detect_problems(umami, psi, logflare, gsc, github)
    problems = dedupe_against_open_issues(problems, github)

    new_problems = [p for p in problems if p.get("status") == "new"]
    tracked = [p for p in problems if p.get("status") == "already_tracked"]

    print(f"  Found {len(problems)} problems: {len(new_problems)} new, {len(tracked)} already tracked")

    # Create issues for new problems
    created_urls = []
    if new_problems and not args.dry_run:
        print("\n📝 Creating issues...")
        for p in new_problems:
            url = create_issue(p)
            created_urls.append(url)
            print(f"  → {url}")
    elif new_problems:
        print("\n📝 Would create issues (dry-run):")
        for p in new_problems:
            print(f"  → [{p['severity']}] {p['title']}")
        created_urls = ["dry-run"] * len(new_problems)

    # Send Telegram
    alert = format_alert(problems, created_urls)
    if alert and not args.dry_run and bot_token:
        if new_problems or args.force_alert:
            print("\n📱 Sending alert...")
            send_telegram(alert, bot_token)
            print("✅ Sent!")
        else:
            print("\n😴 No new problems — skipping Telegram (use --force-alert to override)")
    elif not alert:
        print("\n✅ All clear — no problems detected!")
    elif args.dry_run:
        print(f"\n📱 Would send:\n{alert}")

    # Weekly summary always sends
    if args.mode == "weekly" and not args.dry_run and bot_token:
        stats = umami.get("stats", {})
        events = umami.get("events", [])
        event_map = {e["x"]: e["y"] for e in events} if isinstance(events, list) else {}
        summary = (
            f"📊 Weekly Summary — {datetime.now().strftime('%m/%d')}\n"
            f"👥 {stats.get('visitors', '?')} visitors / {stats.get('pageviews', '?')} pageviews\n"
            f"🏋️ {event_map.get('workout_started', '?')} started → {event_map.get('workout_completed', '?')} completed\n"
            f"🔍 GSC: {gsc.get('total_clicks', '?')} clicks / {gsc.get('total_impressions', '?')} impressions\n"
            f"📋 {github.get('total', '?')} open issues"
        )
        print(f"\n📊 Sending weekly summary...")
        send_telegram(summary, bot_token)


if __name__ == "__main__":
    main()
