const { test, expect } = require('@playwright/test');
const routes = require('./routes');
const { watchPage, loadEverything } = require('./helpers');

// Pla 038, T8 (canvi 7): menú del mòbil amb un botó «Menú» que es fa servir amb el teclat, panell blau, Escape per
// tancar i, tancat, cap parada de Tab amagada. Només al mòbil: a l'escriptori el botó no es veu.

for (const route of routes) {
  test(`${route}: el menú del mòbil s'obre i es tanca amb el teclat`, async ({ page, baseURL }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobil', 'el botó del menú només hi és al mòbil');
    const problems = watchPage(page, baseURL);
    await page.goto(route);
    await loadEverything(page);

    const button = page.getByRole('button', { name: 'Menú' });
    const panel = page.locator('#menu-principal');
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveAttribute('aria-controls', 'menu-principal');
    expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);

    // Tancat: el panell no es veu i els seus enllaços no reben el focus. La segona parada de Tab és el botó
    // (la primera, «Salta al contingut»).
    await expect(panel).toBeHidden();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(button).toBeFocused();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement.closest('#menu-principal')), 'el focus no entra al panell tancat').toBe(false);

    // Obert amb Enter: panell blau, les 7 entrades enfocables i el contingut de sota, inert.
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).toBeVisible();
    expect(await panel.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(63, 77, 153)');
    expect(await page.evaluate(() => document.getElementById('contingut').inert)).toBe(true);
    // Focus en groc clar sobre el blau del panell.
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => getComputedStyle(document.activeElement).outlineColor)).toBe('rgb(242, 192, 68)');
    await button.focus();
    const visited = new Set();
    for (let i = 0; i < 7; i++) {
      await page.keyboard.press('Tab');
      visited.add(await page.evaluate(() => document.activeElement.getAttribute('href')));
    }
    expect([...visited].sort()).toEqual(['/', '/collaboradors', '/contacte', '/excursions', '/fotos', '/lacasa', '/serveis']);

    // L'entrada de la ruta actual es veu sobre el blau: groc clar a totes les rutes.
    if (route !== '/') {
      const active = panel.locator(`a[href="${route.replace(/\/$/, '')}"] .main-navigation-item__content`);
      expect(await active.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(242, 192, 68)');
    }

    // Escape tanca i torna el focus al botó.
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
    await expect(panel).toBeHidden();
    expect(await page.evaluate(() => document.getElementById('contingut').inert)).toBe(false);
    expect(problems, 'errors de consola i recursos').toEqual([]);
  });
}

test('a l’escriptori el botó del menú no es veu i el menú sí', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'escriptori', 'només a l’escriptori');
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.toggle-menu')).toBeHidden();
  await expect(page.locator('#menu-principal a[href="/lacasa"]')).toBeVisible();
});
