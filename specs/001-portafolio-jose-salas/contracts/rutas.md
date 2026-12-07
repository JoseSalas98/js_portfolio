# Contrato: rutas, anclas e idiomas

Base publicada: `https://josesalas98.github.io/js_portfolio/` (sitio de proyecto en GitHub Pages,
repositorio `js_portfolio`). Todas las rutas terminan en `/` (`trailingSlash: 'always'`).

Las rutas de esta tabla se escriben desde la raíz (`/proyectos/`). La subcarpeta la pone Astro con
`base: process.env.BASE_PATH`: vacía en local y en las pruebas, `/js_portfolio` en
`npm run build:pages` y en el workflow `.github/workflows/despliegue-pages.yml`. En el código,
todo enlace o recurso interno pasa por `url()` o `conBase()` (`src/i18n/idioma.ts`), y la ruta pedida
se lee con `sinBase(Astro.url.pathname)`. `npm run test:base` construye con la base y falla si un
`href`/`src`/`srcset` interno queda sin ella o apunta a un archivo que no existe.

## Páginas

| Página | Español | Inglés | Vista |
|---|---|---|---|
| Inicio | `/` | `/en/` | `src/vistas/Inicio.astro` |
| Índice | `/proyectos/` | `/en/proyectos/` | `src/vistas/Indice.astro` |
| Resumen general | `/proyectos/<slug>/` | `/en/proyectos/<slug>/` | `src/vistas/ProyectoGeneral.astro` |
| Resumen técnico | `/proyectos/<slug>/tecnico/` | `/en/proyectos/<slug>/tecnico/` | `src/vistas/ProyectoTecnico.astro` |
| Mi historia | `/mi-historia/` | `/en/mi-historia/` | `src/vistas/MiHistoria.astro` |

No se crea página 404 propia (el brief prohíbe páginas no listadas): GitHub Pages muestra la suya.

Los segmentos de ruta (`proyectos`, `tecnico`, `mi-historia`, `<slug>`) son los mismos en ambos
idiomas; solo cambia el prefijo `/en`.

## Transformaciones garantizadas

| Acción | Desde | Hacia |
|---|---|---|
| Selector ES → EN | `X` | `/en` + `X` |
| Selector EN → ES | `/en` + `X` | `X` |
| Versión general → técnico | `…/proyectos/<slug>/` | `…/proyectos/<slug>/tecnico/` |
| Versión técnico → general | `…/proyectos/<slug>/tecnico/` | `…/proyectos/<slug>/` |

El fragmento (`#…`) se conserva al cambiar de idioma.

## Anclas

| Ancla | Destino | Origen |
|---|---|---|
| `#contacto` | Pie de contacto (todas las páginas) | Menú "Contacto", botón "Contacto" del hero |
| `#resultados` | `02 · RESULTADOS` (técnico) | "ver ↓" de la fila RESULTADO |
| `#arriba` | Inicio de la página | "volver arriba ↑" |
| `#contenido` | `<main>` | Enlace "Saltar al contenido" (visible al recibir foco) |

## Metadatos por página

- `<html lang="es">` o `lang="en"`.
- `<link rel="alternate" hreflang="es|en|x-default">` hacia la página equivalente.
- `<link rel="canonical">` absoluto.
- `<title>` y `<meta name="description">` desde el contenido (nombre e intro del proyecto, o
  textos del sitio).

## Revisión 2 (2026-12-06)

- **Sin rutas nuevas.** El formulario envía a un dominio externo (el del servicio elegido); no
  hay página de "gracias" propia.
- **Anclas y barra fija**: todo destino de ancla (`#contacto`, `#recientes-titulo`,
  `#resultados`, `#capitulos-titulo` y los que se agreguen) queda bajo la barra gracias a
  `scroll-padding-top` en `html`; no hace falta marcar cada destino.
- **Ancla nueva**: `/mi-historia/#capitulo-NN` (y `/en/mi-historia/#capitulo-NN`) abre la videoteca
  en ese capítulo, si la maqueta de Mi historia confirma la lista de capítulos.
- **Héroe**: ya no enlaza a `#contacto`; el menú sí.
- **Metadatos**: dos `<meta name="theme-color">` con `media="(prefers-color-scheme: …)"`
  (`#F1E8D8` y `#211A16`); el script de modo los ajusta a la elección guardada.
