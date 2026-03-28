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
