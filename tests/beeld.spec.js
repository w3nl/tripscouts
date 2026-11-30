// Graphics: Auto and the three manual quality levels, auto adaptation, and the cheap background.
const { test, expect } = require('@playwright/test');
const { seed, startDay } = require('./helpers');

test.use({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 });

test('graphics quality: auto, low, balanced and full; selection and effect levels are retained', async ({ page }) => {
  await seed(page, { lang: 'nl' });
  await page.locator('#settingsOpen').click();
  const auto = page.locator('#gfxAuto'), low = page.locator('#gfxLow');
  const balanced = page.locator('#gfxBalanced'), full = page.locator('#gfxFull');
  await expect(auto).toHaveAttribute('aria-pressed', 'true');
  const size = () => page.evaluate(() => [cv.width, cv.height, document.documentElement.classList.contains('lowres')]);
  expect(await size()).toEqual([1920, 1080, false]); // Auto begins at the device's full resolution.
  await balanced.click();
  await expect(balanced).toHaveAttribute('aria-pressed', 'true');
  expect(await size()).toEqual([960, 540, true]);
  expect(await page.evaluate(() => gfxEffectsLevel())).toBe(1);
  expect(await page.evaluate(() => localStorage.getItem('cabin-week-graphics'))).toBe('balanced');
  await page.reload();
  expect(await size()).toEqual([960, 540, true]);
  await page.locator('#settingsOpen').click();
  await expect(balanced).toHaveAttribute('aria-pressed', 'true');
  await low.click();
  expect(await size()).toEqual([720, 405, true]);
  expect(await page.evaluate(() => gfxEffectsLevel())).toBe(0);
  expect(await page.evaluate(() => { render(); return flakes.length; })).toBe(0);
  await full.click();
  expect(await size()).toEqual([1920, 1080, false]);
  expect(await page.evaluate(() => gfxEffectsLevel())).toBe(2);
  expect(await page.evaluate(() => { render(); return flakes.length; })).toBe(120);
  await auto.click();
  await expect(auto).toHaveAttribute('aria-pressed', 'true');
  expect(await size()).toEqual([1920, 1080, false]);
  expect(await page.evaluate(() => gfxAuto)).toBe(2); // Choosing Auto starts learning again.
});

test('Low never draws more pixels than Balanced on a tall screen', async ({ page }) => {
  await seed(page);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.locator('#settingsOpen').click();
  await page.locator('#gfxBalanced').click();
  const balanced = await page.evaluate(() => cv.width * cv.height);
  await page.locator('#gfxLow').click();
  const low = await page.evaluate(() => cv.width * cv.height);
  expect(low).toBeLessThanOrEqual(balanced);
});

test('Auto reduces decorative motion after the lowest resolution still misses frames', async ({ page }) => {
  await seed(page);
  await startDay(page, 0);
  const result = await page.evaluate(() => {
    window.__gfxWatch = true;
    gfxWatch.state = state; gfxWatch.size = resizes;
    const lateWindow = () => {
      gfxWatch.skip = 0; gfxWatch.t = gfxWatch.late = 0;
      for (let i = 0; i < 12; i++) watchFrames(250);
      gfxWatch.state = state; gfxWatch.size = resizes;
    };
    for (let i = 0; i < 4; i++) lateWindow();
    return { ratio: renderRatio, effects: gfxEffectsLevel(), reduced: gfxAutoEffects, saved: localStorage.getItem('cabin-week-graphics-effects') };
  });
  expect(result).toEqual({ ratio: .75, effects: 0, reduced: true, saved: '1' });
});

test('Low keeps static wind and rapids direction cues', async ({ page }) => {
  await seed(page, { region: 'netherlands' });
  await startDay(page, 0);
  const windStrokes = await page.evaluate(() => {
    chooseGfx('low');
    let strokes = 0;
    const original = g.stroke;
    g.stroke = function (...args) { strokes++; return original.apply(this, args); };
    try { drawWind(); } finally { g.stroke = original; }
    return strokes;
  });
  expect(windStrokes).toBeGreaterThan(0);

  await seed(page, { region: 'ardeche', unlocked: 8 });
  await startDay(page, 1);
  const rapids = await page.evaluate(() => {
    chooseGfx('low');
    let strokes = 0;
    const original = g.stroke;
    g.stroke = function (...args) { strokes++; return original.apply(this, args); };
    try { drawWater(Math.max(0, L.d.river.rapids[0][0] * TS - viewW / 2), false); } finally { g.stroke = original; }
    return { strokes, sections: L.d.river.rapids.length };
  });
  expect(rapids.sections).toBeGreaterThan(0);
  expect(rapids.strokes).toBeGreaterThan(0);
});

