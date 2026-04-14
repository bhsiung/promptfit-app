/**
 * TrainChat — full-page inline coach chat for the /train page.
 * Shown when a logged-in user visits /train without a plan ID. Shares the
 * chat session with TrainCoachPanel via the useChatSession hook.
 */
import { useEffect, useRef } from 'react';
import { Loader2, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SiteLogo from '@/components/SiteLogo';
import TrainChatInput from '@/components/TrainChatInput';
import { useChatSession } from '@/hooks/useChatSession';
import { renderMarkdown, buildSuggestedPrompts } from '@/lib/chatSession';

export default function TrainChat() {
  const { t } = useTranslation('train');
  const { messages, isLoading, send } = useChatSession({
    restoreOnMount: true,
    autoInitiate: 'first_open',
  });
  const bottomRef = useRef<HTMLDivElement>(null);

  const suggestedPrompts = buildSuggestedPrompts('player');

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Note: we intentionally DO NOT auto-navigate when the coach embeds a
  // workout link in a message. The user should click the [▶ Start Workout]
  // markdown link themselves — silent auto-nav was confusing (it looked like
  // the URL was mysteriously gaining an ?id= param) and it stripped the user's
  // agency to keep chatting before committing to a workout.

  const handleSend = (content: string) => {
    const msg = content.trim();
    if (!msg) return;
    send(msg);
  };

  return (
    <div
      data-testid="player-chat"
      className="min-h-dvh bg-[#F9F5EE] flex flex-col"
    >
      {/* Mini header — original SiteLogo + chat label. We tried a Compass Bar
       *  stepper here but it cluttered the chat view; the bare logo is calmer. */}
      <header
        className="flex-none flex items-center justify-between px-5 pt-4 pb-3"
        style={{ borderBottom: '1px solid rgba(210,196,174,0.3)' }}
      >
        <SiteLogo size={40} />
        <div className="flex items-center gap-2 text-sm" style={{ color: '#7A5F3A' }}>
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">{t('chat.headerTitle')}</span>
        </div>
      </header>

      {/* Messages area — flex-grow:1, flex-shrink:0, vertical 30px padding per spec.
       *  No `h-dvh` on the page so the column can scroll past the viewport on
       *  mobile when the conversation gets long; the input pins to the bottom
       *  via document flow rather than viewport-locked layout. */}
      <div
        className="overflow-y-auto"
        style={{ padding: '30px 0', flexGrow: 1, flexShrink: 0 }}
      >
        <div className="max-w-[640px] mx-auto px-5 flex flex-col gap-3">
          {/* Empty state */}
          {messages.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center text-center py-16 gap-6">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(139,111,71,0.1)' }}
              >
                <MessageCircle className="w-8 h-8" style={{ color: '#7A5F3A' }} />
              </div>
              <div>
                <h2
                  className="text-2xl mb-2"
                  style={{ fontWeight: 400, color: '#2C2018' }}
                >
                  {t('chat.welcomeTitle')}
                </h2>
                <p
                  className="text-sm max-w-xs mx-auto leading-relaxed"
                  style={{ color: '#7A5F3A', fontWeight: 300 }}
                >
                  {t('chat.welcomeDescription')}
                </p>
              </div>
              <div className="flex flex-col gap-2 w-full max-w-xs">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="text-left px-4 py-3 rounded-xl transition-colors"
                    style={{
                      border: '1px solid #DDD0BA',
                      background: '#FDFAF5',
                      color: '#2C2018',
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = '#F3EDE3')
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = '#FDFAF5')
                    }
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Message bubbles */}
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                justifyContent:
                  msg.role === 'user' ? 'flex-end' : 'flex-start',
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
                  background:
                    msg.role === 'user' ? '#2C2018' : '#F3EDE3',
                  color:
                    msg.role === 'user' ? '#F9F5EE' : '#2C2018',
                  fontSize: 14,
                  lineHeight: 1.5,
                  wordBreak: 'break-word',
                }}
              >
                {msg.role === 'assistant' ? (
                  <span
                    dangerouslySetInnerHTML={{
                      __html: renderMarkdown(msg.content),
                    }}
                  />
                ) : (
                  <span style={{ whiteSpace: 'pre-wrap' }}>
                    {msg.content}
                  </span>
                )}
              </div>
            </div>
          ))}

          {/* Loading indicator */}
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

      {/* Composer — shared TrainChatInput handles desktop card layout +
       *  multiline textarea + IME-safe Enter-to-send + suggested chips. */}
      <TrainChatInput
        onSend={handleSend}
        isLoading={isLoading}
        mode="lobby"
        isEmpty={messages.length === 0}
        emptyChips={suggestedPrompts}
      />
    </div>
  );
}
