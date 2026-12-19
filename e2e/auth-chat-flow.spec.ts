import { test, expect } from '@playwright/test';

// #418 hydration mismatch is pre-existing on lazy-loaded SPA routes — not a real crash
const isHydrationWarning = (msg: string) => msg.includes('error #418');

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.fill('input[type="email"]', 'admin@promptfit.coach');
  await page.fill('input[type="password"]', '12345678');
  await page.click('button[type="submit"]');
  await page.waitForURL('/', { timeout: 5000 });
}

test.describe('Auth pages', () => {
  test('login page loads without errors', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('h1')).toContainText(/Sign In|登入|ログイン/);
  });

  test('signup page shows invite-only badge', async ({ page }) => {
    await page.goto('/signup');
    await expect(page.locator('h1')).toContainText(/Sign Up|註冊|新規登録/);
    await expect(page.locator('text=/invite only|僅限邀請|仅限邀请|招待制/i')).toBeVisible();
  });

  test('login flow works with valid credentials', async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL('/');
  });

  test('login rejects invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'wrong@test.com');
    await page.fill('input[type="password"]', 'wrongpass');
    await page.click('button[type="submit"]');

    await page.waitForTimeout(1000);
    expect(page.url()).toContain('/login');
    await expect(page.locator('text=/Invalid|錯誤|正しくありません/i')).toBeVisible();
  });
});

