const { test, expect } = require('@playwright/test');
const { seed, startDay } = require('./helpers');

test('every trip has its own playable tune', async ({ page }) => {
  await seed(page);
  const themes = await page.evaluate(() => REGIONS.map(r => {
    const t = MUSIC_THEMES[r.id];
    return t && { id: r.id, notes: t.notes, beat: t.beat, root: t.root, wave: t.wave };
  }));
  expect(themes).toHaveLength(15);
  for (const t of themes) {
    expect(t).toBeTruthy();
    expect(t.notes.length).toBeGreaterThanOrEqual(32);
    expect(t.notes.every(n => Number.isInteger(n) && n >= -1 && n <= 5)).toBe(true);
    expect(t.notes.some(n => n >= 0)).toBe(true);
  }
  expect(new Set(themes.map(t => t.notes.join(','))).size).toBe(15);
  const peaks = await page.evaluate(async () => {
    const peaks = [];
    for (const theme of Object.values(MUSIC_THEMES)) {
      const a = new OfflineAudioContext(1, 22050, 22050), master = a.createGain();
      master.gain.value = .35;
      master.connect(a.destination);
      theme.notes.slice(0, 3).forEach((note, i) => {
        if (note >= 0) musicNote(a, master, theme.root + MUSIC_SCALE[note], i * theme.beat, theme.beat * .85, theme.wave, .06);
      });
      const samples = (await a.startRendering()).getChannelData(0);
      let peak = 0;
      for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
      peaks.push(peak);
    }
    return peaks;
  });
  expect(peaks.every(p => p > .001 && p < .1)).toBe(true);
});

test('music is optional, remembered, and follows the level, mute and page visibility', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await seed(page, { region: 'iceland', unlocked: 8 });
  await expect(page.locator('#musicBtn')).toHaveText('🎵 Music off');
  await startDay(page, 0);
  expect(await page.evaluate(() => MUSIC)).toBeNull();
  await page.locator('#hMenu').click();
  await page.locator('#settingsOpen').click();
  await page.locator('#musicBtn').click();
  await expect(page.locator('#musicBtn')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => localStorage.getItem('cabin-week-music'))).toBe('1');
  expect(await page.evaluate(() => MUSIC)).toBeNull();
  await page.locator('#settingsBack').click();
  await page.locator('#levels button').first().click();
  await expect.poll(() => page.evaluate(() => MUSIC && MUSIC.id)).toBe('iceland');
  await expect.poll(() => page.evaluate(() => MUSIC && MUSIC.step)).toBeGreaterThan(0);
  await page.locator('#card .btn').first().click();
  await page.locator('#hSound').click();
  expect(await page.evaluate(() => MUSIC)).toBeNull();
  await page.locator('#hSound').click();
  await expect.poll(() => page.evaluate(() => MUSIC && MUSIC.id)).toBe('iceland');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
  });
  expect(await page.evaluate(() => MUSIC)).toBeNull();
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
  });
  await expect.poll(() => page.evaluate(() => MUSIC && MUSIC.id)).toBe('iceland');
  await page.locator('#hMenu').click();
  expect(await page.evaluate(() => MUSIC)).toBeNull();
  await page.evaluate(() => localStorage.setItem('cabin-week-lang', 'nl'));
  await page.goto('/?lang=nl');
  await expect(page.locator('#musicBtn')).toHaveText('🎵 Muziek aan');
  expect(errors).toEqual([]);
});

test('the quiet Christmas market has no music', async ({ page }) => {
  await seed(page, { unlocked: 8 });
  await page.evaluate(() => localStorage.setItem('cabin-week-music', '1'));
  await page.reload();
  await startDay(page, 2);
  expect(await page.evaluate(() => MUSIC)).toBeNull();
});

test('a cached page without the music button still starts', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/index.html**', async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/<button[^>]*id="musicBtn"[^>]*>[^<]*<\/button>/, '');
    await route.fulfill({ response, body: html });
  });
  await page.goto('/index.html');
  await expect(page.locator('html')).toHaveClass(/ready/);
  await startDay(page, 0);
  expect(errors).toEqual([]);
});
