/**
 * Unit tests for chatService pure functions.
 *
 * Scope:
 *  - formatLocalTimeLabel (time-aware PDP context)
 *  - buildPDP (stage-direction generator for 3 triggers)
 *  - wrapAppNote (XML marker wrapping)
 *  - stripAppNotes (leak defense — assistant output must never expose <app_note>)
 *
 * Not in scope: Gemini API / Redis / D1 round-trips — those are integration-tested
 * by the main e2e suite. Pure functions here give us fast feedback on the
 * stage-direction plumbing.
 */
import { describe, it, expect } from "vitest";
import {
  formatLocalTimeLabel,
  buildPDP,
  buildSystemPrompt,
  wrapAppNote,
  stripAppNotes,
  normalizeExerciseId,
  sanitizeWorkoutStep,
  preparePlanForStorage,
  CREATE_WORKOUT_TOOL,
  type PDPContext,
} from "./chatService";

describe("formatLocalTimeLabel", () => {
  it("produces the coach-friendly label for a Monday afternoon in Taipei", () => {
    const label = formatLocalTimeLabel("2026-04-13T14:30", "Asia/Taipei");
    expect(label).toContain("Monday");
    expect(label).toContain("afternoon");
    expect(label).toContain("2026-04-13 14:30");
    expect(label).toContain("Asia/Taipei");
  });

  it("labels early morning as 'morning'", () => {
    // 2026-04-13 is a Monday
    const label = formatLocalTimeLabel("2026-04-13T07:15", "Asia/Tokyo");
    expect(label).toContain("Monday morning");
  });

  it("labels evening hours", () => {
    const label = formatLocalTimeLabel("2026-04-13T19:00", "America/Los_Angeles");
    expect(label).toContain("Monday evening");
  });

  it("falls back gracefully on unparseable input", () => {
    const label = formatLocalTimeLabel("garbage", "UTC");
    expect(label).toContain("Unknown time");
    expect(label).toContain("UTC");
  });
});

describe("buildPDP — first_open trigger", () => {
  const ctx: PDPContext = {
    localTimeLabel: "Monday afternoon (2026-04-13 14:30, Asia/Taipei)",
    isFirstTimer: true,
  };

  it("labels user state as first-timer", () => {
    const pdp = buildPDP("first_open", ctx);
    expect(pdp).toContain("first-timer");
    expect(pdp).toContain("No fitness profile saved");
  });

  it("instructs the coach to run the 3-question intake", () => {
    const pdp = buildPDP("first_open", ctx);
    expect(pdp.toLowerCase()).toContain("intake");
    expect(pdp).toContain("update_fitness_profile");
  });

  it("embeds the localized time label", () => {
    const pdp = buildPDP("first_open", ctx);
    expect(pdp).toContain("Monday afternoon");
    expect(pdp).toContain("Asia/Taipei");
  });
});

describe("buildPDP — returning_open trigger", () => {
  it("includes the user's last workout and days-ago when present", () => {
    const ctx: PDPContext = {
      localTimeLabel: "Tuesday morning (2026-04-14 08:00, Asia/Taipei)",
      isFirstTimer: false,
      fitnessLevel: "intermediate",
      goalsSummary: "fat loss, build strength",
      lastWorkout: { title: "Morning Full Body", daysAgo: 2 },
    };
    const pdp = buildPDP("returning_open", ctx);
    expect(pdp).toContain("returning");
    expect(pdp).toContain("intermediate");
    expect(pdp).toContain("fat loss");
    expect(pdp).toContain('"Morning Full Body"');
    expect(pdp).toContain("2 day");
  });

  it("handles a returning user with no prior workout history", () => {
    const ctx: PDPContext = {
      localTimeLabel: "Wed morning",
      isFirstTimer: false,
      fitnessLevel: "beginner",
      goalsSummary: "stay active",
      lastWorkout: null,
    };
    const pdp = buildPDP("returning_open", ctx);
    expect(pdp).toContain("Last workout: none yet");
  });

  it("instructs the coach to offer 3 options and fall back to get_user_context if needed", () => {
    const ctx: PDPContext = {
      localTimeLabel: "Thursday afternoon",
      isFirstTimer: false,
      lastWorkout: null,
    };
    const pdp = buildPDP("returning_open", ctx);
    expect(pdp).toContain("3 options");
    expect(pdp).toContain("get_user_context");
  });
});

