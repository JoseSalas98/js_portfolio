# Quickstart: validar el portafolio

Guía para correr el sitio y comprobar, de punta a punta, que cumple la especificación. Los
detalles de contenido, rutas e interacciones están en [contracts/](./contracts/) y
[data-model.md](./data-model.md).

## Requisitos

- Node **24 LTS** (Astro 7 exige `>= 22.23.4`). Con nvm: `nvm install 24 && nvm use`.
- npm 10 o superior.
- Para las pruebas: navegadores de Playwright (`npx playwright install --with-deps chromium`).

## Correr en local

```bash
npm ci
npm run dev            # http://localhost:4321/
npm run build          # genera dist/; falla si algún contenido no cumple el esquema
npm run preview        # sirve dist/ en http://localhost:4321/
```

## Validaciones

| # | Qué prueba | Comando | Resultado esperado |
|---|---|---|---|
| 1 | Tipos y esquemas | `npm run check` | 0 errores. |
| 2 | Contenido inválido rompe el build | Quitar `tecnico.limites[2]` del proyecto de ejemplo y `npm run build` | Falla indicando archivo y campo. Restaurar. |
| 3 | Escenarios de aceptación (ES y EN) | `npm test` | Todas las pruebas de Playwright en verde. |
| 4 | Reglas condicionales con 3 proyectos | `npm run test:prueba3` | Cuadrícula sin flechas en el inicio; índice sin filtros. |
| 5 | Reglas condicionales con 7 proyectos | `npm run test:prueba7` | Carrusel con "1–3 de 6"; índice con 7 tarjetas y filtros; proyecto sin herramienta sin `03 · ÚSALO`. |
| 6 | Accesibilidad | incluido en `npm test` (axe) | 0 violaciones WCAG A/AA en las 5 páginas, ES y EN. |
| 7 | Celular | incluido en `npm test` (proyecto `movil`, 375 × 812) | Sin scroll horizontal; textos ≥ 14 px; áreas táctiles ≥ 44 px. |
| 8 | Lighthouse escritorio | `npm run lighthouse` | Rendimiento ≥ 90 y accesibilidad ≥ 95 en cada página. |
| 9 | Sin anotaciones del mockup | `npm run build` (validación 7) y prueba `sin-relleno` | Ninguna coincidencia en `dist/`. |
| 10 | Comparación con mockups | `npm run capturas` | Capturas a 1440 px en `tests/capturas/`; revisarlas junto a `kit-portafolio/mockups/`. |

## Comprobaciones manuales rápidas

1. Abrir `/` sin tocar nada: en 10 s se leen nombre, rol, especialidad y un resultado (SC-001).
   No suena nada.
2. Pulsar "activar": suena la música; ir a Proyectos: sigue sonando y el indicador sigue en "sí".
   Pulsar "▶ Reproducir con sonido" en la TV: la música se pausa y el video arranca con
   subtítulos.
3. En un proyecto, alternar Resumen general ↔ técnico y ES ↔ EN: siempre el mismo proyecto.
4. En el técnico, pulsar "ver ↓": baja a `02 · RESULTADOS`.
5. En Mi historia: abre en el capítulo marcado; recorrer con Tab y flechas.
6. Activar "reducir movimiento" en el sistema y recargar: ninguna animación se mueve.

## Validaciones de la revisión 2 (2026-12-06)

| # | Qué prueba | Comando | Resultado esperado |
|---|---|---|---|
| 11 | Barra fija y anclas | `npm test` (`barra.spec`) | Barra visible a cualquier altura en 1440 y 375 px; ningún título de destino queda tapado. |
| 12 | Escritura de `logros.txt` | `npm test` (`logros.spec`) | Las líneas se escriben en orden después de la consola; con movimiento reducido y sin JS, texto completo al cargar. |
| 13 | Modo claro/oscuro | `npm test` (`tema.spec`) | Sigue al sistema en la primera visita; el botón cambia y la elección sobrevive a la recarga y a la navegación, sin destello. |
| 14 | Contraste en los dos modos | `npm test` (`accesibilidad.spec`) | 0 violaciones en 5 páginas × 2 idiomas × 2 modos. |
| 15 | Profundidad | `npm test` (`profundidad.spec`) | CLS ≤ 0,1 en inicio y técnico; sin efecto en las otras tres páginas; con movimiento reducido todo quieto y opaco. |
| 16 | "Próximamente" | `npm test`, `test:prueba3`, `test:prueba7` | 1 proyecto: 2 tarjetas vacías en el inicio y en el índice; 3: ninguna; 7: ninguna en el inicio (carrusel) y 2 en el índice. |
| 17 | Videoteca | `npm test` (`historia.spec`) | Sin botones ni descripción; alto de la columna de lomos = alto del video ± 2 px. |
| 18 | Lighthouse en oscuro | `npm run lighthouse` | Segunda pasada con modo oscuro: rendimiento ≥ 90 y accesibilidad ≥ 95. |
| 19 | Formulario (solo en `feature_012`) | `npm test` (`formulario.spec`) | Bloquea vacíos y emails no válidos; estados enviando/enviado/error; campo trampa no enfocable. |
| 20 | Comparación con maquetas | `npm run capturas` | Capturas a 1440 px en los dos modos, junto a las maquetas aprobadas y `referencia-modo-oscuro.png`. |

### Comprobaciones manuales de la revisión 2

1. Bajar por cualquier página: la barra sigue arriba y aparece su línea; el aviso del hero
   desaparece al empezar a bajar.
2. Pulsar el botón de luna/sol, recargar y cambiar de página: el modo se mantiene sin destello.
   En oscuro, la consola y `logros.txt` se ven en claro, el TV sigue oscuro y el pie no cambia.
3. Recorrer el inicio y un resumen técnico: las capas se mueven a distinta velocidad y los
   bloques aparecen al llegar; Mi historia, el índice y el resumen general no se mueven.
4. Con la cuenta del servicio creada (rama `feature_012`): poner el `id` en `sitio.yml`, enviar
   un mensaje real desde ES y otro desde EN, y comprobar que llegan en menos de 1 minuto.

## Publicar

1. Repositorio en GitHub llamado `JoseSalas98.github.io`; Settings › Pages › Source = **GitHub
   Actions**.
2. `git push origin main` → el workflow `Deploy` construye y publica en
   `https://josesalas98.github.io/`.
3. Si el build falla (p. ej. contenido inválido), no se publica nada y el error aparece en la
   pestaña Actions.
