# Portafolio de José Salas

Sitio estático y bilingüe (español por defecto, inglés bajo `/en/`) con la estética de escritorio
de los 90: inicio, índice de proyectos, resumen general y técnico de cada proyecto, y Mi
historia. Hecho con Astro, CSS propio y TypeScript sin frameworks de UI.

Publicado en **https://josesalas98.github.io/js_portfolio/**.

La especificación, el plan y las tareas están en `specs/001-portafolio-jose-salas/`; las reglas del
proyecto, en `.specify/memory/constitution.md`.

## Requisitos

- Node **24** (Astro exige `>= 22.23.4`). Con nvm: `nvm install 24 && nvm use` (lee `.nvmrc`).
- npm 10 o superior.
- Para las pruebas: `npx playwright install --with-deps chromium`.

## Correr en local

```bash
npm ci
npm run dev        # http://localhost:4321/ con recarga en vivo
npm run build      # genera dist/; falla si algún contenido no cumple el esquema
npm run preview    # sirve dist/ en http://localhost:4321/
```

`npm run build` construye para la raíz (`/`). La versión publicada vive en la subcarpeta
`/js_portfolio/`: para verla igual que en GitHub Pages, `npm run build:pages` y luego
`npm run preview`.

## Agregar un proyecto

Un proyecto es **un archivo y una carpeta de imágenes**; no se toca ningún componente.

1. Crear `src/content/proyectos/<slug>.yml` (el nombre del archivo es el `slug`, en
   minúsculas y con guiones). La forma de cada campo está en
   `specs/001-portafolio-jose-salas/contracts/contenido.md` y las reglas en `data-model.md`. El
   proyecto publicado, `demand-driven-replenishment.yml`, sirve de modelo.
2. Poner sus imágenes en `src/content/proyectos/<slug>/` (miniatura y figuras, WebP o PNG, de
   máximo 1600 px de ancho) y referenciarlas como `./<slug>/archivo.webp`.
3. `npm run build`. Si falta un campo o un valor no es válido, el build falla indicando el
   archivo y el campo.

El orden, el número `proyecto 0N`, el carrusel del inicio, los filtros del índice y la
navegación anterior/siguiente se calculan solos a partir de las fechas.

## Editar capítulos y datos del sitio

- **Capítulos de Mi historia**: un archivo por capítulo en `src/content/capitulos/`
  (`01-<slug>.yml` …), con sus fotos o pósters en `src/content/capitulos/img/`. El capítulo
  con `abre_por_defecto: true` es el que se ve al abrir la videoteca.
- **Datos del sitio** (`src/content/sitio/sitio.yml`): nombre, rol, especialidad, logros,
  correo, disponibilidad, redes, CV, video de la TV, perfil, principios y textos de cabecera.
- **Traducciones**: todo texto acepta `{ es: …, en: … }`. Si falta `en`, se muestra el español.
  Los textos fijos de la interfaz (botones, etiquetas) están en `src/i18n/ui.ts`.

## Archivos estáticos

- **CV**: `public/descargas/cv-es.pdf` y `public/descargas/cv-en.pdf` (si falta el inglés, la
  versión en inglés entrega el español).
- **Música ambiente**: `public/audio/ambiente.mp3`, de menos de 1 MB. Si no existe, el control de
  sonido funciona sin sonar. Nunca suena sin que la persona lo active.
- **PDFs y transcripciones**: `public/descargas/`.
- **Videos**: no se suben al repositorio; van en YouTube y se cargan solo al pulsar la miniatura.

## Pruebas

| Comando | Qué comprueba |
|---|---|
| `npm run check` | Tipos y esquemas de contenido. |
| `npm test` | Construye y corre Playwright (ES y EN, escritorio 1440 px y móvil 375 px) con axe. |
| `npm run test:prueba3` / `test:prueba7` | Reglas condicionales con 3 y 7 proyectos de prueba (`tests/fixtures/proyectos/`). |
| `npm run test:contenido` | Contenido inválido rompe el build; un proyecto nuevo se publica con solo su archivo e imágenes. |
| `npm run test:base` | Construye para `/js_portfolio/` y verifica que ningún enlace interno pierda la subcarpeta. |
| `npm run lighthouse` | Lighthouse en escritorio: rendimiento ≥ 90 y accesibilidad ≥ 95 en las 10 páginas. |
| `npm run capturas` | Capturas a 1440 px en `tests/capturas/` para comparar con los mockups. |

En WSL, Lighthouse no logra abrir el Chrome de Windows: usar el Chromium de Playwright con
`CHROME_PATH=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1) npm run lighthouse`.

El workflow `.github/workflows/pruebas.yml` corre todo lo anterior (menos las capturas) en cada
pull request y en cada push a `development`.

## Publicar

El sitio se publica en GitHub Pages como sitio de proyecto, bajo
`https://josesalas98.github.io/js_portfolio/`:

1. En el repositorio, Settings › Pages › Source = **GitHub Actions** (una sola vez).
2. Unir el trabajo a `main` y hacer `git push origin main` desde la terminal propia (la llave
   SSH tiene contraseña).
3. El workflow `.github/workflows/despliegue-pages.yml` construye con
   `BASE_PATH=/js_portfolio`, corre `npm run test:base` y publica. Si algo falla, no se publica
   nada y el error queda en la pestaña Actions.

## Flujo de ramas

`main` publica, `development` integra, y cada funcionalidad tiene su rama
`feature_NNN/nombre` (o `hotfix_NNN/nombre` para correcciones) que sale de `development` y se
une con `--no-ff`. Las ramas no se borran después del merge.
