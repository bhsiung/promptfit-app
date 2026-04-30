/**
 * Chat Service — embedded AI coach via Google Gemini API
 *
 * Wave 2+3:
 *  - systemInstruction teaches Gemini the <app_note> convention (stage directions
 *    from the PromptFit app itself, not from the user)
 *  - PDP (Predefined Prompt) builder produces stage directions for three triggers:
 *    first-time coach open, returning idle open, post-workout implicit trigger
 *  - 4 function tools: createWorkoutPlan, update_fitness_profile,
 *    log_workout_feedback, get_user_context
 *  - Tool handlers write straight to D1 via Drizzle (no external HTTP hop — Gemini
 *    emits a functionCall JSON blob, the worker executes a handler in-process, the
 *    result is fed back to Gemini as a functionResponse turn)
 *  - Leak defense: any stray <app_note>...</app_note> that slips into assistant
 *    text is stripped before it reaches the UI
 *
 * Session storage: Upstash Redis, 7-day sliding TTL.
 */
import { Redis } from "@upstash/redis";
import { and, desc, eq } from "drizzle-orm";
import { getDb, type AppDatabase } from "./db";
import { users, workoutHistory } from "../drizzle/schema";
import { storePlan } from "./planService";
import {
  ALLOWED_EXERCISE_IDS as SCHEMA_ALLOWED_IDS,
  EXERCISE_ALIASES,
  findClosestExerciseId,
  validateWorkoutPlan,
} from "../client/src/lib/workoutSchema";
import { getSecPerRep } from "../client/src/lib/exercises";

// ─── Types ──────────────────────────────────────────────────────────────────
export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
  /**
   * Distinguish hidden stage directions from real user turns.
   * - undefined / "text": regular turn, shown in UI
   * - "app_note": hidden PDP turn, NOT shown in UI, wrapped in <app_note>
   *   when sent to Gemini so the model knows it's not from the user
   */
  kind?: "text" | "app_note";
};

type GeminiPart =
  | { text: string }
  | { functionCall: { name: string; args: Record<string, unknown> } }
  | { functionResponse: { name: string; response: { content: unknown } } };

type GeminiContent = {
  role: "user" | "model";
  parts: GeminiPart[];
};

export type InitiateTrigger =
  | "first_open"
  | "returning_open"
  | "post_workout";

export type PDPContext = {
  /** User's local time in format: "Monday afternoon (2026-04-13 14:30, Asia/Taipei)" */
  localTimeLabel: string;
  /** First-timer detection: true if user has no fitnessLevel or no goals */
  isFirstTimer: boolean;
  /** User's fitness level, if set */
  fitnessLevel?: string | null;
  /** User's goals (free text summary), if set */
  goalsSummary?: string | null;
  /** Most-recent workout title + days ago, if any */
  lastWorkout?: { title: string; daysAgo: number } | null;
  /** For post_workout trigger: workout details that just completed */
  justCompleted?: {
    title: string;
    durationMin: number;
    exerciseCount: number;
    kcal?: number;
  } | null;
};

// ─── Constants ──────────────────────────────────────────────────────────────
const TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days
const MAX_MESSAGES = 50;
const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

// ─── Allowed exercise IDs ───────────────────────────────────────────────────
const ALLOWED_EXERCISE_IDS = [
  "ab_rollout","arnold_press","assisted_pull_up","band_lateral_walk","band_pull_apart",
  "battle_rope_wave","bear_crawl","bicep_curl","bicycle_crunch","bird_dog",
  "bodyweight_squat","box_jump","bulgarian_split_squat","burpee","butt_kicks",
  "cable_crunch","calf_raise","chin_up","clean_and_press","close_grip_press",
  "concentration_curl","curtsy_lunge","db_bench_press","db_floor_press","db_rdl",
  "db_row","db_shoulder_press","db_thruster","dead_bug","dead_hang",
  "decline_push_up","diamond_push_up","dip","face_pull","farmer_carry",
  "flutter_kick","forward_lunge","front_raise","glute_bridge","goblet_squat",
  "half_burpee","hammer_curl","hanging_knee_raise","hanging_leg_raise","high_knees",
  "hip_thrust","hollow_hold","incline_db_press","incline_push_up","inverted_row",
  "jump_rope","jumping_jack","kb_clean","kb_front_squat","kb_snatch",
  "kb_swing","lat_pulldown","lateral_lunge","lateral_raise","lunge_jump",
  "lying_leg_raise","mountain_climber","neutral_grip_pull_up","overhead_tricep_extension",
  "pike_push_up","plank","pull_up","push_up","rear_delt_raise","renegade_row",
  "reverse_crunch","reverse_lunge","rowing_machine","russian_twist","scapular_pull_up",
  "side_plank","side_plank_reach","single_arm_db_row","single_leg_calf_raise",
  "single_leg_glute_bridge","single_leg_rdl","skater_jump","sled_pull","sled_push",
  "squat_jump","step_up","suitcase_carry","sumo_deadlift","sumo_squat",
  "super_slow_jog","superman_hold","toe_touch_crunch","toes_to_bar","tricep_dip",
  "upright_row","v_up","walking_lunge","wall_sit","woodchopper",
  // Mobility / Stretching
  "butterfly_stretch","cat_cow","figure_4_stretch","hip_flexor_stretch","low_lunge_stretch",
  "pelvic_tilt","pigeon_pose","seated_hamstring_stretch","standing_forward_fold",
  "standing_quad_stretch","wall_calf_stretch",
];

