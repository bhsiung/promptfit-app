/**
 * entry-server.tsx — SSR entry point for Cloudflare Workers
 *
 * Renders the same component tree as entry-client to prevent hydration
 * mismatches. Uses a noop tRPC client (SSR routes don't make tRPC calls).
 */

import { renderToReadableStream } from 'react-dom/server.edge';
import { Router } from 'wouter';
import { trpc } from '@/lib/trpc';
import App from './App';

// Noop tRPC client — SSR routes never call tRPC, but we need the provider
// in the tree to match the client's component structure for useId parity.
const noopTrpcClient = trpc.createClient({
  links: [],
});

export async function render(url: string): Promise<{ stream: ReadableStream }> {
  const qIdx = url.indexOf('?');
  const pathname = qIdx >= 0 ? url.slice(0, qIdx) : url;
  const search = qIdx >= 0 ? url.slice(qIdx + 1) : '';

  const stream = await renderToReadableStream(
    <Router ssrPath={pathname} ssrSearch={search}>
      <App trpcClient={noopTrpcClient} />
    </Router>
  );

  return { stream };
}
