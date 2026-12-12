// Canvis volguts respecte de la referència, cadascun amb el motiu. Els fan servir visual, layout, text, enllacos,
// espais i fitxers: un element declarat aquí s'amaga (o es treu) a totes dues bandes abans de comparar, i qualsevol
// altra diferència fa fallar la prova.
//
// Dos conjunts, segons contra què es valida (scripts/valida.sh):
// - `gh-pages`: contra la web publicada del 2023 (origin/gh-pages, per defecte). És la suma de tots els canvis.
// - `pas`: contra la sortida del pas anterior (VALIDA_REF_DIR). Només el canvi del pas en curs: cada pas el substitueix.
//
// Camps d'una entrada (tots opcionals llevat de `motiu`):
// - `rutes`: llista de rutes o '*' (per defecte, '*'); `mides`: ['mobil'] o ['escriptori'] (per defecte, totes dues).
// - `amaga`: selectors que s'amaguen a visual i layout, i que es treuen del DOM a text i enllacos.
// - `pixels: false`: la pàgina sencera no es compara píxel a píxel (visual.spec.js), perquè canvia tota; es desen
//   les dues captures com a adjunts. `capcalera: false` i `peu: false`: el mateix per a layout.spec.js.
// - `textAfegit`, `textTret`: línies de text que només són a la web nova o a la referència.
// - `enllacosAfegits`, `enllacosTrets`: enllaços ({ href, text }) que només són a la web nova o a la referència.
//
// `FITXERS` són els fitxers públics que poden ser diferents d'origin/gh-pages, amb el motiu. fitxers.spec.js i
// sw-retirada.spec.js comparen sempre amb origin/gh-pages (.referencia/), també en mode `pas`.

const HTML_SHELL =
  "HTML generat pel build, prerenderitzat amb el contingut (IA-1): enllaça els actius de _nuxt/, el text es compara a text.spec.js i agents-ia.spec.js, i les metadades (títol, descripció, canonical, Open Graph i JSON-LD) a seo.spec.js";
const NO_METADATA = "sense les metadades EXIF/XMP (càmera, sèrie de l'objectiu); els píxels són idèntics";

const FITXERS = {
  '200.html': HTML_SHELL,
  'index.html': HTML_SHELL,
  'lacasa/index.html': HTML_SHELL,
  'serveis/index.html': HTML_SHELL,
  'excursions/index.html': HTML_SHELL,
  'fotos/index.html': HTML_SHELL,
  'collaboradors/index.html': HTML_SHELL,
  'contacte/index.html': HTML_SHELL,
  'robots.txt': "fitxer nou: permet tot, també als agents d'IA per nom (IA-2), i apunta al sitemap; el cobreix seo.spec.js",
  'sitemap.xml': 'fitxer nou: les 7 URL canòniques amb lastmod (IA-3); el cobreix seo.spec.js',
  'compartir/llar-sant-pau.jpg': 'fitxer nou: imatge per compartir en xarxes (1200x630); la cobreix seo.spec.js',
  'photos/Llar_Sant_Pau_Bany_Habitacio.webp': NO_METADATA,
  'photos/Llar_Sant_Pau_Bany_Habitacio_26.webp': NO_METADATA,
  'photos/Llar_Sant_Pau_Bany_Habitacio_Minusvalids.webp': NO_METADATA,
  'photos/Llar_Sant_Pau_Bany_Infermeria.webp': NO_METADATA,
  'photos/Llar_Sant_Pau_Banys_Noies.webp': NO_METADATA,
  'photos/Llar_Sant_Pau_Sala_Primer_Pis.webp': NO_METADATA,
  'photos/Llar_Sant_Pau_Sala_Segon_Pis.webp': NO_METADATA,
  'photos/map.png':
    'retirada (pla 038, T7): captura de Google Maps amb preus d\'altres allotjaments; a la portada hi ha un enllaç de text',
  ...Object.fromEntries(
    [
      'Aeonik-Medium.otf',
      'Aeonik-MediumItalic.otf',
      'Aeonik-Regular.otf',
      'Aeonik-RegularItalic.otf',
      'Poppins-Medium.ttf',
      'Poppins-Regular.ttf',
      'QueensTrial-Medium.ttf',
      'QueensTrial-MediumItalic.ttf',
      'QueensTrial-Regular.ttf',
      'QueensVarItalicTrial.ttf',
      'QueensVarTrial.ttf',
    ].map((file) => [`fonts/${file}`, 'tipografia retirada (pla 038, T2): versió de prova o comercial, sense llicència per a la web']),
  ),
  'fonts/fraunces/Fraunces-wght.woff2': 'tipografia nova dels títols (OFL, pla 038, T2); la cobreix tipografies.spec.js',
  'fonts/fraunces/Fraunces-Italic-wght.woff2': 'cursiva de la tipografia dels títols (OFL, pla 038, T2)',
  'fonts/fraunces/OFL.txt': 'llicència de Fraunces, que l\'OFL demana distribuir amb la tipografia',
  'fonts/atkinson-hyperlegible-next/AtkinsonHyperlegibleNext-wght.woff2':
    'tipografia nova del text (OFL, pla 038, T2); la cobreix tipografies.spec.js',
  'fonts/atkinson-hyperlegible-next/OFL.txt': 'llicència d\'Atkinson Hyperlegible Next, que l\'OFL demana distribuir amb la tipografia',
  'icons/ping-pong.svg': 'icona nova del servei «Ping-pong» (pla 039), dibuix propi; la cobreix serveis.spec.js',
  'icons/karaoke.svg': 'icona nova del servei «Karaoke» (pla 039), dibuix propi; la cobreix serveis.spec.js',
  'icons/sortides-guiades.svg': 'icona nova del servei «Sortides guiades» (pla 039), dibuix propi; la cobreix serveis.spec.js',
};

