# Personal Learning System — Final Spec

> **Version:** 1.0
> **Date:** 2026-03-22
> **Status:** Draft — awaiting approval before implementation

---

## Overview

自動從 Claude Code 對話中提取學習 patterns，分為 generic（全域）和 project-specific（專案級），非同步 review 後寫入 notebooks。

**設計原則：**
- 零額外成本 — 用 `claude -p` CLI，走 subscription
- Autonomous 收集 — Stop hook 背景執行，不打斷工作流
- Lazy review — 手動 `/reflect` 時才審核
- 防禦性寫入 — scope 過濾、contradiction check、TTL、容量上限

---

## Architecture

```
[Claude Code session ends]
        │
        ▼
[Stop hook triggers] ──background──→ on-stop.sh
        │
        ▼
[Read transcript from hook JSON]
        │
        ▼
[Keyword pre-filter] ──no correction signals──→ EXIT (skip)
        │ has corrections
        ▼
[Truncate to correction segments, ~2000 chars]
        │
        ▼
[claude -p --model haiku --bare --output-format json]
        │
        ▼
[Parse JSON output]
        │
        ├── scope: "generic"  → ~/.claude/learning/pending/
        └── scope: "project"  → {project}/.claude/learning/pending/

        ... later ...

[User runs /reflect]
        │
        ▼
[List pending patterns]
        │
        ▼
[For each: show → y/n/e → approve writes to notebook]
```

---

## File Structure

### Global (installed once)

```
~/.claude/
├── settings.json                    ← Add Stop hook (merge with existing)
└── learning/
    ├── on-stop.sh                   ← Hook entry point (chmod +x)
    ├── extract-prompt.md            ← Prompt template for claude -p
    ├── config.json                  ← Settings (keywords, limits, etc.)
    ├── pending/                     ← Auto-generated, generic pending patterns
    └── notebooks/                   ← Generic knowledge base
        └── _index.md               ← Auto-generated index
```

### Per-project (promptfit-app, promptfit-internal)

```
{project}/.claude/
├── commands/
│   └── reflect.md                   ← /reflect skill
├── learning/
│   ├── pending/                    ← Project-specific pending patterns
│   └── notebooks/                  ← Project-specific knowledge base
│       └── _index.md
└── CLAUDE.md                       ← Add learning system instructions
```

### Git rules

- `~/.claude/learning/` → Not in any git repo (personal global data)
- `{project}/.claude/learning/notebooks/` → **Git tracked**
- `{project}/.claude/learning/pending/` → **Gitignored** (transient)

---

## File Specs

### 1. `~/.claude/settings.json` — Stop Hook

Merge into existing settings:

```json
{
  "hooks": {
    "Stop": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "bash ~/.claude/learning/on-stop.sh &",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

**Notes:**
- `&` at end → background execution, non-blocking
- `timeout: 10` → hook itself returns immediately, `claude -p` runs in background
- `matcher: ""` → triggers on every Stop

### 2. `~/.claude/learning/on-stop.sh` — Hook Entry Point

```bash
#!/bin/bash
set -euo pipefail

# ── Config ──
GLOBAL_LEARNING_DIR="$HOME/.claude/learning"
CONFIG="$GLOBAL_LEARNING_DIR/config.json"
PROMPT_TEMPLATE="$GLOBAL_LEARNING_DIR/extract-prompt.md"
ERROR_LOG="$GLOBAL_LEARNING_DIR/error.log"

# ── Read hook JSON from stdin ──
HOOK_INPUT=$(cat)

