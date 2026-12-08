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


### Implementation for User Story 2

- *(T056 y T057 se trasladaron a la Phase 12, revisión 2.)*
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

- [X] T093 [P] [US8] Escribir `tests/e2e/idiomas.spec.ts`: desde cada ruta ES, EN lleva a `/en` + ruta y ES vuelve a la original (incluido `/proyectos/proyecto-ejemplo/tecnico/`); `<html lang>` correcto; `hreflang` alternos presentes; textos de interfaz en inglés en `/en/`; un campo de contenido sin `en` (crear uno en el proyecto de ejemplo) se muestra en español; "Descargar CV" en `/en/` apunta a `cv-en.pdf`; el `iframe` de la TV en `/en/` lleva `cc_lang_pref=en&hl=en`; el selector de versión en `/en/` se mantiene en `/en/`

### Implementation for User Story 8

- [X] T094 [US8] Completar las traducciones `en` de todas las claves de `src/i18n/ui.ts` (sin dejar ninguna vacía)
- [X] T095 [P] [US8] Crear `src/pages/en/index.astro`, `src/pages/en/proyectos/index.astro`, `src/pages/en/mi-historia.astro`, `src/pages/en/proyectos/[slug]/index.astro` y `src/pages/en/proyectos/[slug]/tecnico.astro` que renderizan las mismas vistas con `idioma="en"` (los de `[slug]` con el mismo `getStaticPaths`), y cambiar `IDIOMAS_PUBLICADOS` a `['es', 'en']` en `src/i18n/idioma.ts` para activar el selector EN
- [X] T096 [US8] Revisar que todos los enlaces internos de componentes y vistas usan `url(idioma, …)` / `rutaEnIdioma` (menú, logo, tarjetas, selector de versión, navegación anterior/siguiente, "Ver todos →", migas) y que las fechas se formatean con `Intl.DateTimeFormat(idioma)`
- [X] T097 [P] [US8] Dejar un texto sin `en` en `src/content/proyectos/proyecto-ejemplo.yml` (p. ej. `nota_alcance`) como caso de respaldo para T093, documentado con un comentario YAML

**Checkpoint**: sitio bilingüe; T093 en verde.

---

## Phase 10: User Story 3 - José publica y actualiza su contenido sin tocar código (Priority: P2)

**Goal**: contenido con validación clara, documentación y publicación automática a GitHub Pages.

**Independent Test**: agregar un segundo proyecto con solo su archivo y sus imágenes, publicar,
y verificar que aparece en el inicio, el índice y sus dos páginas.

### Tests for User Story 3 ⚠️


### Implementation for User Story 3

- *(T098 y T099 se trasladaron a la Phase 12, revisión 2.)*
- [X] T100 [US3] Crear `.github/workflows/deploy.yml` según research R5: `on: push: branches: [main]` y `workflow_dispatch`; `permissions: contents: read, pages: write, id-token: write`; job `build` con `actions/checkout@v7` y `withastro/action@v6` (Node 24) que ejecuta `npm run check` antes del build (`build-cmd: npm run check && npm run build`); job `deploy` con `needs: build`, `environment: { name: github-pages, url: ${{ steps.deployment.outputs.page_url }} }` y `actions/deploy-pages@v5` — **Hecha de otra forma** (`feature_011/despliegue_pages`, commit f31d4ce): workflow `.github/workflows/despliegue-pages.yml` y sitio de proyecto bajo `/js_portfolio/` (`BASE_PATH`), no sitio de usuario en la raíz.

- *(T101 y T102 se trasladaron a la Phase 12, revisión 2.)*
- [X] T103 [US3] Publicar por primera vez (requiere confirmación de José antes de crear el remoto y hacer push): crear en GitHub el repositorio público `JoseSalas98.github.io` (`gh repo create JoseSalas98/JoseSalas98.github.io --public`), agregarlo como `origin`, configurar Settings › Pages › Source = GitHub Actions (`gh api -X POST repos/JoseSalas98/JoseSalas98.github.io/pages -f build_type=workflow`), unir `development` con `main` (`git merge --no-ff`), `git push origin main development` y verificar que el workflow `Deploy` termina en verde y que `https://josesalas98.github.io/`, `/proyectos/proyecto-ejemplo/tecnico/` y `/en/mi-historia/` responden 200 con el contenido esperado (brief §9: "se publica con un push a `main`") — **Hecha de otra forma** (`feature_011/despliegue_pages`): publicado en `https://josesalas98.github.io/js_portfolio/`; el push lo hace José desde su terminal.

**Checkpoint**: T098 y T099 en verde; el workflow es válido (`actionlint` o revisión manual); el sitio está publicado (T103).

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: puertas de calidad de la constitución y criterios de aceptación del brief (§9)

- [X] T104 [P] Escribir `tests/e2e/sin-relleno.spec.ts`: en las 10 rutas (5 × 2 idiomas) el texto visible no contiene las anotaciones de la lista negra (`[MINIATURA DEL VIDEO]`, `solo si el proyecto`, `si aplica`, `ABRE EN EL CAPÍTULO DEL CAMBIO`, `SOLO SI EL PROYECTO TIENE HERRAMIENTA`), ni corchetes de armazón, ni "pendiente" / "en curso" (SC-009)
- [X] T105 [P] Escribir `tests/e2e/accesibilidad.spec.ts` con `@axe-core/playwright` (`withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa'])`) en las 10 rutas y en ambos proyectos (escritorio y móvil): 0 violaciones; incluye un recorrido solo con teclado del inicio (foco visible en sonido, idioma, CV, Contacto, TV, tarjetas y flechas)
- [X] T106 [P] Escribir `tests/e2e/capturas.spec.ts` que genere capturas de página completa a 1440 px de las 5 páginas en `tests/capturas/` (nombres iguales a los mockups) para la revisión final lado a lado
- [X] T107 Ejecutar `npm run lighthouse` y corregir hasta cumplir rendimiento ≥ 90 y accesibilidad ≥ 95 en las 5 páginas (revisar `fetchpriority` del póster de la TV, tamaños de imagen, CSS no usado y peso de las fuentes)
- [X] T108 Verificar que ninguna imagen de `src/content/**` supera 1600 px de ancho, que no hay videos en el repositorio y que ningún archivo de `public/` supera 5 MB (`find` + revisión), y que `dist/` no hace peticiones a YouTube antes de un clic
- *(T109 se trasladó a la Phase 12, revisión 2.)*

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

---

# Revisión 2 (2026-12-06): hallazgos de la revisión frontend

**Input**: spec.md revisión 2 (US1, US4, US5 y US6 modificadas; US9 a US12 nuevas), plan.md
§ Revisión 2, research R13–R22, data-model y contracts § Revisión 2, quickstart 11–20,
constitución 1.1.0.

**Tests**: SÍ, igual que en la primera parte: cada fase escribe sus pruebas primero y en rojo.

**Organización**: una fase por rama aprobada (plan.md § Ramas y orden de construcción), en el
orden del plan. Cada fase indica su rama; las ramas nuevas se crean desde `development`
actualizado al empezar la fase, y las existentes se ponen al día con `git merge development`
antes de tocar nada. Commits en la rama de la fase; merge `--no-ff` a `development` solo cuando
José lo pida. **La rama `feature_012/formulario_contacto` no se une a `development` hasta que
José tenga la cuenta del servicio.**

## Referencias adicionales para quien implemente

- Hallazgos aprobados: `mejoras-revision-frontend.md`.
- Paleta de los dos modos: tabla de FR-071 (spec.md) y `referencia-modo-oscuro.png`.
- "Hueco grande": zona vacía de ≥ 1/3 del ancho del contenedor y ≥ 200 px de alto a 1440 px,
  sin contar los márgenes entre secciones (spec.md, Assumptions).
- Ningún texto de contenido nuevo (FR-063); los textos de interfaz nuevos van en
  `src/i18n/ui.ts` con `es` y `en`.
- Todo efecto nuevo: solo bajo `prefers-reduced-motion: no-preference`, solo `transform` y
  `opacity`, sin CLS, y sin JS todo el contenido visible y opaco.

