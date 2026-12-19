/**
 * meta.ts — Route-level SEO metadata for SSR
 *
 * Pure functions, no React. Importable by both entry-server and worker.
 * Supports i18n via createI18nInstance for translated meta tags.
 */

import { EXERCISE_MAP, EXERCISES } from './exercises';
import { getExerciseHeroImage } from './heroImages';
import { FAQS } from './faqData';
import { createI18nInstance, type SupportedLanguage } from './i18n';

export interface PageMeta {
  title: string;
  description: string;
  canonical: string;
  ogImage?: string;
  ogType: 'website' | 'article';
  jsonLd?: object | object[];
}

const SITE_NAME = 'PromptFit';
const SITE_DESCRIPTION = 'Your free AI personal trainer — tell your coach your goals, equipment, and schedule. Get structured workouts with animated demos, voice cues, and real progression. No app, no account.';

/**
 * Get a translation function for a given language and namespace.
 * Creates a lightweight i18n instance — no React dependency.
 */
function getT(lang: SupportedLanguage, ns: string) {
  const i18n = createI18nInstance(lang);
  return (key: string, options?: Record<string, unknown>) => i18n.t(`${ns}:${key}`, options as any) as string;
}

/** Returns null for non-SSR routes (Player, Proto, Compile). */
export function getMetaForRoute(pathname: string, origin: string, lang: SupportedLanguage = 'en'): PageMeta | null {
  // Non-SSR routes
  if (
    pathname.startsWith('/train') ||
    pathname.startsWith('/play') ||
    pathname.startsWith('/workout') ||
    pathname.startsWith('/compile') ||
    pathname.startsWith('/proto')
  ) {
    return null;
  }

  if (pathname === '/') return homeMeta(origin, lang);
  if (pathname === '/library') return libraryMeta(origin, lang);
  if (pathname === '/programs') return programsMeta(origin, lang);
  if (pathname === '/about') return aboutMeta(origin, lang);
  if (pathname === '/privacy') return privacyMeta(origin, lang);
  if (pathname === '/terms') return termsMeta(origin, lang);
  if (pathname === '/mcp-guide') return mcpGuideMeta(origin, lang);

  // Exercise detail: /exercise/:id
  const exerciseMatch = pathname.match(/^\/exercise\/([^/]+)$/);
  if (exerciseMatch) {
    return exerciseMeta(exerciseMatch[1], origin, lang);
  }

  return null;
}

// ─── Route meta builders ──────────────────────────────────────────────────────

function homeMeta(origin: string, lang: SupportedLanguage): PageMeta {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map(faq => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  };

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: origin,
    logo: `${origin}/social-card.png`,
    description: SITE_DESCRIPTION,
  };

  const webAppJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'PromptFit',
    url: origin,
    applicationCategory: 'HealthApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };

  const t = getT(lang, 'home');
  const title = lang === 'en'
    ? `${SITE_NAME} — AI-Powered Workout Player`
    : `${SITE_NAME} — ${t('hero.tagline')}`;
  const description = t('hero.description');

  return {
    title,
    description,
    canonical: `${origin}/`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
    jsonLd: [orgJsonLd, faqJsonLd, webAppJsonLd],
  };
}

function libraryMeta(origin: string, lang: SupportedLanguage): PageMeta {
  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Exercise Library',
    numberOfItems: EXERCISES.length,
    itemListElement: EXERCISES.map((e, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: e.name,
      url: `${origin}/exercise/${e.exercise_id}`,
    })),
  };

  const tLib = getT(lang, 'library');

  return {
    title: `${tLib('hero.title', { defaultValue: 'Exercise Library' })} — ${SITE_NAME}`,
    description: `Browse ${EXERCISE_MAP.size} exercises with animated demos, muscle targets, and equipment info. Filter by push, pull, lower, core, or conditioning.`,
    canonical: `${origin}/library`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
    jsonLd: itemListJsonLd,
  };
}

function exerciseMeta(exerciseId: string, origin: string, lang: SupportedLanguage): PageMeta | null {
  const exercise = EXERCISE_MAP.get(exerciseId);
  if (!exercise) return null;

  const heroImage = getExerciseHeroImage(exerciseId);
  const ogImage = heroImage.startsWith('/') ? `${origin}${heroImage}` : heroImage;

  const tEx = getT(lang, 'exercises');
  const name = tEx(`${exerciseId}.name`, { defaultValue: exercise.name });
  const description = tEx(`${exerciseId}.description`, { defaultValue: exercise.description });

  const steps = [
    { '@type': 'HowToStep', position: 1, text: description },
    ...exercise.pro_tips.map((tip, i) => ({
      '@type': 'HowToStep', position: i + 2, text: tip,
    })),
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name,
    description,
    image: ogImage,
    step: steps,
    tool: exercise.equipment.map(eq => ({ '@type': 'HowToTool', name: eq })),
  };

  const richDesc = `Learn the ${name} — targets ${exercise.primary_muscles.join(', ')}. ${description} Equipment: ${exercise.equipment.join(', ')}.`;

  return {
    title: `${name} — ${SITE_NAME} Exercise Guide`,
    description: richDesc.length > 160 ? richDesc.slice(0, 157) + '...' : richDesc,
    canonical: `${origin}/exercise/${exerciseId}`,
    ogImage,
    ogType: 'article',
    jsonLd,
  };
}

function programsMeta(origin: string, lang: SupportedLanguage): PageMeta {
  const tProg = getT(lang, 'programs');
  return {
    title: `${tProg('hero.title', { defaultValue: 'Workout Programs' })} — ${SITE_NAME}`,
    description: tProg('hero.description', { defaultValue: 'Ready-to-go workout programs organized by goal — quick bodyweight, core, lower body, upper body, cardio, and mobility. No app, no account, just start.' }),
    canonical: `${origin}/programs`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
  };
}

function aboutMeta(origin: string, lang: SupportedLanguage): PageMeta {
  const tAbout = getT(lang, 'about');
  return {
    title: `${tAbout('heading', { defaultValue: 'About' })} — ${SITE_NAME}`,
    description: tAbout('content', { defaultValue: 'Learn how PromptFit turns ChatGPT conversations into guided workouts with animated demos and voice cues.' }),
    canonical: `${origin}/about`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
  };
}

function privacyMeta(origin: string, lang: SupportedLanguage): PageMeta {
  const tPrivacy = getT(lang, 'privacy');
  return {
    title: `${tPrivacy('heading', { defaultValue: 'Privacy Policy' })} — ${SITE_NAME}`,
    description: tPrivacy('overviewP1', { defaultValue: 'PromptFit privacy policy — what data we collect, how we use it, and your rights.' }),
    canonical: `${origin}/privacy`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
  };
}

function termsMeta(origin: string, lang: SupportedLanguage): PageMeta {
  const tTerms = getT(lang, 'terms');
  return {
    title: `${tTerms('heading', { defaultValue: 'Terms of Service' })} — ${SITE_NAME}`,
    description: tTerms('acceptanceDesc', { defaultValue: 'PromptFit terms of service — usage rules and legal information.' }),
    canonical: `${origin}/terms`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
  };
}

function mcpGuideMeta(origin: string, _lang: SupportedLanguage): PageMeta {
  return {
    title: `MCP Guide — ${SITE_NAME}`,
    description: 'Connect any AI agent to PromptFit via Model Context Protocol (MCP) at https://promptfit.coach/mcp to generate interactive guided workouts.',
    canonical: `${origin}/mcp-guide`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
  };
}
