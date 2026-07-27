# Rep Count Display — Active Player (issue #94, closed 2026-07-27)

## Decision
During a rep-based exercise, the rep count is **concatenated inline onto the
exercise name** in `ExerciseInfoCard`, e.g. `Push-Up × 10`. It is NOT a separate
label, NOT overlaid on the animation.

## Why (design rationale)
- Original `<p>` reps label was 12px muted — invisible mid-workout.
- User first proposed oversizing it at the animation's bottom-right corner.
  **Rejected**: that corner already holds muscle tags, and a big rep number
  sitting next to the timer's 52px countdown creates two competing big numbers
  with no way to tell "how many" from "how long".
- Final call (user): just append to the name. Clean, zero layout collision.

## Implementation
- `client/src/components/workout/ExerciseInfoCard.tsx` — reps render as an inline
  `<span data-testid="reps-label">` **inside** the exercise-name `<h2>`, only when
  `!isResting && step.reps`. Color `#B09878`, fontWeight 400.
- Localized via `exerciseInfo.reps` recast to a compact form so we don't lose CJK
  units: en `× {{count}}`, zh-TW `× {{count}} 下`, zh-CN `× {{count}} 次`,
  ja `× {{count}} レップ`. (Do NOT hardcode `× N` — that drops the unit word.)
- Timer stays the single largest number (52px liquid fill); reps ride along the
  name so hierarchy reads "watch the clock, hit the target".

## Watch-outs
- The reps span lives inside the h2's `-webkit-line-clamp: 3`. Verified zh-TW long
  names (e.g. 相撲硬舉 × 10 下) don't clip at 28px. Re-check if a much longer
  localized name ships.
- `× N` also reads as the sets multiplier vocabulary elsewhere; fine in reps-mode
  context but keep in mind if sets + reps ever render adjacent.

## Idle-screen scroll (same PR)
Workout idle/preview screen uses regular full-page scroll (`min-h-dvh` +
`overflow-y-auto` on root, mirroring the complete-screen), not an inner element
scroll on the exercise checklist. Don't reintroduce `overflow:auto`/`maxHeight`
on `exercise-checklist`.
