---

description: "Lista de tareas para implementar el portafolio web de José Salas"
---

# Tasks: Portafolio web de José Salas

**Input**: Design documents from `/specs/001-portafolio-jose-salas/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ (contenido, rutas, interacciones), quickstart.md

**Tests**: SÍ se incluyen. El brief (sección 9) y la constitución (puertas de calidad) exigen
verificar criterios de aceptación concretos; el plan (R12) fija Playwright, axe y Lighthouse.
Las pruebas de cada historia se escriben primero y deben fallar antes de implementar.

**Organization**: una fase por historia de usuario. **Orden de fases**: la constitución
(Flujo de trabajo, punto 3) fija el orden de construcción *base → inicio → proyecto → índice →
Mi historia → móvil → inglés → despliegue*, que prevalece sobre el orden por prioridad. Por eso
US6 (sonido, parte de la barra superior y la TV del inicio) va justo después de US1, y US3
(publicación) va al final.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin dependencias pendientes)
- **[Story]**: historia de usuario de spec.md (US1…US8)
- Rutas relativas a la raíz del repositorio

## Referencias obligatorias para quien implemente

- Valores visuales exactos: `kit-portafolio/referencia-html/*.html` (no copiar tal cual).
- Mockups: `kit-portafolio/mockups/1-landing.png` … `5-mi-historia.png`.
- Campos y reglas: `specs/001-portafolio-jose-salas/data-model.md`.
- Contratos `data-*`: `specs/001-portafolio-jose-salas/contracts/interacciones.md`.
- Rutas y anclas: `specs/001-portafolio-jose-salas/contracts/rutas.md`.
- Astro 7: HTML siempre válido (compilador Rust) y `{" "}` entre elementos en línea
  (`compressHTML: 'jsx'`), ver research R1.
- Todo componente recibe `idioma: Idioma` y obtiene sus textos con `t()` / `ui()`; nunca texto de
  proyectos escrito en el componente (Principio II).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: inicializar el proyecto Astro y las herramientas de prueba

- [X] T001 Verificar Node ≥ 22.23.4 (`node -v`); si es menor, detenerse y pedir a José `nvm install 24 && nvm use 24`. Crear `.nvmrc` con el contenido `24`
- [X] T002 Crear `package.json` en la raíz con `"type": "module"`, `"engines": { "node": ">=22.23.4" }`, dependencia `astro@^7.4.13` y dependencias de desarrollo `@astrojs/check`, `typescript`, `@playwright/test@^1.65`, `@axe-core/playwright@^4.14`, `@lhci/cli@^0.16`; scripts: `dev` (`astro dev`), `build` (`astro build`), `preview` (`astro preview`), `check` (`astro check`), `test` (`npm run build && playwright test --grep-invert @prueba`), `build:prueba3` (`PROYECTOS_PRUEBA=3 astro build`), `build:prueba7` (`PROYECTOS_PRUEBA=7 astro build`), `test:prueba3` (`npm run build:prueba3 && playwright test --grep @prueba3`), `test:prueba7` (`npm run build:prueba7 && playwright test --grep @prueba7`), `test:contenido` (`node --test tests/contenido/`), `lighthouse` (`npm run build && lhci autorun`), `capturas` (`npm run build && playwright test tests/e2e/capturas.spec.ts --project=escritorio`). Ejecutar `npm install` y comitear `package-lock.json`
- [X] T003 Crear `astro.config.mjs` con `site: 'https://josesalas98.github.io'` (sin `base`), `trailingSlash: 'always'`, `build: { format: 'directory' }`, `i18n: { defaultLocale: 'es', locales: ['es', 'en'], routing: { prefixDefaultLocale: false } }`
- [X] T004 [P] Crear `tsconfig.json` que extienda `astro/tsconfigs/strict` e incluya `.astro/types.d.ts` y `src/**/*`, `tests/**/*`
- [X] T005 [P] Crear `.gitignore` con `node_modules/`, `dist/`, `.astro/`, `tests/capturas/`, `test-results/`, `playwright-report/`, `.lighthouseci/` y `*:Zone.Identifier`
- [X] T006 [P] Crear `playwright.config.ts` con `testDir: 'tests/e2e'`, `webServer: { command: 'npm run preview', url: 'http://localhost:4321/', reuseExistingServer: true }`, `use.baseURL: 'http://localhost:4321'` y dos proyectos: `escritorio` (viewport 1440×900) y `movil` (viewport 375×812, `hasTouch: true`)
- [X] T007 [P] Crear `lighthouserc.json` con `collect.staticDistDir: './dist'`, `settings.preset: 'desktop'`, URLs `/`, `/proyectos/`, `/proyectos/proyecto-ejemplo/`, `/proyectos/proyecto-ejemplo/tecnico/`, `/mi-historia/` y sus equivalentes `/en/`, `/en/proyectos/`, `/en/proyectos/proyecto-ejemplo/`, `/en/proyectos/proyecto-ejemplo/tecnico/`, `/en/mi-historia/` (las rutas `/en/` existen a partir de la Fase 9; hasta entonces `lhci` se corre con las 5 en español), y `assert.assertions`: `categories:performance` ≥ 0.9 y `categories:accessibility` ≥ 0.95 (nivel `error`)
- [X] T008 Crear el árbol de carpetas vacío del plan (`src/{content/{proyectos,capitulos/img,sitio/img},estilos,i18n,lib,layouts,componentes/{base,marco,inicio,proyecto,indice,historia},iconos,scripts,vistas,pages/{proyectos/[slug],en/proyectos/[slug]}}`, `public/{audio,descargas}`, `tests/{fixtures/proyectos,e2e,contenido}`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: tokens, componentes base, esquemas de contenido, lógica de datos y layout. Es la
primera etapa del orden de construcción del brief ("tokens y componentes base").

**⚠️ CRITICAL**: ninguna historia empieza antes de terminar esta fase

### Estilos y tokens

- [X] T009 [P] Crear `src/estilos/tokens.css` con exactamente las variables de la sección 3 del brief: `--crema: #F1E8D8; --crema-claro: #FBF7F0; --panel: #E6DCC8; --tinta: #2A221D; --texto-suave: #4A3F37; --texto-tenue: #5E5249; --etiqueta: #8A7E6C; --linea: #CFC3AE; --oxido: #8E4424; --oxido-claro: #C9864F; --resaltado: #E8C9A0; --oliva: #5F6B34; --pantalla: #1F1A17; --f-titulos: "Roboto", sans-serif; --f-texto: "Inter", sans-serif; --f-consola: "Anonymous Pro", monospace; --contenedor: 1280px;` más `--bisel-claro: #FFFDF7` y `--bisel-oscuro: #8A7E6C`
- [X] T010 [P] Crear `src/estilos/base.css`: `box-sizing: border-box` global, `body { background: var(--crema); color: var(--tinta); font-family: var(--f-texto) }`, títulos con `var(--f-titulos)` peso 800–900, `.contenedor { max-width: var(--contenedor); padding-inline: 32px; margin-inline: auto }`, `:focus-visible` con contorno de 2px `var(--oxido)` y desplazamiento 2px, clase `.solo-lectores`, estilo del enlace "Saltar al contenido" (visible solo con foco), `scroll-behavior: smooth` solo bajo `prefers-reduced-motion: no-preference`, y ningún `font-size` menor de 14px en reglas de texto
- [X] T011 [P] Crear `src/estilos/patrones.css` tomando los valores de `kit-portafolio/referencia-html/1-landing.html`: `.bisel { border: 2px solid; border-color: #FFFDF7 #8A7E6C #8A7E6C #FFFDF7; box-shadow: 0 0 0 1px var(--tinta) }`, `.hundido` (mismos colores invertidos), `.ventana` y `.ventana__barra` (alto 30–34px, `linear-gradient(90deg, var(--oxido), var(--oxido-claro))`, nombre de archivo en `var(--f-consola)`, tres botoncitos con bisel), variantes `.ventana--oliva` y `.ventana--oscura`, `.ventana__cuerpo { background: var(--panel) }`, `.pantalla` (fondo `var(--pantalla)` con `repeating-linear-gradient` de líneas de escaneo sutiles tomado de la referencia), `.resaltado { background: linear-gradient(transparent 38%, #E8C9A0 38% 88%, transparent 88%); padding: 0 3px }`, `.etiqueta-seccion` (consola, mayúsculas, `var(--etiqueta)`). Sin `border-radius` salvo en `.selector-version`, `.tv` y `.nodo` y sin sombras difusas

