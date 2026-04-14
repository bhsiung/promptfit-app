/**
 * TrainChatInput — shared composer used by TrainChat (Lobby) and TrainDebrief.
 *
 * Replaces the old bottom-of-page textarea + tiny round button. Per Janice's
 * spec (.claude/janice/train-chat-input-desktop.md):
 *
 *  - Desktop (>= 720px): centered 720px-max card with chip strip + multiline
 *    textarea + labeled Send pill on its own action row.
 *  - Mobile (< 720px): edge-to-edge flush bottom bar, single-row textarea,
 *    horizontal-scroll chip strip, round Send icon.
 *
 *  - Suggested chips show at empty state (welcome) AND mid-chat (per-step
 *    static reactions: "Make it shorter" / "Felt great" / etc.). Click
 *    inserts the chip into the textarea + focuses — doesn't auto-send.
 *
 *  - Keyboard: Enter sends, Shift+Enter newline, IME composition guarded so
 *    Enter during ja/zh-CN/zh-TW candidate selection never accidentally
 *    submits — this is critical for our CJK locales.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Send, ArrowUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type ChatInputMode = 'lobby' | 'debrief';

interface TrainChatInputProps {
  /** Send a message — caller is responsible for clearing state if it wants. */
  onSend: (text: string) => void;
  /** Disabled while a response is in flight. */
  isLoading: boolean;
  /** Which surface this composer is on — drives the mid-chat chip set. */
  mode: ChatInputMode;
  /** Show the empty-state chip set (true when conversation has zero turns). */
  isEmpty: boolean;
  /** Empty-state suggestions from buildSuggestedPrompts — passed in to keep
   *  the existing copy/translation pipeline intact. */
  emptyChips?: string[];
  /** Override placeholder. Defaults to chat.inputPlaceholder. */
  placeholder?: string;
}

const COLOR = {
  cardBg: '#FDFAF5',
  border: '#DDD0BA',
  borderSoft: '#F3EDE3',
  dark: '#2C2018',
  accent: '#C55A3C',
  accentHover: '#B14E32',
  accentActive: '#9D4329',
  disabled: '#E8DCC8',
  hint: '#8A7B68',
  chipBg: '#F3EDE3',
  chipText: '#2C2018',
};

