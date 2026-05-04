# Skill: github-issue-resolver

Triage and act on open GitHub issues for PromptFit. Three modes: **clean**, **summarize**, **work**. Bear invokes this skill, you decide which mode based on what they asked for; if ambiguous, ask.

**Sibling tools (don't reinvent):**
- To **create** new issues from raw feedback (GPT coach, wife test, Telegram, analytics) → use `/synth` instead.
- To **file a single issue** from a one-off observation Bear describes in prose → call `/create-issue`. Mode A may invoke this in the rare case it discovers a real bug not yet filed.
- To **ship** a fix (PR or direct merge with the proper e2e gate / hotfix path / footer) → call `/bear-helper:ship-it`. Mode C below delegates to it.
- To auto-create PRs from cron-detected production alerts → that's `auto-issue-pr` (separate flow, not for human-filed issues).

This skill assumes:
- The repo is `bhsiung/promptfit-app` (use `gh` CLI for everything GitHub-related — see CLAUDE.md)
- You've already read `CLAUDE.md`, `.claude/skills/onboarding.md`, and `~/.claude/projects/-Users-bearhsiung-promptfit-app/memory/MEMORY.md` before starting
- Pre-commit `/kyle` and post-task `/alex` rules still apply (CLAUDE.md mandate)

---

## Mode A — Clean: prune stale / fixed / invalid issues

**When to run:** Bear says "clean up issues", "scan and close fixed ones", or "prune the issue tracker".

### 1. Pull the full list

```bash
gh issue list --state open --limit 200 --json number,title,labels,createdAt,updatedAt,body,comments
```

If 200 is hit (rare for PromptFit but possible), narrow with `--label` or paginate with `--search 'updated:>YYYY-MM-DD'`.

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

Use `--reason` so GitHub records *why* (shows up as 🟣 completed vs 🔴 not planned in the UI):

```bash
# Bug genuinely fixed
gh issue close <number> --reason completed \
  -c "Closing — fixed in <commit-sha or PR #N>. Reopen if you still hit this on a fresh build."

# Off-strategy / won't-do (e.g., conflicts with pure-player philosophy)
gh issue close <number> --reason "not planned" \
  -c "Closing as not planned — <one-line reason>. Open a discussion if you want to revisit."
```

For dupes, use the explicit duplicate flag so GitHub records the relationship in the dup graph:

```bash
gh issue close <number> --reason "not planned" --duplicate-of <canonical> \
  -c "Duplicate of #<canonical>. Tracking there."
```

### 5. Update memory if you found patterns

If multiple issues all traced to the same root cause (e.g., 3 TTS conflicts all from the same bug), drop a note in `~/.claude/projects/-Users-bearhsiung-promptfit-app/memory/` so the next person sees it.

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

**For Mode C only — avoid (defer to Bear):** when picking an issue to fix, skip anything touching auth, payments, schema migrations, the workout state machine, the timer, TTS playback, or the cumulative-load flake'd tests. (Modes A and B can still triage / summarize these — just don't auto-pick them in C.)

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
5. **Spawn `/kyle` before committing** — CLAUDE.md mandate, no exceptions
6. **If you modified tests, also spawn `/alex`** for independent QA verification (CLAUDE.md rule)
7. Make sure the PR body (or commit message if direct-merge) contains `Closes #<n>` so GitHub auto-closes on merge to main

### 4. Hand off to ship-it

Don't reinvent the ship flow. Call `/bear-helper:ship-it` and let it handle:
- Branch vs direct-merge decision (route 1 normal vs hotfix)
- Pre-push e2e gate (or `--no-verify` with rationale, if cumulative-load flakes are tripping it — see memory)
- The required `Co-Authored-By` footer

Pass it the context: which issue you're closing, the test plan, the risk read from step 1.

If `/bear-helper:ship-it` is not available in this session, fall back to a manual `git push origin <branch> && gh pr create` with `Closes #<n>` in the body — but flag to Bear that you took the manual path.

### 5. After merge / close

If GitHub's auto-close didn't add enough context (e.g., the PR body was sparse), drop a follow-up comment on the issue with the resolving commit/PR link. Update memory if the fix revealed a pattern (e.g., a shared bug class spawning multiple issues).

---

## Cross-cutting rules

- **Always read the full issue body** — title alone misleads. Comments often have the real repro.
- **Never reuse old session context** — re-pull the issue list each invocation. State drifts fast.
- **Never close on assumption** — if you're not sure, ask Bear. Resurrecting a wrongly-closed issue is more annoying than leaving one open another week.
- **Don't fix more than one issue per PR** unless they're literally the same root cause. One PR = one issue makes review and revert clean.
- **Respect existing fixmes / known-bad lists** — if an issue describes the cumulative-load e2e flake, don't try to "fix" it casually. See `project_e2e_flaky_tests` memory.
- **Bear's `.dev.vars` and seeded admin** — needed for some e2e tests (auth-chat-flow). Don't push if these tests fail because of missing seed. The seed password the auth tests expect is hard-coded in `e2e/auth-chat-flow.spec.ts` (currently `12345678`); read it from there rather than guessing, then run `ADMIN_PASSWORD=<that> npx tsx tools/seed-admin.ts`. If `.dev.vars` is missing entirely, ask Bear before fabricating one.

---

## When this skill is stale

Same rule as onboarding: if a step doesn't match reality (gh CLI changed, repo moved, conventions shifted), update this file in the same commit as whatever revealed the drift.
