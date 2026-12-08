# Portafolio de José Salas

Sitio estático y bilingüe (español por defecto, inglés bajo `/en/`) con la estética de escritorio
de los 90: inicio, índice de proyectos, resumen general y técnico de cada proyecto, y Mi
historia. Hecho con Astro, CSS propio y TypeScript sin frameworks de UI.

Publicado en **https://josesalas98.github.io/js_portfolio/**.

La especificación, el plan y las tareas están en `specs/001-portafolio-jose-salas/`; las reglas del
proyecto, en `.specify/memory/constitution.md`.

## Requisitos

- Node **24** (Astro exige `>= 22.23.4`). Con nvm: `nvm install 24 && nvm use` (lee `.nvmrc`).
- npm 10 o superior.
- Para las pruebas: `npx playwright install --with-deps chromium`.

## Probar la página en local

**Resumen rápido** (en cada terminal nueva, dentro de la carpeta del proyecto):

```bash
source ~/.nvm/nvm.sh   # sin esto la terminal usa Node 18 y Astro no arranca
nvm use                # Node 24
npm run dev:wsl        # dejar esta terminal abierta
```

Abrir **http://localhost:4321/** en el navegador de Windows; si rechaza la conexión, la dirección
`Network:` que muestra la terminal. Para apagar el servidor, Ctrl + C.

Hay dos formas de levantar el sitio. Las dos se dejan corriendo en una terminal; para apagarlas,
**Ctrl + C** en esa terminal.

### 1. Preparar (solo la primera vez, o cuando cambie `package.json`)

```bash
cd js_portfolio
source ~/.nvm/nvm.sh   # carga nvm: la terminal (zsh) no lo carga sola
nvm use                # cambia a Node 24 (lee .nvmrc); la terminal arranca con Node 18
npm ci                 # instala las dependencias exactas de package-lock.json
```

Las dos primeras líneas hay que repetirlas **en cada terminal nueva**: con Node 18 el servidor no
arranca. Para confirmar la versión, `node -v` debe decir `v24…`. Para no repetirlas, agregar al
final de `~/.zshrc`:

```bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
```

y abrir una terminal nueva (`nvm use` sigue haciendo falta dentro de la carpeta).

### 2a. Modo desarrollo: para editar y ver los cambios al instante

```bash
npm run dev
```

Abrir **http://localhost:4321/** en el navegador (en WSL sirve el navegador de Windows). Cada vez
que se guarda un archivo de `src/` la página se recarga sola. La versión en inglés está en
**http://localhost:4321/en/**.

### 2b. Modo vista previa: el sitio tal como se va a publicar

```bash
npm run build      # genera dist/; falla si algún contenido no cumple el esquema
npm run preview    # sirve dist/ en http://localhost:4321/
```

Aquí no hay recarga en vivo: tras cambiar algo hay que repetir los dos comandos. Para verlo
exactamente como en GitHub Pages, con la subcarpeta `/js_portfolio/`:

```bash
npm run build:pages
npm run preview    # abrir http://localhost:4321/js_portfolio/
```

### Qué revisar en el navegador

- **Profundidad**: en todas las páginas, al bajar, los aviones, las ventanas, las figuras y los
  textos se mueven a distinta velocidad y lo de abajo aparece al llegar. Para ver la
  página quieta, activar "reducir movimiento" en el sistema.
- **Modo claro y oscuro**: el botón redondo de luna o sol, a la derecha de ES | EN (en celular,
  dentro del menú). Sin tocarlo, el sitio sigue el modo del sistema. La elección queda guardada;
  para volver a seguir al sistema, borrarla desde la consola del navegador (F12) con
  `localStorage.removeItem('tema')` y recargar.
- **Vista de celular**: F12 → icono de dispositivo (Ctrl + Shift + M) → ancho 375 px.
- **Desde el celular real** (misma red wifi): `npm run dev -- --host` y abrir en el celular la
  dirección `Network:` que muestra la terminal. En WSL puede que Windows no la deje pasar; en ese
  caso, revisar desde el computador con la vista de celular.

### Si algo falla

- **"localhost rechazó la conexión" (ERR_CONNECTION_REFUSED) en el navegador de Windows**: casi
  siempre es que el servidor no arrancó. Mirar la terminal: si dice "Node.js v18.19.1 is not
  supported by Astro!", ver el punto siguiente. Si la terminal se cerró, el servidor se apagó. Si
  está corriendo, Windows no está alcanzando el `localhost` de WSL. Usar `npm run dev:wsl` (escucha
  en todas las interfaces) y abrir la dirección `Network:` que muestra la terminal, por ejemplo
  `http://172.26.53.102:4321/` (la IP cambia al reiniciar WSL; `hostname -I` la muestra).
- **"Port 4321 is in use"**: ya hay un servidor abierto en otra terminal. Cerrarlo con Ctrl + C, o
  usar el que ya está corriendo. Astro también puede tomar el siguiente puerto libre (4322…): la
  dirección correcta es la que muestra la terminal.
- **"Node.js v18.19.1 is not supported by Astro!"** (o `nvm: command not found`): la terminal está
  con Node 18. Correr `source ~/.nvm/nvm.sh && nvm use` y volver a intentar. El proyecto usa
  Astro 7, que exige Node 22 o más desde el primer commit; si antes arrancaba sin este paso, era
  porque esa terminal ya tenía cargado nvm (por ejemplo, la terminal integrada de VS Code).
- **El sitio se ve viejo en la vista previa**: falta `npm run build` antes de `npm run preview`.

## Agregar un proyecto

Un proyecto es **un archivo y una carpeta de imágenes**; no se toca ningún componente.