// Canvis de cada pas del pla 038, per reaprofitar-los als dos conjunts.
const TIPOGRAFIES = {
  motiu: 'T2: Fraunces als títols i Atkinson Hyperlegible Next al text, a totes les rutes (canvi 3 de la proposta)',
  pixels: false,
  capcalera: false,
  peu: false,
};

const INVISIBLES = {
  motiu:
    'T3: lang="ca", enllaç «Salta al contingut» (fora de la pantalla fins que té el focus) i contorn de focus; no es veu sense teclat',
  textAfegit: ['Salta al contingut'],
  enllacosAfegits: [{ href: '#contingut', text: 'Salta al contingut' }],
};

// Amb lang="ca", Atkinson aplica la forma catalana de la «l·l» (punt volat més estret): «COL·LABORADORS» fa 4 px menys i
// el menú d'escriptori es desplaça 2 px. El menú mòbil és fora de la pantalla.
const LL_CATALANA = {
  motiu: 'T3: forma catalana de la «l·l» amb lang="ca" a «COL·LABORADORS»: el menú d\'escriptori es desplaça 2 px',
  mides: ['escriptori'],
  capcalera: false,
};

const MENU_FRANJA = {
  motiu: 'T4: a la portada d\'escriptori, el menú és en una franja blava i la foto comença a sota (canvi 1); la pàgina fa 161 px més (113 després de T11)',
  rutes: ['/'],
  mides: ['escriptori'],
  pixels: false,
};

const TITOL_FRANJA = {
  motiu: 'T5: franja de tinta al 55 % darrere de «Llar Sant Pau», i el nom un 20 % més petit (canvi 2)',
  rutes: ['/'],
  amaga: ['.homepage .slider'],
};

const GROC_CLAR = {
  motiu: 'T6: les paraules ressaltades de la portada en groc clar #f2c044 (canvi 4)',
  rutes: ['/'],
  amaga: ['.homepage strong.color-secondary'],
};

const MAPA_URL =
  'https://www.google.com/maps/place/Casa+de+col%C3%B2nies+Llar+Sant+Pau/@42.2617445,2.3719776,15z/data=!4m9!3m8!1s0x12a549655a85b9c9:0xd212c5fa84cb4d3b!5m2!4m1!1i2!8m2!3d42.2617445!4d2.3719776!16s%2Fg%2F11b6hqf97h';
const MAPA_BOTO = {
  motiu: 'T7: la imatge del mapa passa a ser un botó, «Obre la ubicació a Google Maps» (canvi 5); la portada fa menys alçada',
  rutes: ['/'],
  pixels: false,
  textAfegit: ['Obre la ubicació a Google Maps'],
  enllacosTrets: [{ href: MAPA_URL, text: '' }],
  enllacosAfegits: [{ href: MAPA_URL, text: 'Obre la ubicació a Google Maps' }],
};

const MENU_ENTRADES = [
  ['/lacasa', 'LA CASA'],
  ['/serveis', 'SERVEIS'],
  ['/excursions', 'EXCURSIONS'],
  ['/fotos', 'FOTOS'],
  ['/collaboradors', 'COL·LABORADORS'],
  ['/contacte', 'CONTACTE'],
];

const MENU_MOBIL = {
  motiu:
    'T8: al mòbil, el botó del menú diu «Menú» i la barra i el panell són blaus en lloc de negres; tancat, el panell no es veu ni rep el focus (canvi 7)',
  mides: ['mobil'],
  pixels: false,
  capcalera: false,
  // «Menú» amb text-transform: uppercase (innerText el dona en majúscules).
  textAfegit: ['MENÚ'],
  // Tancat, el panell és `visibility: hidden`: les entrades ja no compten com a text visible (abans eren fora de la
  // pantalla, però «visibles» i amb parada de Tab). Els enllaços continuen al DOM amb el mateix destí.
  textTret: MENU_ENTRADES.map(([, text]) => text),
  enllacosTrets: MENU_ENTRADES.map(([href, text]) => ({ href, text })),
  enllacosAfegits: MENU_ENTRADES.map(([href]) => ({ href, text: '' })),
};

