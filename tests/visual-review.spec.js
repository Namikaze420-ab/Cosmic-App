const { test, expect } = require('@playwright/test');

// Review only the exported demo. Never reuse signed-in state or send requests
// outside the local test server; these screenshots can be retained as artifacts.
test.use({ timezoneId: 'Indian/Mauritius', locale: 'en-GB', serviceWorkers: 'block' });
test.skip(process.env.COSMIC_VISUAL_REVIEW !== '1', 'Enable the demo-only visual review explicitly.');

for (const width of [1280, 390, 320]) {
  for (const theme of ['light', 'dark']) {
    test(`demo screen review at ${width}px in ${theme}`, async ({ page, context }, testInfo) => {
      test.setTimeout(90000);
      await page.setViewportSize({ width, height: width === 1280 ? 900 : 844 });
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await context.route('**/*', route => {
        const url = new URL(route.request().url());
        return url.origin === 'http://127.0.0.1:4173' ? route.continue() : route.abort();
      });
      // Fix the date, not the timers, to keep saves and focus transitions real.
      await page.clock.setFixedTime(new Date('2026-11-29T06:15:00Z'));
      await page.goto('/');
      await expect.poll(() => page.evaluate(() => Boolean(window.CosmicExperience33))).toBe(true);

      async function capture(name) {
        await page.evaluate(async () => {
          await document.fonts.ready;
          window.scrollTo(0, 0);
        });
        await page.screenshot({ path: testInfo.outputPath('review', `${name}.png`), fullPage: true, animations: 'disabled' });
        expect.soft(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name} fits ${width}px`).toBe(true);
      }
      async function visit(key) {
        await page.locator(`nav [data-page="${key}"]:visible`).first().click();
        await expect(page.locator(`#page-${key}`)).toBeVisible();
      }

      await capture('01-sign-in');
      await page.locator('#authToggle').click();
      await expect(page.locator('#authTitle')).toHaveText('Create your account');
      await capture('02-create-account');
      await page.locator('#demoMode').click();
      await expect(page.locator('.app-shell')).toBeVisible();
      await capture('03-today');
      await page.locator('[data-planner-view="week"]').click();
      await expect(page.locator('.week-agenda')).toBeVisible();
      await capture('04-week');
      await visit('calendar');
      await capture('05-plan');
      await page.locator('#quickAdd').click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await capture('06-plan-form');
      await page.keyboard.press('Escape');
      await visit('diary');
      await capture('07-journal');
      await visit('insights');
      await capture('08-insights');
      await visit('profile');
      await capture('09-settings-cosmic');
      for (const palette of ['tide', 'solar']) {
        await page.locator(`[data-palette-choice="${palette}"]`).click();
        await expect(page.locator('html')).toHaveAttribute('data-palette', palette);
        await capture(`10-settings-${palette}`);
      }
      await page.locator('#editProfile').click();
      await expect(page.locator('#pName')).toBeVisible();
      await capture('11-birth-profile');
      await page.keyboard.press('Escape');
      await page.locator('#searchBtn').click();
      await expect(page.locator('#commandPalette')).toBeVisible();
      await capture('12-quick-actions');
      await page.keyboard.press('Escape');
      await page.goto('/privacy/');
      await expect(page.getByRole('heading', { name: 'Privacy and your data' })).toBeVisible();
      await capture('13-privacy');
    });
  }
}
