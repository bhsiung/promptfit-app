/**
 * LogFlare Logger — Structured logging for PromptFit Worker
 *
 * Sends logs to LogFlare HTTP ingest API (5M events/month free tier).
 * Logs are batched and sent non-blocking (waitUntil) to avoid latency.
 *
 * Usage in worker:
 *   const log = createLogger(env);
 *   log.info('plan_created', { planId, exerciseCount: 5 });
 *   log.error('tts_clip_missing', { clipId: 'push_up_zh-TW', lang: 'zh-TW' });
 *
 * Env vars: LOGFLARE_SOURCE_ID, LOGFLARE_API_KEY (set in .dev.vars / wrangler secrets)
 */

const LOGFLARE_INGEST_URL = 'https://api.logflare.app/logs';

export type LogLevel = 'info' | 'warn' | 'error' | 'debug';

export interface LogEntry {
  level: LogLevel;
  event: string;
  data?: Record<string, unknown>;
  timestamp?: string;
}

export interface Logger {
  info(event: string, data?: Record<string, unknown>): void;
  warn(event: string, data?: Record<string, unknown>): void;
  error(event: string, data?: Record<string, unknown>): void;
  debug(event: string, data?: Record<string, unknown>): void;
  /** Flush pending logs — call in waitUntil() */
  flush(): Promise<void>;
}

interface LogFlareEnv {
  LOGFLARE_SOURCE_ID?: string;
  LOGFLARE_API_KEY?: string;
}

/**
 * Create a logger instance. Each request should get its own logger
 * so logs can be flushed via ctx.waitUntil(logger.flush()).
 */
export function createLogger(env: LogFlareEnv, requestMeta?: Record<string, unknown>): Logger {
  const sourceId = env.LOGFLARE_SOURCE_ID;
  const apiKey = env.LOGFLARE_API_KEY;
  const enabled = !!(sourceId && apiKey);
  const pending: LogEntry[] = [];

  function log(level: LogLevel, event: string, data?: Record<string, unknown>): void {
    const entry: LogEntry = {
      level,
      event,
      data: { ...requestMeta, ...data },
      timestamp: new Date().toISOString(),
    };
    pending.push(entry);

    // Also console.log for wrangler tail / local dev
    const msg = `[${level.toUpperCase()}] ${event}`;
    if (level === 'error') console.error(msg, data ?? '');
    else if (level === 'warn') console.warn(msg, data ?? '');
    else if (level === 'debug') { /* silent in production */ }
    else console.log(msg, data ?? '');
  }

  async function flush(): Promise<void> {
    if (!enabled || pending.length === 0) return;

    const batch = pending.splice(0);
    try {
      await fetch(`${LOGFLARE_INGEST_URL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey!,
        },
        body: JSON.stringify({
          source: sourceId,
          batch: batch.map(entry => ({
            message: entry.event,
            metadata: {
              level: entry.level,
              ...entry.data,
              timestamp: entry.timestamp,
            },
          })),
        }),
      });
    } catch (err) {
      // Don't crash the worker if logging fails
      console.error('[LogFlare] Flush failed:', (err as Error).message);
    }
  }

  return {
    info: (event, data) => log('info', event, data),
    warn: (event, data) => log('warn', event, data),
    error: (event, data) => log('error', event, data),
    debug: (event, data) => log('debug', event, data),
    flush,
  };
}