test.describe('/train state machine — guest path (no auth)', () => {
  test('/train without id shows NoDataScreen (no coach chat)', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => {
      if (!isHydrationWarning(err.message)) errors.push(err.message);
    });

    await page.goto('/train');
    await page.waitForTimeout(2000);

    expect(errors).toEqual([]);
    await expect(page.locator('text=/No Workout Loaded|沒有課表/i')).toBeVisible();
    // Guest MUST NOT see the coach drawer toggle
    await expect(page.locator('[aria-label="Open coach"]')).toHaveCount(0);
  });

  test('/zh-TW/train without id is accessible (no JS errors)', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => {
      if (!isHydrationWarning(err.message)) errors.push(err.message);
    });

    await page.goto('/zh-TW/train');
    await page.waitForTimeout(2000);
    expect(errors).toEqual([]);
  });

  test('legacy /play 301-redirects to /train', async ({ page, baseURL }) => {
    // Disable client-side routing assumptions — we want to verify server 301.
    const res = await page.request.get(`${baseURL}/play`, { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    expect(res.headers()['location']).toContain('/train');
  });

  test('legacy /play?id=xxx preserves the query on redirect', async ({ baseURL, request }) => {
    const res = await request.get(`${baseURL}/play?id=abc123`, { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    const loc = res.headers()['location'];
    expect(loc).toContain('/train');
    expect(loc).toContain('id=abc123');
  });
});

test.describe('/train state machine — authed path (lobby → player → debrief)', () => {
  test('A. Authed /train (no id) renders the coach lobby chat', async ({ page }) => {
    await login(page);
    await page.goto('/train');
    // Lobby = TrainChat full-screen view
    await expect(page.getByTestId('player-chat')).toBeVisible({ timeout: 5000 });
  });

  test('C. Authed /train?id=xxx&done=1 renders the debrief screen with pinned summary', async ({ page }) => {
    await login(page);
    // Seed workout metadata so the debrief has something to pin.
    await page.addInitScript(() => {
      sessionStorage.setItem('promptfit-just-completed', JSON.stringify({
        planId: 'e2e-demo-plan',
        title: 'E2E Demo Workout',
        durationMin: 20,
        exerciseCount: 5,
        kcal: 120,
      }));
    });
    await page.goto('/train?id=e2e-demo-plan&done=1');

    // Debrief screen and summary card both mount
    await expect(page.locator('[data-testid="train-debrief"]')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('[data-testid="debrief-summary"]')).toBeVisible();
    await expect(page.locator('[data-testid="debrief-summary"]')).toContainText('E2E Demo Workout');
  });

  test('Authed users see the coach drawer toggle on the workout player (B)', async ({ page }) => {
    await login(page);
    // Any /train?id=... puts us in player mode. We don't need the plan to
    // resolve — we just need the component tree to mount.
    await page.goto('/train?id=does-not-exist-but-ok');
    // TrainCoachPanel renders the toggle unconditionally for authed users.
    await expect(page.locator('[aria-label="Open coach"]')).toBeVisible({ timeout: 5000 });
  });

  test('B → completion shows the congrats screen FIRST (not auto-jump to Debrief)', async ({ page }) => {
    await login(page);

    const planRes = await page.request.post('/api/get-plan-id', {
      data: {
        title: 'E2E Congrats Flow',
        steps: [
          { type: 'work', exercise_id: 'push_up', duration_sec: 1, sets: 1, set_rest_sec: 0, rest_after_sec: 0 },
        ],
      },
      headers: { 'Content-Type': 'application/json' },
    });
    const { id: planId } = await planRes.json();

    await page.goto(`/train?id=${planId}`);
    await page.getByRole('button', { name: /start workout/i }).click();

    const skipCountdown = page.getByTestId('skip-countdown-btn');
    if (await skipCountdown.isVisible({ timeout: 2000 }).catch(() => false)) {
      await skipCountdown.click();
    }

    // The completion screen (congrats) must mount — NOT auto-jump to Debrief.
    // The user needs the celebration moment + an explicit click to talk to
    // the coach, otherwise it feels like the app rushes them.
    await expect(page.getByTestId('complete-screen')).toBeVisible({ timeout: 15000 });
    // URL stays on player route, NOT ?done=1 yet
    expect(page.url()).not.toContain('done=1');
    // The "Talk to Coach" button is the bridge into Debrief
    await expect(page.getByRole('button', { name: /talk to (your )?coach|跟教練聊聊|跟私教聊聊|コーチに相談/i })).toBeVisible();
  });

  test('Talk to Coach button on congrats screen navigates authed user to Debrief', async ({ page }) => {
    await login(page);

    const planRes = await page.request.post('/api/get-plan-id', {
      data: {
        title: 'E2E Bridge Flow',
        steps: [
          { type: 'work', exercise_id: 'push_up', duration_sec: 1, sets: 1, set_rest_sec: 0, rest_after_sec: 0 },
        ],
      },
      headers: { 'Content-Type': 'application/json' },
    });
    const { id: planId } = await planRes.json();

    await page.goto(`/train?id=${planId}`);
    await page.getByRole('button', { name: /start workout/i }).click();
    const skipCountdown = page.getByTestId('skip-countdown-btn');
    if (await skipCountdown.isVisible({ timeout: 2000 }).catch(() => false)) {
      await skipCountdown.click();
    }
    await expect(page.getByTestId('complete-screen')).toBeVisible({ timeout: 15000 });

    // Click the bridge button
    await page.getByRole('button', { name: /talk to (your )?coach|跟教練聊聊|跟私教聊聊|コーチに相談/i }).click();

    // Now URL flips to ?done=1 and TrainDebrief mounts with its pinned summary
    await page.waitForURL(/[?&]done=1/, { timeout: 5000 });
    await expect(page.getByTestId('train-debrief')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('debrief-summary')).toBeVisible();
    await expect(page.getByTestId('debrief-summary')).toContainText('E2E Bridge Flow');
  });

  test('Opening the coach drawer pauses the workout, closing resumes it', async ({ page }) => {
    await login(page);

    const planRes = await page.request.post('/api/get-plan-id', {
      data: {
        title: 'E2E Pause Flow',
        steps: [
          // Long enough that we can observe the pause without the workout
          // completing on us mid-test.
          { type: 'work', exercise_id: 'plank', duration_sec: 60, sets: 1, set_rest_sec: 0, rest_after_sec: 0 },
        ],
      },
      headers: { 'Content-Type': 'application/json' },
    });
    const { id: planId } = await planRes.json();

    await page.goto(`/train?id=${planId}`);
    await page.getByRole('button', { name: /start workout/i }).click();
    const skipCountdown = page.getByTestId('skip-countdown-btn');
    if (await skipCountdown.isVisible({ timeout: 2000 }).catch(() => false)) {
      await skipCountdown.click();
    }

    // Wait for the workout state machine to reach `playing` — the elapsed
    // counter starts ticking. Read the value, wait, read again to confirm
    // it advanced (sanity check the timer is actually running).
    await expect(page.getByTestId('workout-elapsed')).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(1500);
    const elapsed1 = await page.getByTestId('workout-elapsed').first().textContent();

    // Open the coach drawer — must pause the timer.
    await page.locator('[aria-label="Open coach"]').click();
    await page.waitForTimeout(1500);
    const elapsed2 = await page.getByTestId('workout-elapsed').first().textContent();
    // Elapsed should NOT have advanced while the drawer was open.
    expect(elapsed2).toBe(elapsed1);

    // Close the drawer (Escape works per the panel implementation).
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1500);
    const elapsed3 = await page.getByTestId('workout-elapsed').first().textContent();
    // Elapsed must advance again after close — workout resumed.
    expect(elapsed3).not.toBe(elapsed2);
  });

  test('Lobby and Debrief pages do NOT use h-dvh — content can scroll past viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 600 });
    await login(page);

    // Helper — checks that an element does NOT have the exact `h-dvh` token
    // (it's fine if it uses `min-h-dvh`, that grows with content).
    const hasFixedDvh = (selector: string): Promise<boolean> => page.evaluate((sel) => {
      const el = document.querySelector(sel) as HTMLElement | null;
      if (!el) return false;
      return el.className.split(/\s+/).includes('h-dvh');
    }, selector);

    // Lobby
    await page.goto('/train');
    await expect(page.getByTestId('player-chat')).toBeVisible({ timeout: 5000 });
    expect(await hasFixedDvh('[data-testid="player-chat"]')).toBe(false);

    // Debrief — seed metadata
    await page.addInitScript(() => {
      sessionStorage.setItem('promptfit-just-completed', JSON.stringify({
        planId: 'e2e-scroll-test',
        title: 'Scroll Test',
        durationMin: 5,
        exerciseCount: 2,
      }));
    });
    await page.goto('/train?id=e2e-scroll-test&done=1');
    await expect(page.getByTestId('train-debrief')).toBeVisible({ timeout: 5000 });
    expect(await hasFixedDvh('[data-testid="train-debrief"]')).toBe(false);
  });

  test('Stepper has been removed from chat / player / debrief views', async ({ page }) => {
    // We tried Variant 1 Compass Bar but it cluttered the chat and player
    // viewports. Reverted to the original SiteLogo mini-headers. This test
    // pins the decision so we don't accidentally re-add the stepper later.
    await login(page);

    // Lobby
    await page.goto('/train');
    await expect(page.getByTestId('player-chat')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('train-flow-stepper')).toHaveCount(0);
    await expect(page.getByTestId('train-header')).toHaveCount(0);

    // Debrief
    await page.addInitScript(() => {
      sessionStorage.setItem('promptfit-just-completed', JSON.stringify({
        planId: 'e2e-no-stepper',
        title: 'No Stepper',
        durationMin: 5,
        exerciseCount: 2,
      }));
    });
    await page.goto('/train?id=e2e-no-stepper&done=1');
    await expect(page.getByTestId('train-debrief')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('train-flow-stepper')).toHaveCount(0);
    await expect(page.getByTestId('train-header')).toHaveCount(0);
  });

  test('TrainChatInput renders on Lobby with desktop card chrome (>=720px)', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await login(page);
    await page.goto('/train');

    // Composer mounts
    await expect(page.getByTestId('train-chat-input')).toBeVisible({ timeout: 5000 });

    // Desktop card has the labeled "Send" button visible (not the round mobile icon)
    const sendDesktop = page.locator('.tci-send-desktop');
    await expect(sendDesktop).toBeVisible();
    await expect(sendDesktop).toContainText(/send|送出|送信|发送/i);

    // Hint text visible on desktop
    await expect(page.locator('.tci-hint')).toBeVisible();
  });

  test('TrainChatInput collapses to mobile bar (<720px) — no labeled Send, hint hidden', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await login(page);
    await page.goto('/train');

    await expect(page.getByTestId('train-chat-input')).toBeVisible({ timeout: 5000 });
    // Mobile round Send icon visible
    await expect(page.locator('.tci-send-mobile')).toBeVisible();
    // Desktop labeled Send pill is hidden via CSS (action-row display:none)
    const desktopVisible = await page.locator('.tci-send-desktop').isVisible();
    expect(desktopVisible).toBe(false);
  });

  test('TrainChatInput chips insert into textarea on click (do NOT auto-send)', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await login(page);

    // Use Lobby (TrainChat) instead of Debrief — Lobby's empty-state chips
    // come from buildSuggestedPrompts('player') and render immediately. The
    // Debrief mid-chat chips depend on a real Gemini reply firing first,
    // which makes the test flaky against API latency.
    await page.goto('/train');
    await expect(page.getByTestId('train-chat-input')).toBeVisible({ timeout: 5000 });

    const chip = page.locator('.tci-chip').first();
    await expect(chip).toBeVisible({ timeout: 5000 });
    const chipText = (await chip.textContent())?.trim() ?? '';
    expect(chipText.length).toBeGreaterThan(0);

    await chip.click();
    const textarea = page.locator('.tci-textarea');
    await expect(textarea).toBeFocused();
    const value = await textarea.inputValue();
    expect(value).toBe(chipText);
  });

  test('Invalid plan id on /train?id= bounces authed users back to the coach', async ({ page }) => {
    // When Gemini returns a plan that fails schema validation at read time —
    // or when someone types a stale planId — the player error screen should
    // offer a "Back to Coach" path so the user isn't dead-ended.
    await login(page);
    await page.goto('/train?id=zzzzzz-does-not-exist-zzzzzz');
    // The error screen renders; its primary CTA is a link to the coach lobby
    const backLink = page.locator('a[href="/train"]').first();
    await expect(backLink).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Chat API follows site locale', () => {
  // Stub /api/chat so we can inspect the outbound body without waiting on
  // Gemini (fast + deterministic). We still need /api/chat/initiate to not
  // 500 the auto-initiate call — let it 204 through.
  async function stubChatAndCaptureLocale(page: import('@playwright/test').Page) {
    const chatBodies: Array<{ locale?: string; message?: string }> = [];
    await page.route('**/api/chat', async (route) => {
      const req = route.request();
      try {
        chatBodies.push(JSON.parse(req.postData() ?? '{}'));
      } catch {
        chatBodies.push({});
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ sessionId: '00000000-0000-4000-8000-000000000001', reply: 'ok' }),
      });
    });
    await page.route('**/api/chat/initiate', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ sessionId: '00000000-0000-4000-8000-000000000001', reply: 'hi' }),
      });
    });
    return chatBodies;
  }

  async function sendMessageFromLobby(page: import('@playwright/test').Page, text: string) {
    const textarea = page.locator('[data-testid="train-chat-input"] textarea').first();
    await expect(textarea).toBeVisible({ timeout: 5000 });
    await textarea.fill(text);
    await textarea.press('Enter');
  }

  test('en /train sends locale=en in chat body', async ({ page }) => {
    const bodies = await stubChatAndCaptureLocale(page);
    await login(page);
    await page.goto('/train');
    await sendMessageFromLobby(page, 'build me a workout');
    await expect.poll(() => bodies.length, { timeout: 5000 }).toBeGreaterThan(0);
    expect(bodies[0].locale).toBe('en');
  });

  test('zh-TW /train sends locale=zh-TW in chat body', async ({ page }) => {
    const bodies = await stubChatAndCaptureLocale(page);
    await login(page);
    await page.goto('/zh-TW/train');
    await sendMessageFromLobby(page, '幫我排一組');
    await expect.poll(() => bodies.length, { timeout: 5000 }).toBeGreaterThan(0);
    expect(bodies[0].locale).toBe('zh-TW');
  });

  test('ja /train sends locale=ja in chat body', async ({ page }) => {
    const bodies = await stubChatAndCaptureLocale(page);
    await login(page);
    await page.goto('/ja/train');
    await sendMessageFromLobby(page, 'ワークアウトを作って');
    await expect.poll(() => bodies.length, { timeout: 5000 }).toBeGreaterThan(0);
    expect(bodies[0].locale).toBe('ja');
  });
});

test.describe('Header CTA swap', () => {
  test('unauthenticated header shows "MCP Guide" CTA', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1000);
    const cta = page.locator('.site-header-cta').first();
    await expect(cta).toBeVisible();
    const href = await cta.getAttribute('href');
    expect(href).toContain('/mcp-guide');
  });

  test('authenticated header swaps CTA to /train', async ({ page }) => {
    await login(page);
    await page.waitForTimeout(1000);
    const cta = page.locator('.site-header-cta').first();
    await expect(cta).toBeVisible();
    const href = await cta.getAttribute('href');
    expect(href).toContain('/train');
    expect(href).not.toContain('/mcp-guide');
  });
});

test.describe('Homepage CTA respects auth state', () => {
  test('homepage hero CTA links to /train when authenticated', async ({ page }) => {
    await login(page);
    const heroCta = page.locator('.home-cta-btns a').first();
    const href = await heroCta.getAttribute('href');
    expect(href).toContain('/train');
  });

  test('homepage hero shows copyable MCP prompt box when not authenticated', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1000);
    await expect(page.getByTestId('home-mcp-prompt')).toBeVisible();
    await expect(page.getByTestId('home-mcp-prompt').locator('input')).toHaveValue(/promptfit\.coach\/mcp/);
  });
});
