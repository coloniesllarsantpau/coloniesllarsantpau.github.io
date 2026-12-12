import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import { jsonLdFor, seoHead } from './app/data/seo';

// CSP per <meta> (Pages no deixa posar capçaleres). Els scripts en línia de Nuxt (importmap i window.__NUXT__)
// canvien a cada build: se'n calcula el hash a l'HTML generat en lloc de permetre 'unsafe-inline'.
// frame-ancestors, report-uri i sandbox no funcionen per <meta>.
function buildCsp(html: string): string {
  const hashes = [...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)]
    .filter((match) => !/type="application\/json"/.test(match[0]))
    .map((match) => `'sha256-${createHash('sha256').update(match[1]).digest('base64')}'`);
  return [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

function escapeAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderTag(name: string, attributes: Record<string, string>): string {
  const rendered = Object.entries(attributes).map(([key, value]) => ` ${key}="${escapeAttribute(value)}"`);
  return `<${name}${rendered.join('')}>`;
}

// Amb ssr: true (agents d'IA, IA-1) cada ruta es prerenderitza amb el seu contingut, i `useHead(seoHead('/ruta'))` de
// cada pàgina ja escriu el títol i les metadades a l'HTML. Aquí només queda:
// - el JSON-LD de cada ruta (`jsonLdFor`), que s'injecta abans de calcular la CSP (és un <script> en línia i en cal el
//   hash);
// - `200.html`, el fallback SPA que no renderitza cap pàgina: s'hi posen el títol i la descripció de la portada, sense
//   `canonical` ni `og:url`, en lloc del <title> genèric.
function injectSeo(html: string, route: string): string {
  if (route === '/200.html') {
    const head = seoHead();
    const tags = [
      `<title>${escapeAttribute(head.title)}</title>`,
      ...head.meta.map((meta) => renderTag('meta', meta)),
      ...head.link.map((link) => renderTag('link', link)),
    ];
    return html.replace(/<title>[\s\S]*?<\/title>/, () => tags.join(''));
  }
  // Les rutes prerenderitzades són '/' i '/lacasa', sense barra final.
  const path = route === '/index.html' ? '/' : route.replace(/(.)\/$/, '$1');
  // Sense `<` dins del JSON, perquè no pugui tancar l'etiqueta.
  const json = JSON.stringify(jsonLdFor(path)).replace(/</g, '\\u003c');
  return html.replace('</head>', () => `<script type="application/ld+json">${json}</script></head>`);
}

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  modules: ['@nuxt/eslint'],
  // Prerenderitzat amb el contingut (IA-1): els robots que no executen JavaScript (cercadors i agents d'IA) veuen el
  // text de cada pàgina. Abans era `ssr: false` i l'HTML de totes les rutes era el mateix i buit.
  ssr: true,
  // La càrrega útil va dins de l'HTML (`__NUXT_DATA__`): sense fitxers `_payload.json` nous a la sortida.
  experimental: { payloadExtraction: false },
  app: {
    head: {
      title: 'Llar Sant Pau',
      // Català (pla 038). Abans era "en" perquè, amb "ca", Chromium triava una altra tipografia de reserva per a la «·»;
      // Atkinson Hyperlegible Next i Fraunces ja tenen la «·».
      htmlAttrs: { lang: 'ca' },
      meta: [
        { name: 'format-detection', content: 'telephone=no' },
        { name: 'referrer', content: 'strict-origin-when-cross-origin' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'stylesheet', href: '/vendor/phosphor-icons.css' },
      ],
    },
  },
  css: ['~/assets/styles/tailwind.css', '~/assets/styles/main.scss'],
  vite: {
    plugins: [tailwindcss()],
    css: {
      preprocessorOptions: {
        scss: {
          // Variables SCSS disponibles a tots els fitxers (abans, @nuxtjs/style-resources).
          additionalData: `@use "${fileURLToPath(new URL('./app/assets/styles/variables', import.meta.url))}" as *;\n`,
        },
      },
    },
  },
  devtools: { enabled: false },
  telemetry: false,
  hooks: {
    'nitro:init': (nitro) => {
      nitro.hooks.hook('prerender:generate', (route) => {
        if (!route.fileName?.endsWith('.html') || !route.contents) return;
        route.contents = injectSeo(route.contents, route.route);
        const csp = `<meta http-equiv="Content-Security-Policy" content="${buildCsp(route.contents)}">`;
        // Just després de <meta charset>, abans de qualsevol script.
        route.contents = route.contents.replace(/(<meta charset="utf-8">)/, `$1${csp}`);
      });
    },
  },
  nitro: {
    preset: 'static',
    output: {
      // La mateixa carpeta de sortida que abans (docs/): és el publish_dir del workflow.
      publicDir: fileURLToPath(new URL('./docs', import.meta.url)),
    },
    prerender: {
      routes: ['/', '/lacasa', '/serveis', '/excursions', '/fotos', '/collaboradors', '/contacte'],
      // Sense 404.html: una ruta inexistent mostra la pàgina 404 de Pages.
      ignore: ['/404.html'],
    },
  },
});
