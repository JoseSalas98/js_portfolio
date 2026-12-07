# Validación final de la primera parte (T109)

**Fecha**: 2026-12-06 · **Rama**: `feature_017/deuda_pruebas_readme` (sobre `development` 3fde789) ·
**Node**: 24.22.3

Resultado de las validaciones 1–10 de [quickstart.md](./quickstart.md) sobre el sitio con el
proyecto publicado (`demand-driven-replenishment`), antes de empezar la revisión 2.

## Validaciones del quickstart

| # | Qué prueba | Comando | Resultado |
|---|---|---|---|
| 1 | Tipos y esquemas | `npm run check` | ✅ 0 errores, 0 avisos. |
| 2 | Contenido inválido rompe el build | `npm run test:contenido` (automatiza la prueba manual) | ✅ 6 casos inválidos fallan nombrando archivo y campo; el proyecto agregado se publica (7/7). |
| 3 | Escenarios de aceptación (ES y EN) | `npm test` | ✅ 89 pasan, 51 omitidas por etiqueta (`@prueba3`, `@prueba7`, `@capturas`). |
| 4 | Reglas condicionales con 3 proyectos | `npm run test:prueba3` | ✅ 3 pasan. |
| 5 | Reglas condicionales con 7 proyectos | `npm run test:prueba7` | ✅ 16 pasan (incluye `proyecto-condicionales` y `proyecto-formato`). |
| 6 | Accesibilidad (axe) | dentro de `npm test` | ✅ 0 violaciones WCAG A/AA en 5 páginas × 2 idiomas. |
| 7 | Celular 375 px | dentro de `npm test` (proyecto `movil`) | ✅ sin scroll horizontal; textos ≥ 14 px; áreas táctiles ≥ 44 px. |
| 8 | Lighthouse escritorio | `npm run lighthouse` | ✅ rendimiento ≥ 90 y accesibilidad ≥ 95 en las 10 páginas (3 corridas cada una). En WSL requiere `CHROME_PATH` (ver README). |
| 9 | Sin anotaciones del mockup | build (validación 7) + `sin-relleno.spec.ts` | ✅ sin coincidencias. |
| 10 | Comparación con mockups | `npm run capturas` | ✅ capturas a 1440 px y 375 px en `tests/capturas/` (no se versionan). |

Además: `npm run test:base` ✅ (2/2): todos los enlaces internos llevan `/js_portfolio/`.

## Criterios de aceptación del brief (§9) y puertas de calidad

| Criterio | Estado |
|---|---|
| Fidelidad a los mockups a 1440 px | ✅ aprobada por José página por página durante la implementación; capturas actuales en `tests/capturas/`. |
| Funciona a 375 px sin scroll horizontal | ✅ validación 7. |
| El selector de versión no pierde el proyecto | ✅ `proyecto.spec.ts` y `idiomas.spec.ts`. |
| Proyecto nuevo = un archivo de contenido + imágenes | ✅ `tests/contenido/agregar-proyecto.test.mjs`. |
| Reglas condicionales con 3 y 7 proyectos | ✅ validaciones 4 y 5. |
| Se publica con un push a `main` | ✅ `despliegue-pages.yml`, sitio en `https://josesalas98.github.io/js_portfolio/` (diferencia aprobada: sitio de proyecto, no de usuario). |
| Lighthouse ≥ 90 / ≥ 95 en escritorio | ✅ validación 8. |

## Pendiente de validación humana: SC-001

"Al menos 4 de 5 personas identifican nombre, rol y un logro de José tras ver el inicio durante
10 segundos sin interactuar." No se puede automatizar; la hace José con el sitio publicado.

**Guion propuesto**

1. Reunir 5 personas que no conozcan el sitio (idealmente 2 de selección de personal).
2. Abrir `https://josesalas98.github.io/js_portfolio/` en una pantalla de escritorio, sin
   desplazar ni pasar el cursor por nada, y mostrarla 10 segundos cronometrados.
3. Cerrar la pestaña y preguntar, sin dar pistas: "¿Cómo se llama?", "¿A qué se dedica?",
   "¿Qué logró?".
4. Cuenta como acierto si dice el nombre, un rol equivalente a "científico de datos" y al menos
   un logro concreto de los que se ven en la página.
5. Se cumple con 4 o más aciertos de 5. Anotar las respuestas literales: si algo se confunde
   repetidamente, es una pista de qué ajustar.

## Cambio de regla detectado al escribir las pruebas

La tarea T098 pedía que `tiene_herramienta: true` sin `video_uso` rompiera el build. Esa regla se
relajó a propósito en `944444f` ("con herramienta, el enlace y el video de uso pueden faltar
todavía: lo que falta no se muestra"). El caso inválido se ajustó a la regla vigente:
`tiene_herramienta: false` con `video_uso` rompe el build.