export default function TrainChatInput({
  onSend,
  isLoading,
  mode,
  isEmpty,
  emptyChips,
  placeholder,
}: TrainChatInputProps) {
  const { t } = useTranslation('train');
  const [value, setValue] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Mid-chat reaction chips — static per-step v1 (dynamic generation from
  // last assistant message is a deferred follow-up).
  const midChatChipsRaw = t(`chatInput.chips.${mode}`, {
    returnObjects: true,
    defaultValue: [],
  });
  const midChatChips: string[] = Array.isArray(midChatChipsRaw)
    ? (midChatChipsRaw as string[])
    : [];

  const chips = isEmpty ? emptyChips ?? [] : midChatChips;
  const showChips = chips.length > 0 && !isLoading;

  const trimmed = value.trim();
  const canSend = trimmed.length > 0 && !isLoading;

  const handleSend = () => {
    if (!canSend) return;
    onSend(trimmed);
    setValue('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // CRITICAL: never submit during IME composition. Enter during a CJK
    // candidate selection commits the IME, not the message — this is what
    // makes the input usable in ja / zh-CN / zh-TW.
    if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  const insertChip = (text: string) => {
    setValue(text);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(text.length, text.length);
    });
  };

  // Auto-grow textarea up to max-height, scroll internally beyond.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  return (
    <div data-testid="train-chat-input" className="train-chat-input-wrap">
      <style>{`
        .train-chat-input-wrap {
          flex: 0 0 auto;
          width: 100%;
          background: #F9F5EE;
          border-top: 1px solid rgba(221,208,186,0.4);
        }
        .train-chat-input-card {
          width: 100%;
          margin: 0 auto;
          padding: 12px 20px;
          background: ${COLOR.cardBg};
          border: none;
          border-radius: 0;
          box-shadow: none;
          transition: border-color 150ms ease, box-shadow 150ms ease;
        }
        .train-chat-input-card[data-focused="true"] {
          border-color: ${COLOR.accent};
        }
        .tci-chips {
          display: flex;
          gap: 8px;
          padding-bottom: 10px;
          margin-bottom: 10px;
          border-bottom: 1px solid ${COLOR.borderSoft};
          overflow-x: auto;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
        }
        .tci-chips::-webkit-scrollbar { display: none; }
        .tci-chip {
          flex-shrink: 0;
          height: 30px;
          padding: 0 12px;
          border-radius: 16px;
          border: 1px solid ${COLOR.border};
          background: ${COLOR.chipBg};
          color: ${COLOR.chipText};
          font-size: 12px;
          font-family: inherit;
          cursor: pointer;
          transition: background 120ms ease, border-color 120ms ease;
          white-space: nowrap;
        }
        .tci-chip:hover {
          background: ${COLOR.cardBg};
          border-color: rgba(197,90,60,0.4);
        }
        .tci-textarea {
          width: 100%;
          min-height: 38px;
          max-height: 120px;
          font-size: 14px;
          line-height: 1.5;
          color: ${COLOR.dark};
          background: transparent;
          border: 1px solid ${COLOR.border};
          border-radius: 12px;
          padding: 9px 12px;
          font-family: inherit;
          resize: none;
          outline: none;
          transition: border-color 150ms ease;
        }
        .tci-textarea::placeholder { color: ${COLOR.hint}; }
        .tci-textarea:focus { border-color: ${COLOR.accent}; }
        .tci-input-row {
          display: flex;
          gap: 8px;
          align-items: flex-end;
        }
        .tci-send-mobile {
          flex-shrink: 0;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: none;
          background: ${COLOR.dark};
          color: #F9F5EE;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 120ms ease;
        }
        .tci-send-mobile:disabled {
          background: ${COLOR.disabled};
          color: ${COLOR.hint};
          cursor: not-allowed;
        }
        .tci-action-row {
          display: none;
        }
        .tci-hint {
          font-size: 12px;
          color: ${COLOR.hint};
        }
        .tci-send-desktop {
          height: 40px;
          padding: 0 16px;
          border-radius: 12px;
          border: none;
          background: ${COLOR.accent};
          color: #FFFFFF;
          font-size: 14px;
          font-weight: 500;
          font-family: inherit;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: background 120ms ease;
        }
        .tci-send-desktop:hover { background: ${COLOR.accentHover}; }
        .tci-send-desktop:active { background: ${COLOR.accentActive}; }
        .tci-send-desktop:disabled {
          background: ${COLOR.disabled};
          color: ${COLOR.hint};
          cursor: not-allowed;
        }
        @media (min-width: 720px) {
          .train-chat-input-wrap {
            border-top: 1px solid rgba(221,208,186,0.4);
            padding: 12px 24px 24px;
          }
          .train-chat-input-card {
            max-width: 720px;
            padding: 14px 16px;
            background: ${COLOR.cardBg};
            border: 1px solid ${COLOR.border};
            border-radius: 16px;
            box-shadow: 0 12px 24px -16px rgba(44,32,24,0.12);
          }
          .train-chat-input-card[data-focused="true"] {
            box-shadow: 0 12px 28px -14px rgba(197,90,60,0.18);
          }
          .tci-textarea {
            min-height: 84px;
            max-height: 180px;
            border: none;
            border-radius: 0;
            padding: 6px 4px;
            font-size: 15px;
          }
          .tci-textarea:focus { border: none; }
          .tci-input-row { gap: 0; }
          .tci-send-mobile { display: none; }
          .tci-action-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding-top: 8px;
            border-top: 1px solid ${COLOR.borderSoft};
            margin-top: 8px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .train-chat-input-card,
          .tci-chip,
          .tci-send-mobile,
          .tci-send-desktop,
          .tci-textarea { transition: none; }
        }
      `}</style>

      <form
        className="train-chat-input-card"
        data-focused={isFocused}
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
      >
        {/* Suggested chips — empty state OR mid-chat reactions */}
        {showChips && (
          <div className="tci-chips" role="group" aria-label="Suggested replies">
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                className="tci-chip"
                onClick={() => insertChip(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Input row — textarea + mobile send button */}
        <div className="tci-input-row">
          <textarea
            ref={textareaRef}
            className="tci-textarea"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder ?? (t('chat.inputPlaceholder') as string)}
            rows={1}
            aria-describedby="tci-hint"
          />
          <button
            type="submit"
            className="tci-send-mobile"
            disabled={!canSend}
            aria-label={t('chatInput.send', { defaultValue: 'Send message' }) as string}
          >
            <Send size={16} />
          </button>
        </div>

        {/* Desktop action row — hint + labeled Send pill */}
        <div className="tci-action-row">
          <span id="tci-hint" className="tci-hint">
            {t('chatInput.hint', { defaultValue: 'Enter to send · Shift+Enter for newline' })}
          </span>
          <button
            type="submit"
            className="tci-send-desktop"
            disabled={!canSend}
            aria-label={t('chatInput.send', { defaultValue: 'Send message' }) as string}
          >
            {t('chatInput.send', { defaultValue: 'Send' })}
            <ArrowUp size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
