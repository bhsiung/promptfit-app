/**
 * useChatSession — React hook wrapping shared chat logic.
 * Used by TrainChat (lobby), TrainDebrief (post-workout), and TrainCoachPanel.
 */
import { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CHAT_STORAGE_KEY,
  type ChatMessage,
  sendChatMessage,
  restoreChatHistory,
  initiateChat as initiateChatApi,
  type InitiateTrigger,
  type JustCompletedPayload,
} from '@/lib/chatSession';

interface UseChatSessionOpts {
  /** Restore history on mount? (default: false — set true for always-visible chat) */
  restoreOnMount?: boolean;
  /**
   * If set, the hook will ask the coach to open the conversation on mount when
   * there's no existing chat history. Pass 'first_open' or 'returning_open';
   * the backend upgrades 'first_open' to 'returning_open' automatically if the
   * user already has a fitness profile.
   */
  autoInitiate?: InitiateTrigger;
}

export function useChatSession(opts: UseChatSessionOpts = {}) {
  const { i18n } = useTranslation();
  const locale = i18n.language || 'en';
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(() =>
    typeof window !== 'undefined' ? localStorage.getItem(CHAT_STORAGE_KEY) : null,
  );
  const restoredRef = useRef(false);
  const autoInitiatedRef = useRef(false);

  const runInitiate = useCallback(
    async (trigger: InitiateTrigger, existingSessionId: string | null, justCompleted?: JustCompletedPayload) => {
      setIsLoading(true);
      try {
        const data = await initiateChatApi({
          sessionId: existingSessionId,
          trigger,
          justCompleted,
          locale,
        });
        if (data.sessionId) {
          setSessionId(data.sessionId);
          localStorage.setItem(CHAT_STORAGE_KEY, data.sessionId);
        }
        if (data.reply) {
          setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
        }
      } catch (err) {
        // Silent fallback — user can still type a question, chat is not broken
        console.warn('chat initiate failed', err);
      } finally {
        setIsLoading(false);
      }
    },
    [locale],
  );

  // Restore history OR auto-initiate if there's no history and autoInitiate is set.
  useEffect(() => {
    if (restoredRef.current) return;
    if (!opts.restoreOnMount && !opts.autoInitiate) return;

    const stored =
      sessionId ||
      (typeof window !== 'undefined' ? localStorage.getItem(CHAT_STORAGE_KEY) : null);

    if (stored) {
      restoredRef.current = true;
      restoreChatHistory(stored).then((msgs) => {
        if (msgs.length) {
          setMessages(msgs);
        } else if (opts.autoInitiate && !autoInitiatedRef.current) {
          // Session id exists but history is empty (TTL expired / new session)
          autoInitiatedRef.current = true;
          runInitiate(opts.autoInitiate, stored);
        }
      });
      return;
    }

    if (opts.autoInitiate && !autoInitiatedRef.current) {
      restoredRef.current = true;
      autoInitiatedRef.current = true;
      runInitiate(opts.autoInitiate, null);
    }
  }, [opts.restoreOnMount, opts.autoInitiate, sessionId, runInitiate]);

  /**
   * Manually trigger the coach to open with a specific trigger. Used by the
   * post-workout completion screen to ask the coach "how did that feel?".
   */
  const initiate = useCallback(
    (trigger: InitiateTrigger, justCompleted?: JustCompletedPayload) => {
      autoInitiatedRef.current = true;
      return runInitiate(trigger, sessionId, justCompleted);
    },
    [runInitiate, sessionId],
  );

  const restore = useCallback(() => {
    if (restoredRef.current) return;
    const stored = localStorage.getItem(CHAT_STORAGE_KEY);
    if (!stored) return;
    restoredRef.current = true;
    setSessionId(stored);
    restoreChatHistory(stored).then((msgs) => {
      if (msgs.length) setMessages(msgs);
    });
  }, []);

  const send = useCallback(
    async (content: string) => {
      const msg = content.trim();
      if (!msg || isLoading) return;

      setMessages((prev) => [...prev, { role: 'user', content: msg }]);
      setIsLoading(true);

      try {
        const data = await sendChatMessage(sessionId, msg, locale);
        if (data.sessionId) {
          setSessionId(data.sessionId);
          localStorage.setItem(CHAT_STORAGE_KEY, data.sessionId);
        }
        setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Something went wrong.';
        setMessages((prev) => [...prev, { role: 'assistant', content: errorMsg }]);
      } finally {
        setIsLoading(false);
      }
    },
    [sessionId, isLoading, locale],
  );

  return { messages, isLoading, sessionId, send, restore, initiate };
}
