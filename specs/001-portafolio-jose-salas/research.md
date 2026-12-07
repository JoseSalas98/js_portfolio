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

---

# Revisión 2 (2026-12-06)

Decisiones para los hallazgos de la revisión frontend (spec revisión 2, constitución 1.1.0).
Mismo formato: Decisión · Razón · Alternativas consideradas.

## R13. Barra fija, línea al bajar y anclas

- **Decisión**: `.barra { position: sticky; top: 0; z-index }` con fondo `var(--crema)` opaco.
  `desplazamiento.ts` observa el `<div id="arriba">` que ya existe con un `IntersectionObserver`
  y pone `html[data-desplazado]` cuando sale de pantalla; con ese atributo aparece el borde
  inferior de la barra (2 px `var(--tinta)`, sin sombra difusa) y se oculta el aviso del hero
  (R15). Las anclas se corrigen con `html { scroll-padding-top: calc(var(--alto-barra) + 16px) }`,
  que también cubre las anclas que llegan desde otra página (`/#contacto`). `--alto-barra` se fija
  por breakpoint en `tokens.css`.
- **Razón**: sin escuchar `scroll`; el observador cuesta casi nada. `scroll-padding-top` cubre
  todos los destinos sin marcar cada uno.
- **Alternativas**: `scroll-margin-top` en cada destino (descartada: hay que recordar marcar los
  nuevos); `animation-timeline: scroll()` para la línea (descartada: Firefox no lo trae estable);
  `position: fixed` (descartada: obliga a reservar el alto a mano y causa CLS).

## R14. Escritura de `logros.txt`

- **Decisión**: el `<p>` real con las líneas queda en el HTML y reserva el tamaño final. Cuando
  `escritura.ts` arranca (solo con `prefers-reduced-motion: no-preference`), crea encima una
  copia `aria-hidden="true"` con la misma tipografía y ancho, pone el texto real en
  `color: transparent` (sigue en el árbol de accesibilidad) y escribe la copia línea por línea a
  la velocidad de la consola (~45 ms por carácter, sin pausas entre líneas largas). Empieza
  cuando la ventana entra en pantalla (`IntersectionObserver`, umbral 0,5) **y** la consola emitió
  `animationend` en su segunda línea (o pasaron 3,4 s, como respaldo). Al terminar, se quita la
  copia y el texto real recupera su color. Se ejecuta una vez por carga de página.
- **Razón**: cumple FR-006a: texto completo para lectores y buscadores, sin CLS (la copia es
  absoluta sobre un bloque que ya tiene su alto) y sin dos escrituras a la vez.
- **Alternativas**: `steps()` sobre el ancho, como la consola (descartada: las líneas se parten en
  el celular); un `<span>` por letra (descartada: algunos lectores leen letra por letra).

## R15. Aviso de desplazamiento

- **Decisión**: el aviso sube de 14 a 16 px, pasa a `var(--texto-suave)` con las flechas en
  `var(--oxido)`, y rebota 6 px con `@keyframes` (2 s, `ease-in-out`, infinito) solo bajo
  `prefers-reduced-motion: no-preference`. Con `html[data-desplazado]` pasa a `opacity: 0` y
  `visibility: hidden` (transición de 200 ms). Si la página carga ya desplazada, el observador
  pone el atributo antes del primer cuadro visible y el aviso no aparece.
- **Razón**: más visible sin agregar texto nuevo; reutiliza el estado de R13.
- **Alternativas**: ocultarlo con JS al primer `scroll` (descartada: duplica el estado de R13).

## R16. Modo claro y oscuro

- **Decisión**:
  - Cada token de color de `tokens.css` pasa a `light-dark(<claro>, <oscuro>)` con los valores de
    FR-071. `:root { color-scheme: light dark }` sigue al sistema; `:root[data-tema="claro"]` y
    `[data-tema="oscuro"]` fijan `color-scheme: light` o `dark`.
  - Un `<script is:inline>` en `<head>` (antes de las hojas de estilo) lee
    `localStorage.tema` dentro de `try` y, si existe, pone `data-tema` en `<html>`. Escucha
    `astro:before-swap` para copiar el atributo al `newDocument` del `ClientRouter`, de modo que
    cambiar de página no produce destello.
  - `tema.ts` maneja los botones `[data-tema-toggle]` (barra de escritorio y menú móvil): alterna,
    guarda, actualiza `aria-pressed` y el nombre accesible ("Activar modo oscuro" / "Activar modo
    claro") y ajusta `<meta name="theme-color">` (hay dos, con `media` por esquema, para la
    primera carga).
  - Sin JS o sin almacenamiento, manda el sistema y el botón no se muestra sin JS (se renderiza
    con `hidden` y el script lo descubre).
- **Razón**: con `light-dark()` los componentes no se tocan para cambiar de modo; el respaldo sin
  JS sale gratis del sistema; el script en línea evita el destello (SC-013).
- **Alternativas**: bloque duplicado de tokens bajo `[data-tema="oscuro"]` y otro bajo
  `@media (prefers-color-scheme: dark)` (descartada: dos copias de la paleta que mantener);
  cookie y HTML por modo (descartada: sitio estático).

