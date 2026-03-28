/**
 * entry-server.tsx — SSR entry point for Cloudflare Workers
 *
 * Renders the same component tree as entry-client to prevent hydration
 * mismatches. Uses a noop tRPC client (SSR routes don't make tRPC calls).
 */

import { renderToReadableStream } from 'react-dom/server.edge';
import { Router } from 'wouter';
import { I18nextProvider } from 'react-i18next';
import { trpc } from '@/lib/trpc';
import { createI18nInstance, type SupportedLanguage } from '@/lib/i18n';
import { LangContext } from '@/contexts/LangContext';
import App from './App';

// Noop tRPC client — SSR routes never call tRPC, but we need the provider
// in the tree to match the client's component structure for useId parity.
const noopTrpcClient = trpc.createClient({
  links: [],
});

export async function render(url: string, lang: SupportedLanguage = 'en'): Promise<{ stream: ReadableStream }> {
  const qIdx = url.indexOf('?');
  const pathname = qIdx >= 0 ? url.slice(0, qIdx) : url;
  const search = qIdx >= 0 ? url.slice(qIdx + 1) : '';

  const i18nInstance = createI18nInstance(lang);

  const stream = await renderToReadableStream(
    <Router ssrPath={pathname} ssrSearch={search}>
      <I18nextProvider i18n={i18nInstance}>
        <LangContext.Provider value={lang}>
          <App trpcClient={noopTrpcClient} />
        </LangContext.Provider>
      </I18nextProvider>
    </Router>
  );

  return { stream };
}