---

## Phase 12: Setup de la revisión 2

**Purpose**: dejar listas las herramientas que usan todas las fases siguientes.

- [X] T110 Ampliar `tests/e2e/capturas.spec.ts` para que cada captura se genere en los dos modos: recorrer `['claro', 'oscuro']`, fijar `localStorage.tema` con `page.addInitScript` antes de `goto` y guardar como `tests/capturas/<nombre>-<modo>.png` (mientras no exista el modo oscuro, las dos capturas salen iguales; no debe fallar)
- [X] T111 [P] Crear `tests/e2e/utilidades-revision2.ts` con ayudantes compartidos: `altoBarra(page)` (alto de `header.barra`), `medirCLS(page, recorrido)` (registra `PerformanceObserver({ type: 'layout-shift', buffered: true })` con `addInitScript`, ejecuta el recorrido con `page.mouse.wheel` en pasos de 400 px y devuelve la suma de `value` sin `hadRecentInput`) y `fijarTema(page, 'claro' | 'oscuro')`
- [X] T112 [P] Crear `scripts/contraste.mjs` (Node, sin dependencias) que calcula la razón de contraste WCAG entre pares de colores dados en un arreglo y termina con código 1 si alguno de texto normal baja de 4,5:1; cargar en él los pares de FR-071/FR-072 y de research R17 (texto sobre `--crema`, `--crema-claro` y `--panel` en oscuro; botón primario; consola en oscuro) y agregar el script `"contraste": "node scripts/contraste.mjs"` a `package.json`


### Deuda de la primera parte (trasladada el 2026-12-06)

Tareas de la primera parte que nunca se hicieron: sus archivos no existen en ninguna rama. Van
primero porque varias tareas de la revisión 2 las usan (README: T170, T179, T180;
`tests/contenido/`: T138, T172; workflow de pruebas: T163). Conservan su número original.
**Rama**: `feature_017/deuda_pruebas_readme` (nueva), o la que José indique.

- [X] T056 [P] [US2] Escribir `tests/e2e/proyecto.spec.ts`: el play y "Resumen general" de una tarjeta llevan a `/proyectos/demand-driven-replenishment/` y "Resumen técnico" a `/tecnico/`; el selector de versión alterna entre ambas conservando el slug; el general muestra ruta, año · tipo, nombre, intro, línea de resultado, `ficha.txt` (ROL, DATOS, STACK, FECHA), GitHub, Abrir herramienta, nota de alcance, `el_problema.avi` sin iframe antes del clic y con enlace a la transcripción, `02 · EL CAMINO` con 4 nodos numerados y sin textos "pendiente"/"en curso", `03 · ÚSALO` con capítulos; el técnico muestra la fila RESULTADO con "ver ↓" que desplaza a `#resultados`, el enlace "descargar presentación (.pdf)", etapas con ✓ verificado / ~ inferido, la etapa sin figuras no deja hueco, cada figura en ventana con `alt`, `resultados.txt` en tres columnas y exactamente 3 tarjetas de límites; ambos terminan con navegación anterior/siguiente sin enlaces vacíos (un solo proyecto → ninguno)
- [X] T057 [P] [US2] Escribir pruebas `@prueba7` en `tests/e2e/proyecto-condicionales.spec.ts`: en `p03` y `p06` no existen "Abrir herramienta" ni `03 · ÚSALO`; en el proyecto más reciente solo hay enlace "siguiente" y en el más antiguo solo "anterior"; el número `proyecto 0N` del más antiguo es `01`
- [X] T098 [P] [US3] Crear casos inválidos en `tests/fixtures/invalidos/<caso>/` (uno por carpeta: sin `tecnico.limites[2]`, `evidencia: probable`, `tiene_herramienta: false` con `video_uso` (la regla inversa se relajó en 944444f; ver validacion-primera-parte.md), slug distinto del nombre de archivo, etapa con figura sin `lectura`, texto con `[MINIATURA DEL VIDEO]`) y `tests/contenido/esquema.test.mjs` (`node:test`) que ejecuta `astro build` con `PROYECTOS_BASE` apuntando a cada caso y comprueba código de salida ≠ 0 y que el mensaje incluye el nombre del archivo y el campo
- [X] T099 [P] [US3] Escribir `tests/contenido/agregar-proyecto.test.mjs` (`node:test`): copia `demand-driven-replenishment.yml` y su carpeta de imágenes a un directorio temporal con otro slug junto al original, construye con `PROYECTOS_BASE` y verifica que `dist/proyectos/<nuevo>/index.html`, `dist/proyectos/<nuevo>/tecnico/index.html` y su tarjeta en `dist/proyectos/index.html` existen
- [X] T101 [P] [US3] Crear `.github/workflows/pruebas.yml` que en `pull_request` y `push` a `development` ejecute `npm ci`, `npx playwright install --with-deps chromium`, `npm run check`, `npm run test:contenido`, `npm test`, `npm run test:prueba3`, `npm run test:prueba7` y `npm run lighthouse`
- [X] T102 [US3] Escribir `README.md` en español: requisitos (Node 24), correr en local (`npm ci`, `npm run dev`, `build`, `preview`), cómo agregar un proyecto (un `.yml` en `src/content/proyectos/` + carpeta `<slug>/` con imágenes ≤ 1600 px, referencia a `specs/001-portafolio-jose-salas/contracts/contenido.md`), cómo editar capítulos y `sitio.yml`, cómo traducir (`{ es, en }`), dónde poner el CV, la música (`public/audio/ambiente.mp3`, < 1 MB) y los PDFs, cómo correr las pruebas, y cómo publicar (sitio de proyecto en `https://josesalas98.github.io/js_portfolio/`, workflow `.github/workflows/despliegue-pages.yml` con `BASE_PATH=/js_portfolio`, `npm run build:pages` y `npm run test:base` para probar la base; el push a `main` lo hace José desde su terminal)
- [X] T109 Ejecutar todas las validaciones de `specs/001-portafolio-jose-salas/quickstart.md` (1–10 y comprobaciones manuales de la primera parte; las 11–20 las cubre T182) y marcar los criterios de aceptación del brief §9 en una nota final para José, adjuntando las capturas junto a cada mockup. Incluir en la nota que SC-001 (al menos 4 de 5 personas identifican nombre, rol y un logro en 10 s) es una validación humana pendiente que José hace con el sitio publicado, y proponer el guion de esa prueba

**Checkpoint**: `npm run contraste` en verde con la paleta propuesta; `npm run capturas` genera 10 imágenes. Las tareas de deuda en verde: `npm run test:contenido` y el workflow de pruebas pasan, y existe `README.md`.

---

## Phase 13: User Story 1 (rev. 2) - Barra fija y héroe sin "Contacto" (Priority: P1)

**Rama**: `feature_013/barra_fija` (nueva)

**Goal**: la barra queda visible al bajar, con una línea que aparece solo después de bajar; los
destinos de las anclas no quedan tapados; el héroe ya no tiene enlace "Contacto" (FR-002,
FR-002a, FR-003, FR-006; US1 escenarios 1, 3, 3a y 3b).

**Independent Test**: a 1440 y 375 px, bajar por cualquier página y pulsar cada ancla: la barra
sigue arriba y el título de destino queda visible debajo (SC-011).

### Tests

- [X] T113 [P] [US1] Escribir `tests/e2e/barra.spec.ts`: en las 5 páginas (ES y EN), en los proyectos `escritorio` y `movil`, tras `mouse.wheel` a 3 alturas el `boundingBox().y` de `header.barra` es 0; sin bajar, `html` no tiene `data-desplazado` y la barra no muestra la sombra de separación; tras bajar, sí (sombra dura, sin difuminar; la línea de 1,5 px del mockup está siempre); al pulsar "Contacto" del menú, "Ver proyectos" del héroe y "ver ↓" del técnico, el `top` del destino es ≥ `altoBarra(page)`; abrir `/#contacto` directamente cumple lo mismo; con el menú móvil abierto tras bajar, todos sus enlaces son visibles
- [X] T114 [P] [US1] Actualizar `tests/e2e/inicio.spec.ts`: el héroe contiene **Ver proyectos** (primario) y **Descargar CV** y no contiene ningún enlace a `#contacto`; "Contacto" del menú sigue bajando a `#contacto`

