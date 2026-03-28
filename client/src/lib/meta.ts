/**
 * meta.ts — Route-level SEO metadata for SSR
 *
 * Pure functions, no React. Importable by both entry-server and worker.
 */

import { EXERCISE_MAP, EXERCISES } from './exercises';
import { getExerciseHeroImage } from './heroImages';
import { FAQS } from './faqData';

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

/** Returns null for non-SSR routes (Player, Proto, Compile). */
export function getMetaForRoute(pathname: string, origin: string): PageMeta | null {
  // Non-SSR routes
  if (
    pathname.startsWith('/play') ||
    pathname.startsWith('/workout') ||
    pathname.startsWith('/compile') ||
    pathname.startsWith('/proto')
  ) {
    return null;
  }

  if (pathname === '/') return homeMeta(origin);
  if (pathname === '/library') return libraryMeta(origin);
  if (pathname === '/programs') return programsMeta(origin);
  if (pathname === '/about') return aboutMeta(origin);
  if (pathname === '/privacy') return privacyMeta(origin);
  if (pathname === '/terms') return termsMeta(origin);

  // Exercise detail: /exercise/:id
  const exerciseMatch = pathname.match(/^\/exercise\/([^/]+)$/);
  if (exerciseMatch) {
    return exerciseMeta(exerciseMatch[1], origin);
  }

  return null;
}

// ─── Route meta builders ──────────────────────────────────────────────────────

function homeMeta(origin: string): PageMeta {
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

  return {
    title: `${SITE_NAME} — Your Free AI Personal Trainer`,
    description: SITE_DESCRIPTION,
    canonical: `${origin}/`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
    jsonLd: [orgJsonLd, faqJsonLd, webAppJsonLd],
  };
}

function libraryMeta(origin: string): PageMeta {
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

  return {
    title: `Exercise Library — ${SITE_NAME}`,
    description: `Browse ${EXERCISE_MAP.size} exercises with animated demos, muscle targets, and equipment info. Filter by push, pull, lower, core, or conditioning.`,
    canonical: `${origin}/library`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
    jsonLd: itemListJsonLd,
  };
}

function exerciseMeta(exerciseId: string, origin: string): PageMeta | null {
  const exercise = EXERCISE_MAP.get(exerciseId);
  if (!exercise) return null;

  const heroImage = getExerciseHeroImage(exerciseId);
  const ogImage = heroImage.startsWith('/') ? `${origin}${heroImage}` : heroImage;

  const steps = [
    { '@type': 'HowToStep', position: 1, text: exercise.description },
    ...exercise.pro_tips.map((tip, i) => ({
      '@type': 'HowToStep', position: i + 2, text: tip,
    })),
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: exercise.name,
    description: exercise.description,
    image: ogImage,
    step: steps,
    tool: exercise.equipment.map(eq => ({ '@type': 'HowToTool', name: eq })),
  };

  const richDesc = `Learn the ${exercise.name} — targets ${exercise.primary_muscles.join(', ')}. ${exercise.description} Equipment: ${exercise.equipment.join(', ')}.`;

  return {
    title: `${exercise.name} — ${SITE_NAME} Exercise Guide`,
    description: richDesc.length > 160 ? richDesc.slice(0, 157) + '...' : richDesc,
    canonical: `${origin}/exercise/${exerciseId}`,
    ogImage,
    ogType: 'article',
    jsonLd,
  };
}

function programsMeta(origin: string): PageMeta {
  return {
    title: `Workout Programs — ${SITE_NAME}`,
    description: 'Ready-to-go workout programs by goal — bodyweight, core, lower body, upper body, cardio, and more. Coached by AI with animated demos and voice cues. Free, no account needed.',
    canonical: `${origin}/programs`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
  };
}

function aboutMeta(origin: string): PageMeta {
  return {
    title: `About — ${SITE_NAME}`,
    description: 'PromptFit is your free AI personal trainer — get coached workouts with animated demos, voice cues, and real progression. No app, no account.',
    canonical: `${origin}/about`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
  };
}

function privacyMeta(origin: string): PageMeta {
  return {
    title: `Privacy Policy — ${SITE_NAME}`,
    description: 'PromptFit privacy policy — what data we collect, how we use it, and your rights.',
    canonical: `${origin}/privacy`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
  };
}

function termsMeta(origin: string): PageMeta {
  return {
    title: `Terms of Service — ${SITE_NAME}`,
    description: 'PromptFit terms of service — usage rules and legal information.',
    canonical: `${origin}/terms`,
    ogImage: `${origin}/social-card.png`,
    ogType: 'website',
  };
}
