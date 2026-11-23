const { test, expect } = require('@playwright/test');
const routes = require('./routes');
const { loadEverything } = require('./helpers');

// Pla 038, T3: canvis que no es veuen. Idioma català, enllaç «Salta al contingut» com a primera parada de Tab i
// contorn de focus visible (3 px) amb el color de cada fons.

test('l’HTML de totes les rutes és en català', async ({ request }) => {
  for (const route of routes) {
    const html = await (await request.get(route)).text();
    expect(html, route).toMatch(/<html[^>]*\slang="ca"/);
  }
});

for (const route of routes) {
  test(`${route}: la primera parada de Tab és «Salta al contingut» i porta al contingut`, async ({ page }) => {
    await page.goto(route);
    await loadEverything(page);
    await page.keyboard.press('Tab');
    const focused = page.locator(':focus');
    await expect(focused).toHaveText('Salta al contingut');
    await expect(focused).toHaveAttribute('href', '#contingut');
    // Amb el focus, l'enllaç es veu dins de la pantalla.
    const box = await focused.boundingBox();
    expect(box.width).toBeGreaterThan(20);
    expect(box.y).toBeGreaterThanOrEqual(0);
    await page.keyboard.press('Enter');
    await expect(page.locator('#contingut')).toBeFocused();
  });

  test(`${route}: cada parada de Tab té un contorn de focus de 3 px`, async ({ page }) => {
    await page.goto(route);
    await loadEverything(page);
    const missing = [];
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        return {
          name: `${el.tagName.toLowerCase()} ${(el.getAttribute('href') || '') + ' ' + (el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30)}`,
          outline: `${style.outlineStyle} ${style.outlineWidth}`,
          visible: box.width > 0 && box.height > 0 && style.visibility !== 'hidden',
        };
      });
      if (!info) break;
      if (info.visible && info.outline !== 'solid 3px') missing.push(`${info.name}: ${info.outline}`);
    }
    expect(missing, 'parades sense contorn de 3 px').toEqual([]);
  });
}

test('el contorn de focus té el color del tema: groc clar sobre blau i verd, tinta sobre vermell, groc i marró', async ({ page }, testInfo) => {
  // Al mòbil el menú és sobre la barra fosca a totes les rutes: groc clar.
  const mobile = testInfo.project.name === 'mobil';
  const cases = [
    ['/', 'main a[href="/lacasa"]', 'rgb(242, 192, 68)'],
    ['/excursions/', 'main a[href="/lacasa"]', 'rgb(242, 192, 68)'],
    ['/serveis/', 'main a[href="/lacasa"]', 'rgb(24, 28, 100)'],
    ['/contacte/', 'main a[href="/lacasa"]', 'rgb(24, 28, 100)'],
    ['/', 'footer a[href="/"]', 'rgb(24, 28, 100)'],
  ];
  for (const [route, selector, color] of cases) {
    await page.goto(route);
    await page.waitForLoadState('networkidle');
    const link = page.locator(selector).first();
    await link.focus();
    // Només :focus-visible: s'hi arriba amb el teclat.
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineColor);
    const expected = mobile && selector.startsWith('main a') ? 'rgb(242, 192, 68)' : color;
    expect(outline, `${route} ${selector}`).toBe(expected);
  }
});