### Idiomas

- [X] T012 [P] Crear `src/i18n/idioma.ts` con `type Idioma = 'es' | 'en'`, `type Texto = { es: string; en?: string }`, `t(texto: Texto, idioma: Idioma): string` (devuelve `en` solo si idioma es `en` y existe; si no, `es`), `rutaEnIdioma(ruta: string, idioma: Idioma): string` (quita o pone el prefijo `/en` según contracts/rutas.md, conserva el `#fragmento` y la barra final) y `url(idioma, ruta)` para enlaces internos, y la constante `IDIOMAS_PUBLICADOS: Idioma[] = ['es']` (T095 la cambia a `['es', 'en']`)
- [X] T013 [P] Crear `src/i18n/ui.ts` con el diccionario `ui` de textos de interfaz en `es` (y `en` vacío por ahora, se completa en US8) y la función `ui(clave, idioma)` con respaldo al español: menú (Mi historia, Proyectos, Contacto), sonido ("♪ Sonido: no · activar", "♪ Sonido: sí · apagar"), "Descargar CV ↓", "Contacto", "▶ Reproducir con sonido", "˅ hay más por ver aquí abajo ˅", "PROYECTOS RECIENTES", "Cada proyecto tiene dos versiones:", "Resumen general", "Resumen técnico", "Ver todos →", "Resultado:", "proyecto", etiquetas de sección (`01 · EL PROBLEMA`, `02 · EL CAMINO`, `03 · ÚSALO`, `01 · EL PROCESO`, `02 · RESULTADOS`, `03 · LÍMITES`, `01 · CAPÍTULOS`, `02 · LO QUE ME LLEVO`), etiquetas de ficha (ROL, DATOS, STACK, FECHA, RESULTADO), "ver ↓", "descargar presentación (.pdf)", "Abrir herramienta", "GitHub", "✓ verificado", "~ inferido", "Capítulo anterior", "Capítulo siguiente", "Escríbeme", "REDES", "DESCARGAS", "DÓNDE ESTOY", "volver arriba ↑", "Saltar al contenido", "Inicio" (botón móvil), "Más recientes", "Más antiguos", "Todas", "transcripción"

### Esquemas de contenido

