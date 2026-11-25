const { test, expect } = require('@playwright/test');
const { watchPage, loadEverything } = require('./helpers');

// Pla 039: tres serveis nous a /serveis/ (Ping-pong, Karaoke i Sortides guiades), amb icones pròpies. Valors escrits a
// la prova.
const SERVICES = [
  ['Piscina', '/icons/piscina.svg'],
  ['Camp multiesports', '/icons/multiesports.svg'],
  ['Porteria futbol', '/icons/porteria.svg'],
  ['Tobogan aquàtic', '/icons/tobogan.svg'],
  ['Xarxa de volleyball', '/icons/volleyball.svg'],
  ['Barbacoes', '/icons/barbacoas.svg'],
  ['Wifi i projector', '/icons/wifi.svg'],
  ['Cistella de bàsquet', '/icons/basquet.svg'],
  ['Equip de música', '/icons/musica.svg'],
  ['Ping-pong', '/icons/ping-pong.svg'],
  ['Karaoke', '/icons/karaoke.svg'],
  ['Sortides guiades', '/icons/sortides-guiades.svg'],
];
const NEW_ICONS = ['/icons/ping-pong.svg', '/icons/karaoke.svg', '/icons/sortides-guiades.svg'];

test('/serveis/: 12 serveis en ordre, amb la seva icona carregada i dins del cercle', async ({ page, baseURL }, testInfo) => {
  const problems = watchPage(page, baseURL);
  await page.goto('/serveis/');
  await loadEverything(page);

  const items = page.locator('.services__grid-item');
  await expect(items).toHaveCount(12);
  const found = await items.evaluateAll((list) =>
    list.map((item) => {
      const img = item.querySelector('img');
      const circle = item.querySelector('.services__grid-item__icon').getBoundingClientRect();
      const box = img.getBoundingClientRect();
      return {
        title: item.innerText.replace(/\s+/g, ' ').trim(),
        src: img.getAttribute('src'),
        alt: img.getAttribute('alt'),
        loaded: img.complete && img.naturalWidth > 0,
        size: [Math.round(box.width), Math.round(box.height)],
        centered:
          Math.abs(box.x + box.width / 2 - (circle.x + circle.width / 2)) <= 1 &&
          Math.abs(box.y + box.height / 2 - (circle.y + circle.height / 2)) <= 1,
        top: Math.round(item.getBoundingClientRect().top),
        left: Math.round(item.getBoundingClientRect().left),
      };
    }),
  );

  expect(found.map(({ title, src }) => [title, src])).toEqual(SERVICES);
  expect(new Set(found.map(({ src }) => src)).size, 'cap icona repetida').toBe(12);
  const desktop = testInfo.project.name === 'escriptori';
  const size = desktop ? [30, 30] : [15, 15];
  for (const item of found) {
    expect(item.alt, item.title).toBe('');
    expect(item.loaded, `${item.title}: icona carregada`).toBe(true);
    expect(item.size, `${item.title}: mida de la icona`).toEqual(size);
    expect(item.centered, `${item.title}: icona centrada al cercle`).toBe(true);
  }

  if (desktop) {
    // 3 columnes i 4 files: cada fila de 3 té la mateixa altura.
    expect(new Set(found.map(({ left }) => left)).size, 'columnes').toBe(3);
    for (let row = 0; row < 4; row++) {
      const tops = found.slice(row * 3, row * 3 + 3).map(({ top }) => top);
      expect(new Set(tops).size, `fila ${row + 1}`).toBe(1);
    }
  } else {
    expect(new Set(found.map(({ left }) => left)).size, 'una sola columna').toBe(1);
  }
  expect(problems, 'errors de consola i recursos').toEqual([]);
});

for (const width of [320, 375, 768, 1280]) {
  test(`/serveis/: sense desbordament horitzontal a ${width} px`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobil', 'les amplades es fixen a la prova: amb un projecte n\'hi ha prou');
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/serveis/');
    await loadEverything(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

for (const src of NEW_ICONS) {
  test(`${src}: SVG propi, petit, sense scripts ni referències externes`, async ({ request }) => {
    const response = await request.get(src);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/image\/svg\+xml/);
    const body = await response.text();
    expect(body.length, 'mida en bytes').toBeLessThan(3000);
    expect(body).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"[^>]*viewBox="0 0 44 40"/);
    expect(body).not.toMatch(/<script|href=|url\(|on[a-z]+=|data-name|id=/i);
  });
}
