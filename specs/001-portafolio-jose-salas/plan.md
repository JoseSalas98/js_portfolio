# Implementation Plan: Portafolio web de José Salas

**Branch**: `specify` | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

**Revisión 2**: 2026-12-06 · hallazgos de la revisión frontend (`mejoras-revision-frontend.md`),
constitución 1.1.0. Ver la sección [Revisión 2](#revisión-2-2026-12-06) al final.

**Input**: Feature specification from `/specs/001-portafolio-jose-salas/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Sitio estático bilingüe (ES por defecto, EN bajo `/en/`) con cinco tipos de página (inicio,
índice, resumen general y técnico de cada proyecto, Mi historia), con la estética de escritorio
de los 90 de los mockups aprobados. Se construye con Astro 7 y content collections en YAML
validadas con Zod: agregar un proyecto es un archivo `.yml` y su carpeta de imágenes. CSS propio
con los tokens del brief y TypeScript vanilla solo para sonido, videos ligeros de YouTube,
carrusel, filtros, videoteca y hora local. Se publica en GitHub Pages como sitio de usuario con
`withastro/action` al hacer push a `main`. Detalle de decisiones en [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript 5 (modo `strict`) sobre Astro 7.4.x; Node 24 LTS (mínimo de
Astro 7: 22.23.4). La máquina local tiene Node 18.19.1 y debe actualizarse.

**Primary Dependencies**: `astro` 7.4 (incluye `astro:content`, `astro:assets` con Sharp,
`astro:i18n`, `ClientRouter`). Desarrollo: `@astrojs/check`, `typescript`, `@playwright/test`
1.65, `@axe-core/playwright` 4.14, `@lhci/cli` 0.16. Sin frameworks de UI ni de CSS.

**Storage**: archivos YAML en `src/content/` (proyectos, capítulos, datos del sitio). En el
navegador solo `sessionStorage` para el estado del sonido.

**Testing**: `astro check` + build con esquemas; Playwright (escenarios de aceptación,
escritorio 1440 px y móvil 375 px); axe (WCAG AA); Lighthouse CI (escritorio); capturas a 1440 px
para comparar con los mockups.

**Target Platform**: navegadores modernos de escritorio y móvil (últimas 2 versiones de Chrome,
Edge, Firefox y Safari), servidos como HTML estático desde GitHub Pages.

**Project Type**: sitio web estático (single project).

**Performance Goals**: Lighthouse escritorio rendimiento ≥ 90 y accesibilidad ≥ 95 en cada
página; 0 peticiones a YouTube antes de que la persona pulse un video.

**Constraints**: JS solo para las interacciones listadas; sin audio automático; sin scroll
secuestrado; imágenes ≤ 1600 px en WebP o PNG con carga diferida; audio < 1 MB; sin videos ni
archivos pesados en el repositorio; textos ≥ 14 px y áreas táctiles ≥ 44 px en < 768 px; sin
scroll horizontal a 375 px.

**Scale/Scope**: 5 tipos de página × 2 idiomas; 1 proyecto de ejemplo (decenas a futuro), 5
capítulos, 7 proyectos de prueba; ~25 componentes.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cómo lo cumple el plan | Estado |
|---|---|---|
| I. Fidelidad al diseño (NO NEGOCIABLE) | Tokens del brief en `src/estilos/tokens.css`; patrones (bisel, ventana, pantalla, resaltado, etiqueta) en `patrones.css` con valores tomados de `referencia-html/`; capturas a 1440 px junto a cada mockup. | ✅ |
| II. Contenido desacoplado | 3 colecciones validadas; los componentes no tienen texto de proyectos; textos de interfaz en `src/i18n/ui.ts`; `Texto` con respaldo al español; validación que rompe el build si queda una anotación del mockup. | ✅ |
| III. Claridad antes que efecto | Toda la información esencial está en HTML sin depender de hover, video ni JS; no hay páginas ni secciones fuera del brief (no se crea 404 propia). | ✅ |
| IV. Sonido y movimiento | Audio en pausa sin `autoplay`; `play()` solo tras clic; animaciones solo en `prefers-reduced-motion: no-preference`; scroll-snap sin secuestro. | ✅ |
| V. Accesibilidad AA | HTML semántico, patrones ARIA (pestañas, `aria-pressed`, `aria-live`), enlace "saltar al contenido", `alt` obligatorio en el esquema, axe en CI, umbrales móviles probados. | ✅ |
| VI. Estático y ligero | Astro estático, CSS propio, TS vanilla; YouTube con póster local; `astro:assets` para imágenes; Google Fonts con `display=swap`; Lighthouse CI con umbrales. | ✅ con justificación (ver Complexity Tracking) |
| VII. Reglas condicionales | Calculadas en build a partir del contenido (`src/lib/contenido.ts`); probadas con 3 y 7 proyectos de prueba. | ✅ |
| Restricciones técnicas | Rutas, `/en/`, anclas, móvil < 768 px y GitHub Actions → Pages tal como en la constitución. | ✅ |
| Flujo de trabajo | La estructura de este plan se presentó para aprobación **antes** de escribir código; el orden de construcción del brief se respeta en `tasks.md`. | ✅ aprobada por José el 2026-11-28 (incluye Complexity Tracking) |

**Re-evaluación tras el diseño (Phase 1)**: sin cambios; data model, contratos y quickstart no
introducen violaciones. Único punto a justificar: el `ClientRouter`.

## Project Structure

### Documentation (this feature)

```text
specs/001-portafolio-jose-salas/
├── plan.md              # Este archivo
├── research.md          # Phase 0: decisiones técnicas
├── data-model.md        # Phase 1: entidades, derivados y validaciones
├── quickstart.md        # Phase 1: cómo correr y validar
├── contracts/
│   ├── contenido.md     # Forma de los archivos YAML y errores
│   ├── rutas.md         # Rutas, anclas, idiomas y metadatos
│   └── interacciones.md # Contratos data-* de los scripts
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks; no lo crea este comando)
```

### Source Code (repository root)

```text
.github/workflows/
├── deploy.yml                    # build + deploy a GitHub Pages en push a main
└── pruebas.yml                   # check, pruebas y Lighthouse en PR y push a development
.nvmrc                            # 24
astro.config.mjs                  # site, i18n (es/en, sin prefijo para es), trailingSlash, image
package.json                      # dev, build, preview, check, test, test:prueba3/7, test:contenido, lighthouse, capturas
tsconfig.json
lighthouserc.json                 # umbrales escritorio
playwright.config.ts              # proyectos "escritorio" (1440) y "movil" (375)
README.md                         # correr en local, agregar contenido, publicar

