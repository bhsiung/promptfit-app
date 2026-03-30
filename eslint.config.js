/**
 * ESLint flat config — custom i18n enforcement
 *
 * Custom rule: promptfit/no-untranslated-text
 * Detects hardcoded text in JSX and requires useTranslation() + t() instead.
 */
import tsParser from '@typescript-eslint/parser';
import promptfitPlugin from './eslint-rules/index.js';

export default [
  {
    files: ['client/src/**/*.{ts,tsx}'],
    ignores: [
      'client/src/components/ui/**',             // Radix UI components
      'client/src/pages/**Proto.tsx',            // Proto pages (design artifacts)
      'client/src/pages/ComponentShowcase.tsx',  // Design showcase page
      'client/src/pages/ChineseFontProto.tsx',   // Proto pages
      'client/src/pages/Showcase.tsx',           // Showcase pages
    ],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 2024,
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
      },
      globals: {
        window: 'readonly',
        document: 'readonly',
        navigator: 'readonly',
        localStorage: 'readonly',
        console: 'readonly',
      },
    },
    plugins: { promptfit: promptfitPlugin },
    rules: {
      'promptfit/no-untranslated-text': 'error',
    },
  },
];
