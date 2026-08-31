import { test, expect } from '@playwright/test';

/**
 * GET /api/get-plan/:id must distinguish two failure modes that used to look
 * identical to the user (and produced zero server-side signal):
 *
 *   1. malformed id  — never mintable, so the link was fabricated upstream
 *                      (a GPT coach that skipped the createWorkoutPlan call).
 *   2. absent id     — well-formed, so it genuinely existed and has expired
 *                      (30-day TTL) or been evicted. "Regenerate" is correct here.
 *
 * Status stays 404 in both cases — see worker/index.ts for why — and a
 * machine-readable `reason` carries the discriminator.
 *
 * Everything in this file short-circuits BEFORE the Redis call, so it needs no
 * Upstash credentials and runs in every environment, including the auto-fix
 * bot's gate. The `reason: 'not_found'` half is asserted in workout.spec.ts's
 * "(Redis plan)" test, which already has creds.
 */
test.describe('plan id shape', () => {
  test('fabricated (20-char) id → 404 reason=malformed_id', async ({ request }) => {
    // The exact id Bear's GPT coach handed out. 20 chars — structurally impossible.
    const res = await request.get('/api/get-plan/DJ2r4vLkQm8ZpX7HtNc6');
    expect(res.status()).toBe(404);
    const body = await res.json();
    expect(body.reason).toBe('malformed_id');
  });

  test('non-Base62 22-char id → 404 reason=malformed_id', async ({ request }) => {
    const res = await request.get('/api/get-plan/aaaaaaaaaaaaaaaaaaaaa-');
    expect(res.status()).toBe(404);
    expect((await res.json()).reason).toBe('malformed_id');
  });

  test('a fabricated link renders the "link is not ours" screen, not "expired"', async ({ page }) => {
    await page.goto('/train?id=DJ2r4vLkQm8ZpX7HtNc6');
    await expect(page.getByTestId('plan-link-invalid')).toBeVisible({ timeout: 10000 });
    // The old copy told the user to regenerate an expired plan — wrong diagnosis.
    await expect(page.getByText(/expired/i)).toHaveCount(0);
    await expect(page.getByRole('button', { name: /generate new workout/i })).toBeVisible();
  });
});
