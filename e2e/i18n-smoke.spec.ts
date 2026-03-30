import { test, expect } from '@playwright/test';

const LANGUAGES = [
  { prefix: '/zh-TW', name: '繁體中文', notEnglish: true },
  { prefix: '/ja', name: '日本語', notEnglish: true },
];

for (const lang of LANGUAGES) {
  test.describe(`${lang.name} (${lang.prefix})`, () => {
    test('home page loads with translated content', async ({ page }) => {
      await page.goto(`http://localhost:8787${lang.prefix}/`);

      // Should NOT contain the English hero heading
      const heroHeading = page.locator('h1').first();
      await expect(heroHeading).toBeVisible();
      const text = await heroHeading.textContent();
      expect(text).not.toContain('personal trainer');
      expect(text).not.toContain('Train like');
    });

    test('programs page tabs work', async ({ page }) => {
      await page.goto(`http://localhost:8787${lang.prefix}/programs`);

      // Click a category tab
      const tabs = page.locator('.programs-cat-nav button');
      const tabCount = await tabs.count();
      expect(tabCount).toBeGreaterThan(1);

      // Click second tab (first non-"all" category)
      await tabs.nth(1).click();

      // Should stay on the same language prefix
      expect(page.url()).toContain(lang.prefix);
    });

    test('exercise detail page has translated labels', async ({ page }) => {
      await page.goto(`http://localhost:8787${lang.prefix}/exercise/push_up`);

      // The exercise name should NOT be "Push-Up" in English
      const heroTitle = page.locator('[data-testid="exercise-hero-title"]');
      await expect(heroTitle).toBeVisible();
      const titleText = await heroTitle.textContent();
      expect(titleText).not.toBe('Push-Up');
    });

    test('language switcher is visible in footer', async ({ page }) => {
      await page.goto(`http://localhost:8787${lang.prefix}/`);

      // Scroll to footer
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

      // Language switcher should exist
      const switcher = page.locator('nav[aria-label="Language"]');
      await expect(switcher).toBeVisible();
    });
  });
}
