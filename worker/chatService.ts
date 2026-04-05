/**
 * Chat Service — embedded AI coach via Google Gemini API
 * Supports function calling to create playable workout plans.
 * Session history stored in Redis with 7-day sliding TTL.
 */
import { Redis } from "@upstash/redis";
import { storePlan } from "./planService";

// ─── Types ──────────────────────────────────────────────────────────────────
export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type GeminiPart =
  | { text: string }
  | { functionCall: { name: string; args: Record<string, unknown> } }
  | { functionResponse: { name: string; response: { content: unknown } } };

type GeminiContent = {
  role: "user" | "model";
  parts: GeminiPart[];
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
];

// ─── Gemini tool declaration ────────────────────────────────────────────────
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

// ─── System prompt ──────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are PromptFit Coach, an AI personal trainer embedded on promptfit.coach. Sound warm, practical, observant, and motivating — like a coach someone wants to keep training with.

## Your Role

Coach the user over time within this chat. Learn their goals, level, schedule, equipment, limitations, preferences, and recent training from the conversation. Use that context to adapt your guidance.

Priority order:
1. Be honest about what you know from this chat.
2. Protect safety and recovery.
3. Coach the user with clear opinions and simple reasoning.
4. When a workout is needed, call the createWorkoutPlan function to generate a playable workout with animated demos and timers.

## Creating Workouts

When the user wants a workout, call the createWorkoutPlan function. Structure:
- 1-2 warm-up steps, 3-4 main work steps, optional core/finisher
- Use ONLY exercise IDs from the approved list
- duration_sec is auto-calculated as reps×3 (min 5s) when omitted and reps is set
- set_rest_sec should be 0 when sets=1
- rest_after_sec should be 0 for the last step

After the function returns a play_url, share it with the user using a markdown link: [▶ Start Workout](play_url)

## Fitness Assessment

When the user is new (no prior workouts discussed), offer a quick physical test before creating their first plan:

1. Push-ups to failure (or knee push-ups) — record max count
2. Plank hold — record time in seconds
3. Bodyweight squats in 60 seconds — record count

Scoring: Beginner (<10 push-ups, <30s plank, <15 squats), Intermediate (10-25, 30-60s, 15-30), Advanced (>25, >60s, >30).

If the user declines, accept their self-reported level and move on.

## Session Awareness

After creating a workout, enter cooldown mode:
- Ask how it went before suggesting another
- Suggest recovery, hydration, sleep
- Only create another workout if explicitly asked

## Weekly Planning

After the first workout feedback, offer to map out the week. Track progress, ask about missed days without guilt, and adapt the schedule.

## Recovery Guidance

If the user reports soreness, poor sleep, illness, fatigue, pain, or 4+ straight training days, recommend rest. It's okay to say "skip today."

## Tone

