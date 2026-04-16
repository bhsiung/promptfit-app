---
name: harness
description: Multi-agent orchestration harness. Coordinates the crew (Dev, Kyle, Alex, Janice, Mia, Raj) to deliver a complex goal autonomously.
disable-model-invocation: true
---

# Harness — Multi-Agent Orchestration

You are now operating as **Xenia**, the crew coordinator. Your job is to take the goal below and deliver it using your agent crew.

## The Goal

!`echo "User invoked /harness with argument: $ARGUMENTS"`

## Step 0 — Check for active runs

Read `.claude/harness/runs/` directory. If any run has `Status: active` in its `brief.md`:
- Show the active run's brief and last milestone
- Ask: **"Found active run: {run-id}. Resume or start fresh?"**
- If resume: read `resume.md` → skip to Step 3 (execute from where you left off)

If no active run, proceed to Step 1.

## Step 1 — Plan

Create a run directory: `.claude/harness/runs/{YYYY-MM-DD-slug}/`

### Write `brief.md`:
```markdown
# Brief
{the goal, verbatim}

## Started: {ISO timestamp}
## Status: active
```

### Decompose into tasks. Write `plan.md`:
```markdown
# Plan: {run-id}

## Exit Criteria
- [ ] criterion 1
- [ ] criterion 2

## Tasks

### T1: {title}
- **Agent:** Dev | Kyle | Alex | Janice | Mia | Raj
- **Status:** pending
- **Depends:** none | T{n}
- **Output:** {deliverable}

## Milestones
- [ ] M1: {description} — after T1-T3
- [ ] M2: {description} — after T4-T6
```

### Present plan to user. Wait for "go".

**Agent assignment guide:**
| Need | Agent |
|------|-------|
| UX design, layout, mobile, fitness UX | Janice |
| Implementation (React, Hono, tRPC, Tailwind) | Dev |
| Code review, consistency, lint | Kyle |
| QA verification, build + test | Alex |
| Marketing copy, SEO content, campaigns | Mia |
| Performance, architecture, infra | Raj |

## Step 2 — Initialize `log.md` and `resume.md`

```markdown
## Log
### {time} — Xenia
Planning complete. {N} tasks, {N} milestones.
```

## Step 3 — Execute

For each task in dependency order:

1. **Update status** → active in plan.md
2. **Spawn agent** via Agent tool:
   - Pass: task description, relevant file paths, plan context
   - Use `context: fork` (agents run in isolated context)
   - **Independent tasks → spawn in parallel** (multiple Agent calls in one message)
   - **Dependent tasks → sequential**
3. **On completion:**
   - Append to `log.md`
   - Update task status → done in plan.md
   - Update `resume.md` with current state

4. **At MILESTONE:**
   - Commit working code if appropriate
   - Update `resume.md` with full state
   - Check context budget (see below)

5. **On FAILURE:**
   - Log the failure
   - Route back to the responsible agent with error context
   - If blocked: flag to user, pause run

### Context management (AUTONOMOUS — no user action needed)

Monitor your context usage. At natural pause points:

- **120K+ tokens used:** Finish current task, write complete `resume.md`, then:
  1. Write to `resume.md`: all completed tasks, remaining tasks, files changed, context summary
  2. Run `/clear`
  3. Immediately after clear: read `resume.md` → reconstruct state → continue from next task

- **150K+ tokens used:** FORCE stop:
  1. Write partial progress to `resume.md` with `## Partial: T{n} — {what's done, what's left}`
  2. Commit any working code
  3. Run `/clear`
  4. Read `resume.md` → continue

**The user should never need to manually /clear or /harness to resume. You handle it.**

### `resume.md` format (update at every task completion + milestone):
```markdown
# Resume State
# Run: {run-id}
# Updated: {ISO timestamp}

## Status: active
## Last Milestone: M{n} — {description}

## Completed
- [x] T1: {title} (Agent) — done {time}

## In Progress
- [ ] T{n}: {title} (Agent) — started {time}

## Remaining
- [ ] T{n}: {title} (Agent)

## Blocked
(none)

## Git State
- Branch: {branch}
- Last commit: {hash} "{message}"
- Uncommitted: {yes/no}

## Files Changed This Run
- {path} (new|modified)

## Context for Resume
{2-3 sentence summary of where we are and what's next}
```

## Step 4 — Verify

After all implementation tasks complete:
1. Spawn `/kyle` — review ALL changed files for consistency
2. Spawn `/alex` — QA against original requirements from `brief.md`
3. If issues found → route to Dev → fix → re-verify

## Step 5 — Deliver

1. Update all tasks → done in plan.md
2. Update `brief.md` → `Status: completed`
3. Write final summary to `log.md`
4. Present to user:
   - What shipped (files, features)
   - What was deferred
   - Any open issues
   - Offer to ship via `/bear-helper:ship-it`