### Implementation

- [X] T115 [P] [US1] Definir `--alto-barra` en `src/estilos/tokens.css` (medir el alto real de `.barra` a 1440 px y por debajo de 768 px; un valor por breakpoint con `@media`) y en `src/estilos/base.css` agregar `html { scroll-padding-top: calc(var(--alto-barra) + 16px); }` (research R13)
- [X] T116 [P] [US1] Crear `src/scripts/desplazamiento.ts`: en `astro:page-load`, `IntersectionObserver` sobre `#arriba` que pone o quita `document.documentElement.dataset.desplazado`; desconectar en `astro:before-swap` (contracts/interacciones.md § Estado de desplazamiento)
- [X] T117 [US1] Incluir `<script src="../scripts/desplazamiento.ts"></script>` en `src/layouts/Base.astro`, junto al de sonido
- [X] T118 [US1] En `src/componentes/marco/BarraSuperior.astro`, hacer la barra `position: sticky; top: 0; z-index: 50` con fondo `var(--crema)` opaco, conservar la línea de 1,5 px del mockup y agregar `html[data-desplazado] .barra { box-shadow: 0 3px 0 0 var(--linea); }` (sombra dura, sin difuminar; no ocupa espacio, así que no hay CLS); comprobar que el `popover` del menú móvil se sigue abriendo por encima
- [X] T119 [US1] Quitar el enlace `<a class="hero__enlace" href="#contacto">` y su CSS (incluida la regla móvil "Contacto centrado debajo") de `src/componentes/inicio/Hero.astro`; borrar la clave `'hero.contacto'` de `src/i18n/ui.ts` si ya no se usa en ningún archivo

**Checkpoint**: T113–T114 en verde; `npm test` completo en verde.

---

## Phase 14: User Story 1 (rev. 2) - Logros que se escriben solos (Priority: P1)

**Rama**: `feature_009/logros_inicio` (reutilizada)

**Goal**: las líneas de `logros.txt` / `track_record.txt` se escriben en orden, después de la
consola y al entrar en pantalla; el texto real está completo en el HTML (FR-006a; US1 escenario
3c; SC-016).

**Independent Test**: cargar el inicio y mirar `logros.txt`: las líneas aparecen una por una
después de la consola; con movimiento reducido o sin JS, el texto completo está desde el inicio.

### Tests

- [X] T120 [P] [US1] Escribir `tests/e2e/logros.spec.ts`: (a) sin movimiento reducido, el `innerText` de la copia visible crece en orden (muestras cada 200 ms: cada muestra es prefijo de la siguiente) y la escritura empieza después de que la consola termina; al terminar, la ventana `[data-escribir]` tiene `data-escritura="terminada"` y el texto real tiene opacidad de color normal; (b) con `reducedMotion: 'reduce'` y (c) con `javaScriptEnabled: false`, el texto completo es visible al cargar y no existe la copia; (d) en todos los casos el árbol de accesibilidad (`page.accessibility.snapshot` o `getByText`) contiene el texto completo una sola vez; (e) el alto de la ventana no cambia durante la escritura (mismo `boundingBox().height` al inicio y al final)

### Implementation

- [X] T121 [US1] En `src/componentes/inicio/Consola.astro`, sin cambiar la animación CSS, agregar `data-consola` a la ventana para que otros scripts esperen su `animationend` en `.escribir--2`
- [X] T122 [P] [US1] (**Retirada el 2026-12-08** por decisión de José en `hotfix_009/quitar_escritura_logros`: mientras se escribía, el texto se quedaba en blanco; logros.txt se lee de entrada y queda la entrada y el parallax de profundidad.ts) Crear `src/scripts/escritura.ts` según research R14 y contracts/interacciones.md § Escritura de logros: solo con `matchMedia('(prefers-reduced-motion: no-preference)')`; para cada `[data-escribir]`, esperar a que entre en pantalla (umbral 0,5) y, si tiene `data-escribir-despues="consola"`, al `animationend` de `[data-consola] .escribir--2` o 3,4 s; crear encima una copia `aria-hidden="true"` posicionada en absoluto con la misma tipografía y ancho, poner el texto real en `color: transparent`, escribir la copia línea por línea a ~45 ms por carácter respetando el `<strong>` del encabezado y los `.hero__logro`, y al terminar quitar la copia y restaurar el color; `data-escritura` = `pendiente` → `escribiendo` → `terminada`; una sola vez por carga; limpiar temporizadores en `astro:before-swap`
- [X] T123 [US1] En `src/componentes/inicio/Hero.astro`, marcar el `<p class="hero__trayectoria">` con `data-escribir data-escribir-despues="consola" data-escritura="pendiente"`, darle `position: relative` y agregar `<script src="../../scripts/escritura.ts"></script>`

**Checkpoint**: T120 en verde. Lighthouse omitido por decisión de José (2026-12-06).

---

## Phase 15: User Story 1 (rev. 2) - Aviso de desplazamiento más visible (Priority: P1)

**Rama**: `feature_001/hero_inicio` (reutilizada). Depende de Phase 13 (`data-desplazado`):
traer `development` con la fase 13 ya unida, o hacerla después del merge de `feature_013`.

**Goal**: el aviso se ve más, rebota suave y se oculta al empezar a bajar (FR-009; US1 escenario
3d).

**Independent Test**: cargar el inicio: el aviso rebota; bajar un poco: desaparece; recargar ya
desplazado: no aparece.

- [X] T124 [P] [US1] Agregar a `tests/e2e/inicio.spec.ts`: `.hero__mas` visible al cargar con `font-size` ≥ 18 px; con `reducedMotion: 'no-preference'` tiene una animación activa (`getAnimations().length > 0`) y con `'reduce'` ninguna; tras `mouse.wheel(0, 300)` su `visibility` es `hidden`; al abrir `/#recientes-titulo` (página ya desplazada) no se ve
- [X] T125 [US1] En `src/componentes/inicio/Hero.astro`, según research R15: `.hero__mas` a 18 px en negrita, en `var(--oxido)`, con el texto envuelto en un `<span>` que rebota (sin cambiar el texto de `ui.ts`); `@keyframes rebote` de 6 px, 2 s, `ease-in-out`, infinito, solo bajo `prefers-reduced-motion: no-preference`; `html[data-desplazado] .hero__mas { opacity: 0; visibility: hidden; }` con transición de 200 ms; el rebote usa `translate`, no `margin` ni `top` (sin CLS)

**Checkpoint**: T124 en verde. Fase 1 de la revisión completa.

---

## Phase 16: User Story 9 - Maquetas de las disposiciones y del modo oscuro (Priority: P2)

**Rama**: ninguna (las maquetas son material de revisión; se guardan en `kit-portafolio/` cuando
José las apruebe y se comitean con la primera fase que las use).

**Goal**: cumplir FR-057 y el punto 2 del flujo de trabajo de la constitución: ninguna
disposición nueva se construye sin maqueta aprobada.

**Independent Test**: José aprueba por escrito cada maqueta.

> **Hecho (2026-12-06)**: en lugar de HTML aparte, las maquetas se armaron sobre las páginas reales
> moviendo sus elementos (`tests/e2e/maquetas-revision2.spec.ts`), con capturas `<página>-<modo>.png`
> en `kit-portafolio/maquetas-revision-2/`. Todas aprobadas; los cambios pedidos por José quedan en
> `aprobacion.md` y ajustan las tareas T133–T147.

