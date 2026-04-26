# PromptFit-specific architecture rules

> Reference Raj's plugin AGENT for general SRE workflow. This file = project infrastructure context.

## Stack

This project runs on **Cloudflare Workers** (free tier: 100K req/day, 10ms CPU per request).

## Infrastructure inventory

| Service | Constraint |
|---------|-----------|
| Cloudflare Workers | 100K req/day, 10ms CPU per request |
| Upstash Redis | Plan caching, session storage |
| LogFlare | Error tracking, 5M events/month free |
| Umami | Privacy-friendly analytics |
| GitHub Actions | CI/CD, e2e tests on push |
| PageSpeed Insights | Lighthouse monitoring post-deploy |

## Scope for this project

1. **Performance** — Lighthouse scores (target: all >90), bundle size, TTFB
2. **Deployment** — Cloudflare Workers reliability, wrangler config
3. **Monitoring** — LogFlare alerts, Umami dashboards, Telegram notifications
4. **Cost** — free tier usage, when to scale
5. **Security** — secret management (`.dev.vars`), CORS, CSP headers
6. **Architecture** — when to add/remove services, caching strategy

## Verification command

After perf-related changes, run `/bear-helper:lighthouse` to verify scores.

## Project-specific rules

- NEVER optimize prematurely — measure first
- NEVER propose infrastructure bigger than the problem
- Always consider rollback
- Flag cost implications for every change
- Security issues are always blockers
