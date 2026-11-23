const { test, expect } = require('@playwright/test');
const routes = require('./routes');
const { watchPage, loadEverything } = require('./helpers');

// Pla 038, T2: les tipografies lliures (OFL) es carreguen a totes les rutes i les antigues ja no es demanen.
const OLD_FONTS = /\/fonts\/(Aeonik|Poppins|Queens)/;

for (const route of routes) {
  test(`${route}: Fraunces i Atkinson Hyperlegible Next carregades, sense les tipografies antigues`, async ({ page, baseURL }) => {
    const problems = watchPage(page, baseURL);
    const requested = [];
    page.on('request', (req) => requested.push(new URL(req.url()).pathname));

    await page.goto(route);
    await loadEverything(page);
    await page.evaluate(() => document.fonts.ready);

    const result = await page.evaluate(() => ({
      loaded: [...document.fonts].filter((face) => face.status === 'loaded').map((face) => `${face.family} ${face.style}`),
      body: getComputedStyle(document.body).fontFamily,
      titles: [...document.querySelectorAll('.font-titles')].map((el) => getComputedStyle(el).fontFamily),
    }));

    expect(result.loaded, 'tipografies carregades').toContain('Atkinson Hyperlegible Next normal');
    expect(result.loaded, 'tipografies carregades').toContain('Fraunces normal');
    expect(result.body).toMatch(/^"Atkinson Hyperlegible Next"/);
    expect(result.titles.length, 'elements amb font-titles').toBeGreaterThan(0);
    for (const family of result.titles) expect(family).toMatch(/^Fraunces/);
    expect(requested.filter((path) => OLD_FONTS.test(path)), 'peticions a tipografies antigues').toEqual([]);
    expect(problems, 'errors de consola i recursos').toEqual([]);
  });
}

test('les tipografies tenen la «·» i els accents catalans', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const text = 'COL·LABORADORS àèéíïòóúüç ÀÈÉÍÏÒÓÚÜÇ';
  const missing = await page.evaluate(async (sample) => {
    const result = [];
    for (const family of ['Fraunces', 'Atkinson Hyperlegible Next']) {
      await document.fonts.load(`16px "${family}"`, sample);
      // Si un glif falta, el navegador farà servir la reserva: amplada diferent de la mateixa cadena amb una reserva
      // diferent. Es compara amb dues reserves (serif i monospace).
      const canvas = document.createElement('canvas').getContext('2d');
      for (const char of [...new Set(sample.replace(/\s/g, ''))]) {
        canvas.font = `40px "${family}", serif`;
        const a = canvas.measureText(char).width;
        canvas.font = `40px "${family}", monospace`;
        const b = canvas.measureText(char).width;
        if (a !== b) result.push(`${family}: ${char}`);
      }
    }
    return result;
  }, text);
  expect(missing, 'glifs que cauen a la tipografia de reserva').toEqual([]);
});
