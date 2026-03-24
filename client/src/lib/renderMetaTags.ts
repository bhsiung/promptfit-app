/**
 * renderMetaTags — Converts PageMeta to an HTML string for SSR head injection.
 */

import type { PageMeta } from './meta';

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderMetaTagsHtml(meta: PageMeta): string {
  const lines: string[] = [];

  lines.push(`<title>${esc(meta.title)}</title>`);
  lines.push(`<meta name="description" content="${esc(meta.description)}">`);
  lines.push(`<link rel="canonical" href="${esc(meta.canonical)}">`);

  // Open Graph
  lines.push(`<meta property="og:title" content="${esc(meta.title)}">`);
  lines.push(`<meta property="og:description" content="${esc(meta.description)}">`);
  lines.push(`<meta property="og:url" content="${esc(meta.canonical)}">`);
  lines.push(`<meta property="og:type" content="${esc(meta.ogType)}">`);
  lines.push(`<meta property="og:site_name" content="PromptFit">`);
  if (meta.ogImage) {
    lines.push(`<meta property="og:image" content="${esc(meta.ogImage)}">`);
  }

  // Twitter Card
  lines.push(`<meta name="twitter:card" content="summary_large_image">`);
  lines.push(`<meta name="twitter:title" content="${esc(meta.title)}">`);
  lines.push(`<meta name="twitter:description" content="${esc(meta.description)}">`);
  if (meta.ogImage) {
    lines.push(`<meta name="twitter:image" content="${esc(meta.ogImage)}">`);
  }

  // JSON-LD
  if (meta.jsonLd) {
    const items = Array.isArray(meta.jsonLd) ? meta.jsonLd : [meta.jsonLd];
    for (const item of items) {
      lines.push(`<script type="application/ld+json">${JSON.stringify(item)}</script>`);
    }
  }

  return lines.join('\n');
}