- [X] T014 Crear `src/lib/esquemas.ts` con los tipos comunes de data-model.md usando `z` de `astro/zod`: `texto` = `z.union([z.string().min(1), z.object({ es: z.string().min(1), en: z.string().min(1).optional() })])` transformado a `{ es, en? }`; `evidencia` = `z.enum(['verificado', 'inferido'])`; `duracion` = regex `^(\d+:)?\d{1,2}:\d{2}$`; `urlYouTube` que acepta `youtube.com/watch?v=`, `youtu.be/` y `youtube.com/embed/` y transforma a `{ url, id }` (id de 11 caracteres; si no, error); fábricas que reciben el helper `image` del esquema: `figura(image)` = `{ archivo: image(), nombre_ventana: z.string(), tipo: z.enum(['grafica','arquitectura','modulos','clases','tabla']), alt: texto }`, `video(image)` = `{ url: urlYouTube, duracion, transcripcion: z.string().optional(), poster: image().optional(), capitulos: z.array(z.object({ inicio: duracion, titulo: texto })).min(1).max(12).optional() }`
- [X] T015 Crear `src/content.config.ts` con la colección `proyectos`: loader `glob({ base, pattern, generateId: ({ data }) => data.slug })` donde `base = process.env.PROYECTOS_BASE ?? (process.env.PROYECTOS_PRUEBA ? './tests/fixtures/proyectos' : './src/content/proyectos')` y `pattern = PROYECTOS_PRUEBA ? 'p0{' + lista + '}-*.yml' : '*.yml'` donde `lista` se genera en código como `Array.from({ length: N }, (_, i) => i + 1).join(',')` (N = 3 → `p0{1,2,3}-*.yml`; N = 7 → `p0{1,2,3,4,5,6,7}-*.yml`), porque el glob no expande rangos `{1..N}`; si `PROYECTOS_PRUEBA` no es `3` ni `7`, lanzar error; esquema con todos los campos de "Proyecto" de data-model.md: `slug` kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`), `fecha: z.coerce.date()`, `categoria`, `nombre`, `tiene_herramienta: z.boolean()`, `problema`, `resultado`, `stack: z.array(z.string()).min(1).max(6)`, `miniatura: image()`, `miniatura_alt`, `intro_general`, `intro_tecnica`, `resultado_general`, `nota_alcance`, `ficha { rol, datos, resultado_tecnico }`, `enlaces { github: z.string().url(), herramienta?: url, pdf?: string }`, `video_problema` (con `transcripcion` obligatoria), `general { texto_camino, etapas: array(2–8) de { titulo, texto, icono: z.enum(['datos','pregunta','analisis','modelo','herramienta','entrega']).default('datos') } }`, `video_uso?` (con `capitulos` obligatorios), `tecnico { etapas: array(2–8) de { titulo, decision, dato_clave, evidencia, lectura?, figuras: array(figura).max(2).default([]) }, resultados { metrica, valor, linea_base, diferencia, evidencia, figura, decision, por_que }, limites: z.array(texto).length(3) }`; `superRefine` que exige "`tiene_herramienta: true` sin `enlaces.herramienta` o sin `video_uso`; o `false` con `video_uso`" → error, y "Etapa técnica con figuras pero sin `lectura`" → error. Sin campo de estado en las etapas
- [X] T016 Agregar a `src/content.config.ts` la colección `capitulos` (`glob({ base: './src/content/capitulos', pattern: '*.yml' })`) con `numero: z.number().int().min(1).max(99)`, `titulo`, `lugar`, `anio: z.union([z.number().int(), z.string()])`, `medio: z.discriminatedUnion('tipo', [{ tipo: 'imagen', archivo: image(), alt: texto }, { tipo: 'video', url: urlYouTube, poster: image(), alt: texto }])`, `texto`, `aprendizaje`, `abre_por_defecto: z.boolean().default(false)`
- [X] T017 Agregar a `src/content.config.ts` la colección `sitio` (`glob({ base: './src/content/sitio', pattern: 'sitio.yml' })`) con los campos de "Datos del sitio" de data-model.md: `persona { nombre, rol, especialidad }`, `contacto { correo: z.string().email(), llamado, ciudad, disponibilidad, zona_horaria }` (validar `zona_horaria` con `Intl.DateTimeFormat(undefined, { timeZone })` en `refine`), `redes: array({ nombre, url }).min(1).max(4)`, `descargas { cv: { es: string, en?: string }, otros?: array({ nombre: texto, ruta }) }`, `tv { video (con `poster` obligatorio), subtitulo }`, `inicio { titulo_proyectos }`, `indice { titulo, intro }`, `historia { titulo, intro, nota_contexto, titulo_capitulos, titulo_principios }`, `perfil { base, formacion, foco, idiomas, linkedin: url }`, `principios: array({ titulo?: texto, texto }).length(3)`
- [X] T018 Crear `src/lib/validaciones.ts` con las validaciones cruzadas de data-model.md que Zod no cubre por entrada, cada una lanzando `Error` con archivo y campo: (1) "`slug` ≠ nombre de archivo, o slug repetido"; (5) "`numero` de capítulo repetido"; (6) "Imagen inexistente o de más de 1600 px de ancho" (revisar `width` de cada `ImageMetadata`); (7) lista negra de anotaciones del mockup (`[MINIATURA DEL VIDEO]`, `solo si el proyecto`, `si aplica`, `ABRE EN EL CAPÍTULO DEL CAMBIO`, `SOLO SI EL PROYECTO TIENE HERRAMIENTA`) y corchetes de armazón (regex `\[[^\]]+\]` en cualquier `Texto`), aplicada solo si `PROYECTOS_PRUEBA` no está definida. Aviso (no error) si hay más de un capítulo con `abre_por_defecto: true`
- [X] T019 Crear `src/lib/contenido.ts` (depende de T015–T018) con funciones que llaman a las validaciones una sola vez por build: `proyectos()` ordenados por `fecha` desc y desempate por `slug` asc; `numeroProyecto(p)` = posición en orden `fecha` asc (empate `slug`) con dos dígitos (`'01'`); `recientes()` = primeros 6; `usaCarrusel(lista)` = `lista.length > 3`; `usaFiltros()` = `proyectos().length >= 6`; `categorias(idioma)` únicas en orden alfabético; `vecinos(slug)` = `{ anterior?, siguiente? }` en el orden de listado; `capitulos()` por `numero` asc; `capituloInicial()` = primer `abre_por_defecto` por `numero`, o el de menor `numero`; `sitio()`; `cvPara(idioma)` = `descargas.cv[idioma] ?? descargas.cv.es`

### Contenido mínimo

- [X] T020 Crear `src/content/sitio/sitio.yml` con todos los campos de T017 usando textos de relleno **legibles y sin corchetes** (p. ej. "Ciudad de ejemplo", `correo: hola@example.com`, `zona_horaria: America/Bogota`), con `es` y `en`, y el póster de la TV en `src/content/sitio/img/tv-poster.webp` (≤ 1600 px, 4:3)
- [X] T021 Crear el proyecto de ejemplo `src/content/proyectos/proyecto-ejemplo.yml` siguiendo contracts/contenido.md, con `tiene_herramienta: true`, 4 etapas generales con íconos distintos, 3 etapas técnicas (una con 0 figuras, una con 1, una con 2), `resultados` completos, 3 `limites`, `enlaces.pdf`, textos de relleno legibles en `es` y `en`, y sus imágenes en `src/content/proyectos/proyecto-ejemplo/` (`miniatura.webp` 16:9 y figuras `.webp`, todas ≤ 1600 px)
- [X] T022 [P] Crear 7 proyectos de prueba en `tests/fixtures/proyectos/p01-….yml` … `p07-….yml` cuyo `slug` sea exactamente el nombre del archivo sin extensión, prefijo incluido (p. ej. `p01-ventas-norte.yml` → `slug: p01-ventas-norte`), para cumplir la validación "`slug` ≠ nombre de archivo" con imágenes en `tests/fixtures/proyectos/img/` (pueden reutilizar las mismas): fechas distintas salvo `p04` y `p05` con la misma fecha (para el desempate por slug), dos categorías distintas, `p03` y `p06` con `tiene_herramienta: false` y sin `video_uso`
- [X] T023 [P] Crear archivos de apoyo en `public/`: `public/descargas/cv-es.pdf` y `cv-en.pdf` (PDF de marcador, < 50 KB), `public/descargas/proyecto-ejemplo.pdf`, `public/descargas/proyecto-ejemplo-transcripcion.txt` y `public/favicon.svg`. No crear `public/audio/ambiente.mp3` (lo provee José)

### Componentes base y marco

- [X] T024 [P] Crear `src/componentes/base/Ventana.astro` (props `archivo: string`, `variante?: 'oxido' | 'oliva' | 'oscura'`, `etiqueta?: 'section' | 'div' | 'figure'`; barra de título con el nombre de archivo y tres botoncitos decorativos `aria-hidden="true"`; `<slot />` en el cuerpo) usando las clases de `patrones.css`
- [X] T025 [P] Crear `src/componentes/base/Boton.astro` (props `href?`, `tipo?: 'primario' | 'oscuro' | 'normal'`, `descarga?: boolean`, `externo?: boolean`; renderiza `<a>` o `<button>`, bisel, primario con fondo `var(--oxido)`, oscuro con `var(--tinta)`, área mínima 44×44px)
- [X] T026 [P] Crear `src/componentes/base/Pantalla.astro` (fondo `.pantalla`, indicadores VHS en consola "PAUSA ❚❚" y "SP 00:00:00" como texto decorativo `aria-hidden`, `<slot />`)
- [X] T027 [P] Crear `src/componentes/base/EtiquetaSeccion.astro` (props `numero: string`, `texto: string`; salida `01 · EL PROCESO` con `.etiqueta-seccion`)
- [X] T028 [P] Crear `src/componentes/base/Resaltado.astro` (`<mark class="resaltado"><slot /></mark>` con color de texto heredado)
- [X] T029 [P] Crear `src/componentes/base/LineaResultado.astro` (borde izquierdo `var(--oliva)`, prefijo opcional "Resultado:")
- [X] T030 [P] Crear `src/componentes/base/Nota.astro` (borde izquierdo `var(--oxido)`, ícono ⓘ `aria-hidden`)
- [X] T031 [P] Crear `src/componentes/base/Evidencia.astro` (prop `valor: 'verificado' | 'inferido'`; muestra "✓ verificado" o "~ inferido" con `ui()`; no depende solo del color)
- [X] T032 [P] Crear `src/componentes/marco/Ruta.astro` (props `migas: { texto, href? }[]`; `<nav aria-label="Ruta">` con "← inicio / …")
- [X] T033 [P] Crear los SVG de `src/iconos/` (`datos`, `pregunta`, `analisis`, `modelo`, `herramienta`, `entrega`, `play`, `flecha-izq`, `flecha-der`) con `currentColor`, y `src/iconos/index.ts` que los exporte por nombre
- [X] T034 Crear `src/componentes/marco/BarraSuperior.astro` (props `idioma`, `seccion?: 'historia' | 'proyectos'`, `rutaActual`): `josesalas` con `Resaltado` enlazado al inicio del idioma, menú Mi historia · Proyectos · Contacto (`#contacto`) con `aria-current="page"` y resaltado en la sección actual, botón de sonido según contracts/interacciones.md (`data-sonido-toggle aria-pressed="false"`, sin lógica aún) y selector ES | EN con enlaces `rutaEnIdioma(rutaActual, …)` y `aria-current` en el idioma activo; mientras un idioma no esté en `IDIOMAS_PUBLICADOS`, su opción se muestra como texto con `aria-disabled="true"` y sin `href` (evita enlaces rotos antes de la Fase 9); valores tomados de la barra de `referencia-html/1-landing.html`
- [X] T035 Crear `src/componentes/marco/PieContacto.astro` (prop `idioma`): `<footer id="contacto">` con fondo `var(--tinta)`, etiqueta CONTACTO, `sitio.contacto.llamado`, correo, `Boton` "Escríbeme" (`mailto:`), columnas REDES (enlaces ↗ con `rel="noopener"`), DESCARGAS (CV con `cvPara(idioma)` y `descargas.otros`), DÓNDE ESTOY (ciudad, `<time data-hora-local data-zona>` con la zona como texto inicial, disponibilidad) y barra final "© {año del build} {sitio.persona.nombre} · # keep calm and ask why." (el nombre sale de `sitio.yml`, nunca escrito en el componente) y "volver arriba ↑" (`#arriba`); contraste AA sobre fondo oscuro
- [X] T036 Crear `src/layouts/Base.astro` (props `idioma`, `titulo`, `descripcion`, `seccion?`): `<html lang={idioma}>`, `<meta charset>`, viewport, `<title>`, `description`, `canonical` absoluto y `<link rel="alternate" hreflang="es|en|x-default">` (contracts/rutas.md), `preconnect` a `fonts.googleapis.com` y `fonts.gstatic.com` (crossorigin), hoja de Google Fonts `Roboto:wght@800;900`, `Inter:wght@400;500;600`, `Anonymous+Pro:wght@400;700` con `display=swap`, importación de `tokens.css`, `base.css`, `patrones.css`, `<ClientRouter />` de `astro:transitions`, `<a href="#contenido">` "Saltar al contenido", `<div id="arriba">`, `BarraSuperior`, `<main id="contenido">` con `<slot />` y `PieContacto`
- [X] T037 [P] Crear `tests/e2e/utilidades.ts` con la lista de rutas de las 5 páginas en ES y EN (usando el slug del proyecto de ejemplo), y helpers `sinScrollHorizontal(page)` y `textosMenoresDe(page, px)`

**Checkpoint**: `npm run check` y `npm run build` pasan; base lista para las historias.

---

## Phase 3: User Story 1 - Un reclutador entiende quién es José en 10 segundos (Priority: P1) 🎯 MVP

**Goal**: página de inicio completa (hero, TV, proyectos recientes, pie) en español a 1440 px.