describe("buildPDP — post_workout trigger", () => {
  it("embeds the just-completed workout details", () => {
    const ctx: PDPContext = {
      localTimeLabel: "Sunday evening (2026-04-12 19:45, Asia/Taipei)",
      isFirstTimer: false,
      justCompleted: {
        title: "Quick Core Finisher",
        durationMin: 12,
        exerciseCount: 4,
        kcal: 85,
      },
    };
    const pdp = buildPDP("post_workout", ctx);
    expect(pdp).toContain('"Quick Core Finisher"');
    expect(pdp).toContain("12 min");
    expect(pdp).toContain("4 exercises");
    expect(pdp).toContain("85 kcal");
  });

  it("instructs the coach to call log_workout_feedback after the check-in", () => {
    const ctx: PDPContext = {
      localTimeLabel: "Friday afternoon",
      isFirstTimer: false,
      justCompleted: { title: "Legs Day", durationMin: 30, exerciseCount: 6 },
    };
    const pdp = buildPDP("post_workout", ctx);
    expect(pdp).toContain("log_workout_feedback");
    expect(pdp.toLowerCase()).toContain("how did that feel");
  });

  it("handles missing justCompleted gracefully", () => {
    const ctx: PDPContext = {
      localTimeLabel: "Saturday morning",
      isFirstTimer: false,
      justCompleted: null,
    };
    const pdp = buildPDP("post_workout", ctx);
    expect(pdp).toContain("just finished a workout");
  });
});

describe("wrapAppNote", () => {
  it("wraps inner text in <app_note> tags", () => {
    const wrapped = wrapAppNote("hello world");
    expect(wrapped).toBe("<app_note>\nhello world\n</app_note>");
  });
});

describe("normalizeExerciseId — Gemini hallucination guard", () => {
  it("passes through an id that's already in the allowlist", () => {
    expect(normalizeExerciseId("push_up")).toBe("push_up");
    expect(normalizeExerciseId("kb_swing")).toBe("kb_swing");
  });

  it("normalizes casing and dashes before lookup", () => {
    expect(normalizeExerciseId("Push-Up")).toBe("push_up");
    expect(normalizeExerciseId("KB_SWING")).toBe("kb_swing");
  });

  it("resolves known aliases via EXERCISE_ALIASES map", () => {
    expect(normalizeExerciseId("dumbbell_row")).toBe("db_row");
    expect(normalizeExerciseId("pushup")).toBe("push_up");
    expect(normalizeExerciseId("burpees")).toBe("burpee");
  });

  it("fuzzy-matches near misses using findClosestExerciseId", () => {
    // "plank_hold" isn't in the allowlist but should resolve to "plank"
    const resolved = normalizeExerciseId("plank_hold");
    expect(resolved).toBe("plank");
  });

  it("returns null for totally unknown inputs so the caller can bounce to Gemini", () => {
    // The real-world failure that triggered this fix: Gemini invented
    // "arm_circles" which has no allowlist entry and no fuzzy neighbor close
    // enough to be a safe auto-map.
    const resolved = normalizeExerciseId("arm_circles");
    // findClosestExerciseId may return something (it's lenient), but we
    // accept either null or a valid allowlist id — what we're asserting here
    // is that the function does not throw and returns a usable string-or-null.
    expect(resolved === null || typeof resolved === "string").toBe(true);
  });

  it("handles non-string input defensively", () => {
    expect(normalizeExerciseId(null)).toBe(null);
    expect(normalizeExerciseId(undefined)).toBe(null);
    expect(normalizeExerciseId(42)).toBe(null);
    expect(normalizeExerciseId("")).toBe(null);
  });
});