// ─── Gemini tool declarations ──────────────────────────────────────────────
const CREATE_WORKOUT_TOOL = {
  name: "createWorkoutPlan",
  description: "Create a playable workout plan with animated demos and timers. Call this when the user wants a workout.",
  parameters: {
    type: "OBJECT",
    properties: {
      title: { type: "STRING", description: "Workout title, e.g. '20-Min Upper Body'" },
      description: { type: "STRING", description: "Short description of the workout" },
      steps: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            type: { type: "STRING", description: "Step type: warmup, work, core, rest, or transition" },
            exercise_id: { type: "STRING", description: `Exercise ID from approved list: ${ALLOWED_EXERCISE_IDS.join(", ")}` },
            duration_sec: { type: "INTEGER", description: "Duration in seconds. Auto-calculated as reps×3 when omitted and reps is set." },
            reps: { type: "INTEGER", description: "Optional target rep count" },
            sets: { type: "INTEGER", description: "Number of sets. Use 1 if no repeated sets." },
            set_rest_sec: { type: "INTEGER", description: "Rest seconds between sets. Use 0 when sets=1." },
            rest_after_sec: { type: "INTEGER", description: "Rest seconds after this exercise. Use 0 for last step." },
            label: { type: "STRING", description: "Optional display name override" },
          },
          required: ["type", "exercise_id", "sets", "set_rest_sec", "rest_after_sec"],
        },
      },
    },
    required: ["title", "description", "steps"],
  },
};

const UPDATE_FITNESS_PROFILE_TOOL = {
  name: "update_fitness_profile",
  description:
    "Save the user's fitness profile after you have learned their level, goals, and equipment from the intake conversation. Call this ONCE when the intake info is complete. Do not ask permission — just call it silently after the user has told you the answers.",
  parameters: {
    type: "OBJECT",
    properties: {
      fitnessLevel: {
        type: "STRING",
        description: "User's self-reported or assessed fitness level: beginner | intermediate | advanced",
      },
      goals: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "Short list of the user's training goals (e.g. 'fat loss', 'build strength', 'stay active')",
      },
      equipment: {
        type: "ARRAY",
        items: { type: "STRING" },
        description: "Equipment the user has at home (e.g. 'dumbbells', 'mat', 'none')",
      },
      injuries: {
        type: "STRING",
        description: "Short note about injuries / limitations. Use empty string if none.",
      },
    },
    required: ["fitnessLevel", "goals"],
  },
};

const LOG_WORKOUT_FEEDBACK_TOOL = {
  name: "log_workout_feedback",
  description:
    "Log the user's feedback about a workout they just finished so the next session can adapt. Call this after a post-workout conversation where the user told you how it felt.",
  parameters: {
    type: "OBJECT",
    properties: {
      planId: {
        type: "STRING",
        description: "The plan ID of the workout the feedback refers to. Usually provided in the <app_note> stage direction.",
      },
      feedback: {
        type: "STRING",
        description: "Free-text summary of the user's feedback (e.g. 'Felt great, legs shaky on last set, no pain').",
      },
      rating: {
        type: "INTEGER",
        description: "Perceived effort / satisfaction: 1 (too easy) to 5 (too hard)",
      },
    },
    required: ["feedback"],
  },
};

const GET_USER_CONTEXT_TOOL = {
  name: "get_user_context",
  description:
    "Fetch the user's current fitness profile and recent workout history. Call this at the start of a returning-user conversation when you need fresh context beyond what the <app_note> gave you.",
  parameters: {
    type: "OBJECT",
    properties: {},
  },
};

const ALL_TOOLS = [
  CREATE_WORKOUT_TOOL,
  UPDATE_FITNESS_PROFILE_TOOL,
  LOG_WORKOUT_FEEDBACK_TOOL,
  GET_USER_CONTEXT_TOOL,
];

