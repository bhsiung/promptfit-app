/**
 * ESLint rule: no-untranslated-text
 *
 * Disallows hardcoded text in JSX without using i18n translation.
 * Detects text nodes like <button>Submit</button> and requires t('key:submit') instead.
 */

export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow untranslated text in JSX — use useTranslation() instead',
      category: 'i18n',
      recommended: true,
    },
    fixable: null,
    schema: [],
  },

  create(context) {
    const sourceCode = context.sourceCode;
    const filename = context.filename;

    // Skip ui components and proto pages
    if (filename.includes('/components/ui/') || filename.includes('Proto.tsx')) {
      return {};
    }

    // Helper: check if text is likely user-facing (not just symbols/numbers/technical)
    function isLikelyUserText(text) {
      const trimmed = text.trim();

      // Empty or whitespace
      if (!trimmed) return false;

      // Just punctuation/symbols/numbers (using character code ranges)
      // Skip if it matches: spaces, digits, common punctuation, common symbols
      const onlySymbols = /^[\s\d\-–—()[\]{}\\.,:;'"!?@#$%^&*+=<>|/~`]*$/.test(trimmed);
      if (onlySymbols) return false;

      // Skip file names with extensions (*.json, *.xml, etc.)
      if (/\.\w{2,5}$/.test(trimmed)) return false;

      // Skip API paths and HTTP methods
      if (/^(\/[a-zA-Z\-_]*|https?:|POST|GET|PUT|DELETE|PATCH|HEAD|OPTIONS)/.test(trimmed)) {
        return false;
      }

      // Skip CSS values and technical keywords
      if (/^(rgba?|hsla?|var\(|#[0-9a-fA-F]{3,6}|\d+px|\d+em|\d+rem)/.test(trimmed)) {
        return false;
      }

      // Skip single camelCase words or technical identifiers
      // But allow multi-word phrases like "Welcome to PromptFit"
      if (/^[a-z][a-zA-Z0-9]*$/.test(trimmed)) return false;
      if (/^[A-Z][a-z]+$/.test(trimmed)) return false;  // Single words like "Close", "Navigation"
      if (/^[a-z_]+_[a-z_]+$/.test(trimmed)) return false;  // snake_case

      // Must have at least one letter or CJK character
      return /[a-zA-Z\u4E00-\u9FFF\u3040-\u309F\u3400-\u4DBF]/.test(trimmed);
    }

    return {
      // Check JSX text content
      JSXText(node) {
        if (!isLikelyUserText(node.value)) return;

        const parent = node.parent;
        if (!parent || parent.type !== 'JSXElement') return;

        const text = node.value.trim();
        context.report({
          node,
          message: `Hardcoded text "${text.slice(0, 50)}${text.length > 50 ? '...' : ''}" must be translated. Use t('namespace:key') from useTranslation() instead.`,
        });
      },

      // Check JSXExpressionContainer for obvious string literals
      JSXExpressionContainer(node) {
        const expr = node.expression;

        // Skip if it's a call expression (likely t() or other function)
        if (expr.type === 'CallExpression') return;

        // Check for string literals that should be translated
        if (expr.type === 'Literal' && typeof expr.value === 'string') {
          if (!isLikelyUserText(expr.value)) return;

          const value = expr.value.trim();

          // Skip technical strings (URLs, IDs, hex colors, CSS)
          if (/^(#|https?:\/\/|\/|data:|\.|\d+px|rgba?|hsla?|var\()/.test(value)) {
            return;
          }

          context.report({
            node,
            message: `Hardcoded string "${value.slice(0, 50)}${value.length > 50 ? '...' : ''}" should use translation. Use t('namespace:key') instead.`,
          });
        }
      },

      // Check aria-label attributes for hardcoded text
      // Note: we are less strict with aria-label as many are technical/ui-only
      JSXAttribute(node) {
        if (node.name.name !== 'aria-label' || !node.value) return;

        const value = node.value;
        if (value.type === 'Literal' && typeof value.value === 'string') {
          const text = value.value.trim();

          // Only report multi-word aria-labels (these are likely user-facing descriptions)
          // Skip single-word aria-labels as they're often technical (Close, Menu, etc.)
          if (text.split(' ').length <= 1) return;
          if (!isLikelyUserText(value.value)) return;

          context.report({
            node,
            message: `Hardcoded aria-label "${text.slice(0, 50)}" should use translation. Wrap in t() instead.`,
          });
        }
      },
    };
  },
};
