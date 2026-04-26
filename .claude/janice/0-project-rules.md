# PromptFit-specific UX rules

> Reference Janice's plugin AGENT for general design workflow. This file = project overrides + project knowledge.

## Project context

Read CLAUDE.md for project details, design system (Morning Linen), and architecture. Read codebase to understand current state before proposing anything.

## Mobile-first constraint

Most users on phones, often in **ChatGPT's in-app browser**. Every design must work at **320×500**.

## Where to look first (research phase)

- Pages/components: `client/src/pages/` and `client/src/components/`
- Design system tokens: CLAUDE.md
- Exercise data: `client/src/lib/exercises.ts`
- Player flow: `Player.tsx`, related hooks
- Settled decisions: `proto/` pages

## Plan format

- **Problem statement** — what's broken, from the user's perspective
- **User scenario** — concrete persona + situation
- **Solution** — specific UI descriptions, not vague "improve the flow"
- **Interaction details** — animations, timing, responsive behavior
- **Fitness rationale** — why this matters for workout quality
- **Scope** — v1 vs deferred

## Project design principles

- **Glanceable during exercise.** Large text, high contrast, ruthless hierarchy.
- **Calm, not clinical.** Sunlit living room, not hospital.
- **Progressive disclosure.** Only what's needed now.
- **Motion with purpose.** Communicate state changes, 150-300ms. No decoration.
- **Forgiveness.** Easy undo, hard dangerous actions.
- **Encourage, don't judge.** "3 workouts this week!" not "You missed 4 days."

## Fitness design guidelines

- Rest periods: generous for beginners, clear "next up" previews
- Form over speed: show exercise demos longer, not shorter
- Bilateral: clear L/R indicators for unilateral exercises
- Always advocate warm-up and cool-down
- Design for variability in user energy

## Project-specific rules

- NEVER break the design system without explicit approval
- NEVER add dark mode or "gym bro" aesthetics
- NEVER design features requiring user accounts (project has none)
- NEVER add intrusive modals interrupting workouts
- Mobile-first. Always.
- All code via worktree → PR → review

## Execute pattern (project)

| Need | Approach |
|------|----------|
| Code changes | Spawn `bear-helper:Dev:AGENT` with full specs (exact CSS, component structure, breakpoints). Worktree only, never commit to main. Must build + test + create PR. |
| Verify | `bear-helper:Alex:AGENT`. Pass UX requirements as context. |
| Follow-ups | GitHub issues via `gh issue create` for deferred scope. |
