import { describe, it, expect } from 'vitest';
import { PLAN_ID_ALPHABET, PLAN_ID_LENGTH, isValidPlanIdShape } from './planId';

/**
 * Plan IDs are content-addressed: SHA-256 of the canonical plan, rendered in
 * Base62, padded/truncated to exactly 22 chars (worker/planService.ts).
 * Anything that doesn't fit that shape can never have been issued by us — it
 * was fabricated (or mangled) upstream, and no amount of "regenerating" will
 * make it resolve.
 */
describe('plan id constants', () => {
  it('is 22 characters of Base62', () => {
    expect(PLAN_ID_LENGTH).toBe(22);
    expect(PLAN_ID_ALPHABET).toBe(
      '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
    );
    expect(PLAN_ID_ALPHABET).toHaveLength(62);
    expect(new Set(PLAN_ID_ALPHABET).size).toBe(62); // no duplicate symbols
  });
});

describe('isValidPlanIdShape', () => {
  // ── Real IDs, minted by production POST /api/get-plan-id ──────────────────
  it.each([
    'yUdfI9IzupyJ42htpqm5qa', // GPT's exact 8-exercise plan, re-POSTed
    'jeWTYFDsSVN8m5fTmnT7VD', // probe plan
  ])('accepts the real production id %s', (id) => {
    expect(id).toHaveLength(22);
    expect(isValidPlanIdShape(id)).toBe(true);
  });

  it('accepts an all-digit and an all-letter id', () => {
    expect(isValidPlanIdShape('0'.repeat(22))).toBe(true);
    expect(isValidPlanIdShape('a'.repeat(22))).toBe(true);
    expect(isValidPlanIdShape('Z'.repeat(22))).toBe(true);
  });

  it('accepts every character in the Base62 alphabet', () => {
    for (const ch of PLAN_ID_ALPHABET) {
      expect(isValidPlanIdShape(ch.repeat(22)), `char ${ch}`).toBe(true);
    }
  });

  // ── The bug: GPT fabricated an id that was never minted ───────────────────
  it('rejects the fabricated id GPT handed out (20 chars)', () => {
    const fabricated = 'DJ2r4vLkQm8ZpX7HtNc6';
    expect(fabricated).toHaveLength(20);
    expect(isValidPlanIdShape(fabricated)).toBe(false);
  });

  // ── Length ────────────────────────────────────────────────────────────────
  it('rejects 21 and 23 characters', () => {
    expect(isValidPlanIdShape('a'.repeat(21))).toBe(false);
    expect(isValidPlanIdShape('a'.repeat(23))).toBe(false);
  });

  it('rejects the empty string', () => {
    expect(isValidPlanIdShape('')).toBe(false);
  });

  // ── Alphabet ──────────────────────────────────────────────────────────────
  it.each([
    ['hyphen', '-'],
    ['underscore', '_'],
    ['plus', '+'],
    ['slash', '/'],
    ['space', ' '],
    ['dot', '.'],
    ['equals', '='],
    ['newline', '\n'],
    ['accented latin', 'é'],
  ])('rejects a 22-char id containing a %s', (_label, ch) => {
    const id = 'a'.repeat(21) + ch;
    expect(id).toHaveLength(22);
    expect(isValidPlanIdShape(id)).toBe(false);
    // …and at the front, so the check isn't anchored at one end only
    expect(isValidPlanIdShape(ch + 'a'.repeat(21))).toBe(false);
  });

  it('rejects emoji', () => {
    // '🏋' is a surrogate pair — 2 UTF-16 units, so this string is 22 units long
    const id = '🏋' + 'a'.repeat(20);
    expect(id).toHaveLength(22);
    expect(isValidPlanIdShape(id)).toBe(false);
    expect(isValidPlanIdShape('💪'.repeat(11))).toBe(false);
  });

  it('rejects a valid id with surrounding whitespace', () => {
    expect(isValidPlanIdShape(' yUdfI9IzupyJ42htpqm5qa')).toBe(false);
    expect(isValidPlanIdShape('yUdfI9IzupyJ42htpqm5qa ')).toBe(false);
    expect(isValidPlanIdShape('yUdfI9IzupyJ42htpqm5qa\n')).toBe(false);
  });

  it('rejects path-traversal and injection shapes', () => {
    expect(isValidPlanIdShape('../../etc/passwd')).toBe(false);
    expect(isValidPlanIdShape('plan:yUdfI9IzupyJ42ht')).toBe(false);
    expect(isValidPlanIdShape('*'.repeat(22))).toBe(false);
  });

  // ── Non-strings (the route param is typed string, callers may not be) ─────
  it.each([
    ['null', null],
    ['undefined', undefined],
    ['a number', 1234567890123456789012],
    ['an object', { id: 'yUdfI9IzupyJ42htpqm5qa' }],
    ['an array', ['yUdfI9IzupyJ42htpqm5qa']],
    ['a boolean', true],
  ])('rejects %s', (_label, value) => {
    expect(isValidPlanIdShape(value)).toBe(false);
  });
});
