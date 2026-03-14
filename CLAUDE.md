# PromptFit — Project Instructions

## Proto Pages

The `/proto` route hosts long-lived design prototype pages for component exploration and design decision reference.

**Never remove proto pages.** They are permanent design artifacts.

**File location:** `client/src/pages/[Name]Proto.tsx`
**Route pattern:** `/proto/demo{x}` — use the next available number (check table below)

### Current proto pages

| Route | File | Description |
|-------|------|-------------|
| `/proto` | `client/src/pages/PlayerProto.tsx` | Player card variants — B: square perimeter timer, C: liquid fill timer |
| `/proto/hero` | `client/src/pages/HeroProto.tsx` | Hero image candidates — 6 AI-generated options |
| *(next)* | — | Use `/proto/demo1` for the next new proto |

### Adding a new proto page

Use the `/new-proto` skill, or manually:

1. Create `client/src/pages/[Name]Proto.tsx`
2. Register the route in `client/src/App.tsx`:
   ```tsx
   import [Name]Proto from './pages/[Name]Proto';
   // ...
   <Route path="/proto/demo{x}" component={[Name]Proto} />
   ```
3. Add a row to the table above — **never remove existing rows**

---

## Workflow — TDD

All new logic must follow Test-Driven Development. No exceptions.

**Steps for every code change:**

1. **Write the test first** — declare all test cases before touching implementation. Tests must fail at this point (red).
2. **Confirm failure** — run the test suite and verify the new tests fail for the right reason, not due to a syntax/compile error.
3. **Implement the minimum code** to make one failing test pass (green).
4. **Repeat** — fix tests one by one until all pass.
5. **Refactor** if needed, keeping tests green throughout.

**What counts as "logic":**
- Any new function, module, or utility
- Changes to existing business logic (parsing, state transitions, data transforms)
- Bug fixes — write a failing test that reproduces the bug first, then fix it

**What doesn't require a test:**
- Pure style/CSS changes
- Renaming or moving files with no logic change
- Adding new image assets or static content

**Test locations by layer:**

| Layer | Test location | Run command |
|-------|--------------|-------------|
| Rust tools (`tools/*/`) | `src/main.rs` `#[cfg(test)]` block | `cargo test` inside the tool dir |
| Client logic (`client/src/lib/`) | `*.test.ts` alongside the file | `npm test` |
| E2E / player flows | `e2e/*.spec.ts` | `npx playwright test` |

---

## Design System — Morning Linen

| Token | Value | Usage |
|-------|-------|-------|
| Background | `#F9F5EE` | Page bg |
| Surface | `#FDFAF5` | Cards |
| Surface alt | `#F3EDE3` | Button bg, secondary surface |
| Border | `#DDD0BA` | Card borders, dividers |
| Border inner | `#EDE4D4` | Inner dividers |
| Espresso | `#2C2018` | Primary text, CTA buttons |
| Tan accent | `#8B6F47` | Links, highlights |
| Muted | `#B09878` | Secondary text, labels |
| Sage | `#7A9070` | Liquid fill, secondary accents |
| Warning | `#C04A35` | Last-3-seconds, errors |

**Fonts:** Cormorant Garamond (serif, headings/numbers) + Outfit (sans-serif, UI/body)

---

## Architecture Notes

- **Router:** wouter
- **Build:** Vite → `dist/public` → Cloudflare Workers (`wrangler deploy`)
- **Deploy:** `npm run deploy`
- **Dev:** `wrangler dev` (needs `vite build` first)