public/
├── audio/ambiente.mp3            # lo provee José (< 1 MB)
├── descargas/                    # cv-es.pdf, cv-en.pdf, transcripciones, PDFs
└── favicon.svg

src/
├── content.config.ts             # colecciones proyectos, capitulos, sitio + esquemas Zod
├── content/
│   ├── proyectos/
│   │   ├── proyecto-ejemplo.yml
│   │   └── proyecto-ejemplo/     # miniatura y figuras
│   ├── capitulos/
│   │   ├── 01-….yml … 05-….yml
│   │   └── img/
│   └── sitio/
│       ├── sitio.yml
│       └── img/
├── estilos/
│   ├── tokens.css                # variables del brief (sección 3)
│   ├── base.css                  # reset, tipografía, contenedor, foco visible, utilidades
│   └── patrones.css              # bisel, hundido, ventana, pantalla, resaltado, etiqueta de sección
├── i18n/
│   ├── ui.ts                     # textos de interfaz es/en
│   └── idioma.ts                 # t(), rutaEnIdioma(), tipo Idioma
├── lib/
│   ├── contenido.ts              # consultas, orden, numeración, recientes, vecinos, CV por idioma
│   ├── esquemas.ts               # tipo Texto, Evidencia, Duracion, URLYouTube, Figura, Video
│   └── validaciones.ts           # validaciones cruzadas y lista negra de anotaciones
├── layouts/
│   └── Base.astro                # <head>, fuentes, ClientRouter, BarraSuperior, <main>, PieContacto, <audio>
├── componentes/
│   ├── base/                     # 1.ª etapa del orden de construcción
│   │   ├── Ventana.astro         # barra de título con degradado, nombre de archivo, 3 botoncitos
│   │   ├── Boton.astro           # primario / oscuro / normal; <a> o <button>
│   │   ├── Pantalla.astro        # fondo pantalla + scanlines + indicadores VHS
│   │   ├── EtiquetaSeccion.astro # "01 · EL PROCESO"
│   │   ├── Resaltado.astro       # marcador
│   │   ├── LineaResultado.astro  # borde oliva
│   │   ├── Nota.astro            # borde óxido (alcance / contexto)
│   │   ├── Evidencia.astro       # ✓ verificado / ~ inferido
│   │   ├── VideoLigero.astro     # póster local + <video-ligero>
│   │   └── TarjetaProyecto.astro
│   ├── marco/
│   │   ├── BarraSuperior.astro   # logo, menú, sonido, ES|EN, botón Inicio móvil
│   │   ├── PieContacto.astro     # #contacto, 3 columnas, hora local, barra final
│   │   └── Ruta.astro            # "← inicio / proyectos"
│   ├── inicio/
│   │   ├── Hero.astro
│   │   ├── Consola.astro         # keep_calm.exe con escritura CSS
│   │   ├── TvKeepCalm.astro      # TV de tubo + VideoLigero data-tv
│   │   ├── AvionesPapel.astro    # SVG animado
│   │   └── ProyectosRecientes.astro  # cuadrícula o carrusel según cantidad
│   ├── proyecto/
│   │   ├── CabeceraProyecto.astro    # compartida general/técnico (variante)
│   │   ├── SelectorVersion.astro
│   │   ├── Ficha.astro               # ficha.txt
│   │   ├── LineaTiempoGeneral.astro
│   │   ├── LineaTiempoTecnica.astro
│   │   ├── Figura.astro              # ventana con nombre de archivo
│   │   ├── Resultados.astro          # resultados.txt (barra oliva)
│   │   ├── Limites.astro
│   │   ├── UsoHerramienta.astro      # 03 · ÚSALO con capítulos
│   │   └── NavProyectos.astro        # anterior / siguiente
│   ├── indice/
│   │   └── Filtros.astro
│   └── historia/
│       ├── Perfil.astro              # perfil.txt
│       ├── Videoteca.astro           # lomos + reproductor capitulo_NN.vhs
│       └── Principios.astro
├── iconos/                       # SVG de nodos de línea de tiempo y controles
├── scripts/
│   ├── sonido.ts
│   ├── video-ligero.ts
│   ├── carrusel.ts
│   ├── filtros.ts
│   ├── videoteca.ts
│   └── hora-local.ts
├── vistas/                       # una vista por página, recibe `idioma`
│   ├── Inicio.astro
│   ├── Indice.astro
│   ├── ProyectoGeneral.astro
│   ├── ProyectoTecnico.astro
│   └── MiHistoria.astro
└── pages/                        # envoltorios finos que eligen idioma y getStaticPaths
    ├── index.astro
    ├── mi-historia.astro
    ├── proyectos/
    │   ├── index.astro
    │   └── [slug]/
    │       ├── index.astro
    │       └── tecnico.astro
    └── en/                       # mismo árbol que arriba, con idioma "en"

