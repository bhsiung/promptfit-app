import { trpc } from "@/lib/trpc";
import { httpBatchLink } from "@trpc/client";
import { hydrateRoot, createRoot } from "react-dom/client";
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
  // Hydration mismatches (#418, #423) are expected on SPA-fallback routes — don't log them
  if (e.message && /error #41[89]|error #42[35]/.test(e.message)) return;
  queueClientError({
    message: e.message,
    stack: e.error?.stack,
    source: 'window.onerror',
    url: e.filename || window.location.href,
  });
});

window.addEventListener('unhandledrejection', (e) => {
  const reason = e.reason;
  const msg = reason?.message || String(reason);
  // Hydration mismatches (#418, #423) can surface as unhandled rejections in
  // React 19's concurrent renderer — suppress them like the error handler above.
  if (msg && /error #41[89]|error #42[35]/.test(msg)) return;
  queueClientError({
    message: msg,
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

const rootEl = document.getElementById("root")!;
const app = (
  <Router base={routerBase}>
    <I18nextProvider i18n={i18nInstance}>
      <LangContext.Provider value={lang}>
        <App trpcClient={trpcClient} />
      </LangContext.Provider>
    </I18nextProvider>
  </Router>
);

// If root has real SSR content (not just comments/whitespace), hydrate.
// SPA fallback routes have only <!--ssr-outlet--> — use createRoot to avoid hydration errors.
const hasSSRContent = rootEl.querySelector('*') !== null;
if (hasSSRContent) {
  hydrateRoot(rootEl, app);
} else {
  rootEl.innerHTML = '';
  createRoot(rootEl).render(app);
}
