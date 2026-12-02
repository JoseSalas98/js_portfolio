# Research: Portafolio web de José Salas

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md) · **Fecha**: 2026-11-28

Cada sección resuelve una incógnita del Technical Context. Formato: Decisión · Razón ·
Alternativas consideradas.

---

## R1. Versión de Astro y de Node

- **Decisión**: Astro **7.4.x** (última estable en npm, `7.4.13` al 2026-11-28) con TypeScript en
  modo `strict`. Node **24 LTS** en local y en CI (`.nvmrc` = `24`).
- **Razón**: Astro 7 exige `node >= 22.23.4` (campo `engines` del paquete). `withastro/action@v6`
  usa Node 24 por defecto, así que local y CI quedan iguales. La máquina actual tiene Node 18.19.1:
  **hay que actualizar Node antes de implementar** (p. ej. `nvm install 24`).
- **Implicaciones de Astro 7** (guía de actualización a v7):
  - El compilador Rust es el único: falla con etiquetas sin cerrar y no corrige anidamientos
    inválidos (`<div>` dentro de `<p>`). Se escribe HTML válido desde el principio.
  - `compressHTML` es `'jsx'` por defecto: se pierden espacios entre elementos en línea
    (`<span>a</span><em>b</em>` → `ab`). Se usa `{" "}` donde haga falta (p. ej. "Keep calm and ask
    {" "}<mark>why</mark>").
  - El procesador Markdown por defecto es Sätteri; no usamos plugins remark/rehype, no afecta.
- **Alternativas**: Astro 6 (descartada: versión anterior sin ventaja); Astro 5 (descartada: no
  admite Node 24 como objetivo principal y quedaría desactualizada).

## R2. Content collections y esquemas

- **Decisión**: `src/content.config.ts` con tres colecciones:
  - `proyectos`: `glob({ base: <carpeta>, pattern: '*.yml', generateId: ({ data }) => data.slug })`.
  - `capitulos`: `glob({ base: './src/content/capitulos', pattern: '*.yml' })`.
  - `sitio`: `glob({ base: './src/content/sitio', pattern: 'sitio.yml' })` (una sola entrada).
  - Esquemas con `z` de `astro/zod` (Zod 4) y el helper `image()` del contexto del esquema para
    miniaturas, figuras y medios de capítulos.
- **Razón**: el brief pide un archivo por proyecto (`<slug>.yml`). YAML es más amable que
  Markdown para datos estructurados (etapas, figuras, resultados). Zod hace fallar el build con
  archivo y campo cuando algo no cumple (FR-038).
- **Imágenes de un proyecto**: en una carpeta hermana con el mismo slug
  (`src/content/proyectos/<slug>/miniatura.webp`) y referenciadas como `./<slug>/miniatura.webp`.
  El patrón `*.yml` no recoge esa carpeta. Agregar un proyecto = 1 archivo + 1 carpeta de imágenes.
- **Orden**: `getCollection` no garantiza orden; se ordena explícitamente por `fecha` desc y
  desempate por `slug` (ver data-model, "Derivados").
- **Alternativas**: Markdown con frontmatter (descartada: el cuerpo libre no se usa y el
  frontmatter anidado es igual de verboso); JSON (descartada: menos legible para José); un archivo
  `file()` con todos los proyectos (descartada: contradice "un archivo por proyecto").

## R3. Textos bilingües con respaldo en español

- **Decisión**: un tipo `Texto` en el esquema que acepta **o** una cadena (solo español) **o** un
  objeto `{ es: string, en?: string }`, normalizado por `transform` a `{ es, en? }`. Una función
  `t(texto, idioma)` devuelve `en` si existe y el idioma es inglés; si no, `es`.
- **Razón**: cumple FR-043 sin duplicar archivos por idioma; José puede escribir primero en
  español y agregar `en` después en el mismo archivo.
- **Alternativas**: archivos separados por idioma (`<slug>.en.yml`) (descartada: duplica
  estructura y datos no traducibles como fechas y stack); campos paralelos `nombre_en`
  (descartada: ensucia el esquema).

## R4. Rutas e idiomas

- **Decisión**: i18n nativo de Astro con `defaultLocale: 'es'`, `locales: ['es', 'en']`,
  `routing: { prefixDefaultLocale: false }`, `trailingSlash: 'always'`, `build.format:
  'directory'`. Las páginas en `src/pages/` (español) y `src/pages/en/` (inglés) son envoltorios
  finos de una línea que renderizan una **vista** compartida de `src/vistas/` pasando el idioma.
  El selector ES | EN calcula la ruta equivalente con una función propia `rutaEnIdioma(url,
  idioma)` (quitar o poner el prefijo `/en`), que también usan los enlaces internos.
- **Razón**: rutas exactamente como el brief (`/proyectos/<slug>/tecnico/`), una sola vista por
  página para no duplicar marcado, y cambio de idioma que conserva página y proyecto (FR-042).
- **Alternativas**: carpeta dinámica `src/pages/[lang]/` (descartada: obliga a prefijar también
  el español o a duplicar rutas con lógica extra); `fallback` de Astro (descartada: el respaldo es
  por texto, no por página).

## R5. Despliegue en GitHub Pages

- **Decisión**: `.github/workflows/deploy.yml` con `actions/checkout@v7`, `withastro/action@v6`
  (Node 24) y `actions/deploy-pages@v5`, disparado por `push` a `main` y `workflow_dispatch`.
  Permisos `contents: read`, `pages: write`, `id-token: write`. `site:
  'https://josesalas98.github.io'` sin `base` (sitio de usuario, aclaración Q1). En el repositorio:
  Settings › Pages › Source = GitHub Actions. Se comitea el lockfile.
- **Razón**: es el flujo oficial documentado por Astro; un push a `main` publica (FR-054).
- **Supuesto**: el usuario de GitHub es `JoseSalas98` (tomado de la configuración de git), por lo
  que el repositorio remoto debe llamarse `JoseSalas98.github.io`. Se confirma al crear el remoto.
- **Alternativas**: rama `gh-pages` con `peaceiris/actions-gh-pages` (descartada: flujo antiguo,
  requiere token de escritura).

## R6. Sonido continuo entre páginas

- **Decisión**: un único `<audio>` de música ambiente en el layout con `transition:persist` y el
  `<ClientRouter />` de Astro (navegación con view transitions). El estado (`activo`, posición)
  se guarda en `sessionStorage` (clave `js:sonido`). Arranca siempre en pausa; solo `play()` tras
  el clic en "activar". Al reproducir la TV se pausa la música.
- **Razón**: con navegación tradicional cada página recarga el `<audio>` y el navegador bloquea
  `play()` sin gesto en la página nueva, de modo que la música se cortaría al cambiar de página y
  el estado "activado" no se podría cumplir (FR-031). El ClientRouter mantiene vivo el elemento.
  `sessionStorage` reinicia el estado en una visita nueva. El ClientRouter respeta
  `prefers-reduced-motion` (sin animación de transición) y, sin JS, el sitio navega normal.
- **Coste**: unos pocos KB de JS, justificado en Complexity Tracking del plan.
- **Alternativas**: navegación normal + reanudar en la página nueva (descartada: bloqueada por la
  política de autoplay); SPA propia (descartada: viola "sin frameworks de UI").

## R7. Videos de YouTube con carga ligera

- **Decisión**: componente `VideoLigero.astro` + elemento personalizado `<video-ligero>` en TS
  vanilla. Antes del clic muestra una **miniatura local** optimizada (no `i.ytimg.com`) y un botón
  real (`<button>`). Al pulsar, inyecta un `<iframe>` de `https://www.youtube-nocookie.com/embed/<id>`
  con `autoplay=1&cc_load_policy=1&cc_lang_pref=<idioma>&hl=<idioma>&rel=0` y `title` accesible.
  Sin JS, el botón se sustituye por un enlace a YouTube. Los capítulos del video de uso son
  enlaces `?start=<segundos>` que cargan o reposicionan el reproductor.
- **Razón**: cero peticiones a terceros antes del clic (rendimiento ≥ 90 y privacidad), subtítulos
  activos por defecto, y el TV del inicio usa el mismo componente (aclaración de la TV).
- **Alternativas**: `lite-youtube-embed` (descartada: dependencia extra para ~40 líneas y usa
  miniaturas remotas); iframe directo (descartada: cientos de KB en la carga inicial).

## R8. Carrusel, filtros, videoteca y menú móvil

- **Carrusel**: lista con `overflow-x: auto` + `scroll-snap-type: x mandatory` (nunca secuestra el
  desplazamiento). Las flechas hacen `scrollBy` por el ancho de una tarjeta; el contador se
  actualiza con `IntersectionObserver`. Flechas y contador solo se renderizan si hay > 3
  proyectos (decisión en build, no en JS). En escritorio con carrusel, el ancho de pista deja
  asomar la 4.ª tarjeta.
- **Filtros del índice**: solo se renderizan con ≥ 6 proyectos. Botones de categoría con
  `aria-pressed` y `<select>` de orden; el JS oculta/reordena tarjetas usando `data-categoria` y
  `data-fecha`, y anuncia el número de resultados en una región `aria-live`. Sin JS se ven todas.
- **Videoteca**: patrón de pestañas WAI-ARIA (`role="tablist"`/`tab`/`tabpanel`, flechas del
  teclado). Todos los capítulos se renderizan en HTML; el seleccionado por defecto sale marcado
  desde el build y el JS solo cambia la selección. Sin JS, se muestran todos los paneles en lista.
- **Menú móvil**: botón "Inicio" con el atributo nativo `popover` (sin JS) y lista de enlaces.
- **Razón**: JS mínimo, mejora progresiva y accesibilidad por teclado (FR-049).
- **Alternativas**: librerías de carrusel (Swiper, Embla) (descartadas: dependencia y JS
  innecesarios).

## R9. Animaciones del hero

- **Decisión**: escritura de la consola con CSS (`steps()` sobre el ancho en `ch` de cada línea,
  ya que la fuente es monoespaciada) y cursor con `@keyframes`; el texto completo está en el DOM
  desde el inicio, así que lectores de pantalla y buscadores lo leen entero. Aviones de papel en
  SVG en línea con `offset-path` y estelas punteadas (`stroke-dasharray`). Todo bajo
  `@media (prefers-reduced-motion: no-preference)`; con movimiento reducido queda el estado final.
- **Razón**: cero JS para las animaciones y cumplimiento de FR-032.
- **Alternativas**: escritura con JS (descartada: contenido invisible hasta que corre el script).

## R10. Imágenes, fuentes y rendimiento

- **Imágenes**: `<Image>`/`<Picture>` de `astro:assets` con `formats={['webp']}`, anchos máximos
  de 1600 px y `loading="lazy"` (por defecto); la miniatura del TV y la primera imagen visible van
  con `loading="eager"` y `fetchpriority="high"`. Los originales viven en `src/` para que Astro
  los procese.
- **Fuentes**: Google Fonts (Roboto 800/900, Inter 400/500/600, Anonymous Pro 400/700) con
  `display=swap` y `preconnect` a `fonts.googleapis.com` y `fonts.gstatic.com`.
- **Audio y PDFs**: `public/audio/ambiente.mp3` (< 1 MB, lo provee José) y CVs en
  `public/descargas/cv-es.pdf` y `cv-en.pdf`. Los PDF de presentaciones de proyectos admiten URL
  externa si pesan más de 5 MB.
- **Alternativas**: autoalojar fuentes (descartada: la constitución fija Google Fonts).

## R11. Proyectos de prueba (3 y 7)

- **Decisión**: siete proyectos de prueba en `tests/fixtures/proyectos/` (`p01-…yml` … `p07-…yml`,
  al menos uno sin herramienta, dos categorías distintas). La variable de entorno
  `PROYECTOS_PRUEBA=3|7` cambia la `base` del loader de `proyectos` a esa carpeta y limita el
  patrón a los N primeros con una lista explícita generada en código (`p0{1,2,3}-*.yml` o
  `p0{1,2,3,4,5,6,7}-*.yml`; el glob no expande rangos `{1..N}`). La variable `PROYECTOS_BASE`
  permite apuntar el loader a otra carpeta (casos inválidos de las pruebas de contenido). Sin la variable, el loader usa
  `src/content/proyectos/` (solo el proyecto de ejemplo). Scripts: `npm run build:prueba3` y
  `npm run build:prueba7`.
- **Razón**: cumple FR-039a y SC-005 sin contaminar el sitio publicado y sin duplicar archivos.
- **Alternativas**: dos carpetas `3/` y `7/` (descartada: duplica 3 archivos).

## R12. Estrategia de pruebas

- **Decisión**:
  - `astro check` (tipos y esquemas) y `astro build` en CI como primera puerta.
  - **Playwright** (`@playwright/test` 1.65) para escenarios de aceptación: rutas, selector de
    versión e idioma, anclas, sonido sin autoplay, reglas condicionales con 3 y 7 proyectos,
    videoteca por teclado, ausencia de scroll horizontal a 375 px, tamaños mínimos de texto y de
    áreas táctiles, ausencia de anotaciones del mockup.
  - **@axe-core/playwright** (4.14) para accesibilidad WCAG AA en las 5 páginas, ES y EN.
  - **Lighthouse CI** (`@lhci/cli` 0.16) en escritorio con umbrales rendimiento ≥ 0.90 y
    accesibilidad ≥ 0.95.
  - **Capturas** a 1440 px de cada página generadas por Playwright para compararlas lado a lado
    con los mockups (revisión humana, requisito de la sección 10 del brief).
- **Razón**: cada criterio de aceptación del brief tiene una prueba automática o una captura.
- **Alternativas**: comparación visual automática píxel a píxel con los mockups (descartada: los
  mockups tienen textos de relleno y posiciones absolutas; daría falsos fallos).
