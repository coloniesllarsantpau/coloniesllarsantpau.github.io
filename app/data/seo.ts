// Metadades de cercadors i xarxes socials: una sola font per a l'HTML generat (hook `prerender:generate` de
// nuxt.config.ts) i per a `useHead` de cada pàgina. Si es canvia un text, cal canviar-lo també a
// tests/validacio/tests/seo.spec.js, que té els valors escrits.
import { contact } from './contact';
import { hikes } from './hikes';
import { home } from './home';
import { services } from './services';

export const SITE_URL = 'https://coloniesllarsantpau.com';
export const SITE_NAME = 'Llar Sant Pau';
export const SHARE_IMAGE = {
  path: '/compartir/llar-sant-pau.jpg',
  width: 1200,
  height: 630,
  alt: 'Façana de pedra de la masia de la casa de colònies Llar Sant Pau, amb el campanar al darrere',
};

export interface RouteSeo {
  // Títol: fins a 60 caràcters.
  title: string;
  // Descripció: de 70 a 160 caràcters.
  description: string;
  // Ruta sense barra final, tret de la portada ('/').
  path: string;
}

export const seoRoutes: RouteSeo[] = [
  {
    path: '/',
    title: 'Llar Sant Pau | Casa de colònies a Sant Pau de Segúries',
    description:
      'Llar Sant Pau és una casa de colònies a Sant Pau de Segúries, al Ripollès, amb cuina casolana, piscina i molt espai per a escoles, esplais i grups.',
  },
  {
    path: '/lacasa',
    title: 'La casa | Llar Sant Pau, casa de colònies al Ripollès',
    description:
      'Coneix la casa de colònies Llar Sant Pau: tres plantes amb dormitoris de 14, 26 i 28 llits, sales per a activitats, edificis annexos i cuina-menjador.',
  },
  {
    path: '/serveis',
    title: 'Serveis | Llar Sant Pau, casa de colònies amb piscina',
    description:
      'Serveis de la casa de colònies Llar Sant Pau: piscina, tobogan aquàtic, camp multiesports, barbacoes, wifi i projector, equip de música i més.',
  },
  {
    path: '/excursions',
    title: 'Excursions | Llar Sant Pau, colònies al Ripollès',
    description:
      'Excursions des de la casa de colònies Llar Sant Pau: la Via Romana, la Ruta del Ferro i del Carbó, la vall de Camprodon, Vallter 2000 i Molló Parc.',
  },
  {
    path: '/fotos',
    title: 'Fotos de la casa | Llar Sant Pau, colònies al Ripollès',
    description:
      'Galeria de fotos de la casa de colònies Llar Sant Pau, a Sant Pau de Segúries: dormitoris, sales, cuina, menjadors, banys, piscina i entorns.',
  },
  {
    path: '/collaboradors',
    title: 'Col·laboradors | Llar Sant Pau, casa de colònies',
    description:
      'La casa de colònies Llar Sant Pau ofereix activitats per a grups a través d’empreses externes col·laboradores. Aquí en trobareu algunes.',
  },
  {
    path: '/contacte',
    title: 'Contacte i reserves | Llar Sant Pau, casa de colònies',
    description:
      'Contacta amb la casa de colònies Llar Sant Pau, a Sant Pau de Segúries, per fer reserves i demanar més informació: telèfon i correu electrònic.',
  },
];

export const business = {
  name: SITE_NAME,
  locality: 'Sant Pau de Segúries',
  // Capacitat oficial confirmada per la casa el 2026-11-23.
  capacity: 76,
  instagram: 'https://www.instagram.com/llarsantpau',
};

// URL canònica: amb barra final, com les serveix Pages després del 301.
export function canonicalUrl(path: string): string {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}/`;
}

export function findSeo(path: string): RouteSeo {
  const seo = seoRoutes.find((route) => route.path === path);
  if (!seo) throw new Error(`Sense metadades SEO per a la ruta ${path}`);
  return seo;
}

export interface SeoHead {
  title: string;
  meta: Record<string, string>[];
  link: Record<string, string>[];
}

// Etiquetes del <head> d'una ruta. Sense `path`, és el fallback (200.html): títol i descripció de la portada, sense
// `canonical` ni `og:url`.
export function seoHead(path?: string): SeoHead {
  const seo = findSeo(path ?? '/');
  const meta = [
    { name: 'description', content: seo.description },
    { property: 'og:title', content: seo.title },
    { property: 'og:description', content: seo.description },
    ...(path ? [{ property: 'og:url', content: canonicalUrl(path) }] : []),
    { property: 'og:type', content: 'website' },
    { property: 'og:locale', content: 'ca_ES' },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:image', content: `${SITE_URL}${SHARE_IMAGE.path}` },
    { property: 'og:image:width', content: String(SHARE_IMAGE.width) },
    { property: 'og:image:height', content: String(SHARE_IMAGE.height) },
    { property: 'og:image:alt', content: SHARE_IMAGE.alt },
    { name: 'twitter:card', content: 'summary_large_image' },
  ];
  const link = path ? [{ rel: 'canonical', href: canonicalUrl(path) }] : [];
  return { title: seo.title, meta, link };
}

// Dades estructurades (JSON-LD). Només dades confirmades i que la web ja publica: sense adreça completa fins que la casa
// la fixi (PRO-2). La portada porta la casa (LodgingBusiness) i el web (WebSite); cada altra ruta, la seva posició
// (BreadcrumbList), i /excursions, també la llista d'excursions. El hook `prerender:generate` de nuxt.config.ts les posa
// a l'HTML abans de calcular la CSP. Si es canvia res, cal canviar-ho també a tests/validacio/tests/seo.spec.js.
const BUSINESS_ID = `${SITE_URL}/#casa`;
const WEBSITE_ID = `${SITE_URL}/#web`;

