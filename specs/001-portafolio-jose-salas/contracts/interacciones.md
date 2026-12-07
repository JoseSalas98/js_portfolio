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

---

## Revisión 2 (2026-12-06)

Todos los scripts nuevos se inician en `astro:page-load` y se desmontan en `astro:before-swap`.
Ninguno funciona con movimiento reducido salvo el modo, la barra y el formulario, que no animan.

### Modo claro/oscuro (`<head>` en línea + `src/scripts/tema.ts`)

| Elemento | Contrato |
|---|---|
| `html[data-tema]` | `claro` \| `oscuro` \| ausente (sigue al sistema). Lo pone el script en línea antes de pintar y se copia al documento nuevo en `astro:before-swap`. |
| `[data-tema-toggle]` | `<button>` con `aria-pressed="true"` si el modo efectivo es oscuro, y `aria-label` con la acción ("Activar modo oscuro" / "Activar modo claro"). Puede haber varios (barra y menú móvil); se sincronizan. Se renderiza `hidden` y el script lo muestra. |
| `localStorage['tema']` | Se escribe solo al pulsar el botón. Si falla (modo privado, bloqueo), el cambio vale para la visita. |
| `.paleta-clara` | Contenedor que fija `color-scheme: light`: pie, cuerpo de `logros.txt` y contenido interior de pantallas. |

### Estado de desplazamiento (`src/scripts/desplazamiento.ts`)

| Elemento | Contrato |
|---|---|
| `#arriba` | Centinela observado (ya existe en `Base.astro`). |
| `html[data-desplazado]` | Presente cuando `#arriba` sale de pantalla. CSS: borde de la barra y aviso oculto. |

### Escritura de logros (`src/scripts/escritura.ts`)

| Elemento | Contrato |
|---|---|
| `[data-escribir]` | Contenedor del texto real; el script crea una copia `aria-hidden` encima y escribe sus líneas en orden. |
| `data-escribir-despues="consola"` | Espera el `animationend` de la consola (o 3,4 s). |
| `data-escritura` | `pendiente` → `escribiendo` → `terminada`. |

### Profundidad (`src/scripts/profundidad.ts`)

| Elemento | Contrato |
|---|---|
| `[data-profundidad]` | En la raíz de la vista. Sin él, el script no hace nada. Lo llevan solo `Inicio` y `ProyectoTecnico`. |
| `[data-capa]` | `fondo` (40 px máx.), `medio` (24 px), `texto` (8 px); la mitad por debajo de 768 px. Solo `transform`. |
| `[data-aparece]` | Visible por defecto. Con `html.profundidad`, los que están fuera de pantalla al cargar empiezan con `opacity: 0` y 16 px de desplazamiento y aparecen una vez al entrar. |

Para heredar el efecto, un componente nuevo solo agrega `data-capa` o `data-aparece`.

### Formulario (`src/scripts/formulario.ts`, rama `feature_012/formulario_contacto`)

| Elemento | Contrato |
|---|---|
| `form[data-formulario]` | `method="POST"`, `action` del servicio; funciona sin JS (envío nativo). |
| `data-estado` | `inactivo` \| `enviando` \| `enviado` \| `error`. |
| `[data-formulario-estado]` | `role="status"`; anuncia el estado en el idioma de la página. |
| Campo trampa | Fuera de pantalla, `tabindex="-1"`, `autocomplete="off"`, `aria-hidden="true"`. |
| Petición | `fetch` POST con `Accept: application/json`, 15 s máx. Respuesta 2xx → `enviado`; otro caso o red caída → `error` con el correo como alternativa. |

### Videoteca (cambios)

Sin botones anterior/siguiente ni contador. Además del clic y las flechas en los lomos, el hash
`#capitulo-NN` selecciona ese capítulo al cargar y al cambiar.

### Aviso y tarjetas "Próximamente" (sin JS propio)

El rebote del aviso es CSS bajo `prefers-reduced-motion: no-preference` y se oculta con
`html[data-desplazado]`. Las tarjetas vacías se renderizan en build; `filtros.ts` las oculta
mientras un filtro distinto de "todas" está activo.