# ── Get transcript path from hook payload ──
# TODO: Verify exact field name from hook JSON payload
TRANSCRIPT_PATH=$(echo "$HOOK_INPUT" | python3 -c "
import sys, json
data = json.load(sys.stdin)
print(data.get('transcript_path', data.get('session_id', '')))" 2>/dev/null)

if [ -z "$TRANSCRIPT_PATH" ] || [ ! -f "$TRANSCRIPT_PATH" ]; then
    echo "$(date): No transcript found. Payload: $HOOK_INPUT" >> "$ERROR_LOG"
    exit 0
fi

# ── Read config ──
MIN_MESSAGES=$(python3 -c "import json; print(json.load(open('$CONFIG'))['min_session_messages'])")

# ── Check message count ──
MSG_COUNT=$(python3 -c "
import json
t = json.load(open('$TRANSCRIPT_PATH'))
msgs = [m for m in t if m.get('role') in ('user', 'assistant')]
print(len(msgs))" 2>/dev/null)

if [ "$MSG_COUNT" -lt "$MIN_MESSAGES" ]; then
    exit 0
fi

# ── Keyword pre-filter ──
# Extract user messages, check for correction signals
HAS_CORRECTIONS=$(python3 -c "
import json, re
config = json.load(open('$CONFIG'))
keywords = config['correction_keywords']
t = json.load(open('$TRANSCRIPT_PATH'))
user_msgs = ' '.join(m.get('content','') for m in t if m.get('role') == 'user')
found = any(kw.lower() in user_msgs.lower() for kw in keywords)
print('yes' if found else 'no')" 2>/dev/null)

if [ "$HAS_CORRECTIONS" != "yes" ]; then
    exit 0
fi

# ── Extract correction segments (truncated to ~2000 chars) ──
SEGMENTS=$(python3 -c "
import json
config = json.load(open('$CONFIG'))
keywords = [kw.lower() for kw in config['correction_keywords']]
t = json.load(open('$TRANSCRIPT_PATH'))
msgs = [m for m in t if m.get('role') in ('user', 'assistant')]

segments = []
for i, m in enumerate(msgs):
    if m.get('role') != 'user':
        continue
    content = m.get('content', '')
    if not any(kw in content.lower() for kw in keywords):
        continue
    # Include previous assistant message + user correction + next assistant response
    context = []
    if i > 0:
        prev = msgs[i-1].get('content','')[:300]
        context.append(f'[Assistant]: {prev}')
    context.append(f'[User]: {content[:500]}')
    if i + 1 < len(msgs):
        nxt = msgs[i+1].get('content','')[:300]
        context.append(f'[Assistant]: {nxt}')
    segments.append('\n'.join(context))

output = '\n---\n'.join(segments)[:2000]
print(output)" 2>/dev/null)

if [ -z "$SEGMENTS" ]; then
    exit 0
fi

# ── Detect project dir ──
# If the transcript came from a project with .claude/learning/, route there
PROJECT_DIR=$(python3 -c "
import json
data = json.load(open('$TRANSCRIPT_PATH'))
# Try to find cwd or project path from transcript metadata
# Fallback: check if transcript path contains a known project
import os
tp = '$TRANSCRIPT_PATH'
# Heuristic: walk up from transcript to find .claude/ directory
# This is a TODO - needs refinement based on actual transcript format
print('')" 2>/dev/null)

# ── Build prompt ──
PROMPT=$(cat "$PROMPT_TEMPLATE")

# ── Call claude -p ──
TIMESTAMP=$(date +%s)
OUTPUT=$(echo "$SEGMENTS" | claude -p --model haiku --bare --output-format json "$PROMPT" 2>> "$ERROR_LOG")

if [ -z "$OUTPUT" ]; then
    echo "$(date): claude -p returned empty output" >> "$ERROR_LOG"
    exit 0
fi

# ── Route patterns to correct pending/ directory ──
python3 -c "
import json, os, sys

output = json.loads('''$OUTPUT''')
result = output.get('result', '[]')
patterns = json.loads(result) if isinstance(result, str) else result

if not isinstance(patterns, list):
    sys.exit(0)

global_pending = os.path.expanduser('~/.claude/learning/pending')
project_dir = '$PROJECT_DIR'
project_pending = os.path.join(project_dir, '.claude/learning/pending') if project_dir else None

os.makedirs(global_pending, exist_ok=True)
if project_pending:
    os.makedirs(project_pending, exist_ok=True)

for i, p in enumerate(patterns):
    if not isinstance(p, dict):
        continue
    scope = p.get('scope', 'generic')
    # Skip this-file-only patterns
    if scope == 'this-file-only':
        continue
    target_dir = project_pending if (scope == 'project' and project_pending) else global_pending
    filename = f'$TIMESTAMP_{i}.json'
    with open(os.path.join(target_dir, filename), 'w') as f:
        json.dump(p, f, ensure_ascii=False, indent=2)
" 2>> "$ERROR_LOG"
```

**Known TODOs in this file:**
- Verify hook JSON payload structure (transcript_path field name)
- Verify transcript JSON format (message structure)
- Project directory detection needs refinement

### 3. `~/.claude/learning/extract-prompt.md` — Extraction Prompt

```markdown
你是一個 pattern 提取器。以下是一段開發對話中，使用者糾正 AI 的片段。

請提取出可以在未來重複使用的 patterns。

## 規則

1. 只提取「規則性」的修正，忽略一次性的情境修正
   - ✅ 「所有 button 用 rounded-lg」→ 這是通用規則
   - ❌ 「這個 div 改成 flex」→ 這只是這次的需求
2. 每條 pattern 必須有明確的 WHY（為什麼要這樣做）
3. Scope 分類：
   - "this-file-only" → 只跟特定檔案有關，不值得記錄（會被丟掉）
   - "project" → 跟專案的 tech stack / convention / design system 有關
   - "generic" → 跟個人偏好、通用 coding style、AI 行為矯正有關
4. Notebook 分類（project scope 用）：
   - ui-css: UI / CSS / Layout / Design System
   - api-backend: API & Backend
   - cloudflare: Cloudflare Workers / Pages / Wrangler
   - ai-integration: AI / LLM Integration
   - codebase: Codebase conventions
   - gotchas: AI 常犯的錯誤
5. Notebook 分類（generic scope 用）：
   - coding-style: Coding style preferences
   - ai-behavior: AI 行為矯正（Claude 常做錯的事）
   - preferences: 個人偏好（字體、工具、workflow）
   - dev-patterns: 通用開發 patterns

如果沒有值得提取的 pattern，回傳空 array []。
寧可少提不要多提。品質 > 數量。

## Output format

回傳 JSON array，每個 element：
{
  "title": "簡短標題",
  "rule": "具體的規則描述",
  "why": "為什麼要這樣做（從對話中推斷）",
  "scope": "generic | project | this-file-only",
  "notebook": "notebook 名稱"
}

只回傳 JSON，不要其他文字。
```

### 4. `~/.claude/learning/config.json` — Settings

```json
{
  "min_session_messages": 5,
  "correction_keywords": [
    "不對", "不是", "改成", "應該是", "別用", "不要用",
    "wrong", "don't use", "should be", "change to", "fix this",
    "actually no", "instead use", "no,", "nope", "不行", "換成",
    "錯了", "重做", "再試", "not like that", "不要這樣"
  ],
  "max_patterns_per_notebook": 30,
  "stale_after_days": 60,
  "generic_notebooks": [
    "coding-style",
    "ai-behavior",
    "preferences",
    "dev-patterns"
  ],
  "project_notebooks": [
    "ui-css",
    "api-backend",
    "cloudflare",
    "ai-integration",
    "codebase",
    "gotchas"
  ]
}
```

### 5. `{project}/.claude/commands/reflect.md` — /reflect Skill

```markdown
---
description: Review pending learning patterns and audit existing notebooks.
---

Review pending patterns from the learning system and optionally audit stale entries.

## Steps

### 1. Check pending patterns

Read all JSON files in:
- `~/.claude/learning/pending/` (generic)
- `.claude/learning/pending/` (project-specific, if exists)

If no pending files exist, skip to step 4.

### 2. Present each pattern for review

For each pending pattern, display:

```
┌─────────────────────────────────────
│ 📝 Pattern: {title}
│ Scope: {scope} → Notebook: {notebook}
│ Rule: {rule}
│ Why: {why}
│
│ [y] Accept  [n] Reject  [e] Edit
└─────────────────────────────────────
```

Ask the user for their decision on each pattern.

### 3. Process approved patterns

For each approved pattern:

1. **Contradiction check**: Read the target notebook file. Check if any existing pattern contradicts this new one. If contradiction found, present both and ask the user which to keep / merge / delete.

2. **Dedup check**: Check if a substantially similar pattern already exists. If so, increment the existing pattern's `Hits` count and update `Last-validated` date instead of adding a new entry.

3. **Capacity check**: If the notebook already has `max_patterns_per_notebook` (30) entries, identify the weakest pattern (oldest + lowest hits + stale) and ask the user to confirm eviction before adding the new one.

4. **Write to notebook**: Append the pattern in this format:

```markdown
### {title}
- **Rule**: {rule}
- **Why**: {why}
- **Scope**: {scope}
- **Added**: {YYYY-MM-DD}
- **Last-validated**: {YYYY-MM-DD}
- **Hits**: 1
```

5. **Update _index.md**: Regenerate the notebook index.

6. **Delete the pending JSON file** after processing.

### 4. Audit stale patterns (optional)

After processing pending patterns, check all notebooks for patterns where `Last-validated` is older than 60 days.

If stale patterns exist, ask:
> "Found {N} stale patterns (>60 days). Want to audit them?"

If yes, present each stale pattern with options:
- [k] Keep (resets Last-validated to today)
- [d] Delete
- [s] Skip (leave as stale)

### 5. Summary

Print a summary:
```
✅ Review complete
- Approved: {n}
- Rejected: {n}
- Deduped (hits+1): {n}
- Stale audited: {n}
```

## Notebook locations

- Generic: `~/.claude/learning/notebooks/{notebook}.md`
- Project: `.claude/learning/notebooks/{notebook}.md`
```

### 6. `{project}/CLAUDE.md` — Add Learning Section

Append to existing CLAUDE.md:

```markdown
---

## Personal Learning System

This project has an automated learning system that captures development patterns.

**How to use:**
1. Read `.claude/learning/notebooks/_index.md` to see available knowledge
2. Based on the current task, read the most relevant notebook(s)
3. Follow patterns in notebooks — higher Hits = more important
4. Patterns with `Last-validated` older than 60 days are stale — lower priority
5. If a notebook pattern conflicts with what the user says NOW, the user wins
6. Also read `~/.claude/learning/notebooks/_index.md` for generic patterns

**Do NOT read notebooks proactively at session start.** Only read when a task overlaps with a notebook's topic.
```

### 7. `{project}/.gitignore` — Add pending to gitignore

```
.claude/learning/pending/
```

---

## Pattern Lifecycle

```
[Extracted] → pending/*.json
      │
      ▼ (/reflect)
[Reviewed] → y → [Dedup check] → new?  → notebook entry (Hits: 1)
           → n → deleted          → dup? → existing entry (Hits +1)
           → e → edit then save

      ... time passes ...

[Active]    Last-validated < 60 days → normal priority
[Stale]     Last-validated > 60 days → low priority, flagged in /reflect audit

      ... notebook full (30 entries) ...

[Evicted]   Weakest pattern removed to make room for new one
```

---

## Defense Mechanisms Summary

| Defense | Where | How |
|---------|-------|-----|
| **Scope filter** | extract-prompt.md | `this-file-only` patterns are auto-discarded |
| **Why required** | extract-prompt.md | No why = not extracted |
| **Quality over quantity** | extract-prompt.md | "寧可少提不要多提" |
| **Keyword pre-filter** | on-stop.sh | Skip sessions with no correction signals |
| **Min session length** | on-stop.sh | Skip short sessions (< 5 messages) |
| **Contradiction check** | /reflect skill | Detect conflicts before write |
| **Dedup check** | /reflect skill | Same pattern → Hits +1, not duplicate entry |
| **TTL / stale** | /reflect skill | >60 days unfresh → flagged for audit |
| **Capacity limit** | /reflect skill | Max 30 per notebook, forced eviction |
| **Human review** | /reflect skill | Nothing writes to notebook without user approval |
| **User overrides** | CLAUDE.md | Live instruction always beats notebook pattern |

---

## Open Questions / TODOs

1. **Hook JSON payload format** — Need to verify what fields the Stop hook receives. Specifically: does it include `transcript_path`? What is the transcript JSON structure?

2. **Project directory detection** — How does `on-stop.sh` know which project the session belongs to? Need to check if hook payload includes `cwd` or project path.

3. **`claude -p` stdin limit** — Documented issues with >2500 chars. The truncation to ~2000 chars in `on-stop.sh` should be safe, but needs testing.

4. **`claude -p --model haiku`** — Verify this flag works. Fallback: use default model (slower but functional).

5. **Transcript format** — Assumed JSON array of `{role, content}` messages. Need to verify actual format.

6. **Background execution** — `bash script.sh &` in hook command — verify this works and doesn't cause zombie processes.

---

## Verification Plan

### Smoke test (after build)

1. Open Claude Code in promptfit-app
2. Have a conversation with at least 5 messages
3. Include a correction: "不要用 Inter，用 Noto Sans TC"
4. End the session
5. Check `~/.claude/learning/pending/` or `.claude/learning/pending/` for a new JSON file
6. Run `/reflect` and approve the pattern
7. Check the target notebook for the new entry

### Failure debugging

| Symptom | Check |
|---------|-------|
| No pending file created | `~/.claude/learning/error.log` |
| Hook not triggering | `claude /hooks` to verify Stop hook loaded |
| `claude -p` errors | Run manually: `echo "test" \| claude -p --model haiku --bare "say hi"` |
| Empty output | Check if transcript format matches expected structure |

---

## Future Phases

| Phase | Feature | When |
|-------|---------|------|
| **Now** | Stop hook + claude -p + /reflect | This build |
| **Phase 2** | Hit tracking — increment hits when Claude reads and uses a pattern | After 2 weeks |
| **Phase 3** | Cross-project sync — generic notebooks auto-available everywhere | After generic notebooks have 10+ entries |
| **Phase 4** | PageIndex integration — replace keyword routing with tree search | After notebooks exceed 100 total patterns |
| **Phase 5** | Team sharing — project notebooks shared via git | When collaborating |