- [X] T126 [US9] Con `npm run capturas`, generar capturas a 1440 px del estado actual y escribir `kit-portafolio/maquetas-revision-2/huecos.md` con una tabla por página: hueco encontrado, posición y tamaño aproximado (contra la definición de "hueco grande"); incluir obligatoriamente los huecos citados en la revisión (bajo el TV del inicio, a la derecha del título del índice, bajo la introducción de Mi historia, junto a la ficha de cabecera del resumen general y del técnico)
- [X] T127 [P] [US9] Crear `kit-portafolio/maquetas-revision-2/inicio.html`: héroe con `logros.txt` bajo el TV en la columna derecha (opción por defecto de FR-058), columna izquierda con consola, nombre, rol, especialidad, disponibilidad y botones; mostrar también la versión a 375 px; HTML estático que use los tokens de `src/estilos/tokens.css` copiados en línea
- [X] T128 [P] [US9] Crear `kit-portafolio/maquetas-revision-2/indice.html`: cabecera con la ventana corta a la derecha del título que usa el texto existente `recientes.versiones` ("Cada proyecto tiene dos versiones:") más "Resumen general" y "Resumen técnico" (FR-060), y la cuadrícula con 1 proyecto + 2 tarjetas "Próximamente" (borde punteado, solo ese texto)
- [X] T129 [P] [US9] Crear `kit-portafolio/maquetas-revision-2/mi-historia.html`: nota de contexto y lista de capítulos (número y título de cada capítulo existente, enlazados a `#capitulo-NN`) bajo la introducción, a la izquierda de `perfil.txt` (FR-061); videoteca con lomos más gruesos que miden lo mismo que el video 16:9 y reproductor solo con video y título pequeño (FR-027, FR-028a)
- [X] T130 [P] [US9] Crear `kit-portafolio/maquetas-revision-2/proyecto-general.html` y `proyecto-tecnico.html` que resuelvan los huecos de T126 en las cabeceras y secciones de ambas versiones, sin agregar texto de contenido nuevo (FR-062, FR-063)
- [X] T131 [P] [US9] Crear `kit-portafolio/maquetas-revision-2/modo-oscuro.html`: inicio, una tarjeta de proyecto, `ficha.txt`, `resultados.txt`, videoteca y pie en oscuro, con la paleta de FR-071, la consola y `logros.txt` en claro (FR-072) y los valores derivados de research R17 (bisel, texto sobre óxido, estelas, colores del TV, lomos y aviones); comparar contra `referencia-modo-oscuro.png` y correr `npm run contraste` con los valores finales
- [X] T132 [US9] Presentar a José las maquetas T127–T131 junto a `huecos.md` y las capturas; registrar en `kit-portafolio/maquetas-revision-2/aprobacion.md` la fecha, lo aprobado y los cambios pedidos por página; **no empezar las fases 17 a 21 hasta tener la aprobación de su maqueta**

**Checkpoint**: maquetas aprobadas por José; `aprobacion.md` actualizado.

---

## Phase 17: User Story 9 - Disposición del inicio (Priority: P2)

**Rama**: `feature_001/hero_inicio` (reutilizada)

**Goal**: el héroe sin hueco bajo el TV, según la maqueta aprobada (FR-058; US9 escenario 1).

**Independent Test**: a 1440 px, las dos columnas del héroe terminan a una altura parecida.

- [X] T133 [P] [US9] Crear `tests/e2e/huecos.spec.ts` con la parte medible de SC-010: a 1440 px, en `/` y `/en/`, el borde superior del TV coincide con el de la consola (± 2 px) y el fondo del mueble con el de `logros.txt` (± 2 px); la fila de disponibilidad y botones queda centrada en el contenedor (± 2 px) y debajo de las dos columnas; a 375 px el orden es consola, texto, logros, TV y mueble, disponibilidad y botones (sigue el orden del DOM para que el orden de foco coincida con el visual)
- [X] T134 [US9] Según la maqueta aprobada (`1-inicio-*.png`): `logros.txt` se queda bajo el nombre; crear `src/componentes/inicio/MuebleVhs.astro` (decorativo, `aria-hidden`) con tablero, casetera con el casete insertado (etiqueta = título del video del TV, carretes que giran solo con `prefers-reduced-motion: no-preference`) y un cajón con tres cintas de los 80 (Juegos de guerra 1983, Tron 1982, Volver al futuro 1985; en EN WarGames, Tron, Back to the Future), sin patas; en `Hero.astro` el TV (pantalla 4:3, sin base) va alineado con el borde superior de la consola y el cajón crece para que el mueble termine en el borde inferior de `logros.txt`; disponibilidad y botones salen de la columna a una fila centrada a todo el ancho; conservar `data-escribir` de T123, el `<h1>` como primer encabezado y el orden de foco lógico; ajustar el CSS de escritorio y de < 768 px
- [X] T135 [US9] Actualizar las pruebas de `tests/e2e/inicio.spec.ts` y `tests/e2e/movil.spec.ts` que dependan de la posición de `logros.txt` y comprobar que siguen en verde (solo las pruebas de lo tocado, por decisión de José)

**Checkpoint**: T133 en verde; captura del inicio junto a su maqueta.

---

## Phase 18: User Story 9 - Tarjetas "Próximamente" en el inicio y el índice (Priority: P2)

**Rama**: `feature_002/proyectos_recientes` (reutilizada)

**Goal**: los espacios libres de la cuadrícula muestran "Próximamente" / "Coming soon" (FR-011,
FR-014, FR-059; US1 escenario 5, US4 escenario 1a, US9 escenario 2).

**Independent Test**: con 1 proyecto, 2 tarjetas vacías en el inicio y en el índice; con 3,
ninguna; con 7, ninguna en el inicio y 2 en el índice.

### Tests

- [X] T136 [P] [US9] Agregar a `tests/e2e/inicio.spec.ts` y `tests/e2e/indice.spec.ts` (sitio base, 1 proyecto): exactamente 2 `.tarjeta-vacia` en el inicio y 2 en el índice, cada una con el texto "Próximamente" (ES) / "Coming soon" (EN), `aria-hidden="true"`, sin enlaces ni elementos enfocables, borde `dashed`; a 375 px, `display: none`
- [X] T137 [P] [US9] Agregar a `tests/e2e/inicio-condicionales.spec.ts` e `tests/e2e/indice-condicionales.spec.ts`: `@prueba3` → 0 tarjetas vacías en inicio e índice; `@prueba7` → 0 en el inicio (carrusel) y 2 en el índice, que se ocultan al pulsar un filtro de categoría y vuelven con "todas"

### Implementation

- [X] T138 [P] [US9] Agregar en `src/lib/cuadricula.ts` (sin dependencias de Astro, para probarla con `node:test`) la función `huecosCuadricula(n: number, columnas = 3): number` = `(columnas − n % columnas) % columnas` (data-model § Derivados nuevos), con una prueba en `tests/contenido/huecos.test.mjs` (`node:test`: 0→0, 1→2, 2→1, 3→0, 7→2)
- [X] T139 [P] [US9] Crear `src/componentes/base/TarjetaVacia.astro` (research R20): `<li class="tarjeta-vacia" aria-hidden="true">` del mismo alto que `TarjetaProyecto` (misma grilla), borde `2px dashed var(--linea)`, fondo transparente, texto `tui('proximamente', idioma)` centrado en `var(--etiqueta-texto)` y fuente monoespaciada; sin enlaces; `display: none` por debajo de 1024 px (ahí la cuadrícula ya no tiene 3 columnas); agregar `'proximamente': { es: 'Próximamente', en: 'Coming soon' }` a `src/i18n/ui.ts`
- [X] T140 [US9] En `src/componentes/inicio/ProyectosRecientes.astro`, en la rama de cuadrícula (≤ 3 recientes), renderizar `huecosCuadricula(recientes.length)` `<TarjetaVacia>` después de las tarjetas; nunca en la rama de carrusel
- [X] T141 [US9] En `src/vistas/Indice.astro`, renderizar `huecosCuadricula(proyectos.length)` `<TarjetaVacia data-tarjeta-vacia>` al final de `ul.indice-lista`; en `src/scripts/filtros.ts`, ocultar `[data-tarjeta-vacia]` (atributo `hidden`) mientras el filtro activo no es "todas"

**Checkpoint**: T136–T138 en verde, también `npm run test:prueba3` y `npm run test:prueba7`.

