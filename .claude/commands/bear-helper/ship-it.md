---
description: "Ship the current changes — normal route (push → CI/CD) or hotfix route (wrangler deploy + push)."
---

Ship the current changes. There are **two routes** — pick the right one based on context.

## Route 1: Normal Ship (default)

Use this for regular feature work. Push triggers CI/CD which builds and deploys.

1. Run `git status`, `git diff --staged`, `git diff` to review all changes
2. Stage all relevant changed files (never stage `.env`, `.dev.vars`, or other secrets)
3. Write a concise commit message summarizing the changes
4. Commit (pre-commit hook runs unit tests with 100% lib coverage gate)
5. Run `git push` **in the background** (pre-push hook runs `pnpm build` → starts `wrangler dev` → runs full e2e suite — takes ~18 min)
6. **Do NOT wait idle.** Tell the user push is running and you'll report when e2e completes.
7. When the background push completes:
   - **If passed:** report commit hash and confirm push succeeded
   - **If failed:** immediately read the output, identify which e2e tests failed, diagnose the root cause, and fix. Then re-push.

**Key rule:** Never use `--no-verify` on normal ship. The e2e suite is the gate.

## Route 2: Hotfix

Use this ONLY when the user says "hotfix", there's a production incident, or changes are time-critical.

1. Run `git status`, `git diff --staged`, `git diff` to review all changes
2. Stage all relevant changed files (never stage `.env`, `.dev.vars`, or other secrets)
3. Write a concise commit message (prefix with `hotfix:`)
4. Commit (pre-commit hook still runs unit tests — this is fast)
5. Run these **in parallel**:
   - `pnpm build && npx wrangler deploy` — deploy immediately to Cloudflare
   - `git push --no-verify` — push to GitHub without waiting for e2e
6. Report the deployed URL and commit hash
7. **After hotfix:** remind the user that e2e was skipped and should be verified manually

## General rules

- Never stage `.env`, `.dev.vars`, credentials, or secrets
- Commit message style: match recent commits (short, descriptive, no prefix for normal, `hotfix:` for hotfix)
- Always end commit message with: `Co-Authored-By: Claude Opus 4.6 (1M context) <noreply@anthropic.com>`
- If there are no changes to commit, say so and stop
- Do NOT use `--no-verify` on commit (unit tests are fast and must always run)
