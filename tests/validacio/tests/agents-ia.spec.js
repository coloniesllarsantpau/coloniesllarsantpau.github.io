const { test, expect } = require('@playwright/test');
const routes = require('./routes');

// IA-1: els cercadors i els agents d'IA (GPTBot, ClaudeBot, OAI-SearchBot, PerplexityBot...) no executen JavaScript. El
// text de cada ruta ha de ser a l'HTML tal com el reben, dins de <body>. Textos escrits a propòsit: si canvia el
// contingut d'una pàgina, cal canviar-lo també aquí.
const TEXTS = {
  '/': ['Sant Pau de Segúries', 'cuina casolana amb productes de proximitat', 'Obre la ubicació a Google Maps'],
  '/lacasa/': ['dormitori gran amb 28 llits', 'dormitori de 26 llits', 'dormitori de 14 llits', 'capacitat per a 85 persones'],
  '/serveis/': ['Piscina', 'Tobogan aquàtic', 'Ping-pong', 'Karaoke', 'Sortides guiades'],
  '/excursions/': ['La Via Romana', 'Ruta del Ferro i del Carbó', 'Vall de Camprodon', 'Vallter 2000'],
  '/fotos/': ['Habitació 14 llits', 'Habitació 28 llits', 'Tobogan aquàtic'],
  '/collaboradors/': ['EDR Events', 'Alt ter'],
  '/contacte/': ['649 57 20 88', '972 721 270', 'info@coloniesllarsantpau.com'],
};

// Text de <body> sense etiquetes ni scripts, amb les entitats bàsiques descodificades i els espais normalitzats.
function bodyText(html) {
  const body = html.slice(html.indexOf('<body'));
  return body
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');
}

test('hi ha textos per a les 7 rutes', () => {
  expect(Object.keys(TEXTS).sort()).toEqual([...routes].sort());
});

for (const route of routes) {
  for (const userAgent of ['GPTBot/1.2 (+https://openai.com/gptbot)', 'ClaudeBot/1.0 (+claudebot@anthropic.com)']) {
    test(`${route}: el text és a l'HTML sense JavaScript (${userAgent.split('/')[0]})`, async ({ request }) => {
      const res = await request.get(route, { headers: { 'User-Agent': userAgent } });
      expect(res.status()).toBe(200);
      const html = await res.text();
      expect(html, 'el contenidor de Nuxt no és buit').not.toContain('<div id="__nuxt"></div>');
      const text = bodyText(html);
      for (const wanted of TEXTS[route]) expect(text, wanted).toContain(wanted);
    });
  }
}

test("/fotos/: les fotos són a l'HTML sense JavaScript, amb el seu alt", async ({ request }) => {
  const html = await (await request.get('/fotos/')).text();
  expect(html).toContain('src="/photos/Llar_Sant_Pau_Piscina.webp"');
  expect(html).toContain('alt="Piscina envoltada de gespa, amb el bosc al fons"');
});