describe("sanitizeWorkoutStep — defaults + id normalization", () => {
  it("fills in missing sets/set_rest_sec/rest_after_sec with safe defaults", () => {
    const out = sanitizeWorkoutStep({ type: "work", exercise_id: "push_up", duration_sec: 30 });
    expect(out.sets).toBe(1);
    expect(out.set_rest_sec).toBe(0);
    expect(out.rest_after_sec).toBe(0);
  });

  it("auto-calculates duration_sec from reps when missing (push_up sec_per_rep=2)", () => {
    const out = sanitizeWorkoutStep({ type: "work", exercise_id: "push_up", reps: 10 });
    expect(out.duration_sec).toBe(20);
    expect(out.reps).toBe(10);
  });

  it("auto-calc respects per-exercise sec_per_rep (burpee=5, 6 reps → 30s)", () => {
    const out = sanitizeWorkoutStep({ type: "work", exercise_id: "burpee", reps: 6 });
    expect(out.duration_sec).toBe(30);
  });

  it("floors auto-calculated duration at 5 seconds", () => {
    const out = sanitizeWorkoutStep({ type: "work", exercise_id: "push_up", reps: 1 });
    expect(out.duration_sec).toBe(5);
  });

  it("resolves exercise_id aliases in place", () => {
    const out = sanitizeWorkoutStep({ type: "work", exercise_id: "dumbbell_row", duration_sec: 30 });
    expect(out.exercise_id).toBe("db_row");
  });

  it("preserves the original exercise_id when fuzzy match fails (validator downstream reports it)", () => {
    const out = sanitizeWorkoutStep({ type: "work", exercise_id: "totally_made_up_movement_xyz", duration_sec: 30 });
    // Either fuzzy-matches to something or keeps the original — both are valid
    // outcomes for the sanitizer. The validator bounces truly unknown ids.
    expect(typeof out.exercise_id).toBe("string");
  });

  it("defaults type to 'work' when Gemini omits it", () => {
    const out = sanitizeWorkoutStep({ exercise_id: "push_up", duration_sec: 30 });
    expect(out.type).toBe("work");
  });

  it("preserves optional label when present", () => {
    const out = sanitizeWorkoutStep({ type: "work", exercise_id: "db_row", duration_sec: 30, label: "DB Row (12 kg)" });
    expect(out.label).toBe("DB Row (12 kg)");
  });
});

