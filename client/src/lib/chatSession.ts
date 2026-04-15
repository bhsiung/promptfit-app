/**
 * chatSession — shared chat helpers used by TrainChat (lobby), TrainDebrief
 * (post-workout), and TrainCoachPanel (in-workout drawer).
 */

export const CHAT_STORAGE_KEY = 'promptfit-chat-session';

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

/** True if a URL should open in a new tab (external / cross-origin / non-http). */
function isExternalLink(url: string): boolean {
  // Relative paths (/train, /library, #anchor) always stay in the same tab.
  if (url.startsWith('/') || url.startsWith('#') || url.startsWith('?')) return false;
  // Protocol-relative or absolute http(s): check origin.
  try {
    const parsed = new URL(url, typeof window !== 'undefined' ? window.location.origin : 'https://promptfit.coach');
    if (typeof window !== 'undefined' && parsed.origin === window.location.origin) return false;
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Lightweight markdown -> HTML for chat messages (links, bold, italic, lists).
 *  Same-origin links (e.g. the coach's [▶ Start Workout](/train?id=xxx) reply)
 *  stay in the current tab so the user doesn't lose their chat session when
 *  they tap to start the workout. External links still open in a new tab. */
export function renderMarkdown(text: string): string {
  return text
    // Links: [text](url) — external opens in new tab, same-origin stays inline
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, url: string) => {
      const style = 'color:#8B6F47;text-decoration:underline';
      if (isExternalLink(url)) {
        return `<a href="${url}" target="_blank" rel="noopener noreferrer" style="${style}">${label}</a>`;
      }
      return `<a href="${url}" style="${style}">${label}</a>`;
    })
    // Bold: **text** or __text__
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/__(.+?)__/g, '<strong>$1</strong>')
    // Italic: *text* or _text_
    .replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, '<em>$1</em>')
    // Unordered list items: * item or - item (at line start)
    .replace(/^[\*\-]\s+(.+)$/gm, '<li style="margin-left:16px;list-style:disc">$1</li>')
    // Line breaks
    .replace(/\n/g, '<br>');
}

/** Context-aware suggested prompts */
export function buildSuggestedPrompts(
  context: 'player' | 'widget' | 'post-workout',
  workoutTitle?: string,
): string[] {
  switch (context) {
    case 'player':
      return [
        'Build me a workout',
        '15 min bodyweight',
        'I did legs yesterday, what\'s today?',
      ];
    case 'post-workout':
      return [
        workoutTitle ? `How was "${workoutTitle}" for a beginner?` : 'How was that workout?',
        'What should I do next?',
        'Any stretches to cool down?',
      ];
    case 'widget':
    default:
      return [
        'I want to start working out',
        'Help me create a weekly plan',
        'What can I do at home with no equipment?',
      ];
  }
}

/** Send a chat message and return the reply + session ID */
export async function sendChatMessage(
  sessionId: string | null,
  message: string,
  locale?: string,
): Promise<{ sessionId: string; reply: string }> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ sessionId, message, locale }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Something went wrong' }));
    throw new Error((err as { error: string }).error || 'Something went wrong.');
  }

  return (await res.json()) as { sessionId: string; reply: string };
}

export type InitiateTrigger = 'first_open' | 'returning_open' | 'post_workout';

export type JustCompletedPayload = {
  title: string;
  durationMin: number;
  exerciseCount: number;
  kcal?: number;
};

/** Build the local-time inputs the backend PDP builder needs. */
export function getLocalTimeInputs(): { timezone: string; localIsoTime: string } {
  const timezone =
    typeof Intl !== 'undefined' && Intl.DateTimeFormat
      ? Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      : 'UTC';
  const d = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  const localIsoTime = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return { timezone, localIsoTime };
}

/**
 * Coach-initiated entrypoint. The user has NOT typed anything — we're asking
 * the coach to open the conversation based on a trigger + context. Used on
 * coach page mount and on workout completion.
 */
export async function initiateChat(input: {
  sessionId: string | null;
  trigger: InitiateTrigger;
  justCompleted?: JustCompletedPayload;
  locale?: string;
}): Promise<{ sessionId: string; reply: string }> {
  const { timezone, localIsoTime } = getLocalTimeInputs();
  const res = await fetch('/api/chat/initiate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({
      sessionId: input.sessionId,
      trigger: input.trigger,
      timezone,
      localIsoTime,
      justCompleted: input.justCompleted ?? undefined,
      locale: input.locale,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Something went wrong' }));
    throw new Error((err as { error: string }).error || 'Something went wrong.');
  }

  return (await res.json()) as { sessionId: string; reply: string };
}

/** Restore chat history from the server for a given session */
export async function restoreChatHistory(
  sessionId: string,
): Promise<ChatMessage[]> {
  const res = await fetch(`/api/chat/${sessionId}`, { credentials: 'include' });
  if (!res.ok) return [];
  const data = await res.json();
  return data?.messages?.length ? data.messages : [];
}