tests/
├── fixtures/
│   ├── proyectos/                # p01-….yml … p07-….yml + img/ (PROYECTOS_PRUEBA=3|7)
│   └── invalidos/<caso>/         # un proyecto inválido por carpeta (PROYECTOS_BASE)
├── contenido/                    # node:test, construyen el sitio con PROYECTOS_BASE
│   ├── esquema.test.mjs          # contenido inválido rompe el build con archivo y campo
│   └── agregar-proyecto.test.mjs # un archivo + imágenes basta para publicar un proyecto
├── e2e/
│   ├── utilidades.ts             # rutas ES/EN y helpers de móvil
│   ├── inicio.spec.ts            # hero, consola, TV, anclas, pie
│   ├── inicio-condicionales.spec.ts   # @prueba3 / @prueba7: cuadrícula o carrusel
│   ├── sonido.spec.ts            # sin autoplay, persistencia en la visita, movimiento reducido
│   ├── proyecto.spec.ts          # general y técnico, selector de versión, "ver ↓"
│   ├── proyecto-condicionales.spec.ts # @prueba7: herramienta, anterior/siguiente, numeración
│   ├── indice.spec.ts            # cuadrícula
│   ├── indice-condicionales.spec.ts   # @prueba3 / @prueba7: filtros
│   ├── historia.spec.ts          # videoteca y teclado
│   ├── movil.spec.ts             # 375 px: sin scroll horizontal, 14 px, 44 px
│   ├── idiomas.spec.ts           # ES ↔ EN, hreflang, respaldo al español, CV por idioma
│   ├── sin-relleno.spec.ts       # sin anotaciones del mockup
│   ├── accesibilidad.spec.ts     # axe en las 5 páginas × 2 idiomas
│   └── capturas.spec.ts          # capturas a 1440 px para comparar con mockups
└── capturas/                     # salida de capturas (ignorada por git)