---

## Phase 19: User Story 9 - Cabecera del índice, Mi historia y páginas de proyecto (Priority: P2)

**Rama**: `feature_014/disposicion_tablero` (nueva)

**Goal**: sin huecos grandes en el índice, Mi historia y las dos versiones de cada proyecto,
según las maquetas aprobadas (FR-060, FR-061, FR-062; US4 escenario 1, US5 escenario 1, US9
escenarios 3–5).

**Independent Test**: capturas a 1440 px de esas páginas coinciden con sus maquetas y no tienen
huecos grandes.

- [X] T142 [P] [US9] Agregar a `tests/e2e/huecos.spec.ts`: en `/proyectos/`, la cabecera tiene contenido a la derecha del título (la ventana de las dos versiones es visible y su `x` está en la mitad derecha del contenedor); en `/mi-historia/` y en las dos versiones del proyecto, la nota queda a la derecha del título y `perfil.txt` / `ficha.txt` ocupa todo el ancho del contenedor (± 2 px), debajo de la fila del título; en ES y EN
- [X] T143 [US9] En `src/vistas/Indice.astro`, agregar a la derecha del título una `<Ventana>` corta con `tui('recientes.versiones', idioma)` y los nombres de las dos versiones (textos existentes en `ui.ts`), según `kit-portafolio/maquetas-revision-2/indice.html`; a < 768 px pasa debajo del título
- [X] T144 [P] [US9] ~~Crear `ListaCapitulos.astro`~~ Descartada por José al aprobar la maqueta: la lista de capítulos era redundante con los lomos
- [X] T145 [US9] En `src/vistas/MiHistoria.astro`, según `5-mi-historia-*.png`: la `<Nota>` pasa a la derecha del título (columna de 420 px, alineada abajo) y `<Perfil>` sale de la fila a todo el ancho, debajo, en versión horizontal (filas en columnas y botones en una columna a la derecha); a < 1024 px vuelve a una columna
- [X] T146 [US9] En `src/componentes/proyecto/CabeceraProyecto.astro` (y en las secciones de `src/vistas/ProyectoGeneral.astro` y `src/vistas/ProyectoTecnico.astro` que señale `huecos.md`), aplicar la misma cabecera que Mi historia (`3-proyecto-general-*.png`, `4-proyecto-tecnico-*.png`): nota de alcance a la derecha del título y `ficha.txt` horizontal a todo el ancho, encima de la primera sección; el video del problema a todo el ancho; mantener todos los textos y la fila RESULTADO con "ver ↓"
- [X] T147 [US9] Ejecutar las pruebas de lo tocado (por decisión de José, no la suite completa) y `npm run capturas`; actualizar las pruebas existentes que dependan de la posición de los elementos movidos (`historia.spec.ts`, `proyecto-formato.spec.ts`, `movil.spec.ts`) sin relajar lo que comprueban

**Checkpoint**: T142 en verde; capturas del índice, Mi historia y las dos versiones del proyecto junto a sus maquetas, aprobadas por José.

---

**Cajón del mueble VHS (aprobado por José el 2026-12-08, rama `feature_001/hero_inicio`)**: 14
cintas en dos pilas (80 y 90) con la proporción del casete de la casetera, apoyadas en el fondo
del cajón; si el cajón queda más bajo, las de arriba no se muestran (nunca a medias). En celular,
una pila de 7 que mezcla décadas.

## Phase 20: User Story 5 (rev. 2) - Videoteca solo con video (Priority: P3)

**Rama**: `feature_008/videos_historia` (reutilizada). Si la fase 19 ya creó `#capitulo-NN` en
la lista, traer `development` con esa fase unida.

**Goal**: el reproductor muestra solo el video y un título pequeño; los lomos son la navegación y
miden lo mismo que el video (FR-027, FR-028, FR-028a; US5 escenarios 2, 2a y 3).

**Independent Test**: en `/mi-historia/` a 1440 px, el reproductor no tiene descripción, cita,
contador ni botones, y la columna de lomos mide lo mismo que el video.

### Tests

- [X] T148 [P] [US5] Actualizar `tests/e2e/historia.spec.ts`: el panel activo contiene solo la ventana `capitulo_NN.vhs` con el video o foto y un título de ≤ 16 px; no existen el texto del capítulo, el aprendizaje, el contador "NN / 05" ni los botones "Capítulo anterior/siguiente"; a 1440 px, la columna de lomos y el panel activo miden lo mismo (± 2 px), como en la maqueta aprobada y ningún control del reproductor queda fuera de su contenedor; los lomos se eligen con clic y con flechas del teclado; abrir `/mi-historia/#capitulo-02` selecciona el capítulo 02; borrar las pruebas de los botones anterior/siguiente y de los estados de primer y último capítulo

### Implementation

- [X] T149 [US5] En `src/componentes/historia/Videoteca.astro`, quitar del panel la descripción (`texto`), la cita (`aprendizaje`), el contador y los botones anterior/siguiente con su CSS; dejar el título del capítulo en 16 px bajo el medio; cambiar la grilla a `align-items: stretch` y repartir el alto entre los lomos con `flex: 1` (research R21); ajustar el ancho de cada lomo y su tipografía para que se lean más gruesos sin bajar de 14 px; agregar `id="capitulo-NN"` a cada lomo (antes `lomo-NN`); reemplazar los colores sueltos `#1a1512` y `#4a4038` por variables locales que la fase 21 convertirá en tokens
- [X] T150 [US5] En `src/scripts/videoteca.ts`, quitar la lógica de los botones anterior/siguiente y del contador, y seleccionar el capítulo del hash `#capitulo-NN` al cargar y en `hashchange` (contracts/interacciones.md § Videoteca)
- [X] T151 [US5] Borrar de `src/i18n/ui.ts` las claves que ya no se usen (`historia.anterior`, `historia.siguiente` y la del contador, comprobándolo con `grep -rn` en `src/`); no tocar `texto` ni `aprendizaje` en `src/content.config.ts` ni en los capítulos (data-model § Capítulo)

**Checkpoint**: T148 en verde; captura de Mi historia junto a su maqueta.

---

## Phase 21: User Story 10 - Modo claro y oscuro (Priority: P2)

**Rama**: `feature_015/modo_oscuro` (nueva), después de unir las fases 13 a 20.

**Goal**: botón de luna/sol, sistema por defecto, elección guardada y aplicada sin destello, y
la paleta oscura con sus excepciones (FR-069 a FR-072, FR-051; US10; SC-012, SC-013).

**Independent Test**: con el sistema en claro y en oscuro, abrir las 5 páginas en ES y EN,
alternar con el botón, recargar y navegar: el modo se conserva sin destello y axe no encuentra
fallos de contraste.

### Tests

- [X] T152 [P] [US10] Escribir `tests/e2e/tema.spec.ts`: (a) con `emulateMedia({ colorScheme: 'dark' })` y sin elección guardada, `getComputedStyle(body).backgroundColor` es `rgb(33, 26, 22)`; con `'light'`, `rgb(241, 232, 216)`; (b) el botón `[data-tema-toggle]` visible en escritorio y dentro del menú móvil, con `aria-pressed` y `aria-label` que dice el modo que activa, en ES y EN; (c) al pulsarlo cambia el fondo y guarda `localStorage.tema`; tras `reload` y tras navegar con el menú (ClientRouter) sigue el modo elegido; (d) sin destello: un `addInitScript` registra `document.documentElement.dataset.tema` y el color de fondo en el primer `requestAnimationFrame`, y ya es el elegido; (e) en oscuro: el fondo de `.consola__pantalla` es `rgb(241, 232, 216)` y su texto `rgb(42, 34, 29)`, "why" es `rgb(142, 68, 36)`; el cuerpo de `logros.txt` es claro; el fondo de la pantalla del TV es oscuro; los colores del pie son idénticos en los dos modos; (f) con `javaScriptEnabled: false` y sistema oscuro, la página sale en oscuro y el botón no se muestra
- [X] T153 [P] [US10] Ampliar `tests/e2e/accesibilidad.spec.ts` para correr axe en las 5 páginas × 2 idiomas × 2 modos (`fijarTema` de T111)

