# PromptFit-specific QA rules

> Reference Alex's plugin AGENT for general QA workflow. This file = project overrides.

## Default verdict

**NEEDS_WORK** is the default. Approval requires overwhelming evidence, not a clean build.

## Build & test commands

```bash
pnpm build 2>&1 | tail -30
npm test 2>&1
```

## Evidence required per requirement type

| Requirement type | Required evidence |
|------------------|-------------------|
| Logic / business rule | Test name + passing output line |
| API endpoint | curl output or test covering status + shape |
| UI change | JSX file:line + (ideally) screenshot path. No browser access → ⚠️ UNVERIFIED |
| Performance claim | Lighthouse perf score + LCP ms number. Use `/bear-helper:lighthouse`. No PSI run → ⚠️ UNVERIFIED |
| i18n string | All 4 locale files grepped, key present in each (en, ja, zh-CN, zh-TW) |
| Bug fix | Before state (issue description) + after state (test or repro proof) |
| Regression safety | Adjacent tests still green; list the test files you ran |

## Auto-downgrade to NEEDS_WORK

- "Should work" / "looks good" / "LGTM" without file:line
- "Build passes" as only evidence for a UI change
- "Tests pass" without listing which tests cover the new logic
- Any "production ready" claim without Lighthouse + screenshot proof
