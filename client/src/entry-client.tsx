import { trpc } from "@/lib/trpc";
import { httpBatchLink } from "@trpc/client";
import { hydrateRoot } from "react-dom/client";
import { Router } from "wouter";
import { I18nextProvider } from 'react-i18next';
import superjson from "superjson";
import { createI18nInstance, extractLangFromPath } from "@/lib/i18n";
import { LangContext } from "@/contexts/LangContext";
import App from "./App";
import "./index.css";

// ── Global JS error logging → LogFlare via /api/client-error ────────────────
const _errorQueue: Record<string, unknown>[] = [];
let _errorTimer: ReturnType<typeof setTimeout> | null = null;

function queueClientError(payload: Record<string, unknown>) {
  _errorQueue.push(payload);
  if (_errorTimer) return;
  _errorTimer = setTimeout(() => {
    const batch = _errorQueue.splice(0);
    _errorTimer = null;
    for (const entry of batch) {
      fetch('/api/client-error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      }).catch(() => {});
    }
  }, 1000);
}

window.addEventListener('error', (e) => {
  queueClientError({
    message: e.message,
    stack: e.error?.stack,
    source: 'window.onerror',
    url: e.filename || window.location.href,
  });
});

window.addEventListener('unhandledrejection', (e) => {
  const reason = e.reason;
  queueClientError({
    message: reason?.message || String(reason),
    stack: reason?.stack,
    source: 'unhandledrejection',
    url: window.location.href,
  });
});

const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: "/api/trpc",
      transformer: superjson,
      fetch(input, init) {
        return globalThis.fetch(input, {
          ...(init ?? {}),
          credentials: "include",
        });
      },
    }),
  ],
});

// Detect language from current URL
const { lang } = extractLangFromPath(window.location.pathname);
const i18nInstance = createI18nInstance(lang);

// Use lang prefix as wouter Router base so routes match without the prefix
const routerBase = lang === 'en' ? '' : `/${lang}`;

hydrateRoot(
  document.getElementById("root")!,
  <Router base={routerBase}>
    <I18nextProvider i18n={i18nInstance}>
      <LangContext.Provider value={lang}>
        <App trpcClient={trpcClient} />
      </LangContext.Provider>
    </I18nextProvider>
  </Router>
);
