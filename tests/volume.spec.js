const { test, expect } = require('@playwright/test');
const { seed, startDay } = require('./helpers');

test('effects have their own remembered switch and volume, including animal sounds', async ({ page }) => {
  await seed(page);
  await page.locator('#settingsOpen').click();
  await expect(page.locator('#effectsBtn')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#effectsVolume').fill('40');
  const result = await page.evaluate(() => {
    SFX.jump();
    const original = AudioNode.prototype.connect;
    let connections = 0;
    AudioNode.prototype.connect = function (destination, ...args) {
      if (destination === EFFECTS_GAIN) connections++;
      return original.call(this, destination, ...args);
    };
    try { tone(440); call(440, 220, .1); hiss(.1); } finally { AudioNode.prototype.connect = original; }
    return { volume: EFFECTS_GAIN.gain.value, connections };
  });
  expect(result.volume).toBeCloseTo(.4);
  expect(result.connections).toBe(3);
  await page.locator('#effectsBtn').click();
  await expect(page.locator('#effectsBtn')).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => page.evaluate(() => EFFECTS_GAIN.gain.value)).toBeLessThan(.01);
  await page.locator('#ambBtn').click();
  await page.locator('#musicBtn').click();
  await page.reload();
  await expect(page.locator('#effectsVolume')).toHaveValue('40');
  await expect(page.locator('#effectsBtn')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#settingsOpen').click();
  await page.locator('#settingsBack').click();
  await startDay(page, 0);
  await expect.poll(() => page.evaluate(() => !!MUSIC && !!AMB)).toBe(true);
  await page.evaluate(() => SFX.jump());
  expect(await page.evaluate(() => EFFECTS_GAIN.gain.value)).toBe(0);
  await page.evaluate(() => { toTitle(); });
  await page.locator('#settingsOpen').click();
  await page.locator('#effectsBtn').click();
  await page.evaluate(() => SFX.geyser());
  await expect.poll(() => page.evaluate(() => EFFECTS_GAIN.gain.value)).toBeCloseTo(.4, 2);
});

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
