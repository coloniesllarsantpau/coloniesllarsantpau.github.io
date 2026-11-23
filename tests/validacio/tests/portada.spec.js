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