const ON_SOM_CENTRAT = {
  motiu: 'T7b: «On som?» i el botó del mapa centrats, amb una línia blanca a sobre, com a la proposta gràfica (canvi 5)',
  rutes: ['/'],
  pixels: false,
};

// Revisió contra la proposta gràfica (2026-11-25): el títol de la portada, a baix i amb la mida de la proposta (canvi 2),
// «On som?» en Fraunces (canvi 3) i «MENÚ» en majúscules (canvi 7).
const REVISIO_PORTADA = {
  motiu: 'T10: títol de la portada a baix i amb la mida de la proposta, i «On som?» en Fraunces',
  rutes: ['/'],
  pixels: false,
};
const REVISIO_MENU = {
  motiu: 'T10: el botó del menú del mòbil diu «MENÚ» en majúscules i negreta, com a la proposta',
  mides: ['mobil'],
  pixels: false,
  capcalera: false,
  textTret: ['Menú'],
  textAfegit: ['MENÚ'],
};

// Revisió (2026-11-25, decisió de l'Adrià): la franja del menú d'escriptori fa 112 px a totes les rutes, com a la
// proposta. Tot el contingut puja 48 px: la pàgina fa 48 px menys i la capçalera no es pot comparar.
const FRANJA_112 = {
  motiu: 'T11: la franja del menú d\'escriptori fa 112 px a totes les rutes (abans, 160 px); la pàgina fa 48 px menys',
  mides: ['escriptori'],
  pixels: false,
  capcalera: false,
};

// Revisió (2026-11-25): la foto de la portada no passa de l'alçada de la pantalla menys el menú (com a la maqueta,
// 85vh), perquè «Llar Sant Pau» es vegi sense desplaçar-se; al mòbil vertical fa el 55 % de la pantalla. A l'escriptori
// la portada fa menys alçada i al mòbil, més.
const FOTO_PANTALLA = {
  motiu: 'T12: la foto de la portada cap a la pantalla i el nom es veu sense desplaçar-se; al mòbil, la foto fa el 55 % de la pantalla',
  rutes: ['/'],
  pixels: false,
};

// Pla 039: tres serveis nous a /serveis/, amb icona pròpia. La pàgina creix una fila.
const SERVEIS_NOUS = {
  motiu: '039 T3: tres serveis nous a /serveis/ (Ping-pong, Karaoke i Sortides guiades); la pàgina creix una fila',
  rutes: ['/serveis/'],
  pixels: false,
  textAfegit: ['Ping-pong', 'Karaoke', 'Sortides guiades'],
};

const CONJUNTS = {
  'gh-pages': {
    canvis: [TIPOGRAFIES, INVISIBLES, LL_CATALANA, MENU_FRANJA, TITOL_FRANJA, GROC_CLAR, MAPA_BOTO, ON_SOM_CENTRAT, MENU_MOBIL, FRANJA_112, FOTO_PANTALLA, SERVEIS_NOUS],
  },
  pas: {
    // Cada pas posa aquí només el seu canvi. Agents d'IA (IA-1 a IA-4): cap canvi visible.
    canvis: [],
  },
};

const NOM = process.env.CANVIS_ESPERATS || 'gh-pages';
if (!CONJUNTS[NOM]) throw new Error(`CANVIS_ESPERATS desconegut: ${NOM}`);
const conjunt = CONJUNTS[NOM];

function aplica(entrada, route, project) {
  const rutes = entrada.rutes || '*';
  if (rutes !== '*' && !rutes.includes(route)) return false;
  if (entrada.mides && !entrada.mides.includes(project)) return false;
  return true;
}

// Canvis que valen per a una ruta i una mida (`mobil` o `escriptori`, el nom del projecte de Playwright).
function canvisPer(route, project) {
  const entrades = conjunt.canvis.filter((entrada) => aplica(entrada, route, project));
  return {
    motius: entrades.map((entrada) => entrada.motiu),
    amaga: entrades.flatMap((entrada) => entrada.amaga || []),
    pixels: entrades.every((entrada) => entrada.pixels !== false),
    capcalera: entrades.every((entrada) => entrada.capcalera !== false),
    peu: entrades.every((entrada) => entrada.peu !== false),
    textAfegit: entrades.flatMap((entrada) => entrada.textAfegit || []),
    textTret: entrades.flatMap((entrada) => entrada.textTret || []),
    enllacosAfegits: entrades.flatMap((entrada) => entrada.enllacosAfegits || []),
    enllacosTrets: entrades.flatMap((entrada) => entrada.enllacosTrets || []),
  };
}

// Amaga (o treu del DOM, amb `remove`) els elements declarats, igual a la web i a la referència.
async function amagaCanvis(page, selectors, { remove = false } = {}) {
  if (!selectors.length) return;
  if (remove) {
    await page.evaluate((list) => list.forEach((sel) => document.querySelectorAll(sel).forEach((el) => el.remove())), selectors);
  } else {
    await page.addStyleTag({ content: `${selectors.join(', ')} { visibility: hidden !important; }` });
  }
}

module.exports = { NOM, fitxers: FITXERS, canvisPer, amagaCanvis };