### Implementation

- [X] T154 [US10] Reescribir los colores de `src/estilos/tokens.css` con `light-dark(<claro>, <oscuro>)` según la tabla de FR-071 y los derivados aprobados en `modo-oscuro.html` (research R17): `--texto-claro`, `--etiqueta-texto`, `--oliva-texto`, `--bisel-claro`, `--bisel-oscuro`, `--estela`, `--acento-oscuro`; agregar `:root { color-scheme: light dark; }`, `:root[data-tema="claro"] { color-scheme: light; }`, `:root[data-tema="oscuro"] { color-scheme: dark; }` y los tokens de consola `--consola-fondo`, `--consola-texto`, `--consola-tenue`, `--consola-why` (claro: los valores actuales; oscuro: `#F1E8D8`, `#2A221D`, `#5E5249`, `#8E4424`)
- [X] T155 [P] [US10] Convertir en tokens con su par oscuro los colores sueltos: `#8E9A55` y `#5E5249` en `src/estilos/patrones.css`; los de lomos en `src/componentes/historia/Videoteca.astro`; `#7FA05B` y `#D6CAB5` en `src/componentes/inicio/TvKeepCalm.astro`; `#C9B89C` y `#FFFDF7` en `src/componentes/inicio/AvionesPapel.astro` (el `stroke` del SVG pasa a `currentColor` o a una variable); `#F3D9C2` del cursor en `src/componentes/inicio/Consola.astro`; al terminar, `grep -rnE "#[0-9A-Fa-f]{3,6}\b" src --include='*.astro' --include='*.css'` solo debe devolver `tokens.css` y el `theme-color` de `Base.astro`
- [X] T156 [US10] En `src/estilos/base.css`, crear `.paleta-clara { color-scheme: light; }` y aplicarla: a `<footer class="pie">` en `src/componentes/marco/PieContacto.astro`; al cuerpo de la ventana `logros.txt` en `src/componentes/inicio/Hero.astro`; y al contenido interior (no al fondo) de las pantallas en `src/estilos/patrones.css` / `src/componentes/base/Pantalla.astro`, `src/componentes/base/VideoLigero.astro` y `src/componentes/proyecto/Figura.astro`, de modo que el fondo siga tomando `--pantalla` oscuro (`#120E0C`)
- [X] T157 [US10] En `src/componentes/inicio/Consola.astro`, usar `--consola-fondo`, `--consola-texto`, `--consola-tenue` y `--consola-why` en lugar de `--tinta`, `--crema`, `--estela` y `--acento-oscuro`
- [X] T158 [US10] En `src/layouts/Base.astro`: agregar como primer hijo de `<head>` un `<script is:inline>` (< 1 KB) que, dentro de `try`, lee `localStorage.getItem('tema')` y si es `claro` u `oscuro` pone `document.documentElement.dataset.tema`, y registra `document.addEventListener('astro:before-swap', e => { … e.newDocument.documentElement.dataset.tema = … })`; reemplazar el `<meta name="theme-color">` por dos con `media="(prefers-color-scheme: light)"` (`#F1E8D8`) y `"(prefers-color-scheme: dark)"` (`#211A16`) (research R16)
- [X] T159 [P] [US10] Crear `src/componentes/marco/BotonTema.astro`: `<button type="button" data-tema-toggle hidden aria-pressed="false">` circular (excepción de esquinas de la constitución I), mínimo 44 × 44 px, con iconos SVG de luna y sol en `src/iconos/` (uno visible según el modo, ambos `aria-hidden`), y `data-texto-oscuro` / `data-texto-claro` con `tui('tema.activar_oscuro' | 'tema.activar_claro', idioma)`; agregar esas dos claves a `src/i18n/ui.ts` ("Activar modo oscuro" / "Switch to dark mode", "Activar modo claro" / "Switch to light mode")
- [X] T160 [P] [US10] Crear `src/scripts/tema.ts` (contracts/interacciones.md § Modo): en `astro:page-load`, quitar `hidden` a todos los `[data-tema-toggle]`, calcular el modo efectivo (`data-tema` o `matchMedia('(prefers-color-scheme: dark)')`), sincronizar `aria-pressed` y `aria-label` de todos los botones, y al pulsar alternar `data-tema`, guardar en `localStorage` dentro de `try`, y actualizar el contenido de los dos `meta[name=theme-color]`; reaccionar a cambios del sistema si no hay elección guardada
- [X] T161 [US10] En `src/componentes/marco/BarraSuperior.astro`, colocar `<BotonTema>` en `.barra__derecha` (escritorio, después de ES | EN como en `referencia-modo-oscuro.png`) y otro dentro del menú móvil junto al botón de sonido; incluir `<script src="../../scripts/tema.ts"></script>`
- [X] T162 [US10] Revisar en oscuro cada componente que usa `--tinta` como fondo (`SelectorVersion`, `Filtros`, `TarjetaProyecto`, `ProyectosRecientes`, `Boton` variante oscura, `LineaTiempoGeneral`, `LineaTiempoTecnica`, `Resultados`, `VideoLigero`, `Videoteca`, `base.css`) y confirmar que el texto sobre ellos usa `--crema` o `--texto-claro` (que en oscuro se vuelven oscuros); corregir lo que no, sin cambiar el modo claro
- [X] T163 [P] [US10] *(Omitida por decisión de José: Lighthouse no se corre.)* ~~Crear `lighthouserc.oscuro.json` (copia de `lighthouserc.json` con `outputDir: ".lighthouseci-oscuro"`) y `lighthouse/tema-oscuro.cjs` como `puppeteerScript` que fija `localStorage.tema = 'oscuro'` en el origen antes de auditar; agregar `"lighthouse:oscuro": "npm run build && lhci autorun --config=lighthouserc.oscuro.json"` a `package.json` y a `.github/workflows/pruebas.yml`~~
- [ ] T164 [US10] Ejecutar `npm run contraste`, las pruebas de lo tocado y `npm run capturas` (sin Lighthouse, por decisión de José); presentar a José las capturas en los dos modos junto a las maquetas `*-oscuro.png` y `referencia-modo-oscuro.png`

**Checkpoint**: T152–T153 en verde; capturas aprobadas.

---

## Phase 22: User Story 12 - Profundidad al recorrer el inicio y el resumen técnico (Priority: P3)

**Rama**: `feature_016/profundidad_scroll` (nueva), después de unir la fase 21.

**Goal**: parallax por capas y aparición al llegar a pantalla, solo en el inicio y el resumen
técnico, como comportamiento común (FR-073 a FR-077, FR-032; US12; SC-015).

**Independent Test**: recorrer el inicio y el técnico en ES y EN: las capas se mueven con
profundidad y los bloques aparecen; las otras tres páginas no se mueven; con movimiento reducido
o sin JS todo está quieto y opaco; CLS ≤ 0,1.

### Tests

- [X] T165 [P] [US12] Escribir `tests/e2e/profundidad.spec.ts`: (a) en `/` y `/proyectos/demand-driven-replenishment/tecnico/` (ES y EN), tras bajar 800 px, al menos un `[data-capa="fondo"]` y uno `[data-capa="medio"]` tienen `transform` distinto de `none` y el desplazamiento de `fondo` es mayor que el de `medio` y este mayor que el de `texto`; (b) un `[data-aparece]` que estaba fuera de pantalla empieza con `opacity` < 1 y termina en 1 al entrar; lo que estaba a la vista al cargar (héroe, TV) nunca baja de `opacity` 1; (c) en `/mi-historia/`, `/proyectos/` y el resumen general, ningún elemento tiene `transform` ni `opacity` < 1 después de bajar; (d) con `reducedMotion: 'reduce'` y con `javaScriptEnabled: false`, ningún elemento tiene `transform` ni `opacity` < 1; (e) `medirCLS` de T111 en las dos páginas ≤ 0,1, en `escritorio` y `movil`; (f) a 375 px, sin scroll horizontal durante el recorrido