## R17. Colores derivados y zonas que no cambian de modo

- **Decisión**:
  - Los derivados de `tokens.css` que no están en la tabla de FR-071 también pasan a
    `light-dark()`. Propuesta inicial (se ajusta en la maqueta y se verifica con el script de
    contraste): `--texto-claro` → `#211A16` (texto sobre óxido: 6,27:1); `--etiqueta-texto` →
    `#A3957F` (4,77:1 sobre panel); `--oliva-texto` → `#A7B36A` (6,19:1); `--bisel-claro` →
    `#4C4038`; `--bisel-oscuro` → `#120E0C`; `--estela` → `#4C4038`.
  - Los colores sueltos en componentes (`#8E9A55` y `#5E5249` de los degradados de barra de
    título, `#1a1512` y `#4a4038` de los lomos, `#7FA05B` y `#D6CAB5` del TV, `#C9B89C` y
    `#FFFDF7` de los aviones) se vuelven tokens con su par oscuro.
  - Tokens de la consola: `--consola-fondo`, `--consola-texto`, `--consola-tenue` y
    `--consola-why`; en oscuro valen `#F1E8D8`, `#2A221D`, `#5E5249` y `#8E4424` (FR-072; "why"
    5,75:1).
  - Zonas fijas en claro: la clase `.paleta-clara` pone `color-scheme: light` y se aplica al pie
    completo, al cuerpo de `logros.txt` y al contenido interior de las pantallas (TV,
    reproductores, figuras). El fondo de cada pantalla queda fuera de esa clase para tomar
    `--pantalla` oscuro (`#120E0C`). Las figuras y miniaturas no se invierten.
- **Razón**: `light-dark()` se resuelve en el elemento que usa la variable, así que fijar
  `color-scheme` en un contenedor fija todo su interior sin repetir valores.
- **Alternativas**: invertir con `filter` (descartada: altera fotos y gráficas y no es la paleta
  aprobada).

## R18. Parallax y aparición al hacer scroll

- **Decisión**: un solo módulo, `profundidad.ts`, que se activa en `astro:page-load` solo si
  existe `[data-profundidad]` (lo ponen las vistas `Inicio` y `ProyectoTecnico`) y solo con
  `prefers-reduced-motion: no-preference`; en `astro:before-swap` se desmonta.
  - **Aparición**: los elementos con `data-aparece` (lo ponen por defecto `Ventana`,
    `TarjetaProyecto`, `TarjetaVacia` y los títulos de sección) empiezan visibles. El script marca
    `html.profundidad` y oculta (`opacity: 0; translate: 0 16px`) solo los que **no** están en
    pantalla al arrancar; al entrar (umbral 0,15) se les quita la clase con una transición de
    500 ms. Lo que ya está a la vista al cargar, como el hero, nunca se oculta (protege LCP).
  - **Parallax**: `data-capa="fondo|medio|texto"` con amplitudes máximas de 40, 24 y 8 px en
    escritorio, la mitad por debajo de 768 px. Un `IntersectionObserver` lleva la lista de capas
    visibles y un único `requestAnimationFrame` por evento `scroll` (pasivo) aplica
    `translate` según la posición del elemento en la ventana. Solo `transform` (sin CLS) y
    `will-change: transform` únicamente mientras la capa está visible.
  - Asignación: aviones y estelas → `fondo`; ventanas, TV, tarjetas y figuras → `medio`; bloques
    de texto → `texto`. Un elemento sin `data-capa` no se mueve.
  - Sin JS: los atributos no hacen nada; todo queda opaco y quieto.
- **Razón**: FR-073 a FR-077 con un solo script y atributos reutilizables; el mismo patrón de
  `IntersectionObserver` que `carrusel.ts`.
- **Alternativas**: `animation-timeline: view()` (descartada: sin soporte estable en Firefox y
  Safari); librerías (GSAP, Lenis) (descartadas por la constitución y porque Lenis secuestra el
  scroll).

## R19. Formulario de contacto (rama `feature_012/formulario_contacto`)

- **Decisión**:
  - Configuración opcional en `sitio.yml`: `contacto.formulario` con `servicio`
    (`formspree` | `web3forms`) e `id` (el id de formulario de Formspree o la clave pública de
    acceso de Web3Forms). **Si falta, el formulario no se renderiza** y el pie queda como hoy.
  - Marcado: `<form method="POST" action="<endpoint>">` con `nombre`, `email`, `mensaje`
    (`required`, `type="email"`, `maxlength` 100 / 254 / 5000), el idioma de la página en un campo
    oculto y el campo trampa del servicio (`_gotcha` en Formspree, `botcheck` en Web3Forms)
    escondido fuera de pantalla con `tabindex="-1"` y `autocomplete="off"`.
  - `formulario.ts` intercepta el envío: `checkValidity()` y mensajes por campo
    (`setCustomValidity` + texto bajo el campo con `aria-describedby`), luego `fetch` con
    `Accept: application/json`. Estados en una región `role="status"`: enviando (botón
    `disabled`), enviado (se vacía el formulario) y error (se conserva lo escrito y se ofrece el
    correo). Tiempo máximo de 15 s con `AbortController`.
  - Sin JS: el envío nativo al servicio funciona (ambos servicios aceptan POST de formulario y
    muestran su página de confirmación); el correo sigue visible.