test('Iceland sea day shows the sailing ship and moves the sea without moving the whales', async ({ page }) => {
  await seed(page, { region: 'iceland', unlocked: 8, lang: 'nl' });
  await page.locator('#levels button').nth(1).click();
  await expect(page.locator('.cruise-intro')).toBeVisible();
  await expect(page.locator('.cruise-ship')).toHaveCSS('animation-name', 'cruise-sail');
  await page.locator('#card .btn').first().click();
  const offsets = await page.evaluate(() => {
    const original = drawLayer;
    const layers = getSceneLayers('ocean');
    const read = (tick, mode) => {
      frame = tick; chooseGfx(mode);
      const positions = [];
      drawLayer = (layer, offset) => { if ([layers.far, layers.mid, layers.near].includes(layer)) positions.push(offset); };
      try { drawBackground('dek', 100); } finally { drawLayer = original; }
      return positions;
    };
    const before = bgAnimalAt(20, 100, layers.mid, 'mid');
    const full = [read(0, 'full'), read(120, 'full')];
    const after = bgAnimalAt(20, 100, layers.mid, 'mid');
    return { full, low: [read(0, 'low'), read(120, 'low')], before, after };
  });
  expect(offsets.full[0]).not.toEqual(offsets.full[1]);
  expect(offsets.low[0]).toEqual(offsets.low[1]);
  expect(offsets.before).toEqual(offsets.after);
  await page.evaluate(() => startLevel(1));
  await expect(page.locator('.cruise-ship')).toHaveCSS('animation-name', 'none');
  await page.evaluate(() => startLevel(0));
  await expect(page.locator('.cruise-arrival')).toBeVisible();
});

test('the Iceland cruise arrives and departs without delaying the cards', async ({ page }) => {
  await seed(page, { region: 'iceland', unlocked: 8, lang: 'nl' });
  await page.locator('#levels button').first().click();
  await expect(page.locator('.cruise-arrival .cruise-vessel')).toHaveCSS('animation-name', 'cruise-arrive');
  await expect(page.locator('#card .btn').first()).toBeEnabled();
  const arrival = await page.locator('.cruise-arrival .cruise-vessel').evaluate(el => {
    const animation = el.getAnimations()[0];
    animation.pause(); animation.currentTime = 0;
    const start = getComputedStyle(el).transform;
    animation.currentTime = 7000;
    return [start, getComputedStyle(el).transform];
  });
  expect(arrival[0]).not.toBe(arrival[1]);
  await page.evaluate(() => { startLevel(7); completeLevel(); });
  await expect(page.locator('.cruise-departure .cruise-vessel')).toHaveCSS('animation-name', 'cruise-depart');
  await expect(page.locator('#card .btn').first()).toBeEnabled();
  const departure = await page.locator('.cruise-departure .cruise-vessel').evaluate(el => {
    const animation = el.getAnimations()[0];
    animation.pause(); animation.currentTime = 0;
    const start = getComputedStyle(el).transform;
    animation.currentTime = 7000;
    return [start, getComputedStyle(el).transform];
  });
  expect(departure[0]).not.toBe(departure[1]);
  expect(await page.evaluate(() => prog().best[7])).toBeDefined();

  await page.evaluate(() => { chooseGfx('low'); startLevel(0); });
  await expect(page.locator('.cruise-vessel')).toHaveCSS('animation-name', 'none');
  await page.evaluate(() => { startLevel(7); completeLevel(); });
  await expect(page.locator('.cruise-vessel')).toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => { chooseGfx('full'); startLevel(0); });
  await expect(page.locator('.cruise-vessel')).toHaveCSS('animation-name', 'none');
  await page.evaluate(() => { setRegion('brittany'); startLevel(0); });
  await expect(page.locator('.cruise-intro')).toHaveCount(0);
});

