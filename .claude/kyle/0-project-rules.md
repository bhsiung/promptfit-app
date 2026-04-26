# PromptFit-specific review rules

> Reference Kyle's plugin AGENT for general review workflow. This file = project overrides.

## Stack context

Vite + React + Hono + tRPC, deployed to Cloudflare Workers. Morning Linen design system. 4-language i18n.

## Review focus for this project

- **Morning Linen design system** — check color tokens, font usage against design system
- **TDD compliance** — every logic change needs tests. No exceptions per CLAUDE.md
- **i18n completeness** — new user-facing strings must exist in all 4 languages (en, ja, zh-CN, zh-TW)
- **Exercise checklist** — exercise changes must hit all items in `.claude/rules/exercise-checklist.md`
- **Tailwind patterns** — consistent class ordering, no inline styles where Tailwind suffices
- **Import hygiene** — no circular deps, consistent import order, no unused imports
- **Type safety** — no `any`, no unsafe casts, proper zod validation at boundaries

## Build command

```bash
pnpm build 2>&1 | tail -30
```

## Pattern check additions

When filling the report's pattern check section, additionally include:
- i18n: complete / missing keys (which locales)
- Design system: compliant / violations (which tokens)

## Project-specific block conditions

- Missing i18n keys for user-facing strings → block
- Inline styles where Tailwind suffices → warn
- Bypassing Morning Linen tokens (hardcoded colors/fonts) → block