**Independent Test**: abrir `/` a 1440 px sin interactuar e identificar en 10 s nombre, rol,
especialidad, un proyecto con su resultado, Descargar CV y Contacto; con 3 proyectos se ve
cuadrícula y con 7, carrusel.

### Tests for User Story 1 ⚠️

- [X] T038 [P] [US1] Escribir `tests/e2e/inicio.spec.ts`: barra superior visible; hero con `keep_calm.exe`, texto completo `> assert understood(problem)` y `# Keep calm and ask why.` presentes en el DOM, "why" dentro de `<mark>`; nombre, rol y especialidad desde `sitio.yml`; "Descargar CV" con `href` a `cv-es.pdf`; clic en "Contacto" del hero y del menú desplaza a `#contacto` sin cambiar de URL de página; la TV no crea ningún `<iframe>` antes del clic y no hay peticiones a `youtube` ni `ytimg` en la carga (`page.on('request')`); "Ver todos →" lleva a `/proyectos/`; el pie tiene correo, Escríbeme (`mailto:`), REDES, DESCARGAS, DÓNDE ESTOY y la hora cambia de la zona al formato `HH:MM`
- [X] T039 [P] [US1] Escribir pruebas etiquetadas `@prueba3` y `@prueba7` en `tests/e2e/inicio-condicionales.spec.ts`: con 3 proyectos existe `[data-cuadricula]` y no existen `[data-carrusel-prev]`, `[data-carrusel-next]` ni `[data-carrusel-contador]`; con 7, existe `[data-carrusel]`, el contador dice "1–3 de 6", hay exactamente 6 tarjetas, la flecha siguiente avanza el contador y la anterior está desactivada al inicio, y con `javaScriptEnabled: false` las flechas y el contador no son visibles pero la pista sí, y el orden respeta "`fecha` descendente; empate → `slug` ascendente" (p04/p05)

### Implementation for User Story 1

- [X] T040 [P] [US1] Crear `src/componentes/inicio/Consola.astro`: `Ventana archivo="keep_calm.exe"` con fondo de consola, línea `> assert understood(problem)` y `# Keep calm and ask{" "}<Resaltado>why</Resaltado>.`, estado "Listo." y `[ciudad] · [hora local]` reemplazado por `sitio.contacto.ciudad` y un `<time data-hora-local>`; escritura letra por letra con CSS `steps()` sobre ancho en `ch` y cursor parpadeante con `@keyframes`, ambos solo en `@media (prefers-reduced-motion: no-preference)`; texto completo siempre en el DOM (research R9)
- [X] T041 [P] [US1] Crear `src/componentes/inicio/AvionesPapel.astro`: SVG en línea `aria-hidden="true"` con 2–3 aviones de papel y estelas punteadas (`stroke-dasharray`, color `var(--linea)`), animados con `offset-path` en bucle lento, detrás del contenido (`pointer-events: none`), solo bajo `prefers-reduced-motion: no-preference`
- [X] T042 [P] [US1] Crear `src/scripts/video-ligero.ts` según contracts/interacciones.md: custom element `video-ligero` que al pulsar su `<button>` reemplaza el póster por el `<iframe>` de `youtube-nocookie.com/embed/<id>` con `autoplay=1&cc_load_policy=1&cc_lang_pref=<idioma>&hl=<idioma>&rel=0`, `title` y `allow`, mueve el foco al iframe y emite `CustomEvent('video-ligero:play', { bubbles: true })`; registra el elemento una sola vez (compatible con `astro:page-load` del ClientRouter)
- [X] T043 [US1] Crear `src/componentes/base/VideoLigero.astro` (props `id`, `titulo`, `poster: ImageMetadata`, `posterAlt`, `idioma`, `tv?: boolean`, `prioridad?: boolean`): `<video-ligero data-id data-idioma [data-tv]>` con `<Image>` WebP del póster (`loading="eager"` y `fetchpriority="high"` si `prioridad`, si no `lazy`), botón con nombre accesible "Reproducir: {titulo}" y `<noscript>` con enlace a YouTube; importa `src/scripts/video-ligero.ts`
- [X] T044 [US1] Crear `src/componentes/inicio/TvKeepCalm.astro`: TV de tubo con `border-radius` (excepción permitida), marca `KEEP·CALM·TV`, `Pantalla` con `VideoLigero tv prioridad` del `sitio.tv.video`, línea de subtítulo visible `sitio.tv.subtitulo` y el botón "▶ Reproducir con sonido" como botón del `VideoLigero`; proporciones y colores de `referencia-html/1-landing.html`
- [X] T045 [US1] Crear `src/componentes/inicio/Hero.astro`: dos columnas (izquierda `Consola`, nombre y rol "José Salas · Científico de datos" desde `sitio.persona`, especialidad, `Boton tipo="primario"` "Descargar CV ↓" con `cvPara(idioma)` y `Boton` "Contacto" a `#contacto`; derecha `TvKeepCalm`), `AvionesPapel` de fondo y aviso "˅ hay más por ver aquí abajo ˅" al pie
- [X] T046 [P] [US1] Crear `src/componentes/base/TarjetaProyecto.astro` (props `proyecto`, `numero`, `idioma`): `Ventana` con bisel, miniatura 16:9 (`<Image>` WebP, `lazy`) con botón de play enlazado al resumen general y la duración `video_problema.duracion`, `proyecto {numero} · {categoria}`, nombre (`h3`), problema, `LineaResultado` con `resultado`, etiquetas de `stack` y dos `Boton`: "Resumen general" (oscuro) y "Resumen técnico"; atributos `data-tarjeta data-categoria data-fecha` en el `<li>` contenedor (contracts/interacciones.md); el play no reproduce video
- [X] T047 [P] [US1] Crear `src/scripts/carrusel.ts` según contracts/interacciones.md: al iniciar quita `hidden` de las flechas y del contador (sin JS no se muestran); flechas con `scrollBy` del ancho de una tarjeta, desactivadas en los extremos, contador "1–3 de N" actualizado con `IntersectionObserver`, sin interceptar rueda ni gestos (scroll-snap nativo)
- [X] T048 [US1] Crear `src/componentes/inicio/ProyectosRecientes.astro`: etiqueta "PROYECTOS RECIENTES", título `sitio.inicio.titulo_proyectos`, línea "Cada proyecto tiene dos versiones: Resumen general y Resumen técnico" con resaltados, enlace "Ver todos →"; si `usaCarrusel(recientes())` renderiza `section[data-carrusel]` con pista `ul[data-carrusel-pista]` (scroll-snap, la 4.ª tarjeta asoma cortada a 1440 px), flechas y contador **con el atributo `hidden`** (los muestra `carrusel.ts`; sin JS la pista sigue desplazándose a mano) e importa `carrusel.ts`; si no, `ul[data-cuadricula]` en 3 columnas fijas
- [X] T049 [P] [US1] Crear `src/scripts/hora-local.ts`: actualiza cada `[data-hora-local]` con `Intl.DateTimeFormat(idioma, { timeZone: data-zona, hour: '2-digit', minute: '2-digit' })` cada 30 s, reinicia en `astro:page-load`; importarlo desde `PieContacto.astro`
- [X] T050 [US1] Crear `src/vistas/Inicio.astro` (prop `idioma`) con `Base` + `Hero` + `ProyectosRecientes`, y `src/pages/index.astro` que la renderiza con `idioma="es"`
- [X] T051 [US1] Ajustar estilos de `Hero`, `TvKeepCalm`, `TarjetaProyecto` y `ProyectosRecientes` hasta que la captura a 1440 px de `/` coincida en disposición, proporciones y jerarquía con `kit-portafolio/mockups/1-landing.png`; guardar la captura en `tests/capturas/1-landing.png` y mostrarla a José junto al mockup (brief §10.4)

**Checkpoint**: inicio funcional y comparado con el mockup; T038 y T039 en verde.

---

## Phase 4: User Story 6 - Experiencia audiovisual a elección de la persona (Priority: P3)

**Goal**: música ambiente opcional que nunca arranca sola, persiste en la visita y se pausa con la TV.
(Se adelanta porque la barra superior y la TV forman parte del inicio.)

**Independent Test**: cargar cualquier página y verificar silencio; activar, navegar y verificar
que el estado se conserva; reproducir la TV y verificar que la música se pausa.

### Tests for User Story 6 ⚠️

