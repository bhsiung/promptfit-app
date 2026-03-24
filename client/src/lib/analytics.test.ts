/**
 * Unit tests for analytics module
 * @vitest-environment jsdom
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { track, getUtmParams, _resetUtmCache } from './analytics';

describe('analytics', () => {
  beforeEach(() => {
    _resetUtmCache();
    delete (window as any).umami;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('track()', () => {
    it('calls window.umami.track with event name and merged props', () => {
      const mockTrack = vi.fn();
      (window as any).umami = { track: mockTrack };

      track('landing_page_view', { location: 'hero' });

      expect(mockTrack).toHaveBeenCalledTimes(1);
      const [event, props] = mockTrack.mock.calls[0];
      expect(event).toBe('landing_page_view');
      expect(props).toMatchObject({ location: 'hero', device_type: expect.any(String) });
    });

    it('no-ops when umami is not loaded', () => {
      // Should not throw
      expect(() => track('landing_page_view')).not.toThrow();
    });

    it('auto-attaches device_type', () => {
      const mockTrack = vi.fn();
      (window as any).umami = { track: mockTrack };

      track('landing_page_view');

      const props = mockTrack.mock.calls[0][1];
      expect(props.device_type).toMatch(/^(mobile|desktop)$/);
    });

    it('auto-attaches locale and timezone', () => {
      const mockTrack = vi.fn();
      (window as any).umami = { track: mockTrack };

      track('landing_page_view');

      const props = mockTrack.mock.calls[0][1];
      expect(typeof props.locale).toBe('string');
      expect(typeof props.timezone).toBe('string');
      expect(props.locale.length).toBeGreaterThan(0);
      expect(props.timezone.length).toBeGreaterThan(0);
    });

    it('allows props to override device_type', () => {
      const mockTrack = vi.fn();
      (window as any).umami = { track: mockTrack };

      track('landing_page_view', { device_type: 'mobile' });

      const props = mockTrack.mock.calls[0][1];
      expect(props.device_type).toBe('mobile');
    });
  });

  describe('getUtmParams()', () => {
    it('extracts UTM params from URL', () => {
      // Mock window.location.search
      Object.defineProperty(window, 'location', {
        value: { ...window.location, search: '?utm_source=twitter&utm_medium=social' },
        writable: true,
      });

      const params = getUtmParams();
      expect(params).toEqual({ utm_source: 'twitter', utm_medium: 'social' });
    });

    it('caches UTM params across calls', () => {
      Object.defineProperty(window, 'location', {
        value: { ...window.location, search: '?utm_source=cached' },
        writable: true,
      });

      const first = getUtmParams();
      // Change URL — should still return cached
      Object.defineProperty(window, 'location', {
        value: { ...window.location, search: '?utm_source=changed' },
        writable: true,
      });
      const second = getUtmParams();
      expect(second).toBe(first);
    });

    it('returns empty object when no UTM params', () => {
      Object.defineProperty(window, 'location', {
        value: { ...window.location, search: '' },
        writable: true,
      });

      expect(getUtmParams()).toEqual({});
    });
  });

  describe('UTM auto-attach', () => {
    it('merges UTM params into tracked events', () => {
      Object.defineProperty(window, 'location', {
        value: { ...window.location, search: '?utm_source=google&utm_campaign=launch' },
        writable: true,
      });

      const mockTrack = vi.fn();
      (window as any).umami = { track: mockTrack };

      track('cta_open_chatgpt_click', { location: 'header' });

      const props = mockTrack.mock.calls[0][1];
      expect(props.utm_source).toBe('google');
      expect(props.utm_campaign).toBe('launch');
      expect(props.location).toBe('header');
    });
  });
});