// Coordenades del lloc de Google Maps que enllaça la portada (`home.mapUrl`).
const GEO = { latitude: 42.2617445, longitude: 2.3719776 };

// Descripció per als cercadors i els agents d'IA, feta amb les dades de /lacasa, /serveis i la portada.
export const BUSINESS_DESCRIPTION =
  'Casa de colònies a Sant Pau de Segúries (Ripollès, Pirineu de Girona, Catalunya). És una antiga rectoria de tres ' +
  'plantes, amb edificis annexos i molt d’espai per a grups grans: 76 places en dormitoris de 14, 26 i 28 llits, ' +
  'menjador per a 85 persones, sala de 70 m², piscina amb tobogan aquàtic i un gran camp de gespa. Cuina casolana amb ' +
  'productes de proximitat. Acull escoles, casals, grups d’esplai, famílies i grups.';

const KEYWORDS = [
  'casa de colònies',
  'colònies escolars',
  'casals d’estiu',
  'esplais i agrupaments',
  'famílies',
  'grups grans',
  'casa amb piscina',
  'Ripollès',
  'Pirineu',
  'Girona',
  'Catalunya',
];

const PHOTOS = [
  SHARE_IMAGE.path,
  '/photos/Llar_Sant_Pau_Piscina.webp',
  '/photos/Llar_Sant_Pau_Habitacio_28.webp',
  '/photos/Llar_Sant_Pau_Menjador.webp',
  '/photos/Llar_Sant_Pau_Camp.webp',
];

function absoluteUrl(path: string): string {
  return `${SITE_URL}${encodeURI(path)}`;
}

// Sant Pau de Segúries, dins del Ripollès, de la província de Girona i de Catalunya: perquè la casa encaixi tant amb una
// consulta pel poble com per la comarca, la província o tot Catalunya.
const PLACE = {
  '@type': 'City',
  name: business.locality,
  containedInPlace: {
    '@type': 'AdministrativeArea',
    name: 'Ripollès',
    containedInPlace: {
      '@type': 'AdministrativeArea',
      name: 'Província de Girona',
      containedInPlace: { '@type': 'AdministrativeArea', name: 'Catalunya' },
    },
  },
};

export function lodgingBusinessJsonLd() {
  return {
    '@type': 'LodgingBusiness',
    '@id': BUSINESS_ID,
    name: business.name,
    description: BUSINESS_DESCRIPTION,
    url: canonicalUrl('/'),
    image: PHOTOS.map(absoluteUrl),
    telephone: contact.phones.map((phone) => phone.href.replace(/^tel:/, '')),
    ...(contact.email ? { email: contact.email } : {}),
    sameAs: [business.instagram],
    maximumAttendeeCapacity: business.capacity,
    address: {
      '@type': 'PostalAddress',
      addressLocality: business.locality,
      addressRegion: 'Girona',
      addressCountry: 'ES',
    },
    geo: { '@type': 'GeoCoordinates', ...GEO },
    hasMap: home.mapUrl,
    containedInPlace: PLACE,
    amenityFeature: services.map((service) => ({
      '@type': 'LocationFeatureSpecification',
      name: service.title,
      value: true,
    })),
    keywords: KEYWORDS.join(', '),
    knowsLanguage: 'ca',
  };
}

function webSiteJsonLd() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: canonicalUrl('/'),
    name: SITE_NAME,
    inLanguage: 'ca',
    publisher: { '@id': BUSINESS_ID },
  };
}

// Nom curt de la ruta per a la ruta de navegació: la part del títol abans de « | ».
function breadcrumbJsonLd(path: string) {
  const name = findSeo(path).title.split(' | ')[0];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: canonicalUrl('/') },
      { '@type': 'ListItem', position: 2, name, item: canonicalUrl(path) },
    ],
  };
}

function hikesJsonLd() {
  return {
    '@type': 'ItemList',
    name: 'Excursions des de la casa de colònies Llar Sant Pau',
    itemListElement: hikes.map((hike, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'TouristAttraction',
        name: hike.title,
        description: hike.description.replace(/\s+/g, ' ').trim(),
        image: absoluteUrl(hike.imageUrl),
      },
    })),
  };
}

// JSON-LD d'una ruta (sense barra final, tret de la portada), en un sol bloc amb `@graph`.
export function jsonLdFor(path: string) {
  findSeo(path);
  const graph: object[] = path === '/' ? [lodgingBusinessJsonLd(), webSiteJsonLd()] : [breadcrumbJsonLd(path)];
  if (path === '/excursions') graph.push(hikesJsonLd());
  return { '@context': 'https://schema.org', '@graph': graph };
}
