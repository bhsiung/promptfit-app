import { describe, it, expect } from 'vitest';
import { getMetaForRoute } from './meta';
import { renderMetaTagsHtml } from './renderMetaTags';

const ORIGIN = 'https://promptfit.coach';

// ─── getMetaForRoute ──────────────────────────────────────────────────────────

describe('getMetaForRoute', () => {
  it('returns meta for home page', () => {
    const meta = getMetaForRoute('/', ORIGIN);
    expect(meta).not.toBeNull();
    expect(meta!.title).toContain('PromptFit');
    expect(meta!.canonical).toBe('https://promptfit.coach/');
    expect(meta!.ogType).toBe('website');
    // Home has Organization + FAQPage JSON-LD
    expect(Array.isArray(meta!.jsonLd)).toBe(true);
    const jsonLdArr = meta!.jsonLd as object[];
    expect(jsonLdArr).toHaveLength(3);
    expect(jsonLdArr[0]).toHaveProperty('@type', 'Organization');
    expect(jsonLdArr[1]).toHaveProperty('@type', 'FAQPage');
    expect(jsonLdArr[2]).toHaveProperty('@type', 'WebApplication');
  });

  it('returns meta for library page', () => {
    const meta = getMetaForRoute('/library', ORIGIN);
    expect(meta).not.toBeNull();
    expect(meta!.title).toContain('Exercise Library');
    expect(meta!.canonical).toBe('https://promptfit.coach/library');
  });

  it('returns meta for a known exercise', () => {
    const meta = getMetaForRoute('/exercise/bodyweight_squat', ORIGIN);
    expect(meta).not.toBeNull();
    expect(meta!.title).toContain('Bodyweight Squat');
    expect(meta!.canonical).toBe('https://promptfit.coach/exercise/bodyweight_squat');
    expect(meta!.ogType).toBe('article');
    expect(meta!.ogImage).toBeTruthy();
    // HowTo JSON-LD
    const jsonLd = meta!.jsonLd as Record<string, unknown>;
    expect(jsonLd).toHaveProperty('@type', 'HowTo');
  });

  it('returns null for unknown exercise', () => {
    const meta = getMetaForRoute('/exercise/does_not_exist_xyz', ORIGIN);
    expect(meta).toBeNull();
  });

  it('returns meta for about page with og:image', () => {
    const meta = getMetaForRoute('/about', ORIGIN);
    expect(meta).not.toBeNull();
    expect(meta!.title).toContain('About');
    expect(meta!.canonical).toBe('https://promptfit.coach/about');
    expect(meta!.ogImage).toBe('https://promptfit.coach/social-card.png');
  });

  it('returns meta for privacy page with og:image', () => {
    const meta = getMetaForRoute('/privacy', ORIGIN);
    expect(meta).not.toBeNull();
    expect(meta!.canonical).toBe('https://promptfit.coach/privacy');
    expect(meta!.ogImage).toBe('https://promptfit.coach/social-card.png');
  });

  it('returns meta for terms page with og:image', () => {
    const meta = getMetaForRoute('/terms', ORIGIN);
    expect(meta).not.toBeNull();
    expect(meta!.canonical).toBe('https://promptfit.coach/terms');
    expect(meta!.ogImage).toBe('https://promptfit.coach/social-card.png');
  });

  it('returns meta for programs page', () => {
    const meta = getMetaForRoute('/programs', ORIGIN);
    expect(meta).not.toBeNull();
    expect(meta!.canonical).toBe('https://promptfit.coach/programs');
    expect(meta!.ogImage).toBe('https://promptfit.coach/social-card.png');
  });

  it('returns null for /train (non-SSR)', () => {
    expect(getMetaForRoute('/train', ORIGIN)).toBeNull();
  });

  it('returns null for /workout (non-SSR)', () => {
    expect(getMetaForRoute('/workout', ORIGIN)).toBeNull();
  });

  it('returns null for /proto/* (non-SSR)', () => {
    expect(getMetaForRoute('/proto', ORIGIN)).toBeNull();
    expect(getMetaForRoute('/proto/demo1', ORIGIN)).toBeNull();
  });

  it('returns null for /compile (non-SSR)', () => {
    expect(getMetaForRoute('/compile', ORIGIN)).toBeNull();
  });

  it('returns null for unknown routes', () => {
    expect(getMetaForRoute('/unknown-page', ORIGIN)).toBeNull();
  });

  it('returns translated title for non-en lang', () => {
    const meta = getMetaForRoute('/', ORIGIN, 'zh-TW');
    expect(meta).not.toBeNull();
    expect(meta!.title).toContain('PromptFit');
    // Should NOT contain the English tagline
    expect(meta!.title).not.toContain('AI-Powered Workout Player');
  });
});

// ─── renderMetaTagsHtml ───────────────────────────────────────────────────────

describe('renderMetaTagsHtml', () => {
  it('renders all required tags for a page with JSON-LD', () => {
    const meta = getMetaForRoute('/exercise/push_up', ORIGIN)!;
    const html = renderMetaTagsHtml(meta);

    expect(html).toContain('<title>');
    expect(html).toContain('name="description"');
    expect(html).toContain('rel="canonical"');
    expect(html).toContain('og:title');
    expect(html).toContain('og:description');
    expect(html).toContain('og:url');
    expect(html).toContain('og:type');
    expect(html).toContain('og:image');
    expect(html).toContain('og:site_name');
    expect(html).toContain('twitter:card');
    expect(html).toContain('twitter:title');
    expect(html).toContain('twitter:image');
    expect(html).toContain('application/ld+json');
  });

  it('escapes special characters in title', () => {
    const html = renderMetaTagsHtml({
      title: 'Test & <script>',
      description: 'A "test" description',
      canonical: 'https://example.com/',
      ogType: 'website',
    });
    expect(html).toContain('&amp;');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('&quot;test&quot;');
  });

  it('omits og:image and twitter:image when not set', () => {
    const html = renderMetaTagsHtml({
      title: 'No Image',
      description: 'Page without image',
      canonical: 'https://example.com/',
      ogType: 'website',
    });
    expect(html).not.toContain('og:image');
    expect(html).not.toContain('twitter:image');
  });

  it('returns meta for /mcp-guide', () => {
    const meta = getMetaForRoute('/mcp-guide', 'https://promptfit.coach', 'en');
    expect(meta).not.toBeNull();
    expect(meta!.canonical).toBe('https://promptfit.coach/mcp-guide');
    expect(meta!.title).toContain('MCP Guide');
  });
});
