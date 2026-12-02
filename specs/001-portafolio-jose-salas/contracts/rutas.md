# Contrato: rutas, anclas e idiomas

Base: `https://josesalas98.github.io` (sitio de usuario, sin prefijo). Todas las rutas terminan en
`/` (`trailingSlash: 'always'`).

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