- [X] T052 [P] [US6] Escribir `tests/e2e/sonido.spec.ts`: al cargar `/` el `<audio data-sonido-ambiente>` está `paused` y `[data-sonido-toggle]` tiene `aria-pressed="false"` y texto "♪ Sonido: no · activar"; tras clic, `aria-pressed="true"`; tras navegar con el menú a Proyectos, el mismo elemento de audio sigue presente y `sessionStorage['js:sonido']` tiene `activo: true`; en un contexto nuevo empieza apagado; al pulsar la TV se pausa la música; con `reducedMotion: 'reduce'` las animaciones de la consola y los aviones tienen `animation-name: none`

### Implementation for User Story 6

- [X] T053 [US6] Crear `src/scripts/sonido.ts` según contracts/interacciones.md: lee `sessionStorage['js:sonido']` (`{"activo": boolean, "t": number}`, ausente = apagado) dentro de `try/catch`; nunca llama `play()` sin clic previo en la pestaña; alterna `aria-pressed` y el texto con `ui()`; si `play()` falla deja `aria-pressed="false"` sin mostrar error; guarda `t` periódicamente; escucha `video-ligero:play` con `data-tv` para pausar la música; reinicia sus listeners en `astro:page-load`
- [X] T054 [US6] Agregar a `src/layouts/Base.astro` el `<audio data-sonido-ambiente src="/audio/ambiente.mp3" preload="none" loop transition:persist>` y la importación de `sonido.ts`; si el archivo no existe, el control sigue funcionando sin sonido
- [X] T055 [US6] Verificar en `src/componentes/inicio/Consola.astro`, `AvionesPapel.astro` y `src/estilos/base.css` que toda `animation`/`transition` está dentro de `@media (prefers-reduced-motion: no-preference)` y que el estado final es visible sin animación

**Checkpoint**: sonido opcional funcionando; T052 en verde.

---

## Phase 5: User Story 2 - Explorar un proyecto en dos niveles de profundidad (Priority: P1)

**Goal**: páginas `/proyectos/<slug>/` y `/proyectos/<slug>/tecnico/` con selector de versión.

**Independent Test**: con el proyecto de ejemplo, abrir el general, cambiar al técnico y volver;
cada versión muestra sus secciones y el proyecto no cambia.

### Tests for User Story 2 ⚠️

- [ ] T056 [P] [US2] Escribir `tests/e2e/proyecto.spec.ts`: el play y "Resumen general" de una tarjeta llevan a `/proyectos/proyecto-ejemplo/` y "Resumen técnico" a `/tecnico/`; el selector de versión alterna entre ambas conservando el slug; el general muestra ruta, año · tipo, nombre, intro, línea de resultado, `ficha.txt` (ROL, DATOS, STACK, FECHA), GitHub, Abrir herramienta, nota de alcance, `el_problema.avi` sin iframe antes del clic y con enlace a la transcripción, `02 · EL CAMINO` con 4 nodos numerados y sin textos "pendiente"/"en curso", `03 · ÚSALO` con capítulos; el técnico muestra la fila RESULTADO con "ver ↓" que desplaza a `#resultados`, el enlace "descargar presentación (.pdf)", etapas con ✓ verificado / ~ inferido, la etapa sin figuras no deja hueco, cada figura en ventana con `alt`, `resultados.txt` en tres columnas y exactamente 3 tarjetas de límites; ambos terminan con navegación anterior/siguiente sin enlaces vacíos (un solo proyecto → ninguno)
- [ ] T057 [P] [US2] Escribir pruebas `@prueba7` en `tests/e2e/proyecto-condicionales.spec.ts`: en `p03` y `p06` no existen "Abrir herramienta" ni `03 · ÚSALO`; en el proyecto más reciente solo hay enlace "siguiente" y en el más antiguo solo "anterior"; el número `proyecto 0N` del más antiguo es `01`

### Implementation for User Story 2

- [X] T058 [P] [US2] Crear `src/componentes/proyecto/SelectorVersion.astro` (props `slug`, `actual: 'general' | 'tecnico'`, `idioma`): pastilla redondeada (excepción permitida) con dos enlaces, `aria-current="page"` en la versión actual; rutas según contracts/rutas.md
- [X] T059 [P] [US2] Crear `src/componentes/proyecto/Ficha.astro` (props `proyecto`, `variante`, `idioma`): `Ventana archivo="ficha.txt"` con filas ROL, DATOS, STACK, FECHA (mes y año de `fecha`); en `tecnico` agrega la fila RESULTADO "`ficha.resultado_tecnico` · ver ↓" con enlace a `#resultados`; botones "Abrir herramienta" solo si `tiene_herramienta` y "GitHub" (externos, `rel="noopener"`); en `tecnico` y si existe `enlaces.pdf`, el enlace "descargar presentación (.pdf)"
- [X] T060 [US2] Crear `src/componentes/proyecto/CabeceraProyecto.astro` (props `proyecto`, `variante`, `idioma`): `Ruta` "← inicio / proyectos / {nombre}", etiqueta "{año} · {categoria}", nombre `h1`, `SelectorVersion`, intro (`intro_general` o `intro_tecnica`), `LineaResultado` con `resultado_general`, `Ficha` a la derecha y `Nota` con `nota_alcance` debajo; disposición de `referencia-html/3-proyecto-resumen-general.html`
- [X] T061 [P] [US2] Crear `src/componentes/proyecto/LineaTiempoGeneral.astro`: `EtiquetaSeccion 02 · EL CAMINO`, `texto_camino` a la izquierda y lista ordenada vertical a la derecha; cada etapa con nodo circular (excepción permitida) con el ícono de `src/iconos/`, número derivado de la posición, título y texto; sin estados
- [X] T062 [P] [US2] Extender `src/scripts/video-ligero.ts` para `[data-video-capitulo][data-inicio]`: si el reproductor no está cargado lo carga con `start=<segundos>`; si ya está, recarga el `src` con ese `start`
- [X] T063 [US2] Crear `src/componentes/proyecto/UsoHerramienta.astro`: `EtiquetaSeccion 03 · ÚSALO`, `Ventana` con `VideoLigero` del `video_uso` y lista de capítulos como enlaces `data-video-capitulo` con su `inicio` y `titulo`; solo se renderiza si `tiene_herramienta`
- [X] T064 [P] [US2] Crear `src/componentes/proyecto/NavProyectos.astro` (props `slug`, `variante`, `idioma`): usa `vecinos(slug)`; enlaces "← anterior" y "siguiente →" con miniatura y nombre, a la misma variante; no renderiza un lado inexistente
- [X] T065 [US2] Crear `src/vistas/ProyectoGeneral.astro` (props `proyecto`, `idioma`): `Base` + `CabeceraProyecto variante="general"` + sección `01 · EL PROBLEMA` con `Ventana archivo="el_problema.avi"` y `VideoLigero` (póster = `video_problema.poster ?? miniatura`) y enlace a la transcripción + `LineaTiempoGeneral` + `UsoHerramienta` condicional + `NavProyectos`; crear `src/pages/proyectos/[slug]/index.astro` con `getStaticPaths` desde `proyectos()` e `idioma="es"`
- [X] T066 [US2] Ajustar `ProyectoGeneral` hasta que la captura a 1440 px coincida con `kit-portafolio/mockups/3-proyecto-resumen-general.png`; guardar en `tests/capturas/3-proyecto-resumen-general.png` y mostrarla junto al mockup
- [X] T067 [P] [US2] Crear `src/componentes/proyecto/Figura.astro` (props `figura`, `idioma`): `Ventana etiqueta="figure" archivo={nombre_ventana}` con `<Image>` WebP `lazy` (ancho máx. 1600) y `alt` obligatorio
- [X] T068 [US2] Crear `src/componentes/proyecto/LineaTiempoTecnica.astro`: `EtiquetaSeccion 01 · EL PROCESO`; por etapa, columna izquierda con número, título, decisión, dato clave con `Evidencia` y `lectura` (si hay figuras), y columna derecha con 0–2 `Figura`; si no hay figuras, la etapa ocupa el ancho sin hueco; disposición de `referencia-html/4-proyecto-resumen-tecnico.html`
- [X] T069 [P] [US2] Crear `src/componentes/proyecto/Resultados.astro`: `<section id="resultados">` con `EtiquetaSeccion 02 · RESULTADOS` y `Ventana variante="oliva" archivo="resultados.txt"` en tres columnas: (1) `metrica`, `valor` en grande, "vs. `linea_base`", `diferencia` y `Evidencia`; (2) `Figura` de `resultados.figura`; (3) `decision` y `por_que`
- [X] T070 [P] [US2] Crear `src/componentes/proyecto/Limites.astro`: `EtiquetaSeccion 03 · LÍMITES` y tres tarjetas con bisel de "lo que este análisis no dice" desde `tecnico.limites`
- [X] T071 [US2] Crear `src/vistas/ProyectoTecnico.astro` (props `proyecto`, `idioma`): `Base` + `CabeceraProyecto variante="tecnico"` + `LineaTiempoTecnica` + `Resultados` + `Limites` + `NavProyectos`; crear `src/pages/proyectos/[slug]/tecnico.astro` con `getStaticPaths` e `idioma="es"`
- [X] T072 [US2] Ajustar `ProyectoTecnico` hasta que la captura a 1440 px coincida con `kit-portafolio/mockups/4-proyecto-resumen-tecnico.png`; guardar en `tests/capturas/4-proyecto-resumen-tecnico.png` y mostrarla junto al mockup

