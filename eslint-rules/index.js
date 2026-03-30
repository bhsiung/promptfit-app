/**
 * Custom ESLint plugin — PromptFit i18n enforcement
 */
import noUntranslatedText from './no-untranslated-text.js';

export default {
  rules: {
    'no-untranslated-text': noUntranslatedText,
  },
};
