/**
 * useWakeLock — Prevents screen from sleeping during workout
 *
 * Strategy:
 *   1. Try the Screen Wake Lock API (Chrome 84+, Safari 16.4+)
 *   2. If unavailable (e.g. ChatGPT in-app browser / WKWebView),
 *      fall back to a silent video loop — the browser treats it as
 *      active media playback and keeps the screen on.
 *
 * Automatically re-acquires when the page becomes visible again.
 *
 * Usage:
 *   useWakeLock(isPlaying);  // lock when playing, release when paused/done
 */

import { useEffect, useRef } from 'react';

// Tiny silent MP4 (< 1KB) — shortest valid H.264 video, 1s duration, no audio.
// Keeps the screen on in WKWebView and other browsers that lack Wake Lock API.
const SILENT_MP4 =
  'data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAAIZnJlZQAAA' +
  'JBtZGF0AAACoAYF//+c3EXpvebZSLeWLNgg2SPu73gyNjQgLSBjb3JlIDE2NCByMzEwOCAzMWUxOW' +
  'Y5IC0gSC4yNjQvTVBFRy00IEFWQyBjb2RlYyAtIENvcHlsZWZ0IDIwMDMtMjAyMyAtIGh0dHA6Ly9' +
  '3d3cudmlkZW9sYW4ub3JnL3gyNjQuaHRtbCAtIG9wdGlvbnM6IGNhYmFjPTEgcmVmPTEgZGVibG9j' +
  'az0xOjA6MCBhbmFseXNlPTB4MToweDExMSBtZT1oZXggc3VibWU9NyBwc3k9MSBwc3lfcmQ9MS4wMDo' +
  'wLjAwIG1peGVkX3JlZj0xIG1lX3JhbmdlPTE2IGNocm9tYV9tZT0xIHRyZWxsaXM9MSA4eDhkY3Q9' +
  'MSBjcW09MCBkZWFkem9uZT0yMSwxMSBmYXN0X3Bza2lwPTEgY2hyb21hX3FwX29mZnNldD0tMiB0a' +
  'HJlYWRzPTEgbG9va2FoZWFkX3RocmVhZHM9MSBzbGljZWRfdGhyZWFkcz0wIG5yPTAgZGVjaW1hdG' +
  'U9MSBpbnRlcmxhY2VkPTAgYmx1cmF5X2NvbXBhdD0wIGNvbnN0cmFpbmVkX2ludHJhPTAgYmZyYW1' +
  'lcz0wIHdlaWdodHA9MCBrZXlpbnQ9MjUwIGtleWludF9taW49MjUgc2NlbmVjdXQ9NDAgaW50cmFfcm' +
  'VmcmVzaD0wIHJjX2xvb2thaGVhZD00MCByYz1jcmYgbWJ0cmVlPTEgY3JmPTIzLjAgcWNvbXA9MC42' +
  'MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjAwAIAAAAARZYi' +
  'EAD//8m+P5a0fBRhAAAADAEAAAADAAADAAADABAAAAMAqhEAAAADABAAAQAB';

const HAS_NATIVE_WAKE_LOCK = typeof navigator !== 'undefined' && 'wakeLock' in navigator;

/** Create and return a looping silent <video> element for the video-based fallback. */
function createSilentVideo(): HTMLVideoElement {
  const video = document.createElement('video');
  video.setAttribute('playsinline', '');
  video.setAttribute('muted', '');
  video.muted = true;
  video.loop = true;
  video.src = SILENT_MP4;
  // Keep it invisible and out of the way
  video.style.position = 'fixed';
  video.style.top = '-1px';
  video.style.left = '-1px';
  video.style.width = '1px';
  video.style.height = '1px';
  video.style.opacity = '0.01';
  return video;
}

export function useWakeLock(active: boolean) {
  const lockRef = useRef<WakeLockSentinel | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // ── Native Wake Lock API ────────────────────────────────────────────────
  const acquireNative = async () => {
    if (!HAS_NATIVE_WAKE_LOCK) return false;
    if (lockRef.current && !lockRef.current.released) return true; // already held
    try {
      lockRef.current = await navigator.wakeLock.request('screen');
      return true;
    } catch {
      return false;
    }
  };

  const releaseNative = async () => {
    if (lockRef.current && !lockRef.current.released) {
      try { await lockRef.current.release(); } catch { /* ignore */ }
      lockRef.current = null;
    }
  };

  // ── Video fallback ──────────────────────────────────────────────────────
  const acquireVideo = () => {
    if (!videoRef.current) {
      videoRef.current = createSilentVideo();
      document.body.appendChild(videoRef.current);
    }
    videoRef.current.play().catch(() => { /* autoplay blocked — best effort */ });
  };

  const releaseVideo = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.remove();
      videoRef.current = null;
    }
  };

  // ── Unified acquire / release ───────────────────────────────────────────
  const acquire = async () => {
    const gotNative = await acquireNative();
    if (!gotNative) acquireVideo();
  };

  const release = async () => {
    await releaseNative();
    releaseVideo();
  };

  // Acquire / release based on active flag
  useEffect(() => {
    if (active) {
      acquire();
    } else {
      release();
    }
    return () => { release(); };
  }, [active]);

  // Re-acquire when page becomes visible again (tab switch, phone unlock)
  useEffect(() => {
    if (!active) return;
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') acquire();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [active]);
}
