const { test, expect } = require('@playwright/test');

async function openSettings(page) {
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => Boolean(window.CosmicExperience33))).toBe(true);
  await page.locator('#demoMode').click();
  await page.locator('nav [data-page="profile"]:visible').first().click();
}

test('settings expose real capabilities without placeholder switches or a false demo connection', async ({ page }) => {
  await openSettings(page);
  await expect(page.locator('#page-profile .toggle')).toHaveCount(0);
  await expect(page.locator('#page-profile')).not.toContainText('Roadmap preferences');
  await expect(page.locator('.profile-summary')).toContainText('This browser');
  await expect(page.locator('.profile-summary')).not.toContainText('Connected');
  await expect(page.locator('#notificationPermission')).toBeDisabled();
  await expect(page.locator('#googleCalendarAlpha2')).toContainText('Demo mode never requests access');
  await expect(page.locator('#privacyDataSection')).toBeVisible();
});

test('appearance, accents and guidance choices retain keyboard focus after saving', async ({ page }) => {
  await openSettings(page);
  for (const selector of ['[data-appearance-choice="dark"]', '[data-palette-choice="tide"]', '[data-alpha33-focus="work"]', '[data-alpha33-style="practical"]']) {
    const choice = page.locator(selector);
    await choice.focus();
    await page.keyboard.press('Enter');
    await expect(choice).toHaveAttribute('aria-pressed','true');
    await expect(choice).toBeFocused();
  }
  await page.locator('#alpha32ResetGuide').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#alpha32ResetGuide')).toBeFocused();
});

test('guidance save failures retain the previous choice and allow a deliberate retry', async ({ page }) => {
  await openSettings(page);
  await page.evaluate(() => {
    state.mode = 'live';
    state.preferences = { focus_areas:[], guidance_style:'balanced' };
    window.settingsWrites = [];
    sb = { from: () => ({ upsert: row => ({ select: () => ({ single: () =>
      new Promise(resolve => window.settingsWrites.push({ row, resolve }))
    }) }) }) };
    renderProfile();
  });
  const work = page.locator('[data-alpha33-focus="work"]');
  await work.focus();
  await page.keyboard.press('Enter');
  await expect(work).toBeDisabled();
  await expect(page.locator('[data-alpha33-style="practical"]')).toBeDisabled();
  await expect(page.locator('#alpha33GuidanceSettings')).toHaveAttribute('aria-busy','true');
  await page.evaluate(() => window.settingsWrites[0].resolve({ data:null, error:{message:'Save unavailable'} }));
  await expect(work).toBeEnabled();
  await expect(work).toHaveAttribute('aria-pressed','false');
  await expect(work).toBeFocused();
  await expect(page.locator('#toast')).toHaveText('Save unavailable');
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.settingsWrites.length)).toBe(2);
  await page.evaluate(() => {
    const { row,resolve } = window.settingsWrites[1];
    resolve({ data:row, error:null });
  });
  await expect(work).toHaveAttribute('aria-pressed','true');
  await expect(work).toBeFocused();
  await expect(page.locator('#alpha33GuidanceSettings')).toHaveAttribute('aria-busy','false');
});

test('demo preferences do not report success when browser storage refuses the write', async ({ page }) => {
  await openSettings(page);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'cosmic.guidance.preferences.alpha33') throw new DOMException('Storage unavailable','QuotaExceededError');
      return original.call(this,key,value);
    };
  });
  await page.locator('[data-alpha33-focus="work"]').click();
  await expect(page.locator('#toast')).toContainText('Could not save');
  await expect(page.locator('[data-alpha33-focus="work"]')).toHaveAttribute('aria-pressed','false');
});

test('settings remain usable at narrow widths in all theme and accent combinations', async ({ page }) => {
  await page.setViewportSize({ width:320, height:740 });
  await openSettings(page);
  for (const theme of ['light','dark']) {
    await page.locator(`[data-appearance-choice="${theme}"]`).click();
    for (const palette of ['cosmic','tide','solar']) {
      await page.locator(`[data-palette-choice="${palette}"]`).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      for (const selector of ['[data-appearance-choice="dark"]','[data-palette-choice="tide"]']) {
        const box = await page.locator(selector).boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
    }
  }
  await page.locator('nav [data-page="home"]:visible').first().click();
  await expect(page.locator('.task-mini:visible').first()).toBeVisible();
  for (const action of await page.locator('.task-mini:visible').all()) {
    const box = await action.boundingBox();
    // Firefox can report 43.99994 for a 44px CSS box. Keep the layout
    // contract exact, allowing only sub-millipixel noise in its coordinates.
    const minimum = await action.evaluate(el => {
      const css = getComputedStyle(el);
      return [parseFloat(css.minHeight), parseFloat(css.minWidth)];
    });
    for (const size of minimum) expect(size).toBeGreaterThanOrEqual(44);
    for (const size of [box.height, box.width]) expect(size).toBeGreaterThanOrEqual(44 - 0.001);
  }
});

test('phone users can open and dismiss quick actions without a keyboard shortcut', async ({ page }) => {
  await page.setViewportSize({ width:320, height:740 });
  await openSettings(page);
  const opener = page.getByRole('button', { name:'Open quick actions', exact:true });
  await expect(opener).toBeVisible();
  const box = await opener.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  await opener.click();
  await expect(page.locator('#commandInput')).toBeFocused();
  await page.locator('#commandInput').fill('journal');
  await page.locator('.command-item').click();
  await expect(page.locator('#page-diary')).toBeVisible();
  await opener.click();
  await page.locator('#commandInput').fill('no-such-action');
  await page.locator('#closeCommands').click();
  await expect(page.locator('#commandPalette')).toBeHidden();
});
