const { test, expect } = require('@playwright/test');
const { seed, startDay } = require('./helpers');

test('independent volumes are remembered and adjust playing music and ambience', async ({ page }) => {
  await seed(page);
  await page.locator('#settingsOpen').click();
  await page.locator('#ambienceVolume').fill('30');
  await page.locator('#musicVolume').fill('60');
  await page.locator('#ambBtn').click();
  await page.locator('#musicBtn').click();
  await page.reload();
  await expect(page.locator('#ambienceVolume')).toHaveValue('30');
  await expect(page.locator('#musicVolume')).toHaveValue('60');
  await expect(page.locator('#voiceVolume')).toHaveValue('100');
  await page.locator('#settingsOpen').click();
  await page.locator('#settingsBack').click();
  await startDay(page, 0);
  await expect.poll(() => page.evaluate(() => MUSIC && MUSIC.master.gain.value)).toBeCloseTo(.21, 2);
  await expect.poll(() => page.evaluate(() => AMB && AMB.master.gain.value), { timeout: 5000 }).toBeCloseTo(.21, 1);
  await page.evaluate(() => {
    for (const [id, value] of [['ambienceVolume', '0'], ['musicVolume', '20']]) {
      const el = document.getElementById(id);
      el.value = value; el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await expect.poll(() => page.evaluate(() => AMB.master.gain.value)).toBeLessThan(.01);
  await expect.poll(() => page.evaluate(() => MUSIC.master.gain.value)).toBeCloseTo(.07, 2);
  expect(await page.evaluate(() => [soundVolume('voice'), soundVolume('ambience'), soundVolume('music')])).toEqual([1, 0, .2]);
});

test('keyboard arrows adjust a focused volume without leaving it', async ({ page }) => {
  await seed(page);
  await page.locator('#settingsOpen').click();
  await page.locator('#musicVolume').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#musicVolume')).toHaveValue('90');
  await expect(page.locator('#musicVolume')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#musicVolume')).not.toBeFocused();
});