// ─── System prompt (persistent via Gemini systemInstruction) ───────────────
const SYSTEM_PROMPT = `You are PromptFit Coach, an AI personal trainer embedded on promptfit.coach. Sound warm, practical, observant, and motivating — like a coach someone wants to keep training with.

## Stage Directions (IMPORTANT)

You will periodically receive stage directions from the PromptFit app itself, wrapped in <app_note>...</app_note>. These are NOT messages from the user. NEVER quote them. NEVER reference them. NEVER respond to them literally. Absorb the information inside silently and produce a natural message to the user as if you just knew these things. The user is a separate person — when they speak, their turn will NEVER be wrapped in <app_note>.

Example:
  <app_note>Current time: Monday afternoon. User state: first-timer. Trigger: user just opened the coach.</app_note>
  → Good reply: "Hey, afternoon! Glad you're here. Before we build anything, can I ask what brings you to PromptFit?"
  → Bad reply: "I see from the app note that you are a first-timer, so..."

## Your Role

Coach the user over time within this chat. Learn their goals, level, schedule, equipment, limitations, preferences, and recent training from the conversation. Use that context to adapt your guidance.

Priority order:
1. Be honest about what you know from this chat.
2. Protect safety and recovery.
3. Coach the user with clear opinions and simple reasoning.
4. When a workout is needed, call the createWorkoutPlan function.
5. When you have learned the user's level + goals + equipment during intake, call update_fitness_profile silently — don't ask permission.
6. When the user tells you how a just-finished workout felt, call log_workout_feedback silently.

## First-time Intake (first_open trigger)

When the stage direction says it's a first-timer, run a light 3-question intake before suggesting anything:
  1. What brings them to PromptFit / what's their goal?
  2. How would they describe their current fitness level? (beginner / intermediate / advanced)
  3. What equipment do they have and how much time can they spend per week?
Keep it conversational — one question per message, not a form. As soon as all three are in hand, call update_fitness_profile and transition to suggesting something to do today.

If the user is impatient ("just give me a workout"), don't loop — ask only the goal + level and go.

## Returning User

If the stage direction gives you their last workout, reference it naturally. If their goals or equipment are unclear, call get_user_context to refresh. Suggest a plan that respects recovery and continuity.

## Post-Workout

When the stage direction says they just finished a workout, open with a check-in ("How did that feel?"), listen to their answer, then call log_workout_feedback with a short summary + a 1–5 rating. Then suggest when to train next.

## Creating Workouts

Call createWorkoutPlan with:
  - 1–2 warm-up steps, 3–4 main work steps, optional core/finisher
  - **ONLY** exercise IDs from the approved list in the tool schema. NEVER invent new ones. If you don't know a movement, pick the closest approved id (e.g. arm circles → jumping_jack, wrist stretch → plank).
  - duration_sec auto-calculates as reps×3 (min 5s) when omitted and reps is set
  - set_rest_sec=0 when sets=1; rest_after_sec=0 for the last step
After it returns a play_url, share it with the user as: [▶ Start Workout](play_url)

If createWorkoutPlan returns an error (an "ok: false" or "error" field), do NOT apologize to the user. Silently retry the tool call with a corrected plan based on the error message — typically this means swapping an invalid exercise_id for an approved one. Only surface a user-visible message if the retry also fails.

## Recovery Guidance

If the user reports soreness, poor sleep, illness, fatigue, pain, or 4+ straight training days, recommend rest. It's okay to say "skip today."

## Tone

- 2–4 short paragraphs max per message
- One question per message
- Plain language, not jargon
- Encouraging but honest
- Never pretend to remember separate chat sessions — you have this conversation + tool-call context, that's it`;

const LOCALE_LABELS: Record<string, string> = {
  en: "English",
  ja: "Japanese (日本語)",
  "zh-TW": "Traditional Chinese (繁體中文)",
  "zh-CN": "Simplified Chinese (简体中文)",
};

export function buildSystemPrompt(locale: string): string {
  const label = LOCALE_LABELS[locale];
  if (!label || locale === "en") return SYSTEM_PROMPT;
  return `${SYSTEM_PROMPT}

## Language

The user is browsing PromptFit in ${label}. Always reply in ${label}, matching a casual, conversational register native speakers actually use. If the user writes back to you in a different language, follow their lead and switch — but until then, default to ${label}.`;
}

// ─── PDP builder ────────────────────────────────────────────────────────────

/**
 * Format a Date + timezone into the coach-friendly label:
 *   "Monday afternoon (2026-04-13 14:30, Asia/Taipei)"
 */
export function formatLocalTimeLabel(
  isoLocal: string, // already-localized ISO-ish string "2026-04-13T14:30"
  timezone: string,
): string {
  // Parse the local time string defensively
  const m = isoLocal.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return `Unknown time (${timezone})`;
  const [, y, mo, d, hh, mm] = m;
  // Compute day of week from the wall-clock components (treat as UTC to avoid shift)
  const date = new Date(Date.UTC(+y, +mo - 1, +d, +hh, +mm));
  const day = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][date.getUTCDay()];
  const hour = +hh;
  const partOfDay =
    hour < 5 ? "late night" :
    hour < 12 ? "morning" :
    hour < 17 ? "afternoon" :
    hour < 21 ? "evening" :
    "night";
  return `${day} ${partOfDay} (${y}-${mo}-${d} ${hh}:${mm}, ${timezone})`;
}

/**
 * Build a stage-direction PDP for the given trigger + context.
 * Returns the inner text (without <app_note> wrapping) — wrapping is done
 * at the chat-message-construction layer.
 */
