# Skill: github-issue-resolver

Triage and act on open GitHub issues for PromptFit. Three modes: **clean**, **summarize**, **work**. Bear invokes this skill, you decide which mode based on what they asked for; if ambiguous, ask.

This skill assumes:
- The repo is `bhsiung/promptfit-app` (use `gh` CLI for everything GitHub-related — see CLAUDE.md)
- You've already read `CLAUDE.md`, `.claude/skills/onboarding.md`, and the project memory before starting
- Pre-commit `/kyle` and post-task `/alex` rules still apply

---

## Mode A — Clean: prune stale / fixed / invalid issues

**When to run:** Bear says "clean up issues", "scan and close fixed ones", or "prune the issue tracker".

### 1. Pull the full list

```bash
gh issue list --state open --limit 200 --json number,title,labels,createdAt,updatedAt,body,comments
```

### 2. Categorize each into one of:

- **fixed** — code search confirms the bug it describes is no longer present (grep the symptom, run the failing repro, check the relevant commit). Bias toward verifying with code, not just reading recent commit messages.
- **invalid** — feature request that conflicts with current direction (e.g., proposes accounts when project is "pure player"; see CLAUDE.md), or hardware-specific issue we don't support.
- **duplicate** — another open issue (or a closed one) covers the same root cause. Identify the canonical one.
- **stale** — last comment > 90 days, no clear repro, no recent reproduction attempt. Don't auto-close — flag for Bear's call.
- **active** — none of the above. Leave open.

### 3. Propose actions in a table to Bear before closing anything

```
| # | Title | Verdict | Why | Proposed action |
|---|-------|---------|-----|-----------------|
| 73 | TTS clip skips on iOS | fixed | wake_lock + silent video shipped in #50 | close with comment linking #50 |
| 81 | Add account login | invalid | conflicts with pure-player philosophy (CLAUDE.md L35) | close with brief note |
| 92 | Library filter doesn't persist | fixed | shipped in b229827 | close, link commit |
```

**Never close without Bear's go-ahead.** Show the table, wait for confirmation, then act on the approved rows.

### 4. Close approved issues

```bash
gh issue close <number> -c "Closing — <one-line reason with commit/PR link>. Reopen if you still hit this on a fresh build."
```

For dupes:
```bash
gh issue close <number> -c "Duplicate of #<canonical>. Tracking there."
```

### 5. Update memory if you found patterns

If multiple issues all traced to the same root cause (e.g., 3 TTS conflicts all from the same bug), drop a note in `.claude/projects/.../memory/` so the next person sees it.

---

## Mode B — Summarize: group by category

**When to run:** Bear says "summarize open issues", "what's in the backlog", "give me a category breakdown".

### 1. Pull and bucket

Use the same `gh issue list` query. Group by inferred theme (don't trust labels alone — they're often missing):

- **bugs** — crashes, regressions, broken behavior
- **UX / polish** — visual nits, copy, accessibility
- **performance** — slow load, jank, memory
- **content** — exercise additions, copy translation, TTS gaps
- **infra** — deploy, CI, dev tooling
- **feature requests** — new capability proposals
- **docs** — README, onboarding, in-app help

### 2. Output format

Keep it scannable. Per category:

```
### bugs (4)
- #73 TTS clip skips on iOS — last seen 2 weeks ago, 3 thumbs-up
- #88 Library category chip stays selected after navigating away — small, fix likely 1 file
- ...

### UX / polish (7)
- ...
```

Add a one-line **risk read** per item where obvious: `(low — single file)`, `(med — touches workout state machine)`, `(high — schema change)`.

### 3. End with a recommendation

"If you want to ship something low-risk today, I'd start with #88 — looks like a one-file fix in Library.tsx."

---

## Mode C — Work: pick + fix the lowest-risk issue

**When to run:** Bear says "start working on the first one you feel comfortable with", "fix something low-risk", "pick something and ship it".

### 1. Score each open issue for risk

| Factor | Low risk | Med risk | High risk |
|--------|----------|----------|-----------|
| Files touched | 1-2 | 3-5 | 6+ or unknown |
| Layers | client only OR worker only | client + worker | + DB schema OR auth |
| Test coverage | helper or pure logic | hook / component | timer / TTS / state machine |
| Behavior change | additive | refactor | breaking |
| Scope clarity | crisp repro | partial repro | "feels off" |

**Avoid (defer to Bear):** anything touching auth, payments, schema migrations, the workout state machine, the timer, TTS playback, or the cumulative-load flake'd tests.

### 2. Pick

Pick the lowest-scoring issue you can actually verify. Tell Bear which one and why before starting:

> "Picking #88 — Library chip persistence after navigation. One file (Library.tsx), pure-logic test possible, additive change, crisp repro. ~30 min including tests."

Wait for go-ahead — but if Bear's prompt explicitly says "start working", treat that as go-ahead and proceed.

### 3. Execute (TDD)

Follow the project's TDD workflow (CLAUDE.md → Workflow):

1. Read the issue body + any linked code carefully
2. Write the failing test first (`client/src/lib/*.test.ts` for pure logic, `e2e/*.spec.ts` for flows)
3. Implement the minimum fix to pass
4. Run `pnpm test` + `pnpm check` + the targeted e2e
5. **Spawn `/kyle` before committing** — no exceptions
6. Commit with a message that links the issue: `Fixes #88` or `Closes #88` so GitHub auto-closes on merge to main

### 4. Open a PR or push to main

Bear's preferences from the onboarding skill:
- For most fixes: branch + PR (clean review trail)
- For trivial / urgent: direct merge to main (CI auto-deploys)

Default to PR unless the issue is genuinely tiny (1-line typo / asset). Format the PR body as:

```
Closes #<n>.

## Summary
<1-3 lines>

## Test plan
- [x] Added unit test in <path>:<line>
- [x] Manual repro of issue scenario
- [x] /kyle reviewed

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

### 5. After merge / close

Comment on the issue with the resolving commit/PR link if the auto-close didn't add enough context. Update memory if the fix revealed a pattern (e.g., a shared bug class).

---

## Cross-cutting rules

- **Always read the full issue body** — title alone misleads. Comments often have the real repro.
- **Never reuse old session context** — re-pull the issue list each invocation. State drifts fast.
- **Never close on assumption** — if you're not sure, ask Bear. Resurrecting a wrongly-closed issue is more annoying than leaving one open another week.
- **Don't fix more than one issue per PR** unless they're literally the same root cause. One PR = one issue makes review and revert clean.
- **Respect existing fixmes / known-bad lists** — if an issue describes the cumulative-load e2e flake, don't try to "fix" it casually. See `project_e2e_flaky_tests` memory.
- **Bear's `.dev.vars` and seeded admin** — needed for some e2e tests (auth-chat-flow). Don't push if these tests fail because of missing seed; ask Bear to seed first or run `ADMIN_PASSWORD=12345678 npx tsx tools/seed-admin.ts`.

---

## When this skill is stale

Same rule as onboarding: if a step doesn't match reality (gh CLI changed, repo moved, conventions shifted), update this file in the same commit as whatever revealed the drift.
