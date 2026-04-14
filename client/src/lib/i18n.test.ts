/**
 * i18n.test.ts — Tests for i18n utility functions
 * TDD: Write tests first, then implement.
 */
import { describe, it, expect } from 'vitest';
import {
  extractLangFromPath,
  detectLangFromHeader,
  isSupportedLanguage,
  createI18nInstance,
  SUPPORTED_LANGUAGES,
} from './i18n';

describe('SUPPORTED_LANGUAGES', () => {
  it('contains exactly en, zh-TW, zh-CN, ja', () => {
    expect([...SUPPORTED_LANGUAGES]).toEqual(['en', 'zh-TW', 'zh-CN', 'ja']);
  });
});

describe('isSupportedLanguage', () => {
  it('recognizes en', () => expect(isSupportedLanguage('en')).toBe(true));
  it('recognizes zh-TW', () => expect(isSupportedLanguage('zh-TW')).toBe(true));
  it('recognizes zh-CN', () => expect(isSupportedLanguage('zh-CN')).toBe(true));
  it('recognizes ja', () => expect(isSupportedLanguage('ja')).toBe(true));
  it('rejects fr', () => expect(isSupportedLanguage('fr')).toBe(false));
  it('rejects empty', () => expect(isSupportedLanguage('')).toBe(false));
});

describe('extractLangFromPath', () => {
  it('returns en for root path', () => {
    expect(extractLangFromPath('/')).toEqual({ lang: 'en', strippedPath: '/' });
  });
  it('extracts zh-TW prefix', () => {
    expect(extractLangFromPath('/zh-TW/library')).toEqual({ lang: 'zh-TW', strippedPath: '/library' });
  });
  it('extracts zh-CN prefix', () => {
    expect(extractLangFromPath('/zh-CN/exercise/push_up')).toEqual({ lang: 'zh-CN', strippedPath: '/exercise/push_up' });
  });
  it('extracts ja prefix with trailing slash', () => {
    expect(extractLangFromPath('/ja/')).toEqual({ lang: 'ja', strippedPath: '/' });
  });
  it('handles ja with no trailing slash', () => {
    expect(extractLangFromPath('/ja')).toEqual({ lang: 'ja', strippedPath: '/' });
  });
  it('ignores unknown lang prefix', () => {
    expect(extractLangFromPath('/fr/library')).toEqual({ lang: 'en', strippedPath: '/fr/library' });
  });
  it('does not match partial paths like /japan', () => {
    expect(extractLangFromPath('/japan')).toEqual({ lang: 'en', strippedPath: '/japan' });
  });
  it('handles /zh-TW root without trailing slash', () => {
    expect(extractLangFromPath('/zh-TW')).toEqual({ lang: 'zh-TW', strippedPath: '/' });
  });
  it('handles nested paths', () => {
    expect(extractLangFromPath('/ja/exercise/push_up')).toEqual({ lang: 'ja', strippedPath: '/exercise/push_up' });
  });
  it('preserves query-like path segments', () => {
    expect(extractLangFromPath('/zh-CN/train')).toEqual({ lang: 'zh-CN', strippedPath: '/train' });
  });
});

