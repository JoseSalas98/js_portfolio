<!--
Sync Impact Report
- Version change: (plantilla sin completar) → 1.0.0
- Principios definidos (primera ratificación):
  - I. Fidelidad al diseño aprobado (NO NEGOCIABLE)
  - II. Contenido desacoplado del código
  - III. Claridad antes que efecto
  - IV. Sonido y movimiento bajo control de la persona
  - V. Accesibilidad AA
  - VI. Sitio estático, ligero y rápido
  - VII. Reglas condicionales explícitas
- Secciones añadidas: "Restricciones técnicas y de despliegue", "Flujo de trabajo y control de calidad"
- Secciones eliminadas: ninguna
- Plantillas dependientes: no se modifican en este comando (leen la constitución en tiempo de ejecución)
- TODOs diferidos: ninguno
- Fuente: kit-portafolio/BRIEF.md y kit-portafolio/mockups/
-->

# Constitución del Portafolio Web de José Salas

## Core Principles

### I. Fidelidad al diseño aprobado (NO NEGOCIABLE)

- Los 5 mockups de `kit-portafolio/mockups/` son la referencia visual obligatoria. Cada página
  MUST reproducir su disposición, proporciones, jerarquía y estilo en escritorio (1440 px).
- Los valores exactos (colores, tamaños, espaciados, bordes) MUST tomarse de
  `kit-portafolio/referencia-html/`, que NO es código de producción y MUST NOT copiarse tal cual.
- La estética de escritorio de los 90 (ventanas Windows 95 con bisel y barra de título, consola,
  TV de tubo, indicadores VHS) sobre la paleta otoñal crema y óxido es la marca personal de José:
  MUST NOT "modernizarse" ni sustituirse por algo "más limpio".
- Colores, tipografías (Roboto, Inter, Anonymous Pro) y ancho de contenedor MUST definirse como
  variables CSS con los tokens de la sección 3 del brief, y todo el CSS MUST consumir esos tokens.
- MUST NOT usarse sombras difusas, degradados de fondo decorativos, emojis ni esquinas
  redondeadas, salvo el selector de versión, la TV y los nodos de la línea de tiempo.
- Si el brief contradice el criterio de quien implementa, gana el brief. Si algo no está
  cubierto, MUST preguntarse antes de inventarlo.

**Razón:** la identidad visual es el producto; cualquier desviación diluye la marca personal.

### II. Contenido desacoplado del código

- Todo texto de proyectos y capítulos MUST vivir en content collections de Astro
  (`src/content/proyectos/` y `src/content/capitulos/`) con esquema validado. Los componentes
  MUST NOT contener texto de proyectos escrito a mano.
- Agregar un proyecto nuevo MUST requerir solo crear un archivo de contenido y subir sus imágenes.
- Todos los textos MUST admitir una versión `en`; si falta, se muestra el español.
- Los textos entre corchetes y las anotaciones del mockup ("solo si el proyecto la tiene",
  "si aplica", "[MINIATURA DEL VIDEO]", etc.) MUST NOT llegar a producción, ni tampoco etiquetas
  de estado de proyecto ("pendiente", "en curso").

**Razón:** José mantendrá el sitio editando contenido, no código.

### III. Claridad antes que efecto

- Un reclutador MUST poder entender en 10 segundos quién es José, qué hace y qué logró, sin ver
  un video ni pasar el cursor por nada.
- Ninguna información esencial MUST depender exclusivamente de hover, animación o reproducción
  de medios.
- MUST NOT agregarse secciones, páginas ni efectos fuera del brief (blog, testimonios,
  partículas, cursores personalizados, etc.).

**Razón:** el portafolio existe para comunicar resultados; los efectos solo acompañan.

### IV. Sonido y movimiento bajo control de la persona

- El sonido MUST estar apagado al cargar. La música ambiente y el audio de la TV solo empiezan
  si la persona pulsa "activar" o "▶ Reproducir con sonido". El estado se conserva durante la
  visita.
- Toda animación (aviones de papel, escritura de la consola, cursor, transiciones) MUST ser
  sutil y desactivarse con `prefers-reduced-motion`.
- MUST NOT usarse autoplay de audio, scroll infinito ni scroll horizontal secuestrado.

**Razón:** experiencia audiovisual sí, impuesta nunca.

### V. Accesibilidad AA

- HTML semántico y navegación completa por teclado en todas las interacciones (sonido, selector
  de idioma y de versión, carrusel, filtros, videoteca, menú móvil).
- Toda figura e imagen informativa MUST tener texto alternativo (definido en el contenido).
- El contraste MUST cumplir WCAG AA.
- En pantallas menores de 768 px ningún texto MUST medir menos de 14 px y las áreas táctiles
  MUST medir al menos 44 px.
- Lighthouse de accesibilidad en escritorio MUST ser ≥ 95.

**Razón:** reclutadores y visitantes usan dispositivos y capacidades diversas.

### VI. Sitio estático, ligero y rápido

