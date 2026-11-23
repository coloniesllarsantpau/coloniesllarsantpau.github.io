const { test, expect } = require('@playwright/test');
const routes = require('./routes');
const { loadEverything, openContext, REF_URL } = require('./helpers');

// Guarda d'espais (pla 038): la proposta gràfica separava molt els blocs de la portada, i la casa vol la maquetació
// d'ara. Es mesura l'espai vertical entre blocs consecutius de la portada (foto, els tres blocs de text i foto,
// «On som?», l'enllaç del mapa i el peu) i no pot créixer més de MAX_GROWTH px respecte de la referència. Un espai
// negatiu vol dir que els blocs s'encavalquen, com ara a l'escriptori.
const MAX_GROWTH = 8;
const BLOCKS = [
  '.homepage .slider',
  '.homepage__lacasa > :nth-child(1)',
  '.homepage__lacasa > :nth-child(2)',
  '.homepage__lacasa > :nth-child(3)',
  '.homepage__lacasa > h2',
  // El bloc del mapa: el contenidor del botó (pla 038, T7) o, a la referència, l'enllaç amb la imatge.
  '.homepage__map, .homepage a[href*="google.com/maps"]',
  'footer',
];

async function gaps(browser, testInfo, base) {
  const context = await openContext(browser, testInfo, base);
  const page = await context.newPage();
  await page.goto('/');
  await loadEverything(page);
  await page.evaluate(() => document.fonts.ready);
  const boxes = await page.evaluate((selectors) =>
    selectors.map((selector) => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const box = element.getBoundingClientRect();
      return { top: box.top + window.scrollY, bottom: box.bottom + window.scrollY };
    }),
  BLOCKS);
  await context.close();
  return BLOCKS.slice(1).map((selector, index) => ({
    between: `${BLOCKS[index]} → ${selector}`,
    gap: boxes[index] && boxes[index + 1] ? Math.round(boxes[index + 1].top - boxes[index].bottom) : null,
  }));
}

test('portada: els espais entre blocs no creixen respecte de la referència', async ({ browser, baseURL }, testInfo) => {
  const current = await gaps(browser, testInfo, baseURL);
  const reference = await gaps(browser, testInfo, REF_URL);
  testInfo.annotations.push({ type: 'espais', description: JSON.stringify({ current, reference }) });

  for (const [index, { between, gap }] of current.entries()) {
    expect(gap, `bloc absent: ${between}`).not.toBeNull();
    expect(reference[index].gap, `bloc absent a la referència: ${between}`).not.toBeNull();
    expect(gap, `${between}: ${gap} px contra ${reference[index].gap} px`).toBeLessThanOrEqual(reference[index].gap + MAX_GROWTH);
  }
});

async function overflow(browser, testInfo, base, route) {
  const context = await openContext(browser, testInfo, base);
  const page = await context.newPage();
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(route);
  await loadEverything(page);
  const pixels = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await context.close();
  return pixels;
}

// A 320 px (reflow de WCAG) la pàgina no pot desbordar en horitzontal més que la referència.
for (const route of routes) {
  test(`${route}: a 320 px no desborda més que la referència`, async ({ browser, baseURL }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobil', 'la mida es fixa a 320 px: amb un projecte n\'hi ha prou');
    const current = await overflow(browser, testInfo, baseURL, route);
    const reference = await overflow(browser, testInfo, REF_URL, route);
    expect(current, `desbordament: ${current} px contra ${reference} px`).toBeLessThanOrEqual(Math.max(0, reference));
  });
}
