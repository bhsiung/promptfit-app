/**
 * entry-server.tsx — SSR entry point for Cloudflare Workers
 *
 * Exports a render function that returns a ReadableStream of HTML.
 * Only SEO routes are rendered; non-SSR routes never reach this code.
 */

import { renderToReadableStream } from 'react-dom/server.edge';
import { Router } from 'wouter';
import App from './App';

export async function render(url: string): Promise<{ stream: ReadableStream }> {
  const qIdx = url.indexOf('?');
  const pathname = qIdx >= 0 ? url.slice(0, qIdx) : url;
  const search = qIdx >= 0 ? url.slice(qIdx + 1) : '';

  const stream = await renderToReadableStream(
    <Router ssrPath={pathname} ssrSearch={search}>
      <App />
    </Router>
  );

  return { stream };
}
