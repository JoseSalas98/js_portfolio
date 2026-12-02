# Contrato: interacciones en el navegador

Cada interacción es mejora progresiva: sin JavaScript, el contenido se ve entero y los enlaces
funcionan. Los selectores `data-*` son el contrato entre el marcado y `src/scripts/`, y son los
que usan las pruebas.

## Sonido (`src/scripts/sonido.ts`)

| Elemento | Contrato |
|---|---|
| `<audio data-sonido-ambiente transition:persist preload="none" loop>` | Uno por sitio, en el layout. |
| `<button data-sonido-toggle aria-pressed="false">` | Texto "♪ Sonido: no · activar" / "♪ Sonido: sí · apagar" (ES) y equivalentes EN. |
| `sessionStorage['js:sonido']` | `{"activo": boolean, "t": number}`. Ausente = apagado. |

Reglas: nunca se llama `play()` sin un clic previo en la pestaña; al cargar una visita nueva el
estado es apagado; si `play()` falla, `aria-pressed` vuelve a `false` sin error visible; al
reproducirse cualquier `<video-ligero>` (TV, Mi historia o proyecto), se pausa la música (evento
`video-ligero:play`).

## Video ligero (`src/scripts/video-ligero.ts`)

| Elemento | Contrato |
|---|---|
| `<video-ligero data-id="<idYouTube>" data-idioma="es\|en" [data-tv]>` | Contiene la imagen del póster y un `<button>` con nombre accesible ("Reproducir: <título>"). |
| Al activar | Reemplaza el póster por `<iframe src="https://www.youtube-nocookie.com/embed/<id>?autoplay=1&cc_load_policy=1&cc_lang_pref=<idioma>&hl=<idioma>&rel=0" title="<título>" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen>` y emite `video-ligero:play`. |
| `<a data-video-capitulo data-inicio="<segundos>">` | Carga o reposiciona el video en ese segundo. |
| Sin JS | Un `<a href="https://www.youtube.com/watch?v=<id>">` dentro de `<noscript>`. |

## Carrusel (`src/scripts/carrusel.ts`)

| Elemento | Contrato |
|---|---|
| `<section data-carrusel>` | Solo existe si hay > 3 proyectos recientes. Si no, la lista lleva `data-cuadricula`. |
| `<ul data-carrusel-pista>` | `overflow-x: auto; scroll-snap-type: x mandatory`. Cada `<li>` con `scroll-snap-align: start`. |
| `<button data-carrusel-prev hidden>` / `<button data-carrusel-next hidden>` | `aria-controls` a la pista; desactivados en los extremos. Se renderizan con `hidden` y el script los muestra; ocultos también en < 768 px. |
| `<p data-carrusel-contador aria-live="polite" hidden>` | Texto "1–3 de N"; lo muestra el script. |

## Filtros del índice (`src/scripts/filtros.ts`)

| Elemento | Contrato |
|---|---|
| `<div data-filtros>` | Solo existe si hay ≥ 6 proyectos. |
| `<button data-filtro="<categoria>\|todas" aria-pressed>` | Uno pulsado a la vez. |
| `<select data-orden>` | Opciones `recientes` (por defecto) y `antiguos`. |
| `<li data-tarjeta data-categoria data-fecha>` | Tarjetas filtrables. |
| `<p data-filtros-estado aria-live="polite">` | "N proyectos". |

## Videoteca (`src/scripts/videoteca.ts`)

| Elemento | Contrato |
|---|---|
| `<div role="tablist" data-videoteca aria-orientation="vertical">` | Lomos; en < 768 px, lista vertical compacta encima del reproductor (sin desplazamiento lateral). |
| `<button role="tab" data-capitulo="<n>" aria-selected aria-controls>` | Lomo; el inicial sale con `aria-selected="true"` desde el build. |
| `<section role="tabpanel" data-panel="<n>">` | Un panel por capítulo; los no seleccionados con `hidden` solo si hay JS. |
| `<button data-capitulo-prev>` / `<button data-capitulo-next>` | Desactivados en el primero y el último. |
| `<p data-capitulo-contador>` | "03 / 05". |
| Teclado | ← ↑ / → ↓ mueven entre lomos, Inicio/Fin al primero/último. |
| Cambio de capítulo | Por lomo, teclado o anterior/siguiente: el panel que se oculta llama `detener()` en su `<video-ligero>` (quita el iframe y vuelve el póster), así no sigue sonando. |

## Hora local (retirada)

Retirada el 2026-11-28 (`hotfix_001/quitar_reloj`): la consola del inicio y el pie de contacto
ya no muestran ciudad ni hora, así que se eliminó `src/scripts/hora-local.ts`.

## Menú móvil

`<button popovertarget="menu-movil">Inicio</button>` + `<nav id="menu-movil" popover>`; sin JS
propio. En ≥ 768 px el botón se oculta y el menú se muestra en línea.

## Animaciones (sin JS)

Escritura de la consola, cursor, aviones de papel y estelas: solo dentro de
`@media (prefers-reduced-motion: no-preference)`. Con movimiento reducido se muestra el estado
final, sin movimiento.