**Checkpoint**: ambas versiones del proyecto completas; T056 y T057 en verde.

---

## Phase 6: User Story 4 - Ver todos los proyectos (Priority: P2)

**Goal**: índice `/proyectos/` con cuadrícula y filtros condicionales.

**Independent Test**: con 3 y con 7 proyectos, abrir `/proyectos/` y verificar la cuadrícula y la
presencia o ausencia de filtros.

### Tests for User Story 4 ⚠️

- [X] T073 [P] [US4] Escribir `tests/e2e/indice.spec.ts` (ruta "← inicio / proyectos", título, intro, cuadrícula de 3 columnas con la misma tarjeta, menú "Proyectos" resaltado) y pruebas `@prueba3`/`@prueba7` en `tests/e2e/indice-condicionales.spec.ts`: con 3 no existe `[data-filtros]`; con 7 existe, muestra 7 tarjetas, filtrar por una categoría oculta las demás y actualiza `[data-filtros-estado]`, "Todas" las restaura y el orden "Más antiguos" invierte la lista sin recargar

### Implementation for User Story 4

- [X] T074 [P] [US4] Crear `src/scripts/filtros.ts` según contracts/interacciones.md: botones `data-filtro` con `aria-pressed` (uno a la vez), `select[data-orden]` (`recientes`/`antiguos`) que reordena por `data-fecha` (empate por slug), región `aria-live` "N proyectos"; reinicia en `astro:page-load`
- [X] T075 [US4] Crear `src/componentes/indice/Filtros.astro`: solo si `usaFiltros()`; botón "Todas" y uno por `categorias(idioma)`, `<label>` + `<select>` de orden "Más recientes ▾", estado `aria-live`; importa `filtros.ts`
- [X] T076 [US4] Crear `src/vistas/Indice.astro` (prop `idioma`): `Base seccion="proyectos"` + `Ruta` + título e intro de `sitio.indice` + `Filtros` + `<ul>` en 3 columnas con `TarjetaProyecto` de todos los `proyectos()`; crear `src/pages/proyectos/index.astro` con `idioma="es"`
- [X] T077 [US4] Ajustar `Indice` hasta que la captura a 1440 px coincida con `kit-portafolio/mockups/2-proyectos-indice.png` (con `build:prueba7` para ver filtros); guardar en `tests/capturas/2-proyectos-indice.png` y mostrarla junto al mockup

**Checkpoint**: índice completo; T073 en verde.

---

## Phase 7: User Story 5 - Conocer la historia de José en la videoteca (Priority: P3)

**Goal**: página `/mi-historia/` con perfil, videoteca VHS y principios.

**Independent Test**: con los 5 capítulos de ejemplo, abrir `/mi-historia/` y verificar el
capítulo inicial, la selección por lomo y los botones anterior/siguiente.

### Tests for User Story 5 ⚠️

- [X] T078 [P] [US5] Escribir `tests/e2e/historia.spec.ts`: cabecera con ruta, lema, título, intro, `perfil.txt` (BASE, FORMACIÓN, FOCO, IDIOMAS), Descargar CV, LinkedIn y nota; la videoteca abre en el capítulo 03 (`aria-selected="true"`, reproductor `capitulo_03.vhs`, contador "03 / 05"); clic en otro lomo y botones anterior/siguiente cambian panel y contador; en el 01 "Capítulo anterior" está desactivado y en el 05 "Capítulo siguiente"; teclado: flechas, Inicio y Fin mueven entre lomos; con JS desactivado (`javaScriptEnabled: false`) los 5 paneles son visibles; `02 · LO QUE ME LLEVO` tiene 3 tarjetas; el menú "Mi historia" está resaltado; no aparece el texto "ABRE EN EL CAPÍTULO DEL CAMBIO"

### Implementation for User Story 5

- [X] T079 [P] [US5] Crear 5 capítulos `src/content/capitulos/01-….yml` … `05-….yml` con textos de relleno legibles en `es` y `en`, imágenes en `src/content/capitulos/img/` (≤ 1600 px), el 03 titulado como el paso de la aeronáutica a los datos con `abre_por_defecto: true`, y uno de ellos con `medio.tipo: video`
- [X] T080 [P] [US5] Crear `src/componentes/historia/Perfil.astro`: `Ventana archivo="perfil.txt"` con BASE, FORMACIÓN, FOCO e IDIOMAS desde `sitio.perfil`, `Boton primario` "Descargar CV ↓" (`cvPara(idioma)`) y `Boton` "LinkedIn ↗"
- [X] T081 [P] [US5] Crear `src/scripts/videoteca.ts` según contracts/interacciones.md: patrón de pestañas WAI-ARIA, al iniciar oculta (`hidden`) los paneles no seleccionados, clic y teclado (← ↑ / → ↓, Inicio, Fin) cambian `aria-selected`, `tabindex` y panel; botones `data-capitulo-prev/next` con desactivado en extremos; contador "NN / TT"; actualiza `aria-orientation` a `horizontal` bajo 768 px con `matchMedia`; reinicia en `astro:page-load`
- [X] T082 [US5] Crear `src/componentes/historia/Videoteca.astro`: `EtiquetaSeccion 01 · CAPÍTULOS`, título `sitio.historia.titulo_capitulos`; izquierda `div[role=tablist][data-videoteca]` con un lomo VHS por capítulo (`CAP. NN · título`, `lugar · año`), el de `capituloInicial()` con `aria-selected="true"`, sobresaliendo a la derecha y con otro color; derecha un `section[role=tabpanel][data-panel]` por capítulo con `Ventana archivo="capitulo_NN.vhs"` (`Pantalla` con `<Image>` o `VideoLigero` según `medio.tipo`), título, texto, aprendizaje clave, botones "◀ Capítulo anterior" / "Capítulo siguiente ▶" y contador; importa `videoteca.ts`; valores de `referencia-html/5-mi-historia.html`
- [X] T083 [P] [US5] Crear `src/componentes/historia/Principios.astro`: `EtiquetaSeccion 02 · LO QUE ME LLEVO`, título `sitio.historia.titulo_principios` y tres tarjetas "PRINCIPIO 0N" desde `sitio.principios`
- [X] T084 [US5] Crear `src/vistas/MiHistoria.astro` (prop `idioma`): `Base seccion="historia"` + cabecera (`Ruta`, etiqueta `# keep calm and ask why.`, título, intro, `Perfil`, `Nota` con `nota_contexto`) + `Videoteca` + `Principios`; crear `src/pages/mi-historia.astro` con `idioma="es"`
- [X] T085 [US5] Ajustar `MiHistoria` hasta que la captura a 1440 px coincida con `kit-portafolio/mockups/5-mi-historia.png`; guardar en `tests/capturas/5-mi-historia.png` y mostrarla junto al mockup

**Checkpoint**: las 5 páginas en español completas en escritorio.

---

## Phase 8: User Story 7 - Leer y navegar el sitio en el celular (Priority: P2)

**Goal**: todo legible y usable a 375 px (punto de corte 768 px).

**Independent Test**: recorrer las 5 páginas a 375 px y verificar lectura, interacción, tamaños
mínimos y ausencia de scroll horizontal.

