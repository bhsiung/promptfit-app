/**
 * TrainCoachPanel — embedded coach chat drawer for the /train workout player.
 *
 * Mounted on /train only when the user is authenticated. Slides in from the
 * right edge with a fixed toggle button. Opening the drawer pauses the
 * workout via a `promptfit:coach-panel-open` window event that TrainInner
 * subscribes to; closing fires `promptfit:coach-panel-close` to resume.
 *
 * Uses useChatSession with autoInitiate so the coach proactively greets the
 * user (first-timer / returning is decided server-side via the PDP).
 */
import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useChatSession } from '@/hooks/useChatSession';
import { renderMarkdown, buildSuggestedPrompts } from '@/lib/chatSession';

const PANEL_WIDTH_DESKTOP = 380;

export default function TrainCoachPanel() {
  const { t } = useTranslation('train');
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { messages, isLoading, send } = useChatSession({
    restoreOnMount: true,
    autoInitiate: 'first_open', // backend upgrades to returning_open if profile exists
  });

  const suggested = buildSuggestedPrompts('player');

  // Scroll to bottom on new messages
  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, open]);

  // Focus input when panel opens
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Escape key closes panel
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Legacy event compat — CompletionScreen still dispatches 'promptfit:open-chat'
  // to request the coach panel after the post-workout PDP has been fired.
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('promptfit:open-chat', onOpen);
    return () => window.removeEventListener('promptfit:open-chat', onOpen);
  }, []);

  // Pause/resume bridge — when the drawer opens during a workout we want the
  // timer to stop so the user doesn't lose reps to a question. We can't reach
  // useWorkoutPlayer directly from here (it lives in TrainInner), so we
  // dispatch open/close events on the window and let TrainInner subscribe.
  // The events are scoped to this component's open state, not user clicks,
  // so programmatic opens (e.g. from the legacy 'promptfit:open-chat' event
  // above) also trigger the pause.
  useEffect(() => {
    if (open) {
      window.dispatchEvent(new CustomEvent('promptfit:coach-panel-open'));
    } else {
      window.dispatchEvent(new CustomEvent('promptfit:coach-panel-close'));
    }
  }, [open]);

  const handleSend = (content: string) => {
    const msg = content.trim();
    if (!msg) return;
    setInput('');
    send(msg);
  };

  return (
    <>
      {/* Toggle button — fixed at right edge, always visible */}
      <button
        aria-label={open ? 'Close coach' : 'Open coach'}
        onClick={() => setOpen((v) => !v)}
        style={{
          position: 'fixed',
          top: 'calc(50% - 24px)',
          right: open ? PANEL_WIDTH_DESKTOP : 0,
          width: 44,
          height: 48,
          borderRadius: '12px 0 0 12px',
          border: '1px solid #DDD0BA',
          borderRight: 'none',
          background: '#2C2018',
          color: '#F9F5EE',
          cursor: 'pointer',
          zIndex: 1001,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'right 250ms ease-out',
          boxShadow: '-4px 0 16px rgba(44,32,24,0.22)',
        }}
      >
        {open ? <X size={20} /> : <MessageCircle size={20} />}
      </button>

      {/* Drawer panel */}
      <aside
        role="dialog"
        aria-label={t('chat.headerTitle')}
        aria-hidden={!open}
        style={{
          position: 'fixed',
          top: 0,
          right: open ? 0 : -PANEL_WIDTH_DESKTOP,
          bottom: 0,
          width: PANEL_WIDTH_DESKTOP,
          maxWidth: '100vw',
          background: '#FDFAF5',
          borderLeft: '1px solid #DDD0BA',
          boxShadow: open ? '-8px 0 32px rgba(44,32,24,0.18)' : 'none',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
          transition: 'right 250ms ease-out',
        }}
      >
        {/* Header */}
        <header
          style={{
            flex: '0 0 auto',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '14px 20px',
            borderBottom: '1px solid #EDE4D4',
            background: '#F9F5EE',
          }}
        >
          <MessageCircle size={16} style={{ color: '#7A5F3A' }} />
          <span style={{ fontSize: 14, fontWeight: 500, color: '#2C2018' }}>
            {t('chat.headerTitle')}
          </span>
        </header>

        {/* Messages */}
        <div
          style={{
            flex: '1 1 auto',
            overflowY: 'auto',
            padding: '16px 16px 8px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {messages.length === 0 && !isLoading && (
            <div style={{ textAlign: 'center', padding: '24px 12px', color: '#7A5F3A' }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  margin: '0 auto 12px',
                  borderRadius: '50%',
                  background: 'rgba(139,111,71,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MessageCircle size={22} style={{ color: '#7A5F3A' }} />
              </div>
              <p style={{ fontSize: 15, fontWeight: 400, color: '#2C2018', marginBottom: 4 }}>
                {t('chat.welcomeTitle')}
              </p>
              <p style={{ fontSize: 12, fontWeight: 300 }}>
                {t('chat.welcomeDescription')}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 16 }}>
                {suggested.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid #DDD0BA',
                      background: '#F9F5EE',
                      color: '#2C2018',
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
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
                  maxWidth: '88%',
                  padding: '9px 12px',
                  borderRadius:
                    msg.role === 'user'
                      ? '14px 14px 4px 14px'
                      : '14px 14px 14px 4px',
                  background: msg.role === 'user' ? '#2C2018' : '#F3EDE3',
                  color: msg.role === 'user' ? '#F9F5EE' : '#2C2018',
                  fontSize: 13,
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
                  padding: '9px 12px',
                  borderRadius: '14px 14px 14px 4px',
                  background: '#F3EDE3',
                }}
              >
                <Loader2
                  size={14}
                  style={{ animation: 'spin 1s linear infinite', color: '#B09878' }}
                />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          style={{
            flex: '0 0 auto',
            display: 'flex',
            gap: 8,
            padding: '10px 14px 14px',
            borderTop: '1px solid #EDE4D4',
            background: '#F9F5EE',
            alignItems: 'flex-end',
          }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(input);
              }
            }}
            placeholder={t('chat.inputPlaceholder')}
            rows={1}
            style={{
              flex: 1,
              resize: 'none',
              border: '1px solid #DDD0BA',
              borderRadius: 10,
              padding: '9px 12px',
              fontSize: 13,
              fontFamily: "'Outfit', sans-serif",
              background: '#FDFAF5',
              color: '#2C2018',
              outline: 'none',
              maxHeight: 90,
            }}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              border: 'none',
              background: !input.trim() || isLoading ? '#DDD0BA' : '#2C2018',
              color: '#F9F5EE',
              cursor: !input.trim() || isLoading ? 'default' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {isLoading ? (
              <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <Send size={14} />
            )}
          </button>
        </form>

        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </aside>
    </>
  );
}
