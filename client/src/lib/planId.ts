/**
 * Plan ID shape — the single source of truth for what a PromptFit plan id
 * looks like. `worker/planService.ts` mints them; `worker/index.ts` validates
 * them. (`pages/Train.tsx` deliberately does not import this — it branches on
 * the `reason` the worker returns, not on the shape.)
 *
 * IDs are content-addressed: SHA-256 of the canonical plan JSON, rendered in
 * Base62 and padded/truncated to exactly PLAN_ID_LENGTH characters. That makes
 * the shape total — every id we have ever issued matches it, and anything that
 * doesn't match can never have existed in Redis.
 *
 * Why that distinction is worth code: a GPT coach can hand a user a *fabricated*
 * link (it skipped the createWorkoutPlan tool call and invented an id). Telling
 * that user their plan "expired, please regenerate" sends them and the model
 * chasing a backend fault that isn't there. A shape check separates
 * "this link was never real" from "this link has aged out".
 */

/** Base62 alphabet used to render the SHA-256 digest. Order is significant — `planService` indexes into it. */
export const PLAN_ID_ALPHABET =
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/** Every issued plan id is exactly this many characters. */
export const PLAN_ID_LENGTH = 22;

/**
 * True iff `id` has the shape of an id we could have issued.
 *
 * Purely structural — it says nothing about whether the plan still exists.
 * A `false` means the link is not ours and no lookup is worth doing.
 */
export function isValidPlanIdShape(id: unknown): boolean {
  if (typeof id !== 'string') return false;
  if (id.length !== PLAN_ID_LENGTH) return false;
  for (const ch of id) {
    if (!PLAN_ID_ALPHABET.includes(ch)) return false;
  }
  return true;
}