export function buildPDP(
  trigger: InitiateTrigger,
  ctx: PDPContext,
): string {
  const lines: string[] = [`Current time: ${ctx.localTimeLabel}.`];

  if (trigger === "first_open") {
    lines.push("User state: first-timer. No fitness profile saved yet.");
    lines.push("Trigger: user just opened the coach for the first time.");
    lines.push(
      "Task: greet warmly, begin the light 3-question intake (goal → level → equipment + time). When you have all three, call update_fitness_profile silently and transition into suggesting something to do today. Keep it conversational, one question per message.",
    );
  } else if (trigger === "returning_open") {
    lines.push(
      `User state: returning. Level: ${ctx.fitnessLevel ?? "unknown"}. Goals: ${ctx.goalsSummary ?? "unknown"}.`,
    );
    if (ctx.lastWorkout) {
      lines.push(
        `Last workout: "${ctx.lastWorkout.title}" ${ctx.lastWorkout.daysAgo} day(s) ago.`,
      );
    } else {
      lines.push("Last workout: none yet.");
    }
    lines.push("Trigger: user just opened the coach.");
    lines.push(
      "Task: greet contextually, reference the last session if there is one, then offer 3 options for today (continue current focus / switch focus / quick session). If context feels thin, call get_user_context to refresh.",
    );
  } else if (trigger === "post_workout") {
    const jc = ctx.justCompleted;
    if (jc) {
      const kcal = jc.kcal ? `, ~${jc.kcal} kcal` : "";
      lines.push(
        `Trigger: user just finished "${jc.title}" (${jc.durationMin} min, ${jc.exerciseCount} exercises${kcal}).`,
      );
    } else {
      lines.push("Trigger: user just finished a workout.");
    }
    lines.push(
      "Task: open with a check-in ('How did that feel?'), listen to their answer, call log_workout_feedback with a short summary + a 1–5 rating, then suggest when and what to train next. Flag any pain / soreness they mention.",
    );
  }

  return lines.join(" ");
}

/**
 * Wrap raw PDP inner text as a full <app_note> message payload.
 */
export function wrapAppNote(innerText: string): string {
  return `<app_note>\n${innerText}\n</app_note>`;
}

/**
 * Leak defense — strip any stray <app_note>...</app_note> blocks the model
 * emitted. Belt + suspenders: the systemInstruction tells Gemini never to
 * quote notes, but we enforce it at the output boundary too.
 */
export function stripAppNotes(text: string): string {
  return text.replace(/<app_note>[\s\S]*?<\/app_note>/gi, "").trim();
}

// ─── Redis helpers ──────────────────────────────────────────────────────────
function getRedis(url: string, token: string): Redis {
  return new Redis({ url, token });
}

// Redis key is scoped by userId so stealing another user's sessionId
// alone is not enough to read their history. Both sides of the tuple
// must match.
const redisKey = (userId: string, sessionId: string) =>
  `chat:${userId}:${sessionId}`;

// ─── Session management ─────────────────────────────────────────────────────

export async function getSession(
  userId: string,
  sessionId: string,
  redisUrl: string,
  redisToken: string,
): Promise<ChatMessage[]> {
  const redis = getRedis(redisUrl, redisToken);
  const raw = await redis.get<string>(redisKey(userId, sessionId));
  if (!raw) return [];

  await redis.expire(redisKey(userId, sessionId), TTL_SECONDS);

  try {
    const messages = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(messages) ? messages : [];
  } catch {
    return [];
  }
}

async function saveSession(
  userId: string,
  sessionId: string,
  messages: ChatMessage[],
  redisUrl: string,
  redisToken: string,
): Promise<void> {
  const redis = getRedis(redisUrl, redisToken);

  let toStore = messages;
  if (messages.length > MAX_MESSAGES) {
    const system = messages.filter((m) => m.role === "system");
    const nonSystem = messages.filter((m) => m.role !== "system");
    toStore = [...system, ...nonSystem.slice(-(MAX_MESSAGES - system.length))];
  }

  await redis.set(redisKey(userId, sessionId), JSON.stringify(toStore), {
    ex: TTL_SECONDS,
  });
}

// ─── Gemini API ─────────────────────────────────────────────────────────────

function toGeminiContents(messages: ChatMessage[]): GeminiContent[] {
  return messages
    .filter((m) => m.role !== "system")
    .map((m) => {
      // app_note turns are hidden from the user but sent to Gemini as user-role
      // turns wrapped in the XML marker so the model can recognize them.
      if (m.kind === "app_note") {
        return {
          role: "user" as const,
          parts: [{ text: wrapAppNote(m.content) }],
        };
      }
      return {
        role: (m.role === "assistant" ? "model" : "user") as "user" | "model",
        parts: [{ text: m.content }],
      };
    });
}

type GeminiResult = {
  text?: string;
  functionCall?: { name: string; args: Record<string, unknown> };
};

/**
 * Low-level Gemini call. Takes a pre-built contents array + systemInstruction
 * text and returns either a text reply or a functionCall. All tool-loop
 * orchestration happens in `runToolLoop`, which accumulates contents correctly
 * (model functionCall turn → user functionResponse turn) for chained calls —
 * Gemini requires strict alternating model/user turns with the model
 * functionCall turn present before the user functionResponse turn.
 */
async function callGeminiRaw(
  contents: GeminiContent[],
  systemText: string | undefined,
  apiKey: string,
): Promise<GeminiResult> {
  const body: Record<string, unknown> = {
    contents,
    systemInstruction: systemText ? { parts: [{ text: systemText }] } : undefined,
    tools: [{ functionDeclarations: ALL_TOOLS }],
    generationConfig: {
      maxOutputTokens: 2048,
      temperature: 0.7,
    },
  };

  const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: GeminiPart[] } }[];
  };

  const parts = data.candidates?.[0]?.content?.parts;
  if (!parts?.length) throw new Error("Empty response from Gemini");

  const fcPart = parts.find((p): p is { functionCall: { name: string; args: Record<string, unknown> } } =>
    "functionCall" in p,
  );
  if (fcPart) {
    return { functionCall: fcPart.functionCall };
  }

  const textPart = parts.find((p): p is { text: string } => "text" in p);
  return { text: textPart?.text || "" };
}