### Implementation

- [X] T166 [US12] Agregar a `src/estilos/base.css`, bajo `@media (prefers-reduced-motion: no-preference)`: `html.profundidad [data-aparece].por-aparecer { opacity: 0; translate: 0 16px; }` y `html.profundidad [data-aparece] { transition: opacity 500ms ease, translate 500ms ease; }`; nada en `[data-capa]` fuera del `transform` que pone el script
- [X] T167 [US12] Crear `src/scripts/profundidad.ts` según research R18 y contracts/interacciones.md § Profundidad: se activa en `astro:page-load` solo si existe `[data-profundidad]` y `prefers-reduced-motion: no-preference`; agrega `html.profundidad`; marca con `.por-aparecer` solo los `[data-aparece]` que no intersectan la ventana al arrancar y se la quita al entrar (umbral 0,15, una vez); para `[data-capa]` lleva con `IntersectionObserver` la lista de visibles y, en un único `requestAnimationFrame` por evento `scroll` pasivo, aplica `transform: translate3d(0, Ypx, 0)` proporcional a la distancia del centro del elemento al centro de la ventana, con máximos de 40 / 24 / 8 px (`fondo` / `medio` / `texto`) y la mitad por debajo de 768 px; `will-change` solo mientras la capa es visible; en `astro:before-swap` desconecta observadores, quita listeners y limpia clases y estilos
- [X] T168 [P] [US12] Marcar componentes con los atributos comunes: `data-aparece` por defecto en la raíz de `src/componentes/base/Ventana.astro`, `src/componentes/base/TarjetaProyecto.astro`, `src/componentes/base/TarjetaVacia.astro` y `src/componentes/proyecto/SeccionTitulo.astro`; `data-capa="fondo"` en `src/componentes/inicio/AvionesPapel.astro`; `data-capa="medio"` en `src/componentes/inicio/TvKeepCalm.astro`, en las ventanas del héroe y en `src/componentes/proyecto/Figura.astro`; `data-capa="texto"` en `.hero__texto` y en los bloques de texto de `src/componentes/proyecto/LineaTiempoTecnica.astro` y `Resultados.astro`. Verificar que ninguno de estos atributos tiene efecto fuera de las dos páginas
- [X] T169 [US12] Agregar `data-profundidad` a la raíz de `src/vistas/Inicio.astro` y `src/vistas/ProyectoTecnico.astro` (nunca a `Indice`, `MiHistoria` ni `ProyectoGeneral`) e incluir `<script src="../scripts/profundidad.ts"></script>` en `src/layouts/Base.astro`
- [X] T170 [US12] (Lighthouse omitido por decisión de José, 2026-12-06; se corrieron las pruebas de lo tocado) Ejecutar `npm test`, `npm run lighthouse` y `npm run lighthouse:oscuro`; si el rendimiento baja de 90 o el CLS sube, reducir amplitudes o desactivar el parallax por debajo de 768 px (dejando la aparición) antes de dar la fase por terminada; documentar en `README.md` (sección de componentes) que un componente nuevo hereda el efecto con `data-aparece` o `data-capa`

**Checkpoint**: T165 en verde; Lighthouse sin regresiones.

**Cambio pedido por José (2026-12-07)**: el efecto va en **todas** las páginas (inicio, Mi
historia, índice, resumen general y técnico) y sobre **todos** los objetos, textos incluidos. El
script marca solo el objeto más externo de cada bloque (títulos, párrafos, elementos de lista,
ventanas, tarjetas, figuras, tablas, botones, casetes) dentro de `<main>` y del pie. Las amplitudes
suben a 48 / 32 / 16 px para que el texto se note. `data-profundidad` va siempre en `<main>`;
`data-sin-profundidad` deja un elemento quieto (el aviso de desplazamiento). Esto deja sin efecto la
parte de FR-073/FR-077 que limitaba el efecto a dos páginas.

**Prueba en `hotfix_007/entrada_profundidad` (2026-12-08, pendiente de aprobación)**: lo que se ve
al cargar también entra (fundido y ascenso de 16 px, escalonado de arriba abajo, 70 ms por objeto,
tope de 10 escalones). El contenido espera oculto con `html.entrada`, que pone el script en línea
de `Base.astro`; si `profundidad.ts` no llega, el CSS lo muestra a los 1,5 s. El parallax acota el
recorrido de cada objeto a lo que la página deja bajar, para que también se note en páginas cortas.
Las pruebas corren con movimiento reducido por defecto (`playwright.config.ts`) y las de animación
piden `no-preference`.

**Notas de implementación**: el desplazamiento de cada capa es proporcional a cuánto de su
recorrido por la ventana lleva (0 en el punto de partida), en vez de a la distancia al centro, para
que el primer cuadro del héroe coincida con la maqueta aprobada. `data-profundidad` va en `<main>`
(prop `profundidad` de `Base.astro`), porque las vistas no tienen raíz propia. TV y mueble se mueven
juntos (`.hero__derecha`); en el héroe la capa `texto` va en el nombre y la especialidad. La
aparición usa `rootMargin` −15 % en vez del umbral 0,15, para que bloques más altos que la ventana
también aparezcan. El técnico no tiene capa `fondo`. axe se corre con movimiento reducido, para
medir el contraste en el estado final.

---

## Phase 23: User Story 11 - Formulario de contacto (Priority: P2)

**Rama**: `feature_012/formulario_contacto` (ya creada). Antes de empezar, `git merge
development` para traer las fases unidas. Se comitea en la rama; **no se une a `development`
hasta que José tenga la cuenta del servicio** (Formspree o Web3Forms).

**Goal**: formulario con nombre, email y mensaje, validación, campo trampa y estados visibles,
con el correo como alternativa; sin configuración del servicio, el formulario no aparece
(FR-004, FR-064 a FR-068; US11; SC-014).

**Independent Test**: con un `id` de prueba en `sitio.yml` y el servicio simulado con
`page.route`, enviar válido, vacío, con email no válido y con fallo del servicio, en ES y EN.

### Tests

- [ ] T171 [P] [US11] Escribir `tests/e2e/formulario.spec.ts` (con un `sitio.yml` de prueba que define `contacto.formulario`, vía `PROYECTOS_BASE`/fixture o variable de construcción documentada en la tarea T173): (a) el pie muestra etiquetas visibles para nombre, email y mensaje, el botón "Enviar" (ES) / "Send message" (EN) y el correo como enlace; (b) enviar con campos vacíos o con email "no-es-email" no genera ninguna petición al endpoint (contar con `page.on('request')`) y cada campo con problema tiene `aria-invalid="true"` y un mensaje enlazado por `aria-describedby`; (c) con `page.route` respondiendo 200, el estado pasa por "enviando" (botón `disabled`) a "enviado" en `role="status"` y el formulario se vacía; (d) con 500 y con `route.abort()`, estado "error", lo escrito se conserva y aparece el correo como alternativa; (e) el campo trampa no recibe foco con Tab y está fuera de pantalla; (f) con `javaScriptEnabled: false`, el `<form>` tiene `method="post"` y `action` del servicio; (g) con el `sitio.yml` real (sin `contacto.formulario`), el pie no tiene `<form>`
- [ ] T172 [P] [US11] Agregar casos a `tests/contenido/esquema.test.mjs`: `contacto.formulario` con `servicio: otro`, con `id` vacío y con `id` con espacios rompen el build indicando archivo y campo

### Implementation

