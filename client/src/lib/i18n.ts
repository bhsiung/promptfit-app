/**
 * i18n.ts — Internationalization config for PromptFit
 *
 * Supported languages: English (default), 繁體中文 (zh-TW), 簡體中文 (zh-CN), 日本語 (ja)
 * Language detection: URL prefix (/zh-TW/, /zh-CN/, /ja/) + Accept-Language header
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// ─── Import all translation files ──────────────────────────────────────────────

// English
import enCommon from '../locales/en/common.json';
import enHome from '../locales/en/home.json';
import enTrain from '../locales/en/train.json';
import enLibrary from '../locales/en/library.json';
import enPrograms from '../locales/en/programs.json';
import enExercises from '../locales/en/exercises.json';
import enAbout from '../locales/en/about.json';
import enPrivacy from '../locales/en/privacy.json';
import enTerms from '../locales/en/terms.json';
import enAuth from '../locales/en/auth.json';

// 繁體中文
import zhTWCommon from '../locales/zh-TW/common.json';
import zhTWHome from '../locales/zh-TW/home.json';
import zhTWTrain from '../locales/zh-TW/train.json';
import zhTWLibrary from '../locales/zh-TW/library.json';
import zhTWPrograms from '../locales/zh-TW/programs.json';
import zhTWExercises from '../locales/zh-TW/exercises.json';
import zhTWAbout from '../locales/zh-TW/about.json';
import zhTWPrivacy from '../locales/zh-TW/privacy.json';
import zhTWTerms from '../locales/zh-TW/terms.json';
import zhTWAuth from '../locales/zh-TW/auth.json';

// 簡體中文
import zhCNCommon from '../locales/zh-CN/common.json';
import zhCNHome from '../locales/zh-CN/home.json';
import zhCNTrain from '../locales/zh-CN/train.json';
import zhCNLibrary from '../locales/zh-CN/library.json';
import zhCNPrograms from '../locales/zh-CN/programs.json';
import zhCNExercises from '../locales/zh-CN/exercises.json';
import zhCNAbout from '../locales/zh-CN/about.json';
import zhCNPrivacy from '../locales/zh-CN/privacy.json';
import zhCNTerms from '../locales/zh-CN/terms.json';
import zhCNAuth from '../locales/zh-CN/auth.json';

// 日本語
import jaCommon from '../locales/ja/common.json';
import jaHome from '../locales/ja/home.json';
import jaTrain from '../locales/ja/train.json';
import jaLibrary from '../locales/ja/library.json';
import jaPrograms from '../locales/ja/programs.json';
import jaExercises from '../locales/ja/exercises.json';
import jaAbout from '../locales/ja/about.json';
import jaPrivacy from '../locales/ja/privacy.json';
import jaTerms from '../locales/ja/terms.json';
import jaAuth from '../locales/ja/auth.json';

// ─── Types ──────────────────────────────────────────────────────────────────────

export const SUPPORTED_LANGUAGES = ['en', 'zh-TW', 'zh-CN', 'ja'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

// ─── Utility functions ──────────────────────────────────────────────────────────

export function isSupportedLanguage(lang: string): lang is SupportedLanguage {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(lang);
}

/**
 * Extract language from URL pathname.
 * /zh-TW/library → { lang: 'zh-TW', strippedPath: '/library' }
 * /ja → { lang: 'ja', strippedPath: '/' }
 * /library → { lang: 'en', strippedPath: '/library' }
 */
export function extractLangFromPath(pathname: string): { lang: SupportedLanguage; strippedPath: string } {
  const match = pathname.match(/^\/(zh-TW|zh-CN|ja)(\/.*)?$/);
  if (match && isSupportedLanguage(match[1])) {
    return { lang: match[1] as SupportedLanguage, strippedPath: match[2] || '/' };
  }
  return { lang: 'en', strippedPath: pathname };
}

/**
 * Detect language from Accept-Language header.
 * Returns best matching SupportedLanguage, defaulting to 'en'.
 */
export function detectLangFromHeader(acceptLanguage: string | null): SupportedLanguage {
  if (!acceptLanguage) return 'en';
  const parts = acceptLanguage.split(',').map(p => p.split(';')[0].trim().toLowerCase());
  for (const part of parts) {
    if (part.startsWith('zh-tw') || part === 'zh-hant') return 'zh-TW';
    if (part.startsWith('zh-cn') || part === 'zh-hans' || part === 'zh') return 'zh-CN';
    if (part.startsWith('ja')) return 'ja';
    if (part.startsWith('en')) return 'en';
  }
  return 'en';
}

// ─── Resources ──────────────────────────────────────────────────────────────────

const resources = {
  en: {
    common: enCommon,
    home: enHome,
    train: enTrain,
    library: enLibrary,
    programs: enPrograms,
    exercises: enExercises,
    about: enAbout,
    privacy: enPrivacy,
    terms: enTerms,
    auth: enAuth,
  },
  'zh-TW': {
    common: zhTWCommon,
    home: zhTWHome,
    train: zhTWTrain,
    library: zhTWLibrary,
    programs: zhTWPrograms,
    exercises: zhTWExercises,
    about: zhTWAbout,
    privacy: zhTWPrivacy,
    terms: zhTWTerms,
    auth: zhTWAuth,
  },
  'zh-CN': {
    common: zhCNCommon,
    home: zhCNHome,
    train: zhCNTrain,
    library: zhCNLibrary,
    programs: zhCNPrograms,
    exercises: zhCNExercises,
    about: zhCNAbout,
    privacy: zhCNPrivacy,
    terms: zhCNTerms,
    auth: zhCNAuth,
  },
  ja: {
    common: jaCommon,
    home: jaHome,
    train: jaTrain,
    library: jaLibrary,
    programs: jaPrograms,
    exercises: jaExercises,
    about: jaAbout,
    privacy: jaPrivacy,
    terms: jaTerms,
    auth: jaAuth,
  },
};

// ─── Factory ────────────────────────────────────────────────────────────────────

/**
 * Create a fresh i18n instance. Call per-request in SSR, once on client.
 * Each instance is independent — avoids cross-request state leaks in Workers.
 */
export function createI18nInstance(lang: SupportedLanguage = 'en') {
  const instance = i18n.createInstance();
  instance.use(initReactI18next).init({
    lng: lang,
    fallbackLng: 'en',
    defaultNS: 'common',
    ns: ['common', 'home', 'train', 'library', 'programs', 'exercises', 'about', 'privacy', 'terms', 'auth'],
    resources,
    interpolation: { escapeValue: false },
    react: { useSuspense: false }, // Important for SSR
  });
  return instance;
}

/**
 * Build a localized path. English paths have no prefix; others get /{lang}/ prefix.
 */
export function localePath(lang: SupportedLanguage, path: string): string {
  if (lang === 'en') return path;
  return `/${lang}${path}`;
}