### Tests for User Story 7 ⚠️

- [X] T086 [P] [US7] Escribir `tests/e2e/movil.spec.ts` (proyecto `movil`): en las 5 páginas `document.documentElement.scrollWidth <= clientWidth`; ningún elemento de texto visible con `font-size` < 14px; todos los `a`, `button`, `select` visibles con caja ≥ 44×44px; en el inicio la consola está por encima de la TV; en el inicio las tarjetas muestran una y media (ancho de tarjeta ≈ 66 % del contenedor) con `scroll-snap-type` en la pista; en el índice las tarjetas se apilan en una sola columna vertical, a todo el ancho y sin desplazamiento horizontal; en Mi historia los lomos están en una lista vertical compacta, sin desplazamiento lateral, encima del reproductor (decisión de José, 2026-11-28); el botón "Inicio" abre el menú (`popover`) con Mi historia, Proyectos y Contacto

### Implementation for User Story 7

- [X] T087 [US7] Agregar a `src/componentes/marco/BarraSuperior.astro` el botón tipo "Inicio" de Windows 95 (`popovertarget="menu-movil"`, bisel) y `<nav id="menu-movil" popover>` con los tres enlaces; bajo 768 px ocultar el menú en línea y mostrar el botón; sonido y ES | EN siguen visibles y con 44px de área
- [X] T088 [P] [US7] Agregar reglas `@media (max-width: 767.98px)` en `src/componentes/inicio/Hero.astro`, `Consola.astro` y `TvKeepCalm.astro`: una columna, consola arriba y TV abajo, tamaños de título reducidos sin bajar de 14px, aviones de papel más pequeños o menos numerosos
- [X] T089 [P] [US7] Agregar reglas móviles: en `src/componentes/inicio/ProyectosRecientes.astro`, tanto la cuadrícula como el carrusel pasan a pista `scroll-snap` horizontal con una tarjeta y media visible (`grid-auto-columns: 66%`), con las flechas ocultas en < 768 px (se desliza con el dedo); en `src/vistas/Indice.astro` y `src/componentes/indice/Filtros.astro`, la cuadrícula pasa a **una columna vertical** a todo el ancho y los filtros se reacomodan en varias filas con botones de 44px
- [X] T090 [P] [US7] Agregar reglas móviles en `src/componentes/proyecto/CabeceraProyecto.astro`, `Ficha.astro`, `LineaTiempoGeneral.astro`, `LineaTiempoTecnica.astro` (decisión arriba, figuras abajo), `Resultados.astro` (tres columnas → una) y `Limites.astro`
- [X] T091 [P] [US7] Agregar reglas móviles en `src/componentes/historia/Videoteca.astro` (lomos en lista vertical compacta encima del reproductor, sin desplazamiento lateral; al tocar una cinta se baja al capítulo; lomo seleccionado resaltado sin sobresalir hacia la derecha), `Perfil.astro` y `Principios.astro`
- [X] T092 [P] [US7] Agregar reglas móviles en `src/componentes/marco/PieContacto.astro` (tres columnas → una) y revisar `src/estilos/base.css` (`padding-inline: 16px` bajo 768 px, imágenes `max-width: 100%`, palabras largas y URLs con `overflow-wrap: anywhere`)

**Checkpoint**: T086 en verde en las 5 páginas.

---

## Phase 9: User Story 8 - Navegar el sitio en inglés (Priority: P3)

**Goal**: las 5 páginas bajo `/en/...` con selector ES | EN que conserva la página.

**Independent Test**: desde cada página, cambiar a EN y de vuelta a ES verificando que la página
(y el proyecto) se conserva.

### Tests for User Story 8 ⚠️

- [ ] T093 [P] [US8] Escribir `tests/e2e/idiomas.spec.ts`: desde cada ruta ES, EN lleva a `/en` + ruta y ES vuelve a la original (incluido `/proyectos/proyecto-ejemplo/tecnico/`); `<html lang>` correcto; `hreflang` alternos presentes; textos de interfaz en inglés en `/en/`; un campo de contenido sin `en` (crear uno en el proyecto de ejemplo) se muestra en español; "Descargar CV" en `/en/` apunta a `cv-en.pdf`; el `iframe` de la TV en `/en/` lleva `cc_lang_pref=en&hl=en`; el selector de versión en `/en/` se mantiene en `/en/`

### Implementation for User Story 8

- [ ] T094 [US8] Completar las traducciones `en` de todas las claves de `src/i18n/ui.ts` (sin dejar ninguna vacía)
- [ ] T095 [P] [US8] Crear `src/pages/en/index.astro`, `src/pages/en/proyectos/index.astro`, `src/pages/en/mi-historia.astro`, `src/pages/en/proyectos/[slug]/index.astro` y `src/pages/en/proyectos/[slug]/tecnico.astro` que renderizan las mismas vistas con `idioma="en"` (los de `[slug]` con el mismo `getStaticPaths`), y cambiar `IDIOMAS_PUBLICADOS` a `['es', 'en']` en `src/i18n/idioma.ts` para activar el selector EN
- [ ] T096 [US8] Revisar que todos los enlaces internos de componentes y vistas usan `url(idioma, …)` / `rutaEnIdioma` (menú, logo, tarjetas, selector de versión, navegación anterior/siguiente, "Ver todos →", migas) y que las fechas se formatean con `Intl.DateTimeFormat(idioma)`
- [ ] T097 [P] [US8] Dejar un texto sin `en` en `src/content/proyectos/proyecto-ejemplo.yml` (p. ej. `nota_alcance`) como caso de respaldo para T093, documentado con un comentario YAML

**Checkpoint**: sitio bilingüe; T093 en verde.

---

## Phase 10: User Story 3 - José publica y actualiza su contenido sin tocar código (Priority: P2)

**Goal**: contenido con validación clara, documentación y publicación automática a GitHub Pages.

**Independent Test**: agregar un segundo proyecto con solo su archivo y sus imágenes, publicar,
y verificar que aparece en el inicio, el índice y sus dos páginas.

### Tests for User Story 3 ⚠️

- [ ] T098 [P] [US3] Crear casos inválidos en `tests/fixtures/invalidos/<caso>/` (uno por carpeta: sin `tecnico.limites[2]`, `evidencia: probable`, `tiene_herramienta: true` sin `video_uso`, slug distinto del nombre de archivo, etapa con figura sin `lectura`, texto con `[MINIATURA DEL VIDEO]`) y `tests/contenido/esquema.test.mjs` (`node:test`) que ejecuta `astro build` con `PROYECTOS_BASE` apuntando a cada caso y comprueba código de salida ≠ 0 y que el mensaje incluye el nombre del archivo y el campo
- [ ] T099 [P] [US3] Escribir `tests/contenido/agregar-proyecto.test.mjs` (`node:test`): copia `proyecto-ejemplo.yml` y su carpeta de imágenes a un directorio temporal con otro slug junto al original, construye con `PROYECTOS_BASE` y verifica que `dist/proyectos/<nuevo>/index.html`, `dist/proyectos/<nuevo>/tecnico/index.html` y su tarjeta en `dist/proyectos/index.html` existen

### Implementation for User Story 3

- [ ] T100 [US3] Crear `.github/workflows/deploy.yml` según research R5: `on: push: branches: [main]` y `workflow_dispatch`; `permissions: contents: read, pages: write, id-token: write`; job `build` con `actions/checkout@v7` y `withastro/action@v6` (Node 24) que ejecuta `npm run check` antes del build (`build-cmd: npm run check && npm run build`); job `deploy` con `needs: build`, `environment: { name: github-pages, url: ${{ steps.deployment.outputs.page_url }} }` y `actions/deploy-pages@v5`
- [ ] T101 [P] [US3] Crear `.github/workflows/pruebas.yml` que en `pull_request` y `push` a `development` ejecute `npm ci`, `npx playwright install --with-deps chromium`, `npm run check`, `npm run test:contenido`, `npm test`, `npm run test:prueba3`, `npm run test:prueba7` y `npm run lighthouse`
- [ ] T102 [US3] Escribir `README.md` en español: requisitos (Node 24), correr en local (`npm ci`, `npm run dev`, `build`, `preview`), cómo agregar un proyecto (un `.yml` en `src/content/proyectos/` + carpeta `<slug>/` con imágenes ≤ 1600 px, referencia a `specs/001-portafolio-jose-salas/contracts/contenido.md`), cómo editar capítulos y `sitio.yml`, cómo traducir (`{ es, en }`), dónde poner el CV, la música (`public/audio/ambiente.mp3`, < 1 MB) y los PDFs, cómo correr las pruebas, y cómo publicar (repositorio `JoseSalas98.github.io`, Settings › Pages › Source = GitHub Actions, `git push origin main`)