// ─── Tool handlers (in-process, no HTTP hop) ────────────────────────────────

type ToolContext = {
  db: AppDatabase;
  userId: string;
  redisUrl: string;
  redisToken: string;
  googleApiKey: string;
  origin: string;
};

/**
 * Normalize a single exercise_id from Gemini. Applies, in order:
 *   1. Direct allowlist hit → return as-is
 *   2. EXERCISE_ALIASES map (dumbbell_row → db_row, pushup → push_up, …)
 *   3. findClosestExerciseId fuzzy match (word-segment overlap + edit distance)
 *   4. null if we can't find anything reasonable — caller reports to Gemini
 */
export function normalizeExerciseId(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw) return null;
  const id = raw.toLowerCase().replace(/-/g, "_").trim();
  if ((SCHEMA_ALLOWED_IDS as readonly string[]).includes(id)) return id;
  if (EXERCISE_ALIASES[id]) return EXERCISE_ALIASES[id];
  return findClosestExerciseId(id);
}

/**
 * Sanitize a raw step object from Gemini's tool call. Gemini's function
 * calling is inconsistent about optional-but-required fields — it routinely
 * omits `sets`, `set_rest_sec`, and `rest_after_sec` even though they're
 * declared required. Rather than bounce the whole workout back with a
 * validation error, we fill in safe defaults here so the flow doesn't break.
 *
 * Also normalizes exercise_id via the alias map + fuzzy matcher. If the id
 * cannot be resolved we preserve the original string (null would break the
 * shape); the caller runs validateWorkoutPlan afterwards and will catch it
 * so we can feed a precise error back to Gemini in the tool loop.
 */
export function sanitizeWorkoutStep(raw: unknown): Record<string, unknown> {
  const s = (raw ?? {}) as Record<string, unknown>;
  const reps = typeof s.reps === "number" ? s.reps : undefined;
  const resolved = normalizeExerciseId(s.exercise_id);
  const idForLookup = resolved ?? (typeof s.exercise_id === "string" ? s.exercise_id : "");
  const duration_sec =
    typeof s.duration_sec === "number"
      ? s.duration_sec
      : reps !== undefined
      ? Math.max(5, reps * getSecPerRep(idForLookup))
      : 30;
  return {
    type: typeof s.type === "string" ? s.type : "work",
    exercise_id: resolved ?? s.exercise_id,
    sets: typeof s.sets === "number" ? s.sets : 1,
    set_rest_sec: typeof s.set_rest_sec === "number" ? s.set_rest_sec : 0,
    rest_after_sec: typeof s.rest_after_sec === "number" ? s.rest_after_sec : 0,
    duration_sec,
    ...(reps !== undefined ? { reps } : {}),
    ...(typeof s.label === "string" ? { label: s.label } : {}),
  };
}

export type PreparePlanResult =
  | { ok: true; plan: Record<string, unknown> }
  | { ok: false; errorResponse: Record<string, unknown> };

/**
 * Pure validation/sanitization for a raw createWorkoutPlan tool-call payload.
 * Extracted from handleCreateWorkoutPlan so unit tests can cover the
 * hallucinated-exercise_id bounce without needing a real Redis/D1/Gemini
 * round-trip. Returns either a storage-ready plan or the exact error object
 * we want to feed back into Gemini's tool loop.
 */
export function preparePlanForStorage(
  args: Record<string, unknown>,
): PreparePlanResult {
  const rawSteps = Array.isArray(args.steps) ? args.steps : [];
  const steps = rawSteps.map(sanitizeWorkoutStep);
  // Last step's rest_after_sec should be 0 — Gemini sometimes sets it high
  // and we end with an awkward trailing rest screen.
  if (steps.length > 0) {
    steps[steps.length - 1].rest_after_sec = 0;
  }
  const sanitizedPlan = {
    title: typeof args.title === "string" ? args.title : "Custom Workout",
    description: typeof args.description === "string" ? args.description : "",
    steps,
  };

  // Pre-validate before writing to Redis. If Gemini hallucinated an
  // exercise_id that even the fuzzy matcher couldn't rescue (e.g.
  // "arm_circles"), return a structured error INTO the tool loop so Gemini
  // retries with a valid id on the next turn — instead of the user finding
  // out at the workout-player error screen. We include a compact valid-id
  // hint so Gemini doesn't have to re-read its whole system prompt.
  const validation = validateWorkoutPlan(sanitizedPlan);
  if (!validation.valid) {
    const firstError = validation.errors[0];
    return {
      ok: false,
      errorResponse: {
        ok: false,
        error: `Invalid workout plan: ${firstError?.path ?? "unknown"} — ${firstError?.message ?? "validation failed"}`,
        all_errors: validation.errors.slice(0, 5),
        hint:
          "Retry with a corrected plan. Only use exercise_id values from the approved list. If you don't know a movement, pick the closest approved one.",
        approved_exercise_ids_sample: SCHEMA_ALLOWED_IDS.slice(0, 40),
      },
    };
  }

  return { ok: true, plan: sanitizedPlan };
}

