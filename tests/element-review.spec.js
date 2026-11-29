const { test, expect } = require('@playwright/test');

async function demo(page) {
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => Boolean(window.CosmicExperience31Safety))).toBe(true);
  await page.locator('#demoMode').click();
}
const nav = (page, key) => page.locator(`nav [data-page="${key}"]:visible`).first();

test('journal retains the latest text, title and mood across navigation and reload', async ({ page }) => {
  await demo(page);
  await nav(page, 'diary').click();
  await page.getByLabel('Entry title').fill('Wednesday');
  await page.getByRole('button', { name: 'Good', exact: true }).click();
  await page.getByLabel('Journal entry', { exact: true }).fill('Keep this draft.');
  await nav(page, 'home').click();
  await nav(page, 'diary').click();
  await expect(page.getByLabel('Journal entry', { exact: true })).toHaveValue('Keep this draft.');
  await demo(page);
  await nav(page, 'diary').click();
  await expect(page.getByLabel('Entry title')).toHaveValue('Wednesday');
  await expect(page.getByRole('button', { name: 'Good', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByLabel('Journal entry', { exact: true })).toHaveValue('Keep this draft.');
});

test('calendar selection and plan priority are announced and the plan form returns focus', async ({ page }) => {
  await demo(page);
  await nav(page, 'calendar').click();
  await expect(nav(page, 'calendar')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.day-cell.muted').first()).toBeDisabled();
  const day = page.locator('.day-cell[data-date]:not(.muted)').first();
  await day.click();
  await expect(day).toHaveAttribute('aria-pressed', 'true');
  await expect(day).toBeFocused();
  await page.locator('#quickAdd').focus();
  await page.keyboard.press('Enter');
  const modal = page.getByRole('dialog');
  await expect(modal.getByLabel('Title', { exact: true })).toBeFocused();
  await modal.getByRole('button', { name: 'High', exact: true }).click();
  await expect(modal.getByRole('button', { name: 'High', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await modal.locator('#taskSubmit').focus();
  await page.keyboard.press('Tab');
  await expect(modal.locator('#closeModal')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(modal.locator('#taskSubmit')).toBeFocused();
  await page.keyboard.press('Control+k');
  await expect(page.locator('#commandPalette')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#quickAdd')).toBeFocused();
});

test('profile edits can be abandoned and quick actions can be dismissed with zero matches', async ({ page }) => {
  await demo(page);
  await nav(page, 'profile').click();
  const edit = page.locator('#editProfile');
  await edit.focus();
  await page.keyboard.press('Enter');
  await page.locator('#pName').fill('Abandoned edit');
  await page.locator('#cancelProfile').click();
  await expect(edit).toBeFocused();
  await expect(page.locator('#page-profile')).not.toContainText('Abandoned edit');
  await page.keyboard.press('Control+k');
  await page.locator('#commandInput').fill('no-such-action');
  await expect(page.locator('.command-empty')).toBeVisible();
  await page.locator('#closeCommands').click();
  await expect(edit).toBeFocused();
});

test('a delayed cloud write cannot overwrite a newer journal entry', async ({ page }) => {
  await demo(page);
  await nav(page, 'diary').click();
  await page.evaluate(() => {
    state.mode = 'live';
    window.recordedWrites = [];
    sb = { from: () => ({ upsert: async row => {
      window.recordedWrites.push(row.content);
      if (window.recordedWrites.length === 1) await new Promise(resolve => { window.finishFirstWrite = resolve; });
      return { error: null };
    } }) };
  });
  await page.locator('#diaryEditor').fill('First');
  await expect.poll(() => page.evaluate(() => window.recordedWrites)).toEqual(['First']);
  await page.locator('#diaryEditor').fill('Newest');
  await page.evaluate(() => { flushDiary(); });
  await expect(page.locator('#diarySave')).toHaveText('Saving…');
  await page.evaluate(() => window.finishFirstWrite());
  await expect(page.locator('#diarySave')).toHaveText('Cloud saved');
  expect(await page.evaluate(() => window.recordedWrites)).toEqual(['First', 'Newest']);
});

test('the entire month and selected-day actions fit without hidden horizontal scrolling', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-29T10:00:00Z'));
  await demo(page);
  await nav(page, 'calendar').click();
  for (const width of [320, 390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height:900 });
    await page.locator('#todayMonth').click();
    const bounds = await page.locator('.calendar-card').boundingBox();
    for (const label of await page.locator('.weekday-grid > div').all()) {
      const box = await label.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(bounds.x);
      expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width);
    }
    expect(await page.locator('.month-grid').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    expect(await page.locator('.calendar-card').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    const panel = await page.locator('.selected-day-panel').boundingBox();
    if (width <= 1050) expect(panel.y).toBeGreaterThanOrEqual(bounds.y + bounds.height - 1);
    else expect(panel.x).toBeGreaterThanOrEqual(bounds.x + bounds.width - 1);
    await expect(page.locator('.selected-plan-list .task-mini').first()).toBeVisible();
    for (const action of await page.locator('.selected-plan-list .task-mini').all()) {
      const box = await action.boundingBox();
      expect(box.x + box.width).toBeLessThanOrEqual(panel.x + panel.width);
    }
    const sunday = page.locator('.month-grid .day-cell:nth-child(7n):not(.muted)').last();
    const day = await sunday.boundingBox();
    expect(day.width).toBeGreaterThanOrEqual(32);
    expect(day.height).toBeGreaterThanOrEqual(44);
    await sunday.click();
    await expect(sunday).toHaveAttribute('aria-pressed', 'true');
    if (width === 1280) expect(bounds.height).toBeLessThan(1000);
  }
});
