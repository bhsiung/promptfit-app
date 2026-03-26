/**
 * Analytics — Type-safe Umami event tracking wrapper
 *
 * No-ops gracefully when Umami is not loaded (ad blockers, dev without env vars).
 * Auto-attaches device_type and UTM params to every event.
 */

declare global {
  interface Window {
    umami?: {
      track: (event: string, data?: Record<string, string | number | boolean>) => void;
    };
  }
}

export type AnalyticsEvent =
  // Marketing (Home)
  | 'landing_page_view'
  | 'cta_open_chatgpt_click'
  | 'cta_library_click'
  | 'cta_sample_workout_click'
  | 'cta_preset_workout_click'
  | 'preset_tab_switch'
  | 'faq_expand'
  // Product (Player)
  | 'plan_loaded'
  | 'workout_started'
  | 'exercise_advanced'
  | 'workout_completed'
  // Library / Detail
  | 'library_search'
  | 'library_filter'
  | 'exercise_detail_view'
  | 'play_demo_click'
  // Feedback
  | 'feedback_submitted'
  | 'feedback_skipped';

export interface EventProperties {
  // Common
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  device_type?: 'mobile' | 'desktop';
  locale?: string;
  timezone?: string;
  // Location context
  location?: string;
  // Workout
  plan_id?: string;
  exercise_id?: string;
  exercise_count?: number;
  step_index?: number;
  total_steps?: number;
  duration_min?: number;
  // Preset workouts
  title?: string;
  tag?: string;
  // Library
  search_term?: string;
  category?: string;
  // FAQ
  question_index?: number;
  // Feedback
  feedback_category?: string;
  feedback_rating?: string;
}

/** Cache UTM params from initial page load */
let cachedUtm: Record<string, string> | null = null;

export function getUtmParams(): Record<string, string> {
  if (cachedUtm) return cachedUtm;
  const params = new URLSearchParams(window.location.search);
  cachedUtm = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const val = params.get(key);
    if (val) cachedUtm[key] = val;
  }
  return cachedUtm;
}

export function track(event: AnalyticsEvent, props?: EventProperties): void {
  const deviceType: 'mobile' | 'desktop' = window.innerWidth < 768 ? 'mobile' : 'desktop';
  const locale = navigator.language || '';
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  const utmParams = getUtmParams();
  const merged = { device_type: deviceType, locale, timezone, ...utmParams, ...props };

  try {
    if (window.umami?.track) {
      window.umami.track(event, merged);
    } else if (import.meta.env.DEV) {
      console.debug('[analytics]', event, merged);
    }
  } catch {
    // Analytics should never break the app
  }
}

/** Reset cached UTM params (for testing) */
export function _resetUtmCache(): void {
  cachedUtm = null;
}
