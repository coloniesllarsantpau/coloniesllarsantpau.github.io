const { test, expect } = require('@playwright/test');
const { loadEverything } = require('./helpers');

// Pla 038: canvis de la portada aprovats per la casa (proposta gràfica, canvis 1, 2, 4 i 5). Valors escrits a la prova.

async function openHome(page) {
  await page.goto('/');
  await loadEverything(page);
  await page.evaluate(() => document.fonts.ready);
}

// Color d'un píxel de la captura de la pantalla visible.
async function pixel(page, x, y) {
  const { PNG } = require('pngjs');
  const png = PNG.sync.read(await page.screenshot({ clip: { x, y, width: 1, height: 1 }, animations: 'disabled' }));
  return `rgb(${png.data[0]}, ${png.data[1]}, ${png.data[2]})`;
}

test('canvi 1: a l’escriptori, el menú és en una franja blava i la foto comença a sota', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'escriptori', 'al mòbil el menú ja era una barra a sobre de la foto (canvi 7)');
  await openHome(page);
  const menu = await page.locator('.main-navigation').boundingBox();
  const photo = await page.locator('.homepage .slider').boundingBox();
  expect(photo.y, 'capdamunt de la foto').toBeGreaterThanOrEqual(menu.y + menu.height);
  // Fons de la franja, en un punt sense text: el blau de la casa.
  expect(await pixel(page, 20, Math.round(menu.y + menu.height / 2))).toBe('rgb(63, 77, 153)');
});

// Revisió (2026-11-25): la franja del menú d'escriptori fa 112 px, com a la proposta gràfica, a totes les rutes
// (abans, 160 px). El contingut comença just a sota i les entrades del menú hi caben senceres.
for (const route of require('./routes')) {
  test(`franja del menú de 112 px a ${route}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'escriptori', 'al mòbil, la barra del menú és una altra (canvi 7)');
    await page.goto(route);
    await loadEverything(page);
    const menu = await page.locator('.main-navigation').boundingBox();
    expect(menu.height, 'alçada de la franja').toBe(112);
    const content = await page.locator('#contingut').evaluate((el) => getComputedStyle(el).paddingTop);
    expect(content, 'el contingut comença sota la franja').toBe('112px');
    for (const item of await page.locator('.main-navigation a').all()) {
      const box = await item.boundingBox();
      expect(box.y, 'entrada dins de la franja').toBeGreaterThanOrEqual(menu.y);
      expect(box.y + box.height, 'entrada dins de la franja').toBeLessThanOrEqual(menu.y + menu.height);
    }
  });
}

// Contrast WCAG entre dos colors [r, g, b].
function contrast(a, b) {
  const lum = (c) =>
    c
      .map((v) => v / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

test('canvi 2: el títol «Llar Sant Pau» porta una franja i el pitjor píxel de sota fa 3:1 amb el blanc', async ({ page }, testInfo) => {
  const { PNG } = require('pngjs');
  await openHome(page);
  const title = page.locator('.slide__title h1');
  await expect(title).toHaveText('Llar Sant Pau');
  expect(await title.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgba(24, 28, 100, 0.55)');
  // Es treu el text i es mira cada píxel de la franja: el text és gran (3:1).
  await title.evaluate((el) => (el.style.color = 'transparent'));
  const png = PNG.sync.read(await title.screenshot({ animations: 'disabled' }));
  // Es deixen 2 px a cada vora: la caixa té mides fraccionàries i la captura n'inclou un tros de foto.
  let worst = Infinity;
  for (let y = 2; y < png.height - 2; y++) {
    for (let x = 2; x < png.width - 2; x++) {
      const i = (y * png.width + x) * 4;
      worst = Math.min(worst, contrast([png.data[i], png.data[i + 1], png.data[i + 2]], [255, 255, 255]));
    }
  }
  testInfo.annotations.push({ type: 'contrast', description: worst.toFixed(2) });
  expect(worst, 'contrast del pitjor píxel').toBeGreaterThanOrEqual(3);
  // Dins de la foto i sense sortir de la pantalla.
  const box = await title.boundingBox();
  const photo = await page.locator('.homepage .slider').boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
  expect(box.y).toBeGreaterThanOrEqual(photo.y);
  expect(box.y + box.height).toBeLessThanOrEqual(photo.y + photo.height);
});

test('canvi 4: les paraules ressaltades són de groc clar, amb 4,5:1 sobre el blau', async ({ page }) => {
  await openHome(page);
  const highlighted = page.locator('.homepage strong.color-secondary');
  await expect(highlighted).toHaveText(['cuina casolana amb productes de proximitat']);
  expect(await highlighted.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(242, 192, 68)');
  expect(contrast([242, 192, 68], [63, 77, 153])).toBeGreaterThanOrEqual(4.5);
  // Només a la portada: el menú i /lacasa/ (també blava) mantenen el groc de la casa.
  await page.goto('/lacasa/');
  await page.waitForLoadState('networkidle');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('main')).getPropertyValue('--color-secondary').trim())).toBe('#e3b130');
});

test('canvi 5: el mapa és un enllaç de text a Google Maps, de 44 px o més, sense la imatge', async ({ page, request }) => {
  await openHome(page);
  const link = page.getByRole('link', { name: 'Obre la ubicació a Google Maps' });
  await expect(link).toHaveAttribute(
    'href',
    'https://www.google.com/maps/place/Casa+de+col%C3%B2nies+Llar+Sant+Pau/@42.2617445,2.3719776,15z/data=!4m9!3m8!1s0x12a549655a85b9c9:0xd212c5fa84cb4d3b!5m2!4m1!1i2!8m2!3d42.2617445!4d2.3719776!16s%2Fg%2F11b6hqf97h',
  );
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener');
  const box = await link.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(await page.locator('img[src*="map.png"]').count()).toBe(0);
  expect((await request.get('/photos/map.png')).status()).toBe(404);
});

test('canvi 5: «On som?» i el botó, centrats i amb una línia blanca a sobre, com a la proposta', async ({ page }) => {
  await openHome(page);
  const title = page.locator('.homepage__lacasa h2.on-som');
  const style = await title.evaluate((el) => {
    const s = getComputedStyle(el);
    return { align: s.textAlign, border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}` };
  });
  expect(style).toEqual({ align: 'center', border: '1px solid rgb(255, 255, 255)' });
  const center = page.viewportSize().width / 2;
  const button = await page.getByRole('link', { name: 'Obre la ubicació a Google Maps' }).boundingBox();
  expect(Math.abs(button.x + button.width / 2 - center), 'botó centrat').toBeLessThanOrEqual(2);
});