test('the sailing intro keeps its play button visible on a small landscape screen', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await seed(page, { region: 'iceland', unlocked: 8, lang: 'nl' });
  await page.locator('#levels button').nth(1).click();
  const boxes = await page.evaluate(() => {
    const card = document.querySelector('#cardWrap').getBoundingClientRect();
    const ship = document.querySelector('.cruise-intro').getBoundingClientRect();
    const button = document.querySelector('#card .btn').getBoundingClientRect();
    return { card: [card.top, card.bottom], ship: [ship.top, ship.bottom], button: [button.top, button.bottom] };
  });
  expect(boxes.ship[0]).toBeGreaterThanOrEqual(boxes.card[0]);
  expect(boxes.button[1]).toBeLessThanOrEqual(boxes.card[1]);
});

test('arrival and departure cards fit on a small landscape screen in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  for (const lang of ['en', 'nl']) {
    await seed(page, { region: 'iceland', unlocked: 8, lang });
    await page.locator('#levels button').first().click();
    const fits = async () => page.evaluate(() => {
      const card = document.querySelector('#card').getBoundingClientRect();
      const button = document.querySelector('#card .btn').getBoundingClientRect();
      return card.top >= 0 && button.bottom <= innerHeight;
    });
    expect(await fits()).toBe(true);
    await page.evaluate(() => { startLevel(7); completeLevel(); });
    expect(await fits()).toBe(true);
  }
});

for (const region of ['iceland', 'ardennes', 'pole', 'tirol', 'norway', 'netherlands', 'dalmatia', 'smaland', 'scotland', 'ardeche', 'veneto', 'catalonia', 'greece', 'tuscany']) {
  test(`${region}: every day has its own picture and can start immediately`, async ({ page }) => {
    await seed(page, { region, unlocked: 8 });
    const illustrations = [];
    for (let day = 0; day < 8; day++) {
      await page.evaluate(day => startLevel(day), day);
      const scene = page.locator('#card .scene-illustration');
      await expect(scene).toBeVisible();
      await expect(scene).toHaveAttribute('aria-hidden', 'true');
      illustrations.push(await scene.locator('svg').innerHTML());
      await page.locator('#card .btn').first().click();
      await expect(page.locator('#hud')).toBeVisible();
    }
    expect(new Set(illustrations).size).toBe(8);
    await page.evaluate(() => { setRegion('brittany'); startLevel(2); });
    await expect(page.locator('#card .scene-illustration')).toHaveCount(0);
  });

  test(`${region}: intro illustrations fit in both languages`, async ({ page }) => {
    for (const lang of ['en', 'nl']) {
      await seed(page, { region, unlocked: 8, lang });
      for (const size of [{ width: 960, height: 540 }, { width: 740, height: 360 }, { width: 390, height: 844 }]) {
        await page.setViewportSize(size);
        for (let day = 0; day < 8; day++) {
          await page.evaluate(day => startLevel(day), day);
          const scene = page.locator('#card .scene-illustration');
          await expect(scene).toBeVisible();
          if (size.width > size.height) {
            const fits = await page.evaluate(() => {
              const card = document.querySelector('#card').getBoundingClientRect();
              const button = document.querySelector('#card .btn').getBoundingClientRect();
              const missions = document.querySelector('#card .missions').getBoundingClientRect();
              return card.top >= 0 && button.bottom <= innerHeight && missions.bottom <= innerHeight;
            });
            expect(fits, `${region}, ${lang}, ${size.width}x${size.height}, day ${day + 1}`).toBe(true);
          } else {
            await page.locator('#card .btn').first().scrollIntoViewIfNeeded();
            await expect(page.locator('#card .btn').first()).toBeInViewport();
          }
        }
      }
    }
  });
}

test('intro illustrations respect reduced motion', async ({ page }) => {
  await seed(page, { region: 'iceland', unlocked: 8 });
  await page.evaluate(() => { setRegion('ardennes', false); startLevel(2); });
  await expect(page.locator('.scene-motion')).toHaveCount(0);
  for (const [region, day] of [['iceland', 3], ['pole', 5]]) {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.evaluate(([region, day]) => { setRegion(region, false); chooseGfx('full'); startLevel(day); }, [region, day]);
    await expect(page.locator('.scene-motion')).toHaveCSS('animation-name', 'scene-shimmer');
    await page.evaluate(day => { chooseGfx('low'); startLevel(day); }, day);
    await expect(page.locator('.scene-motion')).toHaveCSS('animation-name', 'none');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(day => { chooseGfx('full'); startLevel(day); }, day);
    await expect(page.locator('.scene-motion')).toHaveCSS('animation-name', 'none');
  }
});