kit-portafolio/                   # material de referencia (sin cambios)
```

**Structure Decision**: proyecto único de Astro en la raíz del repositorio. Las páginas de
`src/pages/` (y su espejo `src/pages/en/`) son envoltorios de pocas líneas. El marcado vive en
`src/vistas/` y en componentes agrupados según el orden de construcción del brief: `base`,
`inicio`, `proyecto`, `indice` e `historia`. La lógica de contenido (orden, numeración, reglas
condicionales y respaldo de idioma) se concentra en `src/lib/` para probarla una sola vez y
mantener los componentes sin lógica de datos. `kit-portafolio/` se conserva como referencia y no
forma parte del build.

**Variables de entorno de construcción** (solo pruebas; la publicación no define ninguna):
`PROYECTOS_PRUEBA=3|7` carga los proyectos de `tests/fixtures/proyectos/` y desactiva la
validación de anotaciones del mockup; `PROYECTOS_BASE=<carpeta>` apunta el loader de proyectos
a otra carpeta (casos inválidos y prueba de agregar proyecto). Ver research R11.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| JS de navegación (`ClientRouter` de Astro, unos pocos KB), que no está en la lista de interacciones del brief | Sin él, cada cambio de página recarga el `<audio>` y el navegador bloquea `play()` sin un gesto nuevo. La música se cortaría y no se podría cumplir "el estado se guarda durante la visita" (FR-031). | Recargar la página y reanudar el audio: lo bloquea la política de autoplay de los navegadores. Pedir un clic en cada página: rompe la experiencia y la regla de no imponer. |
| Scripts para escritura de consola, hora local y menú móvil, que el brief no lista explícitamente | La consola y el menú se resuelven sin JS (CSS y `popover`). La hora local "en vivo" exige JS (unas pocas líneas). | Hora estática generada en el build: queda desactualizada y no cumple "se calcula en vivo". |
p='plan.md'
s=open(p).read()
a="**Branch**: `specify` | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)"
assert a in s

---

## Revisión 2 (2026-12-06)

**Input**: spec.md revisión 2 (US9 a US12, FR-002a, FR-006a, FR-028a, FR-056 a FR-077, SC-010 a
SC-016) y constitución 1.1.0. Decisiones técnicas en [research.md](./research.md), R13 a R22.

### Resumen

La revisión no cambia el stack ni las rutas. Agrega cinco piezas comunes y ajusta componentes
existentes:

1. **Estado de desplazamiento** (`desplazamiento.ts`): un observador sobre el `#arriba` que ya
   existe marca `html[data-desplazado]`; de ahí cuelgan la línea de la barra fija y el ocultamiento
   del aviso. La barra pasa a `position: sticky` y las anclas se corrigen con `scroll-padding-top`
   en `html` (R13).
