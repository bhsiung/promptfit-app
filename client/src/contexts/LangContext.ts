/**
 * LangContext — React context for current language
 *
 * Both SSR and client entry wrap the app with LangContext.Provider.
 * Components use useLang() to get the current language and
 * useLocalePath() to build locale-aware links.
 */

import { createContext, useContext } from 'react';
import type { SupportedLanguage } from '@/lib/i18n';
import { localePath } from '@/lib/i18n';

export const LangContext = createContext<SupportedLanguage>('en');

/** Get the current language from context */
export const useLang = () => useContext(LangContext);

/** Returns a function that prefixes paths with the current language */
export function useLocalePath() {
  const lang = useLang();
  return (path: string) => localePath(lang, path);
}