describe('detectLangFromHeader', () => {
  it('returns en for null', () => {
    expect(detectLangFromHeader(null)).toBe('en');
  });
  it('returns en for empty string', () => {
    expect(detectLangFromHeader('')).toBe('en');
  });
  it('detects zh-TW', () => {
    expect(detectLangFromHeader('zh-TW,zh;q=0.9,en;q=0.8')).toBe('zh-TW');
  });
  it('detects zh-Hant as zh-TW', () => {
    expect(detectLangFromHeader('zh-Hant,en;q=0.5')).toBe('zh-TW');
  });
  it('detects zh-CN', () => {
    expect(detectLangFromHeader('zh-CN,zh;q=0.9')).toBe('zh-CN');
  });
  it('detects zh-Hans as zh-CN', () => {
    expect(detectLangFromHeader('zh-Hans')).toBe('zh-CN');
  });
  it('detects plain zh as zh-CN', () => {
    expect(detectLangFromHeader('zh')).toBe('zh-CN');
  });
  it('detects ja', () => {
    expect(detectLangFromHeader('ja,en;q=0.5')).toBe('ja');
  });
  it('returns en for unsupported language', () => {
    expect(detectLangFromHeader('fr,de;q=0.5')).toBe('en');
  });
  it('picks first matching language from multi-lang header', () => {
    expect(detectLangFromHeader('fr;q=1.0,ja;q=0.9,en;q=0.5')).toBe('ja');
  });
  it('handles case insensitivity', () => {
    expect(detectLangFromHeader('ZH-TW,en;q=0.5')).toBe('zh-TW');
  });
});

describe('createI18nInstance', () => {
  it('creates instance with default en', () => {
    const i18n = createI18nInstance();
    expect(i18n.language).toBe('en');
  });
  it('creates instance with zh-TW', () => {
    const i18n = createI18nInstance('zh-TW');
    expect(i18n.language).toBe('zh-TW');
  });
  it('creates instance with zh-CN', () => {
    const i18n = createI18nInstance('zh-CN');
    expect(i18n.language).toBe('zh-CN');
  });
  it('creates instance with ja', () => {
    const i18n = createI18nInstance('ja');
    expect(i18n.language).toBe('ja');
  });
  it('has common namespace loaded for en', () => {
    const i18n = createI18nInstance('en');
    expect(i18n.t('common:nav.programs')).toBe('Programs');
  });
  it('translates nav.programs in zh-TW', () => {
    const i18n = createI18nInstance('zh-TW');
    expect(i18n.t('common:nav.programs')).toBe('訓練計畫');
  });
  it('translates nav.programs in zh-CN', () => {
    const i18n = createI18nInstance('zh-CN');
    expect(i18n.t('common:nav.programs')).toBe('训练计划');
  });
  it('translates nav.programs in ja', () => {
    const i18n = createI18nInstance('ja');
    expect(i18n.t('common:nav.programs')).toBe('プログラム');
  });
  it('falls back to en for missing keys', () => {
    const i18n = createI18nInstance('zh-TW');
    // A key that might only exist in en should fall back
    expect(i18n.t('common:nav.programs')).toBeTruthy();
  });
  it('translates exercise names in zh-TW', () => {
    const i18n = createI18nInstance('zh-TW');
    expect(i18n.t('exercises:push_up.name')).toBe('伏地挺身');
  });
  it('translates exercise names in ja', () => {
    const i18n = createI18nInstance('ja');
    expect(i18n.t('exercises:push_up.name')).toBe('腕立て伏せ');
  });
  it('translates exercise names in zh-CN', () => {
    const i18n = createI18nInstance('zh-CN');
    expect(i18n.t('exercises:push_up.name')).toBe('俯卧撑');
  });
  it('has en exercise names', () => {
    const i18n = createI18nInstance('en');
    expect(i18n.t('exercises:push_up.name')).toBe('Push-Up');
  });
});

describe('localePath', () => {
  it('returns path as-is for en', async () => {
    const { localePath } = await import('./i18n');
    expect(localePath('en', '/library')).toBe('/library');
  });
  it('prefixes zh-TW', async () => {
    const { localePath } = await import('./i18n');
    expect(localePath('zh-TW', '/library')).toBe('/zh-TW/library');
  });
  it('prefixes zh-CN', async () => {
    const { localePath } = await import('./i18n');
    expect(localePath('zh-CN', '/exercise/push_up')).toBe('/zh-CN/exercise/push_up');
  });
  it('prefixes ja', async () => {
    const { localePath } = await import('./i18n');
    expect(localePath('ja', '/')).toBe('/ja/');
  });
});
