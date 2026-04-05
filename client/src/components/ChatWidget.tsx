/**
 * ChatWidget — floating coach chat button + slide-out panel.
 * Self-contained chat UI. Calls /api/chat for Gemini responses.
 * Session persisted in localStorage + Redis.
 */
import { useState, useEffect, useCallback, useRef } from "react";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const STORAGE_KEY = "promptfit-chat-session";

/** Lightweight markdown → HTML for chat messages (links, bold, italic, lists) */
function renderMarkdown(text: string): string {
  return text
    // Links: [text](url)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color:#8B6F47;text-decoration:underline">$1</a>')
    // Bold: **text** or __text__
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>")
    // Italic: *text* or _text_
    .replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, "<em>$1</em>")
    // Unordered list items: * item or - item (at line start)
    .replace(/^[\*\-]\s+(.+)$/gm, '<li style="margin-left:16px;list-style:disc">$1</li>')
    // Line breaks
    .replace(/\n/g, "<br>");
}
const SUGGESTED_PROMPTS = [
  "I want to start working out",
  "Help me create a weekly plan",
  "What can I do at home with no equipment?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const restoredRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Restore session on first open
  useEffect(() => {
    if (!open || restoredRef.current) return;
    restoredRef.current = true;

    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return;

    setSessionId(stored);
    fetch(`/api/chat/${stored}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.messages?.length) {
          setMessages(data.messages);
        }
      })
      .catch(() => {});
  }, [open]);

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Focus input when panel opens
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Escape key closes panel
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open]);

  const handleSend = useCallback(
    async (content: string) => {
      const msg = content.trim();
      if (!msg || isLoading) return;

      setMessages((prev) => [...prev, { role: "user", content: msg }]);
      setInput("");
      setIsLoading(true);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, message: msg }),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: "Something went wrong" }));
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: (err as any).error || "Something went wrong." },
          ]);
          return;
        }

        const data = (await res.json()) as { sessionId: string; reply: string };
        if (data.sessionId) {
          setSessionId(data.sessionId);
          localStorage.setItem(STORAGE_KEY, data.sessionId);
        }
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      } catch {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "I'm having trouble connecting. Please try again." },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [sessionId, isLoading]
  );

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close coach chat" : "Open coach chat"}
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9999,
          width: 56,
          height: 56,
          borderRadius: "50%",
          border: "none",
          background: "#2C2018",
          color: "#F9F5EE",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 20px rgba(44,32,24,0.3)",
          transition: "transform 0.15s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {/* Chat panel */}
      <div
        style={{
          position: "fixed",
          bottom: 88,
          right: 24,
          zIndex: 9998,
          width: "min(400px, calc(100vw - 48px))",
          height: "min(600px, calc(100vh - 120px))",
          opacity: open ? 1 : 0,
          transform: open ? "translateY(0) scale(1)" : "translateY(16px) scale(0.95)",
          pointerEvents: open ? "auto" : "none",
          transition: "opacity 0.3s ease-out, transform 0.3s ease-out",
        }}
      >
        <div
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            borderRadius: 16,
            overflow: "hidden",
            background: "#FDFAF5",
            border: "1px solid #DDD0BA",
            boxShadow: "0 12px 48px rgba(44,32,24,0.18)",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 20px",
              background: "#2C2018",
              color: "#F9F5EE",
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 18,
                fontWeight: 500,
              }}
            >
              PromptFit Coach
            </span>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              style={{
                background: "none",
                border: "none",
                color: "#F9F5EE",
                cursor: "pointer",
                padding: 4,
                borderRadius: "50%",
                display: "flex",
              }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: 16,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {messages.length === 0 && !isLoading && (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 20,
                  color: "#B09878",
                  textAlign: "center",
                  padding: "0 16px",
                }}
              >
                <p style={{ fontSize: 14 }}>
                  Hi! I'm your PromptFit coach. Ask me anything about fitness, workouts, or training plans.
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      onClick={() => handleSend(prompt)}
                      style={{
                        padding: "10px 16px",
                        borderRadius: 12,
                        border: "1px solid #DDD0BA",
                        background: "#F9F5EE",
                        color: "#2C2018",
                        fontSize: 13,
                        cursor: "pointer",
                        textAlign: "left",
                        transition: "background 0.15s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#F3EDE3")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "#F9F5EE")}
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
                  display: "flex",
                  justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "85%",
                    padding: "10px 14px",
                    borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                    background: msg.role === "user" ? "#2C2018" : "#F3EDE3",
                    color: msg.role === "user" ? "#F9F5EE" : "#2C2018",
                    fontSize: 14,
                    lineHeight: 1.5,
                    wordBreak: "break-word",
                  }}
                >
                  {msg.role === "assistant" ? (
                    <span dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
                  ) : (
                    <span style={{ whiteSpace: "pre-wrap" }}>{msg.content}</span>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: "16px 16px 16px 4px",
                    background: "#F3EDE3",
                  }}
                >
                  <Loader2 size={16} style={{ animation: "spin 1s linear infinite", color: "#B09878" }} />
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
              display: "flex",
              gap: 8,
              padding: "12px 16px",
              borderTop: "1px solid #EDE4D4",
              background: "#FDFAF5",
              flexShrink: 0,
              alignItems: "flex-end",
            }}
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(input);
                }
              }}
              placeholder="Ask your coach anything..."
              rows={1}
              style={{
                flex: 1,
                resize: "none",
                border: "1px solid #DDD0BA",
                borderRadius: 12,
                padding: "10px 14px",
                fontSize: 14,
                fontFamily: "'Outfit', sans-serif",
                background: "#F9F5EE",
                color: "#2C2018",
                outline: "none",
                maxHeight: 100,
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                border: "none",
                background: !input.trim() || isLoading ? "#DDD0BA" : "#2C2018",
                color: "#F9F5EE",
                cursor: !input.trim() || isLoading ? "default" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transition: "background 0.15s",
              }}
            >
              {isLoading ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : <Send size={16} />}
            </button>
          </form>
        </div>
      </div>

      {/* Spinner keyframe (inline, no Tailwind dependency) */}
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </>
  );
}