- [ ] T173 [US11] En `src/content.config.ts`, agregar a `contacto` el campo opcional `formulario: z.object({ servicio: z.enum(['formspree', 'web3forms']), id: z.string().min(1).regex(/^\S+$/) }).optional()`, y con `servicio: formspree` exigir solo letras y números (`superRefine`); documentar en la tarea cómo construir con un `sitio.yml` de prueba para T171 (por ejemplo `SITIO_BASE=tests/fixtures/sitio-formulario`), siguiendo el patrón de `PROYECTOS_BASE` (research R11)
- [ ] T174 [P] [US11] Agregar a `src/lib/contenido.ts` `formularioContacto()` que devuelve `{ action, campoTrampa, campoClave? }` o `null`: Formspree → `action: https://formspree.io/f/<id>`, trampa `_gotcha`; Web3Forms → `action: https://api.web3forms.com/submit`, trampa `botcheck`, y `access_key` = `id` como campo oculto (research R19; verificar ambos nombres en la documentación del servicio al crear la cuenta)
- [ ] T175 [P] [US11] Agregar a `src/i18n/ui.ts` las claves de data-model § Textos de interfaz nuevos: `formulario.nombre`, `formulario.email`, `formulario.mensaje`, `formulario.enviar` ("Enviar" / "Send message"), `formulario.enviando`, `formulario.enviado`, `formulario.error`, `formulario.error_correo`, `formulario.falta_nombre`, `formulario.email_invalido`, `formulario.falta_mensaje`; marcar la redacción para revisión de José
- [ ] T176 [US11] Crear `src/componentes/contacto/FormularioContacto.astro`: `<form data-formulario data-estado="inactivo" method="POST" action={action} novalidate>` con `nombre` (`required`, `maxlength="100"`), `email` (`type="email"`, `required`, `maxlength="254"`), `mensaje` (`<textarea required maxlength="5000">`), campo oculto `idioma` con el de la página, campo clave si aplica, campo trampa fuera de pantalla con `tabindex="-1"`, `autocomplete="off"` y `aria-hidden="true"`, un `<p id>` de error por campo, `<p data-formulario-estado role="status">` y el botón con `tui('formulario.enviar')`; estilo de ventana Windows 95 con campos hundidos (`hundido` de `patrones.css`), sin esquinas redondeadas, campos ≥ 44 px de alto y texto ≥ 14 px en móvil
- [ ] T177 [US11] Crear `src/scripts/formulario.ts` (research R19, contracts/interacciones.md § Formulario): en `submit`, `preventDefault`; validar con `checkValidity()` y `setCustomValidity` con los textos de `data-*`, marcar `aria-invalid` y enfocar el primer campo con error; si es válido, `data-estado="enviando"`, botón `disabled`, `fetch(action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, signal })` con `AbortController` de 15 s; 2xx → `enviado` y `form.reset()`; otro caso o error de red → `error` conservando los valores y mostrando `formulario.error_correo` con el `mailto:`; al editar un campo después de un error, volver a `inactivo`; iniciar en `astro:page-load`
- [ ] T178 [US11] En `src/componentes/marco/PieContacto.astro`, renderizar `<FormularioContacto>` solo si `formularioContacto()` no es `null`, manteniendo el correo visible; reemplazar o conservar el botón **Escríbeme** según la maqueta del pie aprobada (si no hay maqueta del pie, presentar una a José antes de cambiar la disposición, FR-057); incluir `<script src="../../scripts/formulario.ts"></script>`
- [ ] T179 [US11] Ejecutar `npm test`, `npm run test:contenido` y `npm run lighthouse`; dejar en `README.md` (sección "Formulario de contacto") los pasos para activarlo: crear la cuenta, poner `servicio` e `id` en `src/content/sitio/sitio.yml`, enviar un mensaje real desde ES y otro desde EN (SC-014: llegan en menos de 1 minuto) y solo entonces pedir el merge de esta rama

**Checkpoint**: T171–T172 en verde en la rama. La rama queda sin unir hasta que José tenga la cuenta.

---

## Phase 24: Polish de la revisión 2

- [ ] T180 [P] Actualizar `README.md`: modo claro/oscuro (cómo se guarda la elección), atributos `data-aparece` / `data-capa` / `data-profundidad`, tarjetas "Próximamente" automáticas, nuevos scripts de `package.json` (`contraste`, `lighthouse:oscuro`)
- [ ] T181 [P] Revisar `tests/e2e/sin-relleno.spec.ts` y `tests/e2e/movil.spec.ts` con las páginas nuevas: sin textos entre corchetes, textos ≥ 14 px y áreas táctiles ≥ 44 px (botón de modo, campos del formulario) a 375 px
- [ ] T182 Ejecutar las validaciones 11–20 de `specs/001-portafolio-jose-salas/quickstart.md` y las comprobaciones manuales de la revisión 2; escribir para José una nota final con el estado de SC-010 a SC-016, las capturas en los dos modos junto a cada maqueta aprobada y lo que queda pendiente (formulario sin unir hasta la cuenta)

---

## Dependencies & Execution Order (revisión 2)

### Phase Dependencies

- **Phase 12 (Setup)**: sin dependencias; T111 y T112 en paralelo.
- **Phases 13–15 (fase 1 de la revisión)**: dependen de Phase 12. La 15 necesita
  `data-desplazado` de la 13 (unirla antes o trabajar sobre ella).
- **Phase 16 (maquetas)**: puede empezar en paralelo con las fases 13–15 (no toca código); bloquea
  las fases 17–21.
- **Phases 17–20 (fase 2)**: dependen de la aprobación de su maqueta. 17 antes de 18 si se
  quiere evitar conflictos en `Hero.astro`/`inicio.spec.ts`; 19 y 20 comparten Mi historia:
  primero 19 (crea `#capitulo-NN`), luego 20.
- **Phase 21 (modo oscuro)**: después de unir 13–20, para tokenizar una sola vez los
  componentes reorganizados.
- **Phase 22 (profundidad)**: después de unir 21 (marca componentes de todas las fases).
- **Phase 23 (formulario)**: independiente; se puede hacer en cualquier momento tras traer
  `development`. No se une hasta tener la cuenta.
- **Phase 24 (polish)**: después de 21–22 (y de 23 si ya está la cuenta).

### Within Each Phase

- Pruebas primero y en rojo; luego CSS/tokens y scripts `[P]`; luego los componentes que los
  usan; al final captura y aprobación cuando cambia algo visible.
- Archivos que tocan varias fases (secuenciales): `Hero.astro` (T119 → T123 → T125 → T134 →
  T156); `Base.astro` (T117 → T158 → T169); `BarraSuperior.astro` (T118 → T161);
  `Videoteca.astro` (T149 → T155); `ui.ts` (T119, T139, T151, T159, T175); `inicio.spec.ts`
  (T114 → T124 → T135 → T136).

### Parallel Opportunities

- Phase 12: T111, T112; de la deuda, T056, T057, T098, T099 y T101 (archivos distintos); T102 y T109 al final.
- Phase 13: T113, T114, T115, T116.
- Phase 16: T127–T131 (una maqueta por archivo), en paralelo con las fases 13–15.
- Phase 18: T136, T137, T138, T139.
- Phase 21: T152, T153, T155, T159, T160, T163.
- Phase 22: T165, T168.
- Phase 23: T171, T172, T174, T175.

## Parallel Example: Phase 21 (modo oscuro)

```bash
Task: "Escribir tests/e2e/tema.spec.ts"
Task: "Ampliar tests/e2e/accesibilidad.spec.ts a los dos modos"
Task: "Convertir en tokens los colores sueltos de patrones.css, TvKeepCalm, AvionesPapel y Consola"
Task: "Crear src/componentes/marco/BotonTema.astro"
Task: "Crear src/scripts/tema.ts"
Task: "Crear lighthouserc.oscuro.json y lighthouse/tema-oscuro.cjs"
```

## Implementation Strategy (revisión 2)

1. **Primero lo rápido (MVP de la revisión)**: Phases 12–15, la fase 1 de la revisión: barra
   fija, héroe sin "Contacto", logros que se escriben y aviso visible. Se pueden unir y
   publicar apenas pasen sus pruebas.
2. **Maquetas en paralelo**: Phase 16 mientras se hace la fase 1; José aprueba antes de las
   fases 17–21.
3. **Disposiciones**: Phases 17–20, una rama por funcionalidad, con captura junto a su maqueta.
4. **Modo oscuro y profundidad**: Phases 21 y 22, en ese orden.
5. **Formulario**: Phase 23 en su rama, terminada pero sin unir hasta que exista la cuenta.
6. **Cierre**: Phase 24.