2. **Escritura de `logros.txt`** (`escritura.ts`): el texto real queda en el DOM con su tamaño
   final; una copia `aria-hidden` superpuesta se escribe letra por letra cuando la ventana entra en
   pantalla y la consola terminó (R14).
3. **Modo claro y oscuro**: los tokens pasan a `light-dark()` con `color-scheme`; un script en
   línea en `<head>` aplica la elección guardada antes de pintar y la reaplica en cada cambio de
   página del `ClientRouter`; las zonas que no cambian (pie, interior de pantallas y `logros.txt`)
   fijan `color-scheme: light` (R16, R17).
4. **Profundidad al hacer scroll** (`profundidad.ts`): un solo módulo que lee `data-capa` y
   `data-aparece`; solo se activa si la vista tiene `data-profundidad` (inicio y resumen técnico)
   (R18).
5. **Formulario de contacto** (`formulario.ts`): envío con `fetch` al servicio que José elija,
   con respaldo de envío nativo sin JS; solo se renderiza si `sitio.yml` trae la configuración del
   servicio (R19). Vive en `feature_012/formulario_contacto` y no se une a `development` hasta que
   exista la cuenta.

Las disposiciones nuevas (inicio, índice, Mi historia, páginas de proyecto) se construyen solo
después de que José apruebe su maqueta (FR-057, constitución I).

### Technical Context (cambios)

- **Dependencias**: ninguna nueva. Sin librerías de animación ni de formularios.
- **Storage**: además de `sessionStorage` (sonido), `localStorage['tema']` = `claro` | `oscuro`
  (persistente entre visitas, FR-070).
- **Servicio externo**: Formspree o Web3Forms (lo elige José; ver R19). Es la única petición a un
  tercero fuera de YouTube y Google Fonts, y solo ocurre al enviar el formulario.
- **Navegadores**: `light-dark()` y `color-scheme` (Chrome/Edge 123+, Firefox 120+, Safari 17.5+)
  entran en "últimas 2 versiones". Sin soporte, el sitio queda en modo claro (R16).
- **Performance Goals**: se suman CLS en rango "bueno" (≤ 0,1) en el inicio y el resumen técnico,
  y ninguna tarea larga de scroll; Lighthouse ≥ 90 / ≥ 95 se mantiene (SC-015).
- **Testing**: Playwright con `emulateMedia({ colorScheme, reducedMotion })`, intercepción del
  servicio de formularios con `page.route`, axe en los dos modos y Lighthouse con un
  `puppeteerScript` que fija `localStorage.tema = 'oscuro'` para la segunda pasada (R22).

### Constitution Check (revisión 2)