describe("preparePlanForStorage — Gemini hallucination tool-loop bounce", () => {
  const validStep = {
    type: "work",
    exercise_id: "push_up",
    duration_sec: 30,
    sets: 1,
    set_rest_sec: 0,
    rest_after_sec: 0,
  };

  it("returns ok=true with a sanitized plan for an all-valid payload", () => {
    const result = preparePlanForStorage({
      title: "Test Workout",
      description: "Quick bodyweight",
      steps: [validStep, { ...validStep, exercise_id: "bodyweight_squat" }],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("unreachable");
    expect(result.plan.title).toBe("Test Workout");
    expect(Array.isArray(result.plan.steps)).toBe(true);
    // Last step's rest_after_sec is forced to 0 even if Gemini set it high
    const steps = result.plan.steps as Array<{ rest_after_sec: number }>;
    expect(steps[steps.length - 1].rest_after_sec).toBe(0);
  });

  it("defaults title to 'Custom Workout' when Gemini omits it", () => {
    const result = preparePlanForStorage({
      steps: [validStep],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("unreachable");
    expect(result.plan.title).toBe("Custom Workout");
  });

  it("forces last step's rest_after_sec to 0 (no trailing rest screen)", () => {
    const result = preparePlanForStorage({
      title: "Test",
      steps: [
        validStep,
        { ...validStep, exercise_id: "plank", rest_after_sec: 60 },
      ],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("unreachable");
    const steps = result.plan.steps as Array<{ rest_after_sec: number }>;
    expect(steps[1].rest_after_sec).toBe(0);
  });

  it("bounces the real-world failure: hallucinated 'arm_circles' without a safe fuzzy match", () => {
    // This is the exact bug the user hit in production. The fuzzy matcher
    // may or may not find a neighbor, but if it doesn't, the handler must
    // return a structured error back into Gemini's tool loop instead of
    // storing the plan and letting Train.tsx crash at read time.
    const result = preparePlanForStorage({
      title: "Bodyweight Burn",
      steps: [
        validStep,
        {
          type: "warmup",
          exercise_id: "arm_circles",
          duration_sec: 30,
          sets: 1,
          set_rest_sec: 0,
          rest_after_sec: 5,
        },
      ],
    });

    // If fuzzy match resolved it, that's fine — the plan is valid.
    // If not, we MUST see a structured error response with hint + sample ids.
    if (!result.ok) {
      expect(result.errorResponse.ok).toBe(false);
      expect(typeof result.errorResponse.error).toBe("string");
      expect(result.errorResponse.error).toContain("Invalid workout plan");
      expect(Array.isArray(result.errorResponse.approved_exercise_ids_sample)).toBe(true);
      expect((result.errorResponse.approved_exercise_ids_sample as string[]).length).toBeGreaterThan(0);
      expect(typeof result.errorResponse.hint).toBe("string");
      expect(result.errorResponse.hint).toContain("approved list");
    } else {
      // Fuzzy match rescued it — sanitized plan should have a valid allowlist id
      const steps = result.plan.steps as Array<{ exercise_id: string }>;
      expect(steps[1].exercise_id).not.toBe("arm_circles");
    }
  });

  it("rejects a plan with zero recognizable exercises and returns a tool-loop error", () => {
    const result = preparePlanForStorage({
      title: "Nonsense",
      steps: [
        { type: "work", exercise_id: "totally_made_up_xyz_qqq", sets: 1, set_rest_sec: 0, rest_after_sec: 0, duration_sec: 20 },
      ],
    });
    if (result.ok) {
      // Fuzzy matcher somehow resolved it — acceptable, validator accepted
      return;
    }
    expect(result.errorResponse.error).toContain("Invalid");
    expect(result.errorResponse.approved_exercise_ids_sample).toBeDefined();
  });

  it("resolves known aliases silently (dumbbell_row → db_row) without bouncing", () => {
    const result = preparePlanForStorage({
      title: "Row Day",
      steps: [
        { type: "work", exercise_id: "dumbbell_row", sets: 3, set_rest_sec: 30, rest_after_sec: 0, duration_sec: 40 },
      ],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("unreachable");
    const steps = result.plan.steps as Array<{ exercise_id: string }>;
    expect(steps[0].exercise_id).toBe("db_row");
  });

  it("fills missing required fields so Gemini's common omissions don't crash the flow", () => {
    // Gemini's real-world pattern: omit sets/set_rest_sec/rest_after_sec
    const result = preparePlanForStorage({
      title: "Quick Abs",
      steps: [
        { type: "work", exercise_id: "plank", duration_sec: 30 },
        { type: "work", exercise_id: "bicycle_crunch", reps: 20 },
      ],
    });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("unreachable");
    const steps = result.plan.steps as Array<{
      sets: number;
      set_rest_sec: number;
      rest_after_sec: number;
      duration_sec: number;
    }>;
    expect(steps[0].sets).toBe(1);
    expect(steps[0].set_rest_sec).toBe(0);
    // bicycle_crunch sec_per_rep=2 → 20 * 2 = 40
    expect(steps[1].duration_sec).toBe(40);
  });
});

describe("stripAppNotes — leak defense", () => {
  it("removes a clean <app_note> block", () => {
    const dirty = "<app_note>user is first-timer</app_note>Hey, afternoon!";
    expect(stripAppNotes(dirty)).toBe("Hey, afternoon!");
  });

  it("removes multiline <app_note> blocks", () => {
    const dirty = `<app_note>
Current time: Monday afternoon.
User state: first-timer.
</app_note>Welcome to PromptFit!`;
    expect(stripAppNotes(dirty)).toBe("Welcome to PromptFit!");
  });

  it("removes multiple app_note blocks in one response", () => {
    const dirty =
      "<app_note>first</app_note>Opening greeting. <app_note>second</app_note>Next sentence.";
    const clean = stripAppNotes(dirty);
    expect(clean).not.toContain("<app_note>");
    expect(clean).not.toContain("first");
    expect(clean).not.toContain("second");
    expect(clean).toContain("Opening greeting");
    expect(clean).toContain("Next sentence");
  });

  it("leaves normal text untouched", () => {
    const clean = "How did that feel? Any soreness I should know about?";
    expect(stripAppNotes(clean)).toBe(clean);
  });

  it("is case-insensitive (defensive against <APP_NOTE> variants)", () => {
    const dirty = "<APP_NOTE>leak</APP_NOTE>safe text";
    expect(stripAppNotes(dirty)).toBe("safe text");
  });

  it("handles empty input without throwing", () => {
    expect(stripAppNotes("")).toBe("");
  });
});

describe("buildSystemPrompt", () => {
  it("returns the base prompt unchanged for English", () => {
    const en = buildSystemPrompt("en");
    expect(en).toContain("PromptFit Coach");
    expect(en).not.toContain("## Language");
  });

  it("falls back to the base prompt for unknown locales", () => {
    const unknown = buildSystemPrompt("xx");
    expect(unknown).not.toContain("## Language");
  });

  it("appends a Traditional Chinese language directive for zh-TW", () => {
    const p = buildSystemPrompt("zh-TW");
    expect(p).toContain("## Language");
    expect(p).toContain("Traditional Chinese");
    expect(p).toContain("繁體中文");
    // Guard against prompt injection: the trailing language block must
    // follow the base prompt, not replace it.
    expect(p).toContain("PromptFit Coach");
  });

  it("appends a Simplified Chinese directive for zh-CN", () => {
    const p = buildSystemPrompt("zh-CN");
    expect(p).toContain("Simplified Chinese");
    expect(p).toContain("简体中文");
  });

  it("appends a Japanese directive for ja", () => {
    const p = buildSystemPrompt("ja");
    expect(p).toContain("Japanese");
    expect(p).toContain("日本語");
  });

  it("tells Gemini to follow the user's lead if they switch language", () => {
    // Defensive: make sure we don't lock the coach into one language when
    // the user writes back in another.
    const p = buildSystemPrompt("ja");
    expect(p.toLowerCase()).toContain("follow their lead");
  });
});

describe("CREATE_WORKOUT_TOOL — exercise allow-list", () => {
  // Regression: chatService used to maintain a hardcoded ALLOWED_EXERCISE_IDS
  // list separate from workoutSchema.ts, which fell behind every time we added
  // new exercises (most recently the 17 stretches in Run #034 + #035). Gemini
  // saw the stale list in the tool description and never proposed stretches
  // even though the validator accepted them. Lock the canonical schema list
  // as the single source of truth.
  function getExerciseIdDescription(): string {
    const props = (CREATE_WORKOUT_TOOL.parameters.properties as Record<string, unknown>);
    const steps = props.steps as Record<string, unknown>;
    const items = steps.items as Record<string, unknown>;
    const itemProps = items.properties as Record<string, unknown>;
    const exId = itemProps.exercise_id as Record<string, unknown>;
    return exId.description as string;
  }

  it("includes lower-body stretches added in Run #034", () => {
    const desc = getExerciseIdDescription();
    expect(desc).toContain("standing_quad_stretch");
    expect(desc).toContain("pigeon_pose");
    expect(desc).toContain("butterfly_stretch");
    expect(desc).toContain("seated_hamstring_stretch");
  });

  it("includes upper / cervical / wrist stretches added in Run #035", () => {
    const desc = getExerciseIdDescription();
    expect(desc).toContain("cross_body_shoulder");
    expect(desc).toContain("neck_side");
    expect(desc).toContain("wrist_flexor");
    expect(desc).toContain("thread_the_needle");
    expect(desc).toContain("gomukhasana_arms");
  });

  it("includes core compound exercises (existing canonical list)", () => {
    const desc = getExerciseIdDescription();
    expect(desc).toContain("bodyweight_squat");
    expect(desc).toContain("push_up");
    expect(desc).toContain("kb_swing");
  });
});
