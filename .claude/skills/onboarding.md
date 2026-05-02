# Skill: onboarding

Bootstrap, run, and ship PromptFit. Use this the first time you sit at a fresh machine, every time you boot the dev server, and when you publish to production.

---

## 1. Bootstrap (first-time setup, ~10 min)

```bash
# 1. Get the right Node version (project pins via .nvmrc → 24)
nvm install
nvm use

# 2. Install deps (uses pnpm; lockfile is committed)
pnpm install

# 3. Build once — required before pnpm dev (see "Why" below)
pnpm build
```

**Secrets you need locally:**

- Copy `.dev.vars.example` → `.dev.vars` if it exists, otherwise ask Bear for the bundle. `.dev.vars` is gitignored. It feeds wrangler dev with: `REDIS_URL`, `REDIS_TOKEN`, `OPENAI_API_KEY`, `PSI_API_KEY`, `GITHUB_PAT`, `LOGFLARE_*`, `GOOGLE_API_KEY`, `UMAMI_API_KEY`, `ADMIN_PASSWORD`.
- For automation/health-check tools: `.telegram-bot-token` and `.google-api-key` (also gitignored).

**Why build before dev?** Wrangler dev serves `dist/public/` as the `[assets]` binding. The dir must exist or the worker errors at runtime.

---

## 2. Run the dev server

```bash
pnpm dev
```

That's it. Visit `http://localhost:8787`. LAN access from your phone via `http://<your-mac-ip>:8787` (the wrapper binds `0.0.0.0`).

**What `pnpm dev` actually does** (`tools/dev.mjs`):

1. Detects orphan stash from a SIGKILL'd prior run → restores
2. Stashes `dist/public/{audio,images}/` → `.dist-stash/` (drops file count from ~21k to ~340)
3. Spawns `wrangler dev --ip 0.0.0.0`
4. Forwards SIGINT/SIGTERM/SIGHUP to wrangler
5. On exit: restores the stash atomically

**Why the stash?** Wrangler's `[assets]` watcher (chokidar v4 internally) leaks fds when the dir has 10k+ files. PromptFit's `audio/` (TTS) + `images/` (frames) push us past the limit on macOS. Hidden behind the wrapper so daily UX is unchanged. Build/deploy use the full `dist/public/` — only local dev swaps.

**Edge cases:**

- **Code change doesn't reflect** → wrangler hot-reloads worker code, but if you changed `client/` source you need to re-run `pnpm build` (or `pnpm build:client`) to refresh `dist/`.
- **Process killed with `kill -9`** → stash stays in `.dist-stash/`. Next `pnpm dev` auto-recovers. If you really need to bail manually: `mv .dist-stash/* dist/public/ && rmdir .dist-stash`.
- **Two `pnpm dev` at once** → don't. One will yank the other's stash. (Followup: PID lockfile.)
- **Port collision on 8787** → another wrangler still alive: `pkill -9 -f wrangler && pkill -9 -f workerd`.

---

## 3. Test before push

```bash
# Unit tests + 100% coverage on lib/
pnpm test

# Type-check
pnpm check

# E2E (auto-spawns wrangler if E2E_AUTO_SERVER=1)
E2E_AUTO_SERVER=1 npx playwright test

# All gates at once (what pre-push runs)
pnpm test && pnpm check && pnpm build
```

---

## 4. Ship to production

CI/CD is automatic: push to `main` → GitHub Actions builds + deploys to Cloudflare Workers (free tier, 100K req/day, 10ms CPU).

```bash
# Pre-commit: ALWAYS run /kyle (CLAUDE.md mandate, no exceptions)
# Then:
git commit -m "..."
git push origin main
```

**Manual deploy (rarely needed — break-glass):**

```bash
pnpm deploy   # vite build + ssr build + wrangler deploy
```

Required env: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. CI gets these from GitHub secrets; locally you'd need them in your shell.

**After deploy:** verify `https://promptfit.coach` is up. Telegram bot will alert on regressions (Lighthouse drops, GSC anomalies, error spikes via LogFlare).

---

## 5. Common rituals

| Goal | Command |
|------|---------|
| Add an exercise | follow `.claude/rules/exercise-checklist.md` |
| Generate frames | `node tools/resize-frames.mjs {id}` |
| Generate TTS | `npx tsx tools/gen-tts/gen-tts.ts --lang {en\|zh-TW\|zh-CN\|ja}` |
| Inspect TTS debug | browser console: `window.getTTSDebugLog()` |
| Health check daily | `pnpm health-check:daily` |
| Format | `pnpm format` |

---

## 6. Where to look when stuck

| Symptom | First place to check |
|---------|----------------------|
| `pnpm dev` won't start | `pkill -9 -f wrangler workerd`, then retry |
| `spawn EBADF` in wrangler | dist/public file count — wrapper should handle, but check `find dist/public -type f \| wc -l` (should be ~340 during dev) |
| Tests fail on i18n | `client/src/locales/{lang}/` — completeness tests are strict, all 4 langs must match |
| TypeScript errors | `pnpm check` — fix at source, don't `// @ts-ignore` |
| Build fails | check `dist/` is gitignored (it is); rare wrangler config issues live in `wrangler.toml` |
| Worker won't deploy | `pnpm deploy` locally to see real error; CI logs live in GitHub Actions |

---

## 7. Project conventions to remember

- **TDD is mandatory** for new logic — see CLAUDE.md
- **`/kyle` before every commit** — no exceptions
- **`/alex` after non-trivial work** — independent QA
- **Pure player philosophy** — no accounts, no in-app workout builder; GPT is the brain
- **Morning Linen** design system — grep Tailwind config for tokens
- **i18n: 4 languages** — en, ja, zh-CN, zh-TW; 10 JSON files each in `client/src/locales/`
- **Proto pages stay forever** — `/proto/demo{x}` are design artifacts, never delete

---

## When this skill is stale

If you find a step that doesn't match reality (script renamed, tool moved, env var changed), **update this file in the same commit as the change**. Stale onboarding is worse than no onboarding.