- **Razón**: FR-064 a FR-068; el sitio no depende del servicio para construirse y la rama se puede
  terminar antes de que exista la cuenta: al crearla, solo se llena `id` y se une la rama.
- **Alternativas**: Netlify Forms o funciones serverless (descartadas: el sitio vive en GitHub
  Pages); `mailto:` con cuerpo (descartada: es la fricción que se quiere quitar).
- **Por verificar al crear la cuenta**: nombre exacto del campo trampa, límites del plan gratuito
  y si el servicio exige confirmar el dominio `josesalas98.github.io`.

## R20. Tarjetas "Próximamente"

- **Decisión**: derivado en build `huecos = (3 − n mod 3) mod 3`, donde `n` es la cantidad de
  tarjetas de la cuadrícula: en el inicio solo si no hay carrusel (n ≤ 3), en el índice siempre.
  Se renderizan como `<li aria-hidden="true">` con `TarjetaVacia` (borde punteado de 2 px
  `var(--linea)`, fondo transparente, texto "Próximamente" / "Coming soon" centrado en
  `var(--etiqueta-texto)`), sin enlaces. Se ocultan por debajo de 768 px y, en el índice, mientras
  un filtro distinto de "todas" está activo (`filtros.ts`).
- **Razón**: regla derivada de los datos (constitución VII); no la cuentan los lectores de
  pantalla ni la recorre el teclado.
- **Alternativas**: rellenar con CSS (`::after` en la cuadrícula) (descartada: no permite varias
  tarjetas ni el texto traducido).

## R21. Videoteca y disposiciones sin huecos

- **Decisión (videoteca)**: el panel queda con la `Ventana capitulo_NN.vhs`, el video o foto 16:9
  y el título del capítulo en 16 px. Se retiran del marcado la descripción, el aprendizaje, el
  contador y los botones anterior/siguiente (los campos siguen en el esquema del capítulo). La
  grilla usa `align-items: stretch` y los lomos se reparten el alto con `flex: 1`, así la columna
  de cintas mide lo mismo que el panel. `videoteca.ts` además selecciona el capítulo del hash
  `#capitulo-NN` (para la lista de capítulos de Mi historia).
- **Decisión (disposiciones)**: antes de construir, se generan capturas a 1440 px del estado
  actual y se marcan los huecos con la definición de la especificación. Para cada página se
  presenta una maqueta HTML estática con la opción por defecto (inicio: `logros.txt` bajo el TV;
  índice: ventana corta con `recientes.versiones` y sus dos botones de ejemplo; Mi historia: nota y
  lista de capítulos bajo la introducción; proyecto: lo que salga de las capturas). Se construye
  solo lo aprobado.
- **Razón**: FR-027, FR-028a, FR-056 a FR-062 y la regla de maqueta previa.
- **Alternativas**: alto fijo en px para los lomos (descartada: se rompe con otro ancho de
  contenedor).

## R22. Pruebas de la revisión 2

- **Decisión**:
  - **Barra y anclas** (SC-011): a 1440 y 375 px, bajar a varias alturas y comprobar que la barra
    sigue en `top: 0`; pulsar cada ancla y comprobar que el `top` del título de destino es mayor
    o igual que el alto de la barra.
  - **Escritura** (SC-016): sin movimiento reducido, el texto visible crece en orden; con
    movimiento reducido y con `javaScriptEnabled: false`, `innerText` completo al cargar.
  - **Modo** (SC-012, SC-013): `emulateMedia({ colorScheme })` para la preferencia inicial;
    clic en el botón y recarga para la persistencia; `addInitScript` que registra el
    `data-tema` en el primer `requestAnimationFrame` para comprobar que no hubo destello; axe en
    las 5 páginas × 2 idiomas × 2 modos.
  - **Profundidad** (SC-015): `PerformanceObserver('layout-shift')` durante un recorrido con
    `mouse.wheel`, CLS ≤ 0,1; ningún `transform` en Mi historia, índice ni resumen general; con
    movimiento reducido, ningún elemento con `opacity < 1` ni `transform`.
  - **Formulario** (SC-014): `page.route` sobre el endpoint del servicio para simular 200, 4xx y
    caída de red; envíos vacíos o con email no válido no generan petición; el campo trampa no
    es enfocable. La entrega real a José se comprueba a mano una vez creada la cuenta.
  - **Huecos** (SC-010): parte medible automática (diferencia de alto entre las dos columnas del
    hero ≤ 15 %; cabecera del índice sin columna vacía); el resto se aprueba con las capturas en
    los dos modos junto a las maquetas.
  - **Lighthouse**: segunda pasada en modo oscuro con un `puppeteerScript` que fija
    `localStorage.tema` antes de navegar.
- **Razón**: cada criterio nuevo de la especificación queda con una prueba automática o una
  captura aprobada.
- **Alternativas**: pruebas visuales píxel a píxel (descartada por la misma razón de R12).