- El sitio MUST generarse como estático con Astro. CSS propio con variables; MUST NOT usarse
  Tailwind, Bootstrap ni librerías de componentes.
- JavaScript MUST limitarse a las interacciones: sonido, selector de versión, carrusel, filtros,
  videoteca (y el menú móvil, la escritura de consola y la hora local del pie). Sin frameworks
  de UI.
- Los videos MUST incrustarse desde YouTube con carga ligera (miniatura primero, reproductor
  solo al hacer clic). MUST NOT subirse videos ni archivos pesados al repositorio.
- Imágenes en WebP o PNG optimizado, de máximo 1600 px de ancho, con `loading="lazy"`.
  Fuentes de Google Fonts con `display=swap`.
- Lighthouse de rendimiento en escritorio MUST ser ≥ 90.

**Razón:** un portafolio lento o pesado pierde al visitante antes de que lea nada.

### VII. Reglas condicionales explícitas

- Flechas y contador del carrusel de inicio solo con más de 3 proyectos; con 3 o menos, cuadrícula
  fija de 3 columnas.
- Filtros por categoría y orden del índice solo con 6 o más proyectos.
- "Abrir herramienta" y `03 · ÚSALO` solo si `tiene_herramienta` es verdadero.
- Mi historia MUST abrir en el capítulo marcado con `abre_por_defecto`.
- Estas reglas MUST derivarse de los datos del contenido, nunca de banderas manuales, y MUST
  verificarse con 3 y con 7 proyectos de ejemplo.

**Razón:** el sitio debe verse bien tanto con poco como con mucho contenido sin tocar código.

## Restricciones técnicas y de despliegue

- **Stack:** Astro con content collections; CSS propio con los tokens del brief; JavaScript
  vanilla mínimo.
- **Rutas:** `/`, `/proyectos/`, `/proyectos/<slug>/`, `/proyectos/<slug>/tecnico/`,
  `/mi-historia/`. Inglés bajo `/en/...` con las mismas rutas.
- **Idiomas:** español por defecto. El selector ES | EN MUST conservar la página actual. El
  selector de versión (Resumen general | Resumen técnico) MUST conservar el proyecto.
- **Anclas:** "Contacto" (menú y botón) baja al pie de contacto; "ver ↓" baja a
  `02 · RESULTADOS`.
- **Móvil (< 768 px):** todo lo de dos columnas pasa a una; la videoteca muestra los lomos en
  fila horizontal desplazable sobre el reproductor; las tarjetas forman un carrusel con
  `scroll-snap` y una tarjeta y media visible. A 375 px MUST NOT haber scroll horizontal de la
  página.
- **Despliegue:** GitHub Actions a GitHub Pages; un push a `main` publica el sitio. El
  `README.md` MUST documentar cómo correr el sitio en local y cómo publicar.
- **Contenido de ejemplo:** un proyecto y cinco capítulos con textos de relleno, claramente
  reemplazables por José.

## Flujo de trabajo y control de calidad

1. Antes de escribir código se lee el brief completo y los 5 mockups.
2. Se propone la estructura de carpetas y componentes y se MUST esperar aprobación explícita.
3. Orden de construcción: tokens y componentes base (ventana, bisel, botón, tarjeta) → inicio →
   proyecto (general y técnico) → índice → Mi historia → versión móvil → inglés → despliegue.
4. Al terminar cada página se MUST mostrar una captura junto a su mockup para compararlas.
5. **Puertas de calidad** (criterios de aceptación del brief, sección 9): fidelidad a 1440 px,
   funcionamiento a 375 px sin scroll horizontal, selector de versión sin perder el proyecto,
   proyecto nuevo = solo un archivo de contenido + imágenes, reglas condicionales probadas con 3
   y 7 proyectos, publicación con push a `main`, Lighthouse rendimiento ≥ 90 y
   accesibilidad ≥ 95 en escritorio. Una entrega no se considera terminada si falla alguna.

## Governance

- Esta constitución y `kit-portafolio/BRIEF.md` prevalecen sobre cualquier otra práctica o
  preferencia. Ante conflicto entre ambos, gana el brief y la constitución MUST enmendarse.
- Toda especificación, plan y lista de tareas MUST verificar el cumplimiento de estos principios;
  cualquier excepción MUST justificarse por escrito y contar con aprobación de José.
- **Enmiendas:** se proponen por escrito, las aprueba José y se registran en el Sync Impact
  Report con la fecha de enmienda actualizada.
- **Versionado semántico:** MAJOR para eliminar o redefinir principios de forma incompatible;
  MINOR para añadir principios o secciones o ampliar materialmente una guía; PATCH para
  aclaraciones y redacción.
- **Revisión de cumplimiento:** al cierre de cada página del flujo de trabajo y antes de cada
  publicación se revisan las puertas de calidad.

**Version**: 1.0.0 | **Ratified**: 2026-11-27 | **Last Amended**: 2026-11-27