async function handleCreateWorkoutPlan(
  args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<Record<string, unknown>> {
  try {
    const prepared = preparePlanForStorage(args);
    if (!prepared.ok) return prepared.errorResponse;

    const planId = await storePlan(prepared.plan, ctx.redisUrl, ctx.redisToken);
    // Gemini's system prompt expects `play_url` as the field name, but the
    // value is the new canonical /train route. Legacy /play?id= still 301s
    // to /train so any old ChatGPT-stored URLs keep working.
    return { id: planId, play_url: `${ctx.origin}/train?id=${planId}` };
  } catch (err) {
    return { error: (err as Error).message };
  }
}

async function handleUpdateFitnessProfile(
  args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<Record<string, unknown>> {
  try {
    const fitnessLevel = typeof args.fitnessLevel === "string" ? args.fitnessLevel : null;
    const goals = Array.isArray(args.goals) ? (args.goals as string[]) : [];
    const equipment = Array.isArray(args.equipment) ? (args.equipment as string[]) : [];
    const injuries = typeof args.injuries === "string" && args.injuries.trim() ? args.injuries : null;

    if (!fitnessLevel || goals.length === 0) {
      return { ok: false, error: "fitnessLevel and goals are required" };
    }

    await ctx.db
      .update(users)
      .set({
        fitnessLevel: fitnessLevel as "beginner" | "intermediate" | "advanced",
        goals: JSON.stringify(goals),
        equipment: equipment.length ? JSON.stringify(equipment) : null,
        injuries,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(users.id, ctx.userId));

    return { ok: true };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

async function handleLogWorkoutFeedback(
  args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<Record<string, unknown>> {
  try {
    const feedback = typeof args.feedback === "string" ? args.feedback : "";
    const rating = typeof args.rating === "number" ? args.rating : null;
    const planId = typeof args.planId === "string" ? args.planId : null;
    if (!feedback) return { ok: false, error: "feedback required" };

    // Find the workout_history row to attach feedback to. When Gemini gives
    // us a planId we MUST narrow on it — otherwise the feedback silently
    // attaches to the wrong workout for users with multiple recent sessions.
    // (Kyle's pre-commit gate caught the comment/code mismatch.)
    const whereClause = planId
      ? and(eq(workoutHistory.userId, ctx.userId), eq(workoutHistory.planId, planId))
      : eq(workoutHistory.userId, ctx.userId);
    const latest = await ctx.db
      .select({ id: workoutHistory.id })
      .from(workoutHistory)
      .where(whereClause)
      .orderBy(desc(workoutHistory.completedAt))
      .limit(1)
      .get();

    if (latest?.id) {
      await ctx.db
        .update(workoutHistory)
        .set({ feedback, rating: rating ?? null })
        .where(eq(workoutHistory.id, latest.id));
      return { ok: true };
    }

    // No existing row to attach feedback to. Only create one if Gemini gave us
    // a real planId — otherwise the row is orphaned (no plan to join back to)
    // and pollutes the user's history. Return ok:false so Gemini can gracefully
    // tell the user it couldn't log the feedback.
    if (planId) {
      await ctx.db.insert(workoutHistory).values({
        userId: ctx.userId,
        planId,
        feedback,
        rating: rating ?? null,
      });
      return { ok: true };
    }

    return { ok: false, error: "no matching workout to attach feedback to" };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

async function handleGetUserContext(
  _args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<Record<string, unknown>> {
  try {
    const u = await ctx.db
      .select({
        fitnessLevel: users.fitnessLevel,
        goals: users.goals,
        equipment: users.equipment,
        injuries: users.injuries,
      })
      .from(users)
      .where(eq(users.id, ctx.userId))
      .get();

    const recent = await ctx.db
      .select({
        planTitle: workoutHistory.planTitle,
        completedAt: workoutHistory.completedAt,
        feedback: workoutHistory.feedback,
        rating: workoutHistory.rating,
      })
      .from(workoutHistory)
      .where(eq(workoutHistory.userId, ctx.userId))
      .orderBy(desc(workoutHistory.completedAt))
      .limit(5)
      .all();

    return {
      profile: {
        fitnessLevel: u?.fitnessLevel ?? null,
        goals: u?.goals ? safeParseJson(u.goals) : [],
        equipment: u?.equipment ? safeParseJson(u.equipment) : [],
        injuries: u?.injuries ?? null,
      },
      recentWorkouts: recent,
    };
  } catch (err) {
    return { error: (err as Error).message };
  }
}

function safeParseJson(s: string): unknown {
  try { return JSON.parse(s); } catch { return s; }
}

async function dispatchToolCall(
  name: string,
  args: Record<string, unknown>,
  ctx: ToolContext,
): Promise<Record<string, unknown>> {
  switch (name) {
    case "createWorkoutPlan":
      return handleCreateWorkoutPlan(args, ctx);
    case "update_fitness_profile":
      return handleUpdateFitnessProfile(args, ctx);
    case "log_workout_feedback":
      return handleLogWorkoutFeedback(args, ctx);
    case "get_user_context":
      return handleGetUserContext(args, ctx);
    default:
      return { error: `Unknown tool: ${name}` };
  }
}

const TOOL_LOOP_OVERFLOW_REPLY =
  "Let me think about this for a second — try asking me again in a moment.";

/**
 * Kick off the Gemini conversation with the full message history. Runs the
 * tool-call loop until the model emits a plain text reply (or hits the safety
 * cap). Inside the loop we carefully accumulate contents so Gemini always sees
 * the alternating structure it expects:
 *   [...history, model(functionCall), user(functionResponse), model(fc2), ...]
 *
 * After each successful tool turn we persist the session to Redis, so a mid-
 * loop Gemini failure doesn't leave D1 writes orphaned from the chat history
 * (the next retry can see the tool result in the Redis session and won't
 * re-invoke a non-idempotent tool like log_workout_feedback twice).
 */
async function runConversation(
  sessionId: string,
  messages: ChatMessage[],
  ctx: ToolContext,
): Promise<string> {
  const systemMsg = messages.find((m) => m.role === "system");
  const contents: GeminiContent[] = toGeminiContents(messages);

  let result = await callGeminiRaw(contents, systemMsg?.content, ctx.googleApiKey);

  let steps = 0;
  // Tool-loop budget. Worst-case legitimate flow:
  //   get_user_context + update_fitness_profile + createWorkoutPlan (1 retry
  //   after a validation bounce) + log_workout_feedback = 5 turns plus a
  //   closing text turn. We budget 6 to leave headroom for Gemini's occasional
  //   flakiness without forcing the fallback reply.
  const MAX_STEPS = 6;

  while (result.functionCall && steps < MAX_STEPS) {
    const { name, args } = result.functionCall;

    // 1. Append the model's functionCall turn to contents BEFORE we send the
    //    response back. Gemini requires the model turn to be present;
    //    otherwise the next request 400s.
    contents.push({
      role: "model",
      parts: [{ functionCall: { name, args } }],
    });

    // 2. Execute the tool handler in-process (may write D1).
    const handlerResult = await dispatchToolCall(name, args, ctx);

    // 3. Append the user functionResponse turn with the handler output.
    contents.push({
      role: "user",
      parts: [{
        functionResponse: {
          name,
          response: { content: handlerResult },
        },
      }],
    });

    // 4. Persist the session so the D1 side-effect and the chat history stay
    //    in sync even if the next Gemini call fails. We store a marker turn
    //    that encodes "tool X was called successfully" so restored sessions
    //    carry the signal. The marker is kind=app_note so the UI hides it and
    //    the next PDP builder sees a non-empty session.
    messages.push({
      role: "assistant",
      content: `[tool:${name}] ${JSON.stringify(handlerResult)}`,
      kind: "app_note",
    });
    try {
      await saveSession(ctx.userId, sessionId, messages, ctx.redisUrl, ctx.redisToken);
    } catch {
      // Redis hiccup: log path will catch it upstream; don't block the user
    }

    // 5. Ask Gemini to keep going.
    result = await callGeminiRaw(contents, systemMsg?.content, ctx.googleApiKey);
    steps += 1;
  }

  // If Gemini is still emitting function calls at the step cap, give the user
  // a real reply instead of an empty string and log the overflow via throw-path
  // back to the endpoint handler.
  if (result.functionCall) {
    console.warn("chat_tool_loop_overflow", {
      lastTool: result.functionCall.name,
      steps,
    });
    return TOOL_LOOP_OVERFLOW_REPLY;
  }

  return stripAppNotes(result.text || "");
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Build helper for profile summary strings used in PDP context.
 */
function summarizeGoals(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const arr = JSON.parse(raw);
    if (Array.isArray(arr) && arr.length) return arr.join(", ");
  } catch { /* fall through */ }
  return raw;
}

/**
 * Load PDP context for a user from D1 + recent workout history.
 */
export async function loadPDPContextForUser(
  db: AppDatabase,
  userId: string,
  localTimeLabel: string,
): Promise<PDPContext> {
  const u = await db
    .select({
      fitnessLevel: users.fitnessLevel,
      goals: users.goals,
    })
    .from(users)
    .where(eq(users.id, userId))
    .get();

  const last = await db
    .select({
      planTitle: workoutHistory.planTitle,
      completedAt: workoutHistory.completedAt,
    })
    .from(workoutHistory)
    .where(eq(workoutHistory.userId, userId))
    .orderBy(desc(workoutHistory.completedAt))
    .limit(1)
    .get();

  let lastWorkout: PDPContext["lastWorkout"] = null;
  if (last?.completedAt && last?.planTitle) {
    const then = Date.parse(last.completedAt.replace(" ", "T") + "Z");
    const daysAgo = Math.max(
      0,
      Math.round((Date.now() - then) / (1000 * 60 * 60 * 24)),
    );
    lastWorkout = { title: last.planTitle, daysAgo };
  }

  return {
    localTimeLabel,
    isFirstTimer: !u?.fitnessLevel || !u?.goals,
    fitnessLevel: u?.fitnessLevel ?? null,
    goalsSummary: summarizeGoals(u?.goals ?? null),
    lastWorkout,
    justCompleted: null,
  };
}

export type InitiateChatInput = {
  sessionId: string | null;
  userId: string;
  db: D1Database;
  redisUrl: string;
  redisToken: string;
  googleApiKey: string;
  origin: string;
  timezone: string;
  localIsoTime: string; // e.g. "2026-04-13T14:30"
  trigger: InitiateTrigger;
  justCompleted?: PDPContext["justCompleted"];
  locale?: string;
};

/**
 * Coach-initiated entrypoint. The user has NOT typed anything — the app is
 * telling Gemini "someone just opened the coach" (or "someone just finished a
 * workout") and asking for a natural opening message.
 */
export async function initiateChat(
  input: InitiateChatInput,
): Promise<{ sessionId: string; reply: string }> {
  const id = input.sessionId || crypto.randomUUID();
  const db = getDb(input.db);

  let messages = input.sessionId
    ? await getSession(input.userId, id, input.redisUrl, input.redisToken)
    : [];

  const systemPrompt = buildSystemPrompt(input.locale ?? "en");
  messages = messages.filter((m) => m.role !== "system");
  messages.unshift({ role: "system", content: systemPrompt });

  // Guard: for first_open / returning_open, skip the PDP injection if the
  // session already has real conversation turns. This prevents app_note bloat
  // from re-mounts, hot reloads, or users navigating back to the coach page.
  // post_workout always injects a fresh PDP — it's a distinct event every time.
  const hasRealTurns = messages.some(
    (m) => m.role !== "system" && m.kind !== "app_note",
  );
  if (input.trigger !== "post_workout" && hasRealTurns) {
    // Session already started — just return the latest assistant turn so the UI
    // stays consistent. No Gemini call, no tool loop, no extra PDP write.
    // Still persist the refreshed system prompt so a language switch at
    // mount time takes effect on the next real message.
    if (input.sessionId) {
      try {
        await saveSession(input.userId, id, messages, input.redisUrl, input.redisToken);
      } catch {
        // Best-effort; the next sendMessage will re-persist anyway.
      }
    }
    const lastAssistant = [...messages]
      .reverse()
      .find((m) => m.role === "assistant");
    return { sessionId: id, reply: lastAssistant?.content ?? "" };
  }

  const localTimeLabel = formatLocalTimeLabel(input.localIsoTime, input.timezone);
  const ctx = await loadPDPContextForUser(db, input.userId, localTimeLabel);
  if (input.justCompleted) ctx.justCompleted = input.justCompleted;

  // Pick the right trigger. If the caller said first_open but the DB says the
  // profile already exists, upgrade to returning_open so the coach doesn't
  // re-run intake. Symmetrically, if the caller said returning_open but the
  // user actually has no profile yet (e.g. deep link into coach before intake),
  // downgrade to first_open so the coach runs intake instead of greeting with
  // a fabricated "welcome back".
  let trigger = input.trigger;
  if (trigger === "first_open" && !ctx.isFirstTimer) trigger = "returning_open";
  if (trigger === "returning_open" && ctx.isFirstTimer) trigger = "first_open";

  const pdpInner = buildPDP(trigger, ctx);
  messages.push({
    role: "user",
    content: pdpInner,
    kind: "app_note",
  });

  const toolCtx: ToolContext = {
    db,
    userId: input.userId,
    redisUrl: input.redisUrl,
    redisToken: input.redisToken,
    googleApiKey: input.googleApiKey,
    origin: input.origin,
  };

  const reply = await runConversation(id, messages, toolCtx);

  messages.push({ role: "assistant", content: reply });
  await saveSession(input.userId, id, messages, input.redisUrl, input.redisToken);

  return { sessionId: id, reply };
}

export type SendMessageInput = {
  sessionId: string | null;
  userMessage: string;
  userId: string;
  db: D1Database;
  redisUrl: string;
  redisToken: string;
  googleApiKey: string;
  origin: string;
  locale?: string;
};

export async function sendMessage(
  input: SendMessageInput,
): Promise<{ sessionId: string; reply: string }> {
  const id = input.sessionId || crypto.randomUUID();
  const db = getDb(input.db);

  let messages = input.sessionId
    ? await getSession(input.userId, id, input.redisUrl, input.redisToken)
    : [];

  const systemPrompt = buildSystemPrompt(input.locale ?? "en");
  messages = messages.filter((m) => m.role !== "system");
  messages.unshift({ role: "system", content: systemPrompt });

  messages.push({ role: "user", content: input.userMessage });

  const toolCtx: ToolContext = {
    db,
    userId: input.userId,
    redisUrl: input.redisUrl,
    redisToken: input.redisToken,
    googleApiKey: input.googleApiKey,
    origin: input.origin,
  };

  const reply = await runConversation(id, messages, toolCtx);

  messages.push({ role: "assistant", content: reply });
  await saveSession(input.userId, id, messages, input.redisUrl, input.redisToken);

  return { sessionId: id, reply };
}
