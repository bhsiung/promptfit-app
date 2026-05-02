#!/usr/bin/env node
/**
 * dev — wrangler dev wrapper with asset-stash workaround
 *
 * Workaround for wrangler's [assets] watcher fd-leak when dist/public
 * has 10K+ files (audio/ TTS + images/ frames push us past the limit
 * on macOS). Stashes the heavy directories before starting wrangler
 * and restores them on exit.
 *
 * - On startup: recover any orphan stash (from a SIGKILL'd prior run),
 *   then stash STASH_TARGETS out of dist/public.
 * - On graceful exit / SIGINT / SIGTERM: restore.
 * - On SIGKILL: stash stays in `.dist-stash/`; next run recovers it.
 *
 * Build / deploy still use the full dist/public — this only swaps
 * during local dev. .dist-stash/ is gitignored.
 *
 * Usage:
 *   pnpm dev               # ↳ node tools/dev.mjs
 *   pnpm dev -- --port 9000  # extra args forwarded to wrangler
 */

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import os from 'node:os';

const ROOT = new URL('..', import.meta.url).pathname;
const PUBLIC_DIR = join(ROOT, 'dist/public');
const STASH_DIR = join(ROOT, '.dist-stash');
const STASH_TARGETS = ['audio', 'images'];

function log(msg) {
  console.log(`[dev] ${msg}`);
}

function ensureStashDir() {
  if (!existsSync(STASH_DIR)) mkdirSync(STASH_DIR, { recursive: true });
}

function recoverOrphans() {
  for (const name of STASH_TARGETS) {
    const stashed = join(STASH_DIR, name);
    const live = join(PUBLIC_DIR, name);
    if (existsSync(stashed) && !existsSync(live)) {
      log(`recovering orphan stash: ${name}/`);
      renameSync(stashed, live);
    }
  }
}

function stash() {
  ensureStashDir();
  for (const name of STASH_TARGETS) {
    const src = join(PUBLIC_DIR, name);
    const dst = join(STASH_DIR, name);
    if (existsSync(src) && !existsSync(dst)) {
      log(`stashing ${name}/`);
      renameSync(src, dst);
    }
  }
}

function restore() {
  for (const name of STASH_TARGETS) {
    const src = join(STASH_DIR, name);
    const dst = join(PUBLIC_DIR, name);
    if (existsSync(src) && !existsSync(dst)) {
      log(`restoring ${name}/`);
      renameSync(src, dst);
    }
  }
}

let restored = false;
function safeRestore() {
  if (restored) return;
  restored = true;
  try {
    restore();
  } catch (e) {
    console.error('[dev] restore failed:', e);
  }
}

// Pre-flight
if (!existsSync(PUBLIC_DIR)) {
  console.error('[dev] dist/public not found — run `pnpm build` first');
  process.exit(1);
}

recoverOrphans();
stash();

const wranglerBin = join(ROOT, 'node_modules/.bin/wrangler');
const args = ['dev', '--ip', '0.0.0.0', ...process.argv.slice(2)];
const child = spawn(wranglerBin, args, { stdio: 'inherit', env: process.env });

// Forward terminating signals to the wrangler child. Without this, a
// non-TTY SIGTERM (e.g. `kill PID`) hits only the parent — child stays
// alive, restore never runs. With this, child exits → child.on('exit')
// fires → safeRestore + propagate exit code.
const forward = sig => () => {
  if (!child.killed) child.kill(sig);
};
process.on('SIGINT', forward('SIGINT'));
process.on('SIGTERM', forward('SIGTERM'));
process.on('SIGHUP', forward('SIGHUP'));
process.on('exit', safeRestore);
process.on('uncaughtException', err => {
  console.error(err);
  safeRestore();
  process.exit(1);
});

child.on('exit', (code, signal) => {
  safeRestore();
  // Map signal exits to conventional 128+N so Ctrl+C → 130, etc.
  // Otherwise `pnpm dev && pnpm test` would proceed after a Ctrl+C.
  const exitCode = code ?? (signal ? 128 + (os.constants.signals[signal] ?? 0) : 0);
  process.exit(exitCode);
});