| Principio (1.1.0) | Cómo lo cumple la revisión | Estado |
|---|---|---|
| I. Fidelidad al diseño | Maqueta aprobada antes de cada disposición nueva; paleta oscura de FR-071 en los mismos nombres de token; `referencia-modo-oscuro.png` como guía; botón de modo circular (excepción permitida); línea de la barra como borde sin difuminar; "hueco grande" medible. | ✅ |
| II. Contenido desacoplado | Ningún texto nuevo de contenido; textos de interfaz nuevos en `ui.ts` (ES y EN); configuración del formulario en `sitio.yml`. | ✅ |
| III. Claridad antes que efecto | `logros.txt` completo en el HTML; aparición no oculta nada sin JS; todo lo agregado está en la lista autorizada de la revisión 2. | ✅ |
| IV. Movimiento bajo control | Todo efecto nuevo bajo `prefers-reduced-motion: no-preference` y comprobado en JS; parallax solo en inicio y técnico; texto con la menor amplitud; solo `transform` y `opacity` (sin CLS); sin secuestro de scroll. | ✅ |
| V. Accesibilidad AA | Contraste AA calculado para la paleta oscura (mínimo 4,77:1); axe en los dos modos; botón de modo con `aria-pressed` y nombre que dice qué activa; formulario con etiquetas, errores por campo y `aria-live`. | ✅ |
| VI. Estático y ligero | Scripts nuevos dentro de la lista ampliada; script de modo en línea mínimo (< 1 KB); profundidad como comportamiento común; formulario por servicio externo, sin servidor. | ✅ |
| VII. Reglas condicionales | Huecos de "Próximamente" derivados de la cantidad de proyectos en build; probados con 1 (base), 3 y 7. | ✅ |
| Flujo de trabajo | Maquetas → aprobación → construcción; capturas en los dos modos. Ramas aprobadas el 2026-12-06. | ✅ pendiente de las maquetas |

**Re-evaluación tras el diseño (Phase 1)**: sin violaciones nuevas. Los colores derivados que la
tabla de FR-071 no cubre (bisel, textos sobre óxido, estelas, acento sobre pantalla, colores
sueltos en componentes) se convierten en tokens con valor oscuro y se aprueban junto con la
maqueta del modo oscuro (R17).

### Cambios en la estructura

```text
src/
├── estilos/
│   ├── tokens.css          # tokens con light-dark(); derivados nuevos; color-scheme por data-tema
│   ├── base.css            # scroll-padding-top, ámbito .paleta-clara, [data-aparece] y [data-capa]
│   └── patrones.css        # degradados de barra de título con tokens (sin hex sueltos)
├── layouts/Base.astro      # script de modo en línea en <head>, theme-color por modo
├── componentes/
│   ├── base/
│   │   ├── TarjetaVacia.astro     # NUEVO: "Próximamente" (aria-hidden, borde punteado)
│   │   ├── Ventana.astro          # data-aparece por defecto (inerte fuera de las 2 páginas)
│   │   └── TarjetaProyecto.astro  # data-aparece
│   ├── marco/
│   │   ├── BarraSuperior.astro    # sticky, botón de modo (escritorio y menú móvil)
│   │   ├── BotonTema.astro        # NUEVO: luna/sol, aria-pressed
│   │   └── PieContacto.astro      # .paleta-clara; formulario (feature_012)
│   ├── contacto/
│   │   └── FormularioContacto.astro  # NUEVO (feature_012)
│   ├── inicio/
│   │   ├── Hero.astro             # sin enlace Contacto; logros con data-escribir; disposición según maqueta
│   │   ├── Consola.astro          # tokens --consola-*; emite el fin de la escritura
│   │   └── ProyectosRecientes.astro  # tarjetas vacías en la cuadrícula
│   ├── indice/                    # cabecera sin hueco (maqueta)
│   ├── historia/
│   │   ├── Videoteca.astro        # reproductor solo video + título; lomos que llenan el alto
│   │   └── ListaCapitulos.astro   # NUEVO si la maqueta lo confirma: índice de capítulos junto a la intro
│   └── proyecto/                  # cabeceras sin hueco (maqueta)
├── scripts/
│   ├── tema.ts             # NUEVO: botón de modo y sincronía entre botones
│   ├── desplazamiento.ts   # NUEVO: html[data-desplazado]
│   ├── escritura.ts        # NUEVO: escritura de logros.txt
│   ├── profundidad.ts      # NUEVO: parallax + aparición (común)
│   ├── formulario.ts       # NUEVO (feature_012)
│   └── videoteca.ts        # sin anterior/siguiente; selección por hash #capitulo-NN
├── vistas/
│   ├── Inicio.astro           # data-profundidad
│   └── ProyectoTecnico.astro  # data-profundidad
└── i18n/ui.ts              # textos nuevos: tema, proximamente, formulario.*

tests/e2e/
├── barra.spec.ts           # NUEVO: barra visible al bajar, línea, anclas no tapadas (SC-011)
├── logros.spec.ts          # NUEVO: escritura en orden; reducido y sin JS completos (SC-016)
├── tema.spec.ts            # NUEVO: sistema, botón, persistencia, sin destello (SC-013)
├── profundidad.spec.ts     # NUEVO: solo 2 páginas, CLS, reducido estático (SC-015)
├── formulario.spec.ts      # NUEVO (feature_012): validación, trampa, estados (SC-014)
├── huecos.spec.ts          # NUEVO: altura de columnas del hero y cabeceras (SC-010, parte medible)
├── accesibilidad.spec.ts   # ahora en claro y oscuro (SC-012)
├── historia.spec.ts        # videoteca sin botones; alto de lomos = alto del video
├── inicio*.spec.ts, indice*.spec.ts  # tarjetas "Próximamente" según cantidad
└── capturas.spec.ts        # capturas en los dos modos
```

