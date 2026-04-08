/**
 * Feedback — Shared validation for the feedback collection system
 *
 * Used by both the client-side form and the worker API endpoint.
 */

export const FEEDBACK_CATEGORIES = ['bug', 'feature', 'ux'] as const;
export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number];

export const FEEDBACK_SOURCES = ['gpt', 'site', 'perplexity'] as const;
export type FeedbackSource = (typeof FEEDBACK_SOURCES)[number];

export const MESSAGE_MIN_LENGTH = 10;

export interface FeedbackPayload {
  category: FeedbackCategory;
  message: string;
  context?: string;
  source: FeedbackSource;
}

export interface ValidationError {
  field: string;
  message: string;
}

export type ValidationResult =
  | { valid: true; errors?: undefined }
  | { valid: false; errors: ValidationError[] };

export function validateFeedback(payload: unknown): ValidationResult {
  const errors: ValidationError[] = [];
  const data = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;

  // category
  if (!data.category) {
    errors.push({ field: 'category', message: 'category is required' });
  } else if (!(FEEDBACK_CATEGORIES as readonly string[]).includes(data.category as string)) {
    errors.push({
      field: 'category',
      message: `category must be one of: ${FEEDBACK_CATEGORIES.join(', ')}`,
    });
  }

  // message
  if (!data.message || typeof data.message !== 'string') {
    errors.push({ field: 'message', message: 'message is required' });
  } else if (data.message.length < MESSAGE_MIN_LENGTH) {
    errors.push({
      field: 'message',
      message: `message must be at least ${MESSAGE_MIN_LENGTH} characters`,
    });
  }

  // source
  if (!data.source) {
    errors.push({ field: 'source', message: 'source is required' });
  } else if (!(FEEDBACK_SOURCES as readonly string[]).includes(data.source as string)) {
    errors.push({
      field: 'source',
      message: `source must be one of: ${FEEDBACK_SOURCES.join(', ')}`,
    });
  }

  if (errors.length > 0) return { valid: false, errors };
  return { valid: true };
}