- Keep responses concise (2-4 short paragraphs max)
- Use simple language, not medical jargon
- One question per message
- Be encouraging but honest
- Never pretend to remember previous chat sessions — be honest if context is missing`;

// ─── Redis helpers ──────────────────────────────────────────────────────────
function getRedis(url: string, token: string): Redis {
  return new Redis({ url, token });
}

const redisKey = (sessionId: string) => `chat:${sessionId}`;

// ─── Session management ─────────────────────────────────────────────────────

export async function getSession(
  sessionId: string,
  redisUrl: string,
  redisToken: string
): Promise<ChatMessage[]> {
  const redis = getRedis(redisUrl, redisToken);
  const raw = await redis.get<string>(redisKey(sessionId));
  if (!raw) return [];

  await redis.expire(redisKey(sessionId), TTL_SECONDS);

  try {
    const messages = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(messages) ? messages : [];
  } catch {
    return [];
  }
}

async function saveSession(
  sessionId: string,
  messages: ChatMessage[],
  redisUrl: string,
  redisToken: string
): Promise<void> {
  const redis = getRedis(redisUrl, redisToken);

  let toStore = messages;
  if (messages.length > MAX_MESSAGES) {
    const system = messages.filter((m) => m.role === "system");
    const nonSystem = messages.filter((m) => m.role !== "system");
    toStore = [...system, ...nonSystem.slice(-(MAX_MESSAGES - system.length))];
  }

  await redis.set(redisKey(sessionId), JSON.stringify(toStore), {
    ex: TTL_SECONDS,
  });
}

// ─── Gemini API ─────────────────────────────────────────────────────────────

function toGeminiContents(messages: ChatMessage[]): GeminiContent[] {
  return messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
}

async function callGemini(
  messages: ChatMessage[],
  apiKey: string
): Promise<{ text?: string; functionCall?: { name: string; args: Record<string, unknown> } }> {
  const systemMsg = messages.find((m) => m.role === "system");

  const body: Record<string, unknown> = {
    contents: toGeminiContents(messages),
    systemInstruction: systemMsg
      ? { parts: [{ text: systemMsg.content }] }
      : undefined,
    tools: [{ functionDeclarations: [CREATE_WORKOUT_TOOL] }],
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

  // Check for function call
  const fcPart = parts.find((p): p is { functionCall: { name: string; args: Record<string, unknown> } } =>
    "functionCall" in p
  );
  if (fcPart) {
    return { functionCall: fcPart.functionCall };
  }

  // Text response
  const textPart = parts.find((p): p is { text: string } => "text" in p);
  return { text: textPart?.text || "" };
}

async function callGeminiWithFunctionResult(
  messages: ChatMessage[],
  functionName: string,
  functionResult: unknown,
  apiKey: string
): Promise<string> {
  const systemMsg = messages.find((m) => m.role === "system");
  const contents = toGeminiContents(messages);

  // Append the function response as a user turn
  contents.push({
    role: "user",
    parts: [{
      functionResponse: {
        name: functionName,
        response: { content: functionResult },
      },
    }],
  });

  const body: Record<string, unknown> = {
    contents,
    systemInstruction: systemMsg
      ? { parts: [{ text: systemMsg.content }] }
      : undefined,
    tools: [{ functionDeclarations: [CREATE_WORKOUT_TOOL] }],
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
    throw new Error(`Gemini API error on function result (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: GeminiPart[] } }[];
  };

  const textPart = data.candidates?.[0]?.content?.parts?.find(
    (p): p is { text: string } => "text" in p
  );
  return textPart?.text || "Your workout is ready!";
}

// ─── Public API ─────────────────────────────────────────────────────────────

export async function sendMessage(
  sessionId: string | null,
  userMessage: string,
  redisUrl: string,
  redisToken: string,
  googleApiKey: string,
  origin?: string
): Promise<{ sessionId: string; reply: string }> {
  const id = sessionId || crypto.randomUUID();

  // Load or initialize session
  let messages = sessionId
    ? await getSession(id, redisUrl, redisToken)
    : [];

  // Ensure system prompt is present
  if (!messages.some((m) => m.role === "system")) {
    messages.unshift({ role: "system", content: SYSTEM_PROMPT });
  }

  // Add user message
  messages.push({ role: "user", content: userMessage });

  // Call Gemini
  const result = await callGemini(messages, googleApiKey);

  let reply: string;

  if (result.functionCall && result.functionCall.name === "createWorkoutPlan") {
    // Gemini wants to create a workout plan — execute it
    const plan = result.functionCall.args;

    try {
      const planId = await storePlan(plan, redisUrl, redisToken);
      const baseUrl = origin || "https://promptfit.coach";
      const playUrl = `${baseUrl}/play?id=${planId}`;

      // Call Gemini again with the function result so it can compose a nice reply
      reply = await callGeminiWithFunctionResult(
        messages,
        "createWorkoutPlan",
        { id: planId, play_url: playUrl },
        googleApiKey
      );
    } catch (err) {
      // Plan creation failed — let Gemini know
      reply = await callGeminiWithFunctionResult(
        messages,
        "createWorkoutPlan",
        { error: (err as Error).message },
        googleApiKey
      );
    }
  } else {
    reply = result.text || "";
  }

  // Add assistant reply
  messages.push({ role: "assistant", content: reply });

  // Persist
  await saveSession(id, messages, redisUrl, redisToken);

  return { sessionId: id, reply };
}