test('revisió amb la proposta: títol a la part de baix de la foto i «On som?» en Fraunces', async ({ page }) => {
  await openHome(page);
  const title = await page.locator('.slide__title h1').boundingBox();
  const photo = await page.locator('.homepage .slider').boundingBox();
  // El centre del títol, a la meitat de baix de la foto.
  expect(title.y + title.height / 2).toBeGreaterThan(photo.y + photo.height / 2);
  const width = page.viewportSize().width;
  const expected = Math.min(160, Math.max(40, 8 + 0.09 * width));
  const size = await page.locator('.slide__title h1').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(Math.abs(size - expected), `mida del títol: ${size}`).toBeLessThanOrEqual(1);
  expect(await page.locator('h2.on-som').evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^Fraunces/);
});

// Revisió (2026-11-25): «Llar Sant Pau» es veu sencer sense desplaçar-se, a l'escriptori, al mòbil i en horitzontal.
// La foto no passa de l'alçada de la pantalla menys el menú; al mòbil vertical fa entre el 50 % i el 60 % de la pantalla.
const PANTALLES = [
  [1920, 1080],
  [1366, 768],
  [1280, 720],
  [768, 1024],
  [375, 812],
  [320, 568],
  [800, 400],
];
for (const [width, height] of PANTALLES) {
  test(`el títol es veu sencer sense desplaçar-se a ${width}×${height}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'escriptori', 'les mides de pantalla les posa la prova');
    await page.setViewportSize({ width, height });
    await openHome(page);
    const title = await page.locator('.slide__title h1').boundingBox();
    const photo = await page.locator('.homepage .slider').boundingBox();
    expect(title.y + title.height, 'el títol acaba dins de la pantalla').toBeLessThanOrEqual(height);
    expect(title.y, 'el títol és dins de la foto').toBeGreaterThanOrEqual(photo.y);
    expect(title.y + title.height, 'el títol és dins de la foto').toBeLessThanOrEqual(photo.y + photo.height);
    expect(title.x, 'no surt per l’esquerra').toBeGreaterThanOrEqual(0);
    expect(title.x + title.width, 'no surt per la dreta').toBeLessThanOrEqual(width);
    expect(photo.y + photo.height, 'la foto no passa de la pantalla').toBeLessThanOrEqual(height + 1);
    if (height > width) {
      expect(photo.height / height, 'foto del mòbil vertical').toBeGreaterThanOrEqual(0.5);
      expect(photo.height / height, 'foto del mòbil vertical').toBeLessThanOrEqual(0.6);
    }
  });
}
