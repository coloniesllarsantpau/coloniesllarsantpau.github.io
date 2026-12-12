# Llar Sant Pau (web)

Web estàtica de les colonies Llar Sant Pau, generada amb Nuxt.

## Stack

Nuxt 4 (Vue 3, TypeScript) amb Node 26 LTS (versions fixades), `ssr: true` i prerenderitzat de les 7 rutes amb el seu contingut (agents d'IA, IA-1), i `experimental.payloadExtraction: false` (cap `_payload.json`). Generació estàtica a `docs/` (ignorat per git).

- Hidratació: l'HTML es genera a `/ruta` però Pages el serveix a `/ruta/`. Tot el que depengui de la ruta ha de fer servir `currentPath` del layout (sense barra final). Una etiqueta HTML mal escrita trenca la hidratació, i en producció Vue només diu «Hydration completed but contains mismatches»: per trobar-la, cal un build temporal amb `__VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true'` a `vite.define`, que no es desa. `window` i `document`, només a `onMounted` o en esdeveniments.

- Estils: SCSS amb `sass` i Tailwind 4 (`app/assets/styles/`); les mides de `$mq`, `$device` i `$screen` són mixins SCSS (`variables/_breakpoints.scss`). Sense Google Fonts: les tipografies són a `public/fonts/`.
- Tipografies (pla 038): Fraunces (títols, `font-titles`) i Atkinson Hyperlegible Next (text, `font-sans`), totes dues OFL, amb l'`OFL.txt` a `public/fonts/*/`. Les mètriques de `_fonts.scss` (`size-adjust` i `*-override`) imiten les de Queens i Aeonik perquè la maquetació no canviï; la negreta és 600 amb -0,02 em i `font-medium`, 500. Si es toquen, cal mirar que la portada faci la mateixa alçada (`visual.spec.js` i `espais.spec.js`).
- `<html lang>` és `ca` (pla 038): les dues tipografies tenen la «·», i Atkinson aplica la forma catalana de la «l·l».
- Colors accessibles de la proposta de disseny a `variables/_colors.scss`: `$ink` (tinta), `$yellow-light` i `$photo-veil`. El contorn de focus és `--focus-color` (groc clar sobre blau, verd i la barra del mòbil; tinta sobre vermell, groc i el peu).
- Menú del mòbil (`MainNavigation.vue`): `<button>` «Menú» amb `aria-expanded`, Escape tanca i torna el focus, el contingut (`#contingut`) és `inert` amb el menú obert i, tancat, el panell és `visibility: hidden`. «Salta al contingut» és al layout.
- `node_modules`, `.nuxt` i `.output` queden a l'arrel, ignorats per git.

## Comandes

Tot amb Docker; no cal Node a la màquina.

- Compilar: `HOST_UID=$(id -u) HOST_GID=$(id -g) docker compose --profile build run --rm build` (fa `npm ci`, `npm run lint` i `npm run generate`; el resultat queda a `docs/`)
- Obrir: `docker compose up -d web` i anar a http://127.0.0.1:8081/ (només escolta a 127.0.0.1)
- Aturar: `docker compose down`
- Lint: `npm run lint`

El projecte no té tests unitaris: les proves són les de `tests/validacio/`.

## Estructura

- app/ codi de la web (pàgines, components, dades, estils)
- public/ estàtics que es copien tal qual a la sortida (`CNAME`, `.nojekyll`, tipografies, imatges)
- tests/validacio/ proves de Playwright, amb `package.json` propi
- scripts/valida.sh validació de cap a cap
- docs/ sortida generada per `nuxt generate` (no es versiona)

## Regles

- Aquest repo només té un `origin` local; no s'hi afegeix cap altre remot.
- No fer mai push, PR ni canvis a GitHub: un push a `master` o `main` publica la web de producció.
- No canviar dependències (`package.json`, `package-lock.json`) sense justificar-ho.
- Codi en anglès; commits, documentació i comentaris en català.
- El repo és públic: no escriure detalls de vulnerabilitats ni identificadors d'avisos de seguretat.
- Commits petits.

## Dependències

Les versions de `package.json` són exactes. Els canvis del `package-lock.json` es fan amb `npm install` o `npm update` dins de la imatge del build, mai a mà.

- `overrides` de `tar`: `@mapbox/node-pre-gyp` 2.0.3 (l'última estable, via `nitropack` i `@vercel/nft`) encara demana `tar` `^7`, i la 7 té avisos de seguretat que es corregeixen a la 8. L'`overrides` força `tar` 8.1.7 només per a `@mapbox/node-pre-gyp`, i és l'única còpia de `tar` del lockfile.
- Per què és segur: `@vercel/nft` només fa servir la funció `find` de `node-pre-gyp`, i `tar` només es carrega quan s'executen les ordres `install`, `package` o `testpackage`, no en importar el paquet. El build no executa mai aquestes ordres. La 8 és un mòdul ES i el Node 26 del build la pot carregar amb `require`.
- Quan es treu: quan una versió de `@mapbox/node-pre-gyp` admeti `tar` 8, s'actualitza i se'n treu l'`overrides`.

## Validació

`scripts/valida.sh` diu si la web funciona. Fa un build net amb Docker (`npm ci`, lint i generate), comprova la sortida de `docs/` (`CNAME` amb el domini, `200.html`, `index.html` de les 7 rutes, pes < 1 GB), extreu la referència i passa les proves de Playwright. Surt amb codi diferent de 0 si res falla. Tot amb Docker; no cal Node.

- Executar: `scripts/valida.sh` (amb `VALIDA_SKIP_BUILD=1` s'aprofita el `docs/` existent).
- Validació per passos (pla 038): amb `VALIDA_REF_DIR=<una sortida de docs/ desada>`, les comparacions de pàgines (`visual`, `layout`, `text`, `enllacos`, `espais`, `fotos`, `url`) es fan contra aquella sortida (servei `referencia-pas`), i `fitxers` i `sw-retirada` continuen amb `origin/gh-pages`. Les sortides de cada pas es desen a `.referencia-passos/` i les captures dels canvis esperats, a `.captures-validacio/` (tots dos ignorats per git).
- Canvis volguts: `tests/validacio/tests/canvis-esperats.js`, amb el motiu de cadascun. El conjunt `gh-pages` és la suma de tots els canvis respecte de la web del 2023, i el conjunt `pas`, només el del pas en curs. Un element declarat s'amaga (o es treu) a totes dues bandes; qualsevol altra diferència fa fallar. **En fer un canvi visible, cal declarar-lo aquí.**
- Guarda d'espais (`espais.spec.js`): l'espai entre blocs de la portada no pot créixer més de 8 px respecte de la referència, i cap ruta no pot desbordar a 320 px més que la referència.
- Proves pròpies del pla 038, amb els valors escrits: `tipografies.spec.js`, `accessibilitat.spec.js` (lang, «Salta al contingut», focus), `portada.spec.js` (canvis 1, 2, 4 i 5) i `menu.spec.js` (canvi 7).
- Referència: `origin/gh-pages` extret amb `git archive` a `.referencia/` (ignorat per git; no es versiona cap captura).
- Servidors: nginx (`tests/validacio/nginx.conf`) imita Pages: `/ruta` fa 301 a `/ruta/`, una ruta inexistent dona 404. No es fa cap petició a producció.
- Proves (`tests/validacio/`, amb `package.json` propi i Playwright 1.49.1 fixat a la imatge): per ruta i en mòbil i escriptori, codi 200, sense errors de consola, sense recursos propis fallats i amb imatges carregades; navegació pel menú; comparació visual amb la referència; retirada del service worker antic (`sw-*.spec.js`).
- Dades de contacte: el bloc de `/contacte` (`.contact__info`) i la columna «Contacte» del peu queden fora de la comparació amb la referència (`hideContactData` a `helpers.js`, aplicada igual a la web i a la referència a `text`, `enllacos`, `visual` i `layout`). Les cobreix `contacte.spec.js`, que té els valors escrits a la prova: en canviar les dades a `app/data/contact.ts` cal canviar-les també allà.
- Tolerància visual: píxel diferent si el color s'allunya més de 0,1 (pixelmatch) i fins a un 0,5 % de píxels diferents; la mida de la pàgina ha de coincidir. Animacions aturades.
- Les proves `sw-*.spec.js` permeten service workers (la resta els bloquegen) i serveixen la sortida des d'un servidor a `localhost` dins la prova, perquè `http://pages` no és un context segur. El Workbox del CDN es substitueix per una còpia mínima local.
- `tests/validacio/` i `.referencia/` queden fora de `npm run lint` (`.prettierignore` i `eslint.config.mjs`).
- El contenidor de Playwright treballa en una còpia de `tests/validacio/` dins del contenidor: el directori es munta només de lectura i el seu `node_modules` no queda dins del repo.

## SEO i agents d'IA

- Font única: `app/data/seo.ts` (títol de fins a 60 caràcters, descripció de 70 a 160 i ruta de les 7 rutes; dades del negoci i JSON-LD, només amb dades confirmades: capacitat de 76 places, confirmada per la casa el 2026-11-23, i sense adreça completa).
- Com es generen: cada pàgina fa `useHead(seoHead('/ruta'))`, que amb `ssr: true` escriu a l'HTML el títol, `description`, `canonical`, Open Graph i `twitter:card`. El hook `prerender:generate` de `nuxt.config.ts` hi afegeix el JSON-LD de cada ruta (`jsonLdFor`) **abans** de calcular la CSP (és un `<script>` en línia i en queda el hash), i a `200.html` (fallback SPA, sense pàgina) hi posa el títol i la descripció de la portada, sense `canonical` ni `og:url`.
- JSON-LD (IA-4): un bloc amb `@graph` per ruta. Portada: `LodgingBusiness` (descripció `BUSINESS_DESCRIPTION`, fotos, coordenades del lloc de Maps de `home.mapUrl`, Sant Pau de Segúries > Ripollès > Província de Girona > Catalunya, serveis de `services.ts` com a `amenityFeature`, paraules clau) i `WebSite`. Altres rutes: `BreadcrumbList`. `/excursions`: també `ItemList` de `TouristAttraction` des de `hikes.ts`. La xifra de places és sempre 76.
- URL canònica: `https://coloniesllarsantpau.com/<ruta>/`, amb barra final.
- Fitxers a `public/`: `robots.txt` (tots els robots, i els cercadors i agents d'IA per nom, també els d'entrenament, per decisió de l'Adrià del 2026-12-12), `sitemap.xml` (les 7 URL canòniques amb `lastmod`: **en canviar el contingut d'una ruta, cal actualitzar-ne la data**) i `compartir/llar-sant-pau.jpg` (1200×630, retallada de la foto de la portada, sense metadades). En afegir una ruta, cal afegir-la a `seoRoutes`, al sitemap, a `routes.js`, a `nitro.prerender.routes`, a `BREADCRUMB_NAMES` de `seo.spec.js` i a `TEXTS` d'`agents-ia.spec.js`.
- `alt`: descriptiu a les fotos de contingut (a `/fotos` ve del camp `alt` de `app/data/photos.ts`, sense repeticions) i `alt=""` a les decoratives; el logo del menú pren el nom de l'`alt` de la imatge i l'enllaç d'Instagram té `aria-label`.
- `tests/validacio/tests/seo.spec.js` cobreix, per ruta, el títol, la descripció, el `canonical` i els `og:`, exactes i únics (a l'HTML sense JavaScript, al navegador i en navegar), a més del JSON-LD, `robots.txt`, `sitemap.xml`, la imatge i que cap `<img>` quedi sense `alt`. `agents-ia.spec.js` comprova que el text de cada ruta sigui a l'HTML sense JavaScript, amb els User-Agent de GPTBot i ClaudeBot. Totes dues proves tenen els valors escrits: **en canviar un text a `seo.ts`, a les dades o a una pàgina, cal canviar-lo també a la prova**.
- Pendent (canvia el que es veu, no descartat): jerarquia de títols (`h1` a les altres rutes), pàgines noves, preguntes freqüents i castellà (IA-6 a IA-11 de la documentació). Cal que l'Albert validi els textos `alt`, la imatge per compartir i `BUSINESS_DESCRIPTION` abans de publicar.

## Workflow (CI)

En un push a `master`, el pas Deploy publica `docs/` a la branca `gh-pages`, que és la font de Pages. `public/CNAME` ha de ser a la sortida: `peaceiris` esborra el que no publica.

- Lint del workflow: `docker run --rm -v "$PWD":/r -w /r rhysd/actionlint:1.7.7`
- Executar-lo en local: `XDG_CACHE_HOME="$PWD/.eines/cache" .eines/act/act pull_request -P ubuntu-latest=ghcr.io/catthehacker/ubuntu:act-latest` (el pas Deploy omès només consta als registres amb `-v`)
- `act` (v0.2.94) es baixa a `.eines/` (ignorat per git; `valida.sh` esborra `.referencia/`, per això no hi va). Només amb l'esdeveniment `pull_request`, perquè el pas Deploy quedi omès, i mai amb cap token real.
