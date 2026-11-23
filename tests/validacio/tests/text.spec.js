const { test, expect } = require('@playwright/test');
const routes = require('./routes');
const { loadEverything, hideContactData, openContext, REF_URL } = require('./helpers');
const { canvisPer, amagaCanvis } = require('./canvis-esperats');

// Text visible de la pàgina, línia a línia i sense espais de més.
async function visibleText(browser, testInfo, base, route, hidden) {
  const context = await openContext(browser, testInfo, base);
  const page = await context.newPage();
  await page.goto(route);
  await loadEverything(page);
  // «Item 1 of 1» del carrusel de la referència: només per a lectors de pantalla (retallat a 1 px), no es veu.
  await page.addStyleTag({ content: '.hooper-sr-only { display: none !important; }' });
  await hideContactData(page);
  await amagaCanvis(page, hidden, { remove: true });
  // El títol no es compara amb la referència: ara cada ruta té el seu i el cobreix seo.spec.js.
  const text = await page.evaluate(() => document.body.innerText);
  await context.close();
  const lines = text
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  return { lines };
}

for (const route of routes) {
  test(`${route}: el text visible és igual que el de la referència`, async ({ browser, baseURL }, testInfo) => {
    const canvis = canvisPer(route, testInfo.project.name);
    const current = await visibleText(browser, testInfo, baseURL, route, canvis.amaga);
    const reference = await visibleText(browser, testInfo, REF_URL, route, canvis.amaga);

    expect(reference.lines.length, 'la referència té text').toBeGreaterThan(0);
    // Línies que canvien expressament (canvis-esperats.js): han de ser a la seva banda i es treuen de la comparació.
    for (const line of canvis.textAfegit) expect(current.lines, `text nou: ${line}`).toContain(line);
    for (const line of canvis.textTret) expect(reference.lines, `text tret: ${line}`).toContain(line);
    const without = (lines, list) => lines.filter((line) => !list.includes(line));
    expect(without(current.lines, canvis.textAfegit)).toEqual(without(reference.lines, canvis.textTret));
  });
}
