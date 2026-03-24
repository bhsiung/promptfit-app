import { describe, it, expect } from 'vitest';
import { validateFeedback, type FeedbackPayload } from './feedback';

describe('validateFeedback', () => {
  it('accepts valid feedback with all fields', () => {
    const payload: FeedbackPayload = {
      category: 'bug',
      message: 'The timer freezes when switching exercises quickly',
      context: 'WorkoutPlayer, step 3 of 5',
      source: 'site',
    };
    const result = validateFeedback(payload);
    expect(result.valid).toBe(true);
    expect(result.errors).toBeUndefined();
  });

  it('accepts valid feedback without optional context', () => {
    const payload: FeedbackPayload = {
      category: 'feature',
      message: 'Would love a dark mode option for night workouts',
      source: 'gpt',
    };
    const result = validateFeedback(payload);
    expect(result.valid).toBe(true);
  });

  it('rejects missing category', () => {
    const payload = {
      message: 'Some feedback message here',
      source: 'site',
    } as FeedbackPayload;
    const result = validateFeedback(payload);
    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({ field: 'category' })
    );
  });

  it('rejects invalid category', () => {
    const payload = {
      category: 'other' as any,
      message: 'Some feedback message here',
      source: 'site',
    };
    const result = validateFeedback(payload);
    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({ field: 'category' })
    );
  });

  it('rejects missing message', () => {
    const payload = {
      category: 'ux',
      source: 'site',
    } as FeedbackPayload;
    const result = validateFeedback(payload);
    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({ field: 'message' })
    );
  });

  it('rejects message shorter than 10 characters', () => {
    const payload: FeedbackPayload = {
      category: 'bug',
      message: 'too short',
      source: 'site',
    };
    const result = validateFeedback(payload);
    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({ field: 'message', message: expect.stringContaining('10') })
    );
  });

  it('accepts message exactly 10 characters', () => {
    const payload: FeedbackPayload = {
      category: 'bug',
      message: '1234567890',
      source: 'site',
    };
    const result = validateFeedback(payload);
    expect(result.valid).toBe(true);
  });

  it('rejects missing source', () => {
    const payload = {
      category: 'feature',
      message: 'A valid message with enough length',
    } as FeedbackPayload;
    const result = validateFeedback(payload);
    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({ field: 'source' })
    );
  });

  it('rejects invalid source', () => {
    const payload = {
      category: 'feature',
      message: 'A valid message with enough length',
      source: 'email' as any,
    };
    const result = validateFeedback(payload);
    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(
      expect.objectContaining({ field: 'source' })
    );
  });

  it('collects multiple errors at once', () => {
    const payload = {} as FeedbackPayload;
    const result = validateFeedback(payload);
    expect(result.valid).toBe(false);
    expect(result.errors!.length).toBeGreaterThanOrEqual(3);
  });
});