1. Crear `src/content/proyectos/<slug>.yml` (el nombre del archivo es el `slug`, en
   minúsculas y con guiones). La forma de cada campo está en
   `specs/001-portafolio-jose-salas/contracts/contenido.md` y las reglas en `data-model.md`. El
   proyecto publicado, `demand-driven-replenishment.yml`, sirve de modelo.
2. Poner sus imágenes en `src/content/proyectos/<slug>/` (miniatura y figuras, WebP o PNG, de
   máximo 1600 px de ancho) y referenciarlas como `./<slug>/archivo.webp`.
3. `npm run build`. Si falta un campo o un valor no es válido, el build falla indicando el
   archivo y el campo.

El orden, el número `proyecto 0N`, el carrusel del inicio, los filtros del índice y la
navegación anterior/siguiente se calculan solos a partir de las fechas.

## Editar capítulos y datos del sitio

- **Capítulos de Mi historia**: un archivo por capítulo en `src/content/capitulos/`
  (`01-<slug>.yml` …), con sus fotos o pósters en `src/content/capitulos/img/`. El capítulo
  con `abre_por_defecto: true` es el que se ve al abrir la videoteca.
- **Datos del sitio** (`src/content/sitio/sitio.yml`): nombre, rol, especialidad, logros,
  correo, disponibilidad, redes, CV, video de la TV, perfil, principios y textos de cabecera.
- **Traducciones**: todo texto acepta `{ es: …, en: … }`. Si falta `en`, se muestra el español.
  Los textos fijos de la interfaz (botones, etiquetas) están en `src/i18n/ui.ts`.

## Profundidad al recorrer (parallax y aparición)

Va en todas las páginas y sobre todos los objetos: títulos, párrafos, elementos de lista,
ventanas, tarjetas, figuras, tablas, botones y casetes, dentro de `<main>` y del pie. Lo hace
`src/scripts/profundidad.ts`, que se apaga con movimiento reducido o sin JavaScript (todo queda
quieto y opaco).

- **Entrada**: al abrir la página, lo que se ve entra con un fundido y un pequeño ascenso,
  escalonado de arriba abajo (alrededor de 1 s en total).
- **Aparición**: lo que al cargar está fuera de pantalla aparece con un fundido al llegar.
- **Parallax**: al bajar, cada objeto se desplaza hasta 48 px (`fondo`, los aviones), 32 px
  (`medio`: ventanas, tarjetas, figuras, casetes) o 16 px (`texto`: títulos, párrafos, botones).
  En pantallas de menos de 768 px, la mitad. El recorrido se ajusta al largo de la página, así
  que en las cortas el movimiento también se nota.

Un componente nuevo lo hereda solo. Para cambiarle la capa, se le pone `data-capa="fondo"`,
`"medio"` o `"texto"` (en `Ventana`, la prop `capa`). Para que un bloque se mueva entero y no
pieza por pieza, se le pone `data-aparece` o `data-capa`. Para dejarlo quieto, se le pone
`data-sin-profundidad`, como el aviso "hay más por ver aquí abajo", que tiene su propia animación.

## Archivos estáticos

- **CV**: `public/descargas/cv-es.pdf` y `public/descargas/cv-en.pdf` (si falta el inglés, la
  versión en inglés entrega el español).
- **Música ambiente**: `public/audio/ambiente.mp3`, de menos de 1 MB. Si no existe, el control de
  sonido funciona sin sonar. Nunca suena sin que la persona lo active.
- **PDFs y transcripciones**: `public/descargas/`.
- **Videos**: no se suben al repositorio; van en YouTube y se cargan solo al pulsar la miniatura.

## Pruebas

| Comando | Qué comprueba |
|---|---|
| `npm run check` | Tipos y esquemas de contenido. |
| `npm test` | Construye y corre Playwright (ES y EN, escritorio 1440 px y móvil 375 px) con axe. |
| `npm run test:prueba3` / `test:prueba7` | Reglas condicionales con 3 y 7 proyectos de prueba (`tests/fixtures/proyectos/`). |
| `npm run test:contenido` | Contenido inválido rompe el build; un proyecto nuevo se publica con solo su archivo e imágenes. |
| `npm run test:base` | Construye para `/js_portfolio/` y verifica que ningún enlace interno pierda la subcarpeta. |
| `npm run lighthouse` | Lighthouse en escritorio: rendimiento ≥ 90 y accesibilidad ≥ 95 en las 10 páginas. |
| `npm run capturas` | Capturas a 1440 px en `tests/capturas/` para comparar con los mockups. |

En WSL, Lighthouse no logra abrir el Chrome de Windows: usar el Chromium de Playwright con
`CHROME_PATH=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome | tail -1) npm run lighthouse`.

El workflow `.github/workflows/pruebas.yml` corre todo lo anterior (menos las capturas) en cada
pull request y en cada push a `development`.

## Publicar

El sitio se publica en GitHub Pages como sitio de proyecto, bajo
`https://josesalas98.github.io/js_portfolio/`:

1. En el repositorio, Settings › Pages › Source = **GitHub Actions** (una sola vez).
2. Unir el trabajo a `main` y hacer `git push origin main` desde la terminal propia (la llave
   SSH tiene contraseña).
3. El workflow `.github/workflows/despliegue-pages.yml` construye con
   `BASE_PATH=/js_portfolio`, corre `npm run test:base` y publica. Si algo falla, no se publica
   nada y el error queda en la pestaña Actions.

## Flujo de ramas

`main` publica, `development` integra, y cada funcionalidad tiene su rama
`feature_NNN/nombre` (o `hotfix_NNN/nombre` para correcciones) que sale de `development` y se
une con `--no-ff`. Las ramas no se borran después del merge.
