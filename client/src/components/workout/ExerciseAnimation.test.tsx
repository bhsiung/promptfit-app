/**
 * Regression tests for ExerciseAnimation frame-index resolution.
 *
 * The animation card is reused during rest to preview the upcoming
 * exercise. The parent (`useWorkoutPlayer`) cycles `frameIndex` based
 * on the CURRENT step's frame count, but during rest the rendered
 * frames belong to the NEXT step — which can have a different frame
 * count (most stretches are 1-frame stills, most lifts are 2-frame
 * loops).
 *
 * If the component compares `frameIndex === i` directly, an out-of-range
 * value hides every frame. The user reported this as "frame 1 missing,
 * only frame 2 shows" — a flicker that erases the preview between rest
 * beats. `resolveFrameIndex` clamps with modulo so we always land on a
 * real frame.
 */
import { describe, it, expect } from "vitest";
import { resolveFrameIndex } from "./ExerciseAnimation";

describe("resolveFrameIndex — rest-preview clamp", () => {
  it("returns the index unchanged when it's already in range", () => {
    expect(resolveFrameIndex(0, 2)).toBe(0);
    expect(resolveFrameIndex(1, 2)).toBe(1);
    expect(resolveFrameIndex(2, 4)).toBe(2);
  });

  it("collapses to 0 for 1-frame stills regardless of incoming index", () => {
    // Most stretches are 1-frame. When we transition into rest after a
    // 2-frame lift, the parent's frameIndex may be 1 — the still must
    // still render.
    expect(resolveFrameIndex(0, 1)).toBe(0);
    expect(resolveFrameIndex(1, 1)).toBe(0);
    expect(resolveFrameIndex(7, 1)).toBe(0);
  });

  it("wraps overflow indices into the valid range", () => {
    // Stale state across step boundary: parent cycled past the next
    // step's frame count.
    expect(resolveFrameIndex(2, 2)).toBe(0);
    expect(resolveFrameIndex(3, 2)).toBe(1);
    expect(resolveFrameIndex(5, 2)).toBe(1);
    expect(resolveFrameIndex(4, 3)).toBe(1);
  });

  it("handles defensive edge cases (zero / negative inputs) without going blank", () => {
    // 0-length frames shouldn't ever happen, but if it does we must
    // return a usable index, not blow up.
    expect(resolveFrameIndex(0, 0)).toBe(0);
    expect(resolveFrameIndex(5, 0)).toBe(0);
    // Negative frameIndex shouldn't happen either, but JS modulo on
    // negatives is signed — verify we don't return -1.
    expect(resolveFrameIndex(-1, 2)).toBe(1);
    expect(resolveFrameIndex(-3, 2)).toBe(1);
  });
});
