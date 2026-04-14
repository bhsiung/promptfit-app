import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const LOCALES_DIR = path.resolve(__dirname, '../locales');
const LANGUAGES = ['en', 'zh-TW', 'zh-CN', 'ja'];
const NAMESPACES = ['common', 'home', 'train', 'library', 'programs', 'exercises', 'detail', 'about', 'privacy', 'terms', 'auth'];

/** Recursively extract all leaf key paths from a nested object */
function getKeyPaths(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      return getKeyPaths(value as Record<string, unknown>, fullKey);
    }
    return [fullKey];
  });
}

describe('Translation key completeness', () => {
  for (const ns of NAMESPACES) {
    describe(`namespace: ${ns}`, () => {
      // Load en as the reference
      const enPath = path.join(LOCALES_DIR, 'en', `${ns}.json`);
      if (!fs.existsSync(enPath)) return; // skip if namespace doesn't exist

      const enData = JSON.parse(fs.readFileSync(enPath, 'utf8'));
      const enKeys = getKeyPaths(enData).sort();

      for (const lang of LANGUAGES.filter(l => l !== 'en')) {
        it(`${lang} has all keys from en`, () => {
          const langPath = path.join(LOCALES_DIR, lang, `${ns}.json`);
          expect(fs.existsSync(langPath), `${lang}/${ns}.json should exist`).toBe(true);

          const langData = JSON.parse(fs.readFileSync(langPath, 'utf8'));
          const langKeys = getKeyPaths(langData).sort();

          const missingInLang = enKeys.filter(k => !langKeys.includes(k));
          const extraInLang = langKeys.filter(k => !enKeys.includes(k));

          expect(missingInLang, `${lang}/${ns}.json is missing keys`).toEqual([]);
          expect(extraInLang, `${lang}/${ns}.json has extra keys not in en`).toEqual([]);
        });
      }
    });
  }
});