test('beeld automatisch: komen de beelden te laat tijdens het spelen, dan een stap minder scherp (en onthouden)', async ({ page }) => {
  await seed(page);
  await startDay(page, 0);
  const result = await page.evaluate(() => {
    window.__gfxWatch = true;                               // tests zetten dit kijken normaal uit
    const before = renderRatio;
    for (let i = 0; i < 600; i++) watchFrames(16.7);        // 10 seconden op tijd: niets verandert
    const steady = renderRatio;
    gfxWatch.t = gfxWatch.late = 0;
    for (let i = 0; i < 120; i++) watchFrames(34);          // 4 seconden alles te laat: één stap (daarna eerst 2 seconden niet kijken)
    return { before, steady, after: renderRatio, saved: localStorage.getItem('cabin-week-graphics-auto'), h: cv.height };
  });
  expect(result).toEqual({ before: 2, steady: 2, after: 1.5, saved: '1.5', h: 810 });
  // in het menu wordt niet gekeken
  const menu = await page.evaluate(() => { toTitle(); for (let i = 0; i < 600; i++) watchFrames(50); return renderRatio; });
  expect(menu).toBe(1.5);
});

test('de achtergrond: lucht en vignet één keer klaargezet, lagen op schermschaal en niet te veel tegelijk', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  for (const region of ['ardennes', 'pole', 'tirol', 'norway', 'netherlands', 'dalmatia', 'veneto', 'catalonia']) {
    await seed(page, { region, unlocked: 8 });
    await startDay(page, 0);
    const r = await page.evaluate(() => {
      for (let i = 0; i < 3; i++) render();
      const big = BIG_LAYERS.filter(c => c._big);
      return { cached: SCREEN_CACHE.size, big: big.length, scaled: big.every(c => c._bigK === scale && c._big.width === Math.ceil(LW * scale) + 2) };
    });
    expect(r.cached, region).toBeGreaterThanOrEqual(2);     // de lucht en de vignet
    expect(r.cached, region).toBeLessThanOrEqual(3);
    expect(r.big, region).toBeGreaterThanOrEqual(3);
    expect(r.big, region).toBeLessThanOrEqual(8);
    expect(r.scaled, region).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('na een andere resolutie blijven de lagen klaarstaan (niet elk beeld opnieuw gemaakt)', async ({ page }) => {
  await seed(page);
  await startDay(page, 0);
  const r = await page.evaluate(() => {
    const steps = [];
    for (const ratio of [1.5, 1, .75]) {
      gfxAuto = ratio; resize();
      render(); render();
      const before = BIG_LAYERS.map(c => c._big);
      for (let i = 0; i < 5; i++) render();
      steps.push({ ratio: renderRatio, same: BIG_LAYERS.every((c, i) => c._big && c._big === before[i]), unique: new Set(BIG_LAYERS).size === BIG_LAYERS.length });
    }
    return steps;
  });
  expect(r).toEqual([{ ratio: 1.5, same: true, unique: true }, { ratio: 1, same: true, unique: true }, { ratio: .75, same: true, unique: true }]);
});

test('the Alpine cableway reaches the summit and its cabins travel in opposite directions', async ({ page }) => {
  await seed(page, { region: 'tirol', unlocked: 8 });
  const result = await page.evaluate(() => ({
    peak: alpsGroundY(ALPS_PEAK.x),
    peakY: ALPS_PEAK.y,
    supports: ALPS_CABLEWAY.supports.map(x => {
      const t = (x - ALPS_CABLEWAY.left) / (ALPS_CABLEWAY.right - ALPS_CABLEWAY.left);
      return alpsGroundY(x) > alpsCableY(t);
    }),
    still: alpsCableCarsAt(0, 0),
    start: alpsCableCarsAt(0, 2),
    later: alpsCableCarsAt(90, 2),
    low: alpsCableCarsAt(90, 0)
  }));
  expect(result.peak).toBe(result.peakY);
  expect(result.supports).toEqual([true, true]);
  expect(result.start[0]).toBeCloseTo(.35);
  expect(result.start[1]).toBeCloseTo(.65);
  expect(result.later[0]).toBeGreaterThan(result.start[0]);
  expect(result.later[1]).toBeLessThan(result.start[1]);
  expect(result.low).toEqual(result.still);
});

test('beeld automatisch: ook bij 10 beelden per seconde of minder een stap omlaag, maar niet na een pauze of een nieuwe grootte', async ({ page }) => {
  await seed(page);
  await startDay(page, 0);
  const r = await page.evaluate(() => {
    window.__gfxWatch = true;
    for (let i = 0; i < 30; i++) watchFrames(16.7);        // de eerste 2 seconden telt niets: eerst wachten
    gfxWatch.skip = 0; gfxWatch.t = gfxWatch.late = 0;
    for (let i = 0; i < 12; i++) watchFrames(5000);        // de pagina wachtte (ander tabblad): telt niet
    const afterPause = renderRatio;
    for (let i = 0; i < 25; i++) watchFrames(150);         // ruim 3 seconden op 6 beelden per seconde
    const slow = renderRatio;
    // na een nieuwe grootte (ook zelf het venster groter maken) begint het kijken opnieuw, met eerst 2 seconden wachten
    gfxWatch.skip = 0; gfxWatch.t = 2900; gfxWatch.late = 2900;
    resize();
    for (let i = 0; i < 10; i++) watchFrames(30);
    return { afterPause, slow, afterResize: renderRatio, waiting: gfxWatch.skip > 0 && gfxWatch.t === 0 };
  });
  expect(r).toEqual({ afterPause: 2, slow: 1.5, afterResize: 1.5, waiting: true });
});

test('het noorderlicht beweegt ook als er per beeld twee stappen voorbijgaan (30 beelden per seconde)', async ({ page }) => {
  await seed(page, { region: 'norway', unlocked: 8 });
  await startDay(page, 0);
  const drawn = await page.evaluate(() => {
    const seen = new Set();
    frame = 1001;                                           // oneven, en dan steeds twee stappen verder
    for (let i = 0; i < 6; i++) { render(); seen.add(AURORA_CV._f); frame += 2; }
    return seen.size;
  });
  expect(drawn).toBeGreaterThanOrEqual(5);
});

test('fps in beeld: aan en uit bij instellingen, bewaard, en twee keer per seconde bijgewerkt', async ({ page }) => {
  await seed(page, { lang: 'nl' });
  await expect(page.locator('#fps')).toBeHidden();         // standaard uit
  await page.locator('#settingsOpen').click();
  await expect(page.locator('#fpsBtn')).toHaveText('📊 FPS uit');
  await page.locator('#fpsBtn').click();
  await expect(page.locator('#fpsBtn')).toHaveText('📊 FPS aan');
  await expect(page.locator('#fpsBtn')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => localStorage.getItem('cabin-week-fps'))).toBe('1');
  await page.reload();
  await startDay(page, 0);
  await expect(page.locator('#fps')).toBeVisible();
  await expect(page.locator('#fps')).toHaveText(/^\d+ fps · 2×$/);
  // in tekst, niet op het canvas: het telt alleen beelden en verandert twee keer per seconde
  const changes = await page.evaluate(() => new Promise(res => {
    let n = 0; const mo = new MutationObserver(() => n++);
    mo.observe($('fps'), { childList: true, characterData: true, subtree: true });
    setTimeout(() => { mo.disconnect(); res(n); }, 2000);
  }));
  expect(changes).toBeGreaterThanOrEqual(2);
  expect(changes).toBeLessThanOrEqual(6);
});

test('the sun is always behind: nothing in a background layer at the height of the sun is as pale as the sun itself', async ({ page }) => {
  // Everything in a layer is drawn in front of the sky, but a shape that is nearly the colour of the sun seems to vanish
  // into it when it passes in front, as if the sun were in front of it. The layers move, so check the whole width.
  await page.goto('/?lang=en');
  const pale = await page.evaluate(() => {
    const out = {};
    for (const sc of SCENES) {
      const [, sy] = sunPos(sc), Ls = getSceneLayers(sc);
      for (const k of ['far', 'mid', 'near']) {
        const c = Ls[k]; if (!c) continue;
        const d = c.getContext('2d').getImageData(0, Math.max(0, sy - SUN_R), c.width, SUN_R * 2).data;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 200) continue;
          const dist = Math.abs(d[i] - SUN_DISC[0]) + Math.abs(d[i + 1] - SUN_DISC[1]) + Math.abs(d[i + 2] - SUN_DISC[2]);
          if (dist < 60) { out[sc] = `${k} at x ${(i / 4) % c.width}`; break; }
        }
      }
    }
    return out;
  });
  expect(pale).toEqual({});
});

