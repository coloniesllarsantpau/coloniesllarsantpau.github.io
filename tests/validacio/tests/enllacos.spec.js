const { test, expect } = require('@playwright/test');
const routes = require('./routes');
const { loadEverything, hideContactData, openContext, REF_URL } = require('./helpers');
const { canvisPer, amagaCanvis } = require('./canvis-esperats');

// Enllaços, marcs i formularis de la pàgina, en ordre i amb l'atribut tal com és al DOM (mailto:, tel:, Instagram, Google Maps...).
async function destinations(browser, testInfo, base, route, hidden) {
  const context = await openContext(browser, testInfo, base);
  const page = await context.newPage();
  await page.goto(route);
  await loadEverything(page);
  await hideContactData(page, { remove: true });
  await amagaCanvis(page, hidden, { remove: true });
  const found = await page.evaluate(() => ({
    links: [...document.querySelectorAll('a')].map((a) => ({
      href: a.getAttribute('href'),
      target: a.getAttribute('target'),
      rel: a.getAttribute('rel'),
      text: a.innerText.replace(/\s+/g, ' ').trim(),
    })),
    frames: [...document.querySelectorAll('iframe')].map((frame) => frame.getAttribute('src')),
    forms: [...document.querySelectorAll('form')].map((form) => form.getAttribute('action')),
  }));

  // Les destinacions internes han d'existir a la mateixa web; a les externes no es fa cap petició.
  const internal = [...new Set(found.links.map((link) => link.href).filter((href) => href?.startsWith('/')))];
  const statuses = {};
  for (const href of internal) {
    statuses[href] = (await context.request.get(href)).status();
  }
  await context.close();
  return { ...found, statuses };
}

for (const route of routes) {
  test(`${route}: els enllaços i les destinacions són iguals que els de la referència`, async ({
    browser,
    baseURL,
  }, testInfo) => {
    const canvis = canvisPer(route, testInfo.project.name);
    const current = await destinations(browser, testInfo, baseURL, route, canvis.amaga);
    const reference = await destinations(browser, testInfo, REF_URL, route, canvis.amaga);

    expect(reference.links.length, 'la referència té enllaços').toBeGreaterThan(0);
    // Enllaços que canvien expressament (canvis-esperats.js): han de ser a la seva banda i es treuen de la comparació.
    const same = (a, b) => a.href === b.href && a.text === b.text;
    for (const link of canvis.enllacosAfegits) expect(current.links.some((l) => same(l, link)), `enllaç nou: ${link.text}`).toBe(true);
    for (const link of canvis.enllacosTrets) expect(reference.links.some((l) => same(l, link)), `enllaç tret: ${link.text}`).toBe(true);
    const without = (links, list) => links.filter((l) => !list.some((link) => same(l, link)));
    expect({ ...current, links: without(current.links, canvis.enllacosAfegits) }).toEqual({
      ...reference,
      links: without(reference.links, canvis.enllacosTrets),
      statuses: current.statuses,
    });
    for (const [href, status] of Object.entries(current.statuses)) {
      expect(status, `destinació ${href}`).toBe(200);
    }
  });
}