### Ramas y orden de construcción

Siguiendo el flujo de José (una funcionalidad por rama, reutilizar la rama existente). **Ramas
aprobadas por José el 2026-12-06.** Cada rama nueva se crea desde `development` al empezar su trabajo.

| Orden | Hallazgo | Rama |
|---|---|---|
| 1 | 1.1 Barra fija y 1.2 quitar "Contacto" del héroe | `feature_013/barra_fija` (nueva) |
| 2 | 1.3 Escritura de `logros.txt` | `feature_009/logros_inicio` (reutilizada) |
| 3 | 1.4 Aviso más visible | `feature_001/hero_inicio` (reutilizada) |
| 4 | Maquetas de la fase 2 y del modo oscuro | sin rama (se presentan a José) |
| 5 | 2.1 Disposición del inicio | `feature_001/hero_inicio` (reutilizada) |
| 6 | 2.2 "Próximamente" en inicio e índice | `feature_002/proyectos_recientes` (reutilizada) |
| 7 | 2.2 cabecera del índice, 2.3 Mi historia, 2.5 páginas de proyecto | `feature_014/disposicion_tablero` (nueva) |
| 8 | 2.4 Videoteca | `feature_008/videos_historia` (reutilizada) |
| 9 | 3.1 Modo claro y oscuro | `feature_015/modo_oscuro` (nueva) |
| 10 | 3.2 Parallax y aparición | `feature_016/profundidad_scroll` (nueva) |
| 11 | 3.3 Formulario | `feature_012/formulario_contacto` (ya creada; no se une hasta tener la cuenta) |

El modo oscuro va después de las disposiciones para tokenizar una sola vez los componentes ya
reorganizados; la profundidad va al final porque marca componentes de todas las etapas
anteriores. El formulario puede construirse en cualquier momento después de traer
`development` a su rama.

### Complexity Tracking (revisión 2)

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Script en línea (`is:inline`) en `<head>` para el modo | Es la única forma de aplicar la elección guardada antes del primer pintado (FR-070, SC-013). | Script con módulo: corre después de pintar y produce el destello del otro modo. |
| Copia `aria-hidden` del texto de `logros.txt` durante la escritura | Permite escribir letra por letra sin quitar el texto real del DOM ni cambiar el tamaño de la ventana (FR-006a). | Animación CSS por ancho como la consola: las líneas de logros se parten en varias líneas en el celular y `steps()` sobre el ancho no funciona con texto que salta de línea. |
