/**
 * Unit tests for trpc.ts — tRPC React client export
 */

import { describe, it, expect } from 'vitest';
import { trpc } from './trpc';

describe('trpc', () => {
  it('exports a tRPC React client', () => {
    expect(trpc).toBeDefined();
    // createTRPCReact returns a callable proxy (function type)
    expect(typeof trpc).toMatch(/^(object|function)$/);
  });

  it('has Provider component', () => {
    expect(trpc.Provider).toBeDefined();
  });

  it('has useContext hook', () => {
    expect(trpc.useUtils).toBeDefined();
  });
});
