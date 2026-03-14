# PromptFit — Project Instructions

## Proto Pages

The `/proto` route hosts long-lived design prototype pages for component exploration and design decision reference.

**Never remove proto pages.** They are permanent design artifacts.

### Current proto pages

| Route | File | Description |
|-------|------|-------------|
| `/proto` | `client/src/pages/PlayerProto.tsx` | Player card variants — B: square perimeter timer, C: liquid fill timer |

### Adding a new proto page

1. Create `client/src/pages/[Name]Proto.tsx`
2. Register the route in `client/src/App.tsx`:
   ```tsx
   import [Name]Proto from './pages/[Name]Proto';
   // ...
   <Route path="/proto/[name]" component={[Name]Proto} />
   ```
3. Add a row to the table above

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
