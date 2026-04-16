# PromptFit — Perplexity Integration

Run PromptFit inside a Perplexity Space. No backend changes, no MCP server — the Space builds a URL that encodes the workout JSON inline, and the existing `/train` route decodes it for both guests and authed users.

## Setup (Perplexity Space)

1. Create a new Space on perplexity.ai
2. Paste the contents of [`system-prompt.md`](./system-prompt.md) into the Space's **Instructions** field
3. Upload [`../gpt-integration/exercise-reference.md`](../gpt-integration/exercise-reference.md) as a source file so the model can look up valid exercise IDs
4. Done

## How it works

1. User chats with the Space and asks for a workout
2. Model generates a workout JSON matching the schema in the system prompt
3. Model percent-encodes the JSON and emits `https://promptfit.coach/train?data=<encoded>`
4. User clicks the link; `TrainRoute` sees `?data=`, renders the `Train` player, and `parseWorkoutFromUrl` decodes the JSON

Guest access works: `TrainRoute` in `client/src/App.tsx` checks for `?id=`, `?data=`, or `#data=` in the URL and short-circuits straight into the workout player without requiring login.

Supporting code and tests (no changes needed for this integration):

- `client/src/lib/workoutSchema.ts` → `parseWorkoutFromUrl` — decodes base64url, standard base64, and raw percent-encoded JSON
- `client/src/lib/workoutSchema.test.ts` — `parseWorkoutFromUrl` test suite covers all three URL formats
- `client/src/pages/Train.tsx` — reads `window.location.search` / `.hash` and feeds it to `parseWorkoutFromUrl`

## Why this pattern scales to other AI platforms

Any LLM that can follow a system prompt and emit a markdown link can integrate the same way — Claude, Codex, open-source models, etc. Each new platform only needs its own `system-prompt.md` variant; no backend changes.
