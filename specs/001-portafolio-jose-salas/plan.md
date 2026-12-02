# Implementation Plan: Portafolio web de José Salas

**Branch**: `specify` | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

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