- [ ] T103 [US3] Publicar por primera vez (requiere confirmación de José antes de crear el remoto y hacer push): crear en GitHub el repositorio público `JoseSalas98.github.io` (`gh repo create JoseSalas98/JoseSalas98.github.io --public`), agregarlo como `origin`, configurar Settings › Pages › Source = GitHub Actions (`gh api -X POST repos/JoseSalas98/JoseSalas98.github.io/pages -f build_type=workflow`), unir `development` con `main` (`git merge --no-ff`), `git push origin main development` y verificar que el workflow `Deploy` termina en verde y que `https://josesalas98.github.io/`, `/proyectos/proyecto-ejemplo/tecnico/` y `/en/mi-historia/` responden 200 con el contenido esperado (brief §9: "se publica con un push a `main`")

**Checkpoint**: T098 y T099 en verde; el workflow es válido (`actionlint` o revisión manual); el sitio está publicado (T103).

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: puertas de calidad de la constitución y criterios de aceptación del brief (§9)

- [ ] T104 [P] Escribir `tests/e2e/sin-relleno.spec.ts`: en las 10 rutas (5 × 2 idiomas) el texto visible no contiene las anotaciones de la lista negra (`[MINIATURA DEL VIDEO]`, `solo si el proyecto`, `si aplica`, `ABRE EN EL CAPÍTULO DEL CAMBIO`, `SOLO SI EL PROYECTO TIENE HERRAMIENTA`), ni corchetes de armazón, ni "pendiente" / "en curso" (SC-009)
- [ ] T105 [P] Escribir `tests/e2e/accesibilidad.spec.ts` con `@axe-core/playwright` (`withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa'])`) en las 10 rutas y en ambos proyectos (escritorio y móvil): 0 violaciones; incluye un recorrido solo con teclado del inicio (foco visible en sonido, idioma, CV, Contacto, TV, tarjetas y flechas)
- [ ] T106 [P] Escribir `tests/e2e/capturas.spec.ts` que genere capturas de página completa a 1440 px de las 5 páginas en `tests/capturas/` (nombres iguales a los mockups) para la revisión final lado a lado
- [ ] T107 Ejecutar `npm run lighthouse` y corregir hasta cumplir rendimiento ≥ 90 y accesibilidad ≥ 95 en las 5 páginas (revisar `fetchpriority` del póster de la TV, tamaños de imagen, CSS no usado y peso de las fuentes)
- [ ] T108 Verificar que ninguna imagen de `src/content/**` supera 1600 px de ancho, que no hay videos en el repositorio y que ningún archivo de `public/` supera 5 MB (`find` + revisión), y que `dist/` no hace peticiones a YouTube antes de un clic
- [ ] T109 Ejecutar todas las validaciones de `specs/001-portafolio-jose-salas/quickstart.md` (1–10 y comprobaciones manuales) y marcar los criterios de aceptación del brief §9 en una nota final para José, adjuntando las capturas junto a cada mockup. Incluir en la nota que SC-001 (al menos 4 de 5 personas identifican nombre, rol y un logro en 10 s) es una validación humana pendiente que José hace con el sitio publicado, y proponer el guion de esa prueba

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias.
- **Foundational (Phase 2)**: depende de Setup; bloquea todas las historias.
- **Historias (Phases 3–10)**: dependen de Foundational y siguen el orden de construcción de la
  constitución: US1 → US6 → US2 → US4 → US5 → US7 → US8 → US3.
- **Polish (Phase 11)**: depende de todas las historias.

### User Story Dependencies

- **US1 (inicio)**: solo Foundational. Crea `VideoLigero` y `TarjetaProyecto`, que reutilizan US2, US4 y US5.
- **US6 (sonido)**: depende de US1 (TV con `data-tv` y Consola para la prueba de movimiento reducido).
- **US2 (proyecto)**: depende de Foundational y usa `VideoLigero` y `TarjetaProyecto` de US1.
- **US4 (índice)**: usa `TarjetaProyecto` de US1.
- **US5 (Mi historia)**: solo Foundational más `VideoLigero` de US1.
- **US7 (móvil)**: depende de que existan los componentes de US1, US2, US4 y US5.
- **US8 (inglés)**: depende de las 5 vistas (US1, US2, US4, US5).
- **US3 (publicación)**: depende de que el build completo funcione (US1–US8); las pruebas de contenido solo necesitan Foundational. T103 (primera publicación) es la última tarea de US3 y pide confirmación antes de crear el remoto.

### Within Each User Story

- Pruebas primero y en rojo; luego componentes hoja `[P]`; luego la vista y la página; al final la captura comparada con el mockup.
- Tareas sobre el mismo archivo (`src/content.config.ts`: T015 → T016 → T017; `video-ligero.ts`: T042 → T062; `BarraSuperior.astro`: T034 → T087) son secuenciales.

### Parallel Opportunities

- Setup: T004–T007.
- Foundational: T009–T013 entre sí; T022–T023; T024–T033 (un componente por archivo); T037.
- US1: T038–T039 (pruebas), T040, T041, T042, T046, T047, T049.
- US2: T056–T057, T058, T059, T061, T062, T064, T067, T069, T070.
- US7: T088–T092 tocan archivos distintos.
- Polish: T104–T106.

---

## Parallel Example: User Story 1

```bash
# Pruebas de US1 en paralelo:
Task: "Escribir tests/e2e/inicio.spec.ts"
Task: "Escribir tests/e2e/inicio-condicionales.spec.ts (@prueba3 / @prueba7)"

# Componentes hoja de US1 en paralelo:
Task: "Crear src/componentes/inicio/Consola.astro"
Task: "Crear src/componentes/inicio/AvionesPapel.astro"
Task: "Crear src/scripts/video-ligero.ts"
Task: "Crear src/componentes/base/TarjetaProyecto.astro"
Task: "Crear src/scripts/carrusel.ts"
Task: "Crear src/scripts/hora-local.ts"
```

## Parallel Example: User Story 2

```bash
Task: "Crear src/componentes/proyecto/SelectorVersion.astro"
Task: "Crear src/componentes/proyecto/Ficha.astro"
Task: "Crear src/componentes/proyecto/LineaTiempoGeneral.astro"
Task: "Crear src/componentes/proyecto/Figura.astro"
Task: "Crear src/componentes/proyecto/Resultados.astro"
Task: "Crear src/componentes/proyecto/Limites.astro"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: Setup (incluye actualizar Node a 24).
2. Phase 2: Foundational.
3. Phase 3: US1 (inicio).
4. **STOP and VALIDATE**: T038–T039 en verde y captura de `/` junto a `1-landing.png` aprobada por José.

### Incremental Delivery

1. Setup + Foundational → base lista.
2. US1 inicio → captura → aprobación.
3. US6 sonido → el inicio queda completo.
4. US2 proyecto (general y técnico) → capturas → aprobación.
5. US4 índice → captura → aprobación.
6. US5 Mi historia → captura → aprobación.
7. US7 móvil → las 5 páginas a 375 px.
8. US8 inglés → `/en/`.
9. US3 publicación → push a `main` publica.
10. Polish → puertas de calidad y criterios del brief §9.

Cada paso termina con un commit en la rama de la fase y una captura junto al mockup cuando
corresponde (constitución, Flujo de trabajo, punto 4).

---

## Notes

- [P] = archivos distintos y sin dependencias pendientes.
- Las tareas de "Ajustar … hasta que la captura coincida" son revisión humana: se muestran a José y no se dan por cerradas sin su visto bueno.
- Ningún texto de proyectos en componentes; todo texto de interfaz pasa por `ui()`.
- No agregar secciones, páginas ni efectos fuera del brief (no 404 propia, no analítica).
- Si una tarea exige algo que el brief no cubre, preguntar a José antes de inventarlo.
