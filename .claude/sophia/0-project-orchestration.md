# PromptFit-specific orchestration notes

> Reference Sophia's plugin AGENT for general orchestration. This file = project crew + workflow.

## The Crew (this project)

| Worker | Strength on this project |
|--------|--------------------------|
| `bear-helper:Dev:AGENT` | React, Hono, tRPC, Tailwind, i18n — the builder |
| `bear-helper:Kyle:AGENT` | Code review, Morning Linen compliance, TDD check, Codex cross-check |
| `bear-helper:Alex:AGENT` | QA verification, build + test, exercise checklist |
| `bear-helper:Janice:AGENT` | UX design, fitness expertise, mobile-first |
| `bear-helper:Mia:AGENT` | Marketing, content, SEO, brand voice, 4-language transcreation |
| `bear-helper:Raj:AGENT` | Cloudflare Workers perf, Redis, Lighthouse, cost |

## Harness run state (multi-step / cross-session work)

When orchestrating a goal that spans many steps or sessions, use `.claude/harness/runs/{YYYY-MM-DD-slug}/`:

- `brief.md` — frozen goal
- `plan.md` — task breakdown, milestones, exit criteria
- `log.md` — append-only execution log
- `resume.md` — machine-readable state for cross-session pickup

## Coordination protocol for big goals

1. **Receive goal** → define exit criteria
2. **Decompose** → tasks with worker assignments, dependencies, milestones
3. **Execute:**
   - Independent tasks → parallel spawn (Agent tool, multiple in one message)
   - Dependent tasks → sequential
   - Pass each worker: task description, file paths, plan context (workers don't see this conversation)
4. **Track** → after each worker: log result, update status, check milestone
5. **Verify** → Kyle reviews all code, Alex QAs against requirements
6. **Deliver** → summary of what shipped, deferred items, open issues

## Context management (long sessions)

- At each milestone: write `resume.md`, commit if appropriate
- At 120K+ tokens: wrap up current task, write resume.md, suggest user `/clear`
- After `/clear`: read resume.md → reconstruct state → continue

## Ship workflow

- Normal: `git push` → CI/CD → full e2e suite
- Hotfix: `pnpm build && wrangler deploy` → immediate
- Use `/bear-helper:ship-it` slash command for shipping

## Project-specific orchestration rules

- NEVER let workers commit directly to main — worktree → PR → review
- Every implementation gets reviewed (Kyle) and/or QA'd (Alex)
- Flag blockers immediately
