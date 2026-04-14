/**
 * TrainDebrief — post-workout full-screen chat for authenticated users.
 *
 * Landed via /train?id=xxx&done=1 after the workout state machine reaches
 * `completed`. Replaces the drawer-overlay flow with a dedicated screen per
 * the Janice spec (.claude/janice/train-flow-spec.md) — the post-workout
 * 60-second window is the highest-engagement coaching moment and deserves a
 * full page, not a tap-to-open drawer.
 *
 * Flow:
 *  1. Mount reads `justCompleted` metadata from sessionStorage (set by
 *     Train.tsx's completion branch before navigating here).
 *  2. Auto-fires the post_workout PDP so the coach speaks first ("How did
 *     that feel?") without the user typing.
 *  3. Pinned summary card at top stays sticky while the chat scrolls.
 *  4. "Plan something new" returns to /train (lobby); "Restart" strips the
 *     done flag and goes back to /train?id=xxx.
 */
import { useEffect, useRef, useState } from 'react';
import { Loader2, Trophy, Dumbbell, Flame, Clock, RotateCcw, Plus } from 'lucide-react';
import { useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import SiteLogo from '@/components/SiteLogo';
import TrainChatInput from '@/components/TrainChatInput';
import { useChatSession } from '@/hooks/useChatSession';
import { renderMarkdown } from '@/lib/chatSession';
import { useLocalePath } from '@/contexts/LangContext';

export const JUST_COMPLETED_KEY = 'promptfit-just-completed';

export type JustCompletedMeta = {
  planId: string;
  title: string;
  durationMin: number;
  exerciseCount: number;
  kcal?: number;
};

/** Read and consume the metadata — sessionStorage is one-shot so a refresh
 *  doesn't re-trigger the debrief from a stale workout. */
function readJustCompleted(): JustCompletedMeta | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(JUST_COMPLETED_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as JustCompletedMeta;
  } catch {
    return null;
  }
}

export default function TrainDebrief() {
  const { t } = useTranslation('train');
  const { t: tc } = useTranslation('common');
  const [, navigate] = useLocation();
  const lp = useLocalePath();
  const { messages, isLoading, send, initiate } = useChatSession({
    restoreOnMount: true,
  });
  const bottomRef = useRef<HTMLDivElement>(null);
  const firedRef = useRef(false);

  // Metadata for the pinned summary card — read once on mount.
  const [meta] = useState<JustCompletedMeta | null>(() => readJustCompleted());

  // Fire the post_workout PDP exactly once per mount. We intentionally do
  // NOT use the hook's `autoInitiate` option here because that maps to
  // first_open/returning_open and skips when a session already has turns.
  // Post-workout is a distinct event that should always fire a fresh PDP.
  useEffect(() => {
    if (firedRef.current) return;
    if (!meta) return;
    firedRef.current = true;
    initiate('post_workout', {
      title: meta.title,
      durationMin: meta.durationMin,
      exerciseCount: meta.exerciseCount,
      kcal: meta.kcal,
    });
  }, [meta, initiate]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = (content: string) => {
    const msg = content.trim();
    if (!msg) return;
    send(msg);
  };

  return (
    <div
      data-testid="train-debrief"
      className="min-h-dvh bg-[#F9F5EE] flex flex-col"
    >
      {/* Mini header — original SiteLogo + chat label. */}
      <header
        className="flex-none flex items-center justify-between px-5 pt-4 pb-3"
        style={{ borderBottom: '1px solid rgba(210,196,174,0.3)' }}
      >
        <SiteLogo size={40} />
        <span
          className="hidden sm:inline"
          style={{ fontSize: 13, fontWeight: 500, color: '#7A5F3A' }}
        >
          {t('chat.headerTitle')}
        </span>
      </header>

      {/* Pinned summary card */}
      {meta && (
        <div
          data-testid="debrief-summary"
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            margin: '12px 16px 0',
            background: 'linear-gradient(135deg, #FDFAF5 0%, #F3EDE3 100%)',
            border: '1px solid #DDD0BA',
            borderRadius: 16,
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            boxShadow: '0 2px 12px rgba(44,32,24,0.08)',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(139,111,71,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Trophy style={{ width: 22, height: 22, color: '#7A5F3A' }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: '#2C2018',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {meta.title}
            </p>
            <div
              style={{
                display: 'flex',
                gap: 12,
                marginTop: 2,
                fontSize: 11,
                color: '#7D6340',
                fontWeight: 300,
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                <Clock style={{ width: 11, height: 11 }} />
                {meta.durationMin}m
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                <Dumbbell style={{ width: 11, height: 11 }} />
                {meta.exerciseCount}
              </span>
              {meta.kcal !== undefined && meta.kcal > 0 && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <Flame style={{ width: 11, height: 11, color: '#FF6B00' }} />
                  {meta.kcal} kcal
                </span>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            <button
              aria-label={tc('actions.restart') as string}
              onClick={() => navigate(`/train?id=${encodeURIComponent(meta.planId)}`)}
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                border: '1px solid #DDD0BA',
                background: '#FDFAF5',
                color: '#7A5F3A',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <RotateCcw size={14} />
            </button>
            <button
              aria-label={t('debrief.planNew') as string}
              onClick={() => {
                sessionStorage.removeItem(JUST_COMPLETED_KEY);
                navigate(lp('/train'));
              }}
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                border: 'none',
                background: '#2C2018',
                color: '#F9F5EE',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Messages area — flex-grow:1, flex-shrink:0, vertical 30px padding per spec */}
      <div
        className="overflow-y-auto"
        style={{ padding: '30px 0', flexGrow: 1, flexShrink: 0 }}
      >
        <div className="max-w-[640px] mx-auto px-5 flex flex-col gap-3">
          {messages.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center text-center py-10 gap-4">
              <p className="text-sm" style={{ color: '#7A5F3A' }}>
                {t('debrief.loading')}
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              <div
                style={{
                  maxWidth: '85%',
                  padding: '10px 14px',
                  borderRadius:
                    msg.role === 'user'
                      ? '16px 16px 4px 16px'
                      : '16px 16px 16px 4px',
                  background: msg.role === 'user' ? '#2C2018' : '#F3EDE3',
                  color: msg.role === 'user' ? '#F9F5EE' : '#2C2018',
                  fontSize: 14,
                  lineHeight: 1.5,
                  wordBreak: 'break-word',
                }}
              >
                {msg.role === 'assistant' ? (
                  <span
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                  />
                ) : (
                  <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: '16px 16px 16px 4px',
                  background: '#F3EDE3',
                }}
              >
                <Loader2
                  size={16}
                  className="animate-spin"
                  style={{ color: '#B09878' }}
                />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Composer — shared TrainChatInput; debrief mode shows reaction chips
       *  ("Felt great" / "Too easy" / etc.) above the textarea. */}
      <TrainChatInput
        onSend={handleSend}
        isLoading={isLoading}
        mode="debrief"
        isEmpty={messages.length === 0}
      />

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  );
}
