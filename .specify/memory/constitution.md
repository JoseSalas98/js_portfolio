# Constitución del Portafolio Web de José Salas

## Core Principles

### I. Fidelidad al diseño aprobado (NO NEGOCIABLE)

- Los 5 mockups de `kit-portafolio/mockups/` son la referencia visual obligatoria. Cada página
  MUST reproducir su disposición, proporciones, jerarquía y estilo en escritorio (1440 px).
- Cuando la revisión 2 (`mejoras-revision-frontend.md`) cambia la disposición de una página, la
  maqueta que José apruebe MUST reemplazar al mockup como referencia de esa página. Ninguna
  disposición nueva MUST construirse sin esa maqueta aprobada.
- Los valores exactos (colores, tamaños, espaciados, bordes) MUST tomarse de
  `kit-portafolio/referencia-html/`, que NO es código de producción y MUST NOT copiarse tal cual.
- La estética de escritorio de los 90 (ventanas Windows 95 con bisel y barra de título, consola,
  TV de tubo, indicadores VHS) sobre la paleta otoñal crema y óxido es la marca personal de José:
  MUST NOT "modernizarse" ni sustituirse por algo "más limpio".
- Colores, tipografías (Roboto, Inter, Anonymous Pro) y ancho de contenedor MUST definirse como
  variables CSS con los tokens de la sección 3 del brief, y todo el CSS MUST consumir esos tokens.
- El sitio MUST tener modo claro y oscuro. El claro es la paleta del brief. El oscuro MUST usar la
  misma familia de colores con los papeles cambiados (no la inversa), con los valores de FR-071 de
  la especificación y `referencia-modo-oscuro.png` como referencia visual. Ambos modos MUST
  definirse sobre los mismos nombres de token, de modo que ningún componente elija colores por
  modo.
- En modo oscuro, el interior de la consola `keep_calm.exe` y el de `logros.txt` MUST ir en claro;
  el interior de la TV y de los reproductores MUST seguir oscuro en los dos modos; y el pie MUST
  verse igual en los dos modos.
- MUST NOT usarse sombras difusas, degradados de fondo decorativos, emojis ni esquinas
  redondeadas, salvo el selector de versión, la TV, los nodos de la línea de tiempo y el botón
  circular de modo claro/oscuro. La separación de la barra fija MUST ser un borde o una sombra
  dura, sin difuminar.
- A 1440 px ninguna página MUST dejar huecos grandes (zona vacía de al menos un tercio del ancho
  del contenedor y 200 px de alto, sin contar los márgenes entre secciones): los elementos MUST
  ordenarse en ventanas y tarjetas que llenen el ancho, como en un tablero.
- Si el brief contradice el criterio de quien implementa, gana el brief. Si algo no está
  cubierto, MUST preguntarse antes de inventarlo.

**Razón:** la identidad visual es el producto; cualquier desviación diluye la marca personal. Los
cambios de la revisión 2 la refuerzan sin sustituirla, y la maqueta aprobada evita improvisar.

### II. Contenido desacoplado del código

- Todo texto de proyectos y capítulos MUST vivir en content collections de Astro
  (`src/content/proyectos/` y `src/content/capitulos/`) con esquema validado. Los componentes
  MUST NOT contener texto de proyectos escrito a mano.
- Agregar un proyecto nuevo MUST requerir solo crear un archivo de contenido y subir sus imágenes.
- Todos los textos MUST admitir una versión `en`; si falta, se muestra el español.
- Los textos entre corchetes y las anotaciones del mockup ("solo si el proyecto la tiene",
  "si aplica", "[MINIATURA DEL VIDEO]", etc.) MUST NOT llegar a producción, ni tampoco etiquetas
  de estado de proyecto ("pendiente", "en curso").
- Ningún cambio de diseño MUST inventar contenido: los textos salen de los existentes o se marcan
  para que José los escriba. Los textos de interfaz nuevos (botón de modo, formulario y sus
  estados, "Próximamente") MUST existir en ES y EN.

**Razón:** José mantendrá el sitio editando contenido, no código.

### III. Claridad antes que efecto

- Un reclutador MUST poder entender en 10 segundos quién es José, qué hace y qué logró, sin ver
  un video ni pasar el cursor por nada.
- Ninguna información esencial MUST depender exclusivamente de hover, animación o reproducción
  de medios. El texto que se anima (consola, `logros.txt`) MUST estar completo en el HTML desde el
  inicio; la animación es solo visual.
- MUST NOT agregarse secciones, páginas ni efectos fuera del brief y de la revisión 2 (blog,
  testimonios, partículas, cursores personalizados, etc.). La revisión 2 autoriza: barra fija,
  escritura de `logros.txt`, aviso de desplazamiento con rebote, tarjetas "Próximamente", modo
  claro/oscuro, parallax con aparición al hacer scroll y formulario de contacto.

**Razón:** el portafolio existe para comunicar resultados; los efectos solo acompañan.

### IV. Sonido y movimiento bajo control de la persona

- El sonido MUST estar apagado al cargar. La música ambiente y el audio de la TV solo empiezan
  si la persona pulsa "activar" o "▶ Reproducir con sonido". El estado se conserva durante la
  visita.
- Toda animación (aviones de papel, escritura de la consola y de `logros.txt`, cursor, rebote del
  aviso, parallax, aparición al hacer scroll, transiciones) MUST ser sutil y desactivarse con
  `prefers-reduced-motion`, dejando el contenido estático, completo y visible desde el inicio.
- El parallax y la aparición al hacer scroll MUST limitarse al inicio y al resumen técnico de cada
  proyecto. El texto MUST moverse menos que las demás capas, para leerse sin esfuerzo.
- Ninguna animación MUST provocar saltos de diseño (CLS) ni perder fluidez en el celular, y sin
  JavaScript ningún elemento MUST quedar oculto o transparente.
- MUST NOT usarse autoplay de audio, scroll infinito ni scroll horizontal secuestrado; el parallax
  MUST NOT secuestrar el desplazamiento.

**Razón:** experiencia audiovisual sí, impuesta nunca.

### V. Accesibilidad AA

- HTML semántico y navegación completa por teclado en todas las interacciones (sonido, modo
  claro/oscuro, selector de idioma y de versión, carrusel, filtros, videoteca, menú móvil,
  formulario de contacto).
- Toda figura e imagen informativa MUST tener texto alternativo (definido en el contenido).
- El contraste MUST cumplir WCAG AA en el modo claro y en el oscuro.
- El formulario MUST tener etiquetas visibles, errores por campo y estados (enviando, enviado,
  error) anunciados a lectores de pantalla. Los elementos decorativos ("Próximamente", campo
  trampa) MUST quedar fuera del orden del teclado.
- En pantallas menores de 768 px ningún texto MUST medir menos de 14 px y las áreas táctiles
  MUST medir al menos 44 px.
- Lighthouse de accesibilidad en escritorio MUST ser ≥ 95 en los dos modos.

**Razón:** reclutadores y visitantes usan dispositivos y capacidades diversas.

### VI. Sitio estático, ligero y rápido

- El sitio MUST generarse como estático con Astro. CSS propio con variables; MUST NOT usarse
  Tailwind, Bootstrap ni librerías de componentes.
- JavaScript MUST limitarse a las interacciones: sonido, selector de versión, carrusel, filtros,
  videoteca, menú móvil, escritura de la consola y de `logros.txt`, hora local del pie, modo
  claro/oscuro, línea de la barra fija, aviso de desplazamiento, parallax con aparición y
  formulario de contacto. Sin frameworks de UI ni librerías de animación.
- El modo elegido MUST aplicarse antes del primer pintado, con un script mínimo en la cabecera,
  sin parpadeo del otro modo.
- El parallax y la aparición MUST implementarse una sola vez como comportamiento común (un script
  y atributos o clases reutilizables): un componente nuevo los hereda con solo marcarse.
- El formulario MUST enviar mediante un servicio externo gratuito (Formspree o Web3Forms, que José
  elige); MUST NOT agregarse un servidor propio. El correo MUST seguir visible como alternativa.
- Los videos MUST incrustarse desde YouTube con carga ligera (miniatura primero, reproductor
  solo al hacer clic). MUST NOT subirse videos ni archivos pesados al repositorio.
- Imágenes en WebP o PNG optimizado, de máximo 1600 px de ancho, con `loading="lazy"`.
  Fuentes de Google Fonts con `display=swap`.
- Lighthouse de rendimiento en escritorio MUST ser ≥ 90, también en las páginas con parallax.

**Razón:** un portafolio lento o pesado pierde al visitante antes de que lea nada.

### VII. Reglas condicionales explícitas

- Flechas y contador del carrusel de inicio solo con más de 3 proyectos; con 3 o menos, cuadrícula
  fija de 3 columnas.
- Tarjetas "Próximamente" / "Coming soon" solo en los espacios libres de una fila en escritorio:
  en el inicio con 3 o menos proyectos y en la última fila incompleta del índice. Solo ese texto,
  borde punteado, sin nombres de proyectos ni enlaces; nunca en el carrusel ni en el celular.
- Filtros por categoría y orden del índice solo con 6 o más proyectos.
- "Abrir herramienta" y `03 · ÚSALO` solo si `tiene_herramienta` es verdadero.
- Mi historia MUST abrir en el capítulo marcado con `abre_por_defecto`.
- Estas reglas MUST derivarse de los datos del contenido, nunca de banderas manuales, y MUST
  verificarse con 3 y con 7 proyectos de ejemplo.

**Razón:** el sitio debe verse bien tanto con poco como con mucho contenido sin tocar código.

## Restricciones técnicas y de despliegue

- **Stack:** Astro con content collections; CSS propio con los tokens del brief (claro y oscuro);
  JavaScript vanilla mínimo.
- **Rutas:** `/`, `/proyectos/`, `/proyectos/<slug>/`, `/proyectos/<slug>/tecnico/`,
  `/mi-historia/`. Inglés bajo `/en/...` con las mismas rutas.
- **Idiomas:** español por defecto. El selector ES | EN MUST conservar la página actual. El
  selector de versión (Resumen general | Resumen técnico) MUST conservar el proyecto.
- **Barra superior:** fija arriba al hacer scroll, con fondo opaco; incluye el botón de modo
  claro/oscuro. Todo destino de ancla MUST quedar visible bajo la barra.
- **Anclas:** "Contacto" del menú baja al pie de contacto (el hero no tiene enlace "Contacto");
  "ver ↓" baja a `02 · RESULTADOS`.
- **Modos:** en la primera visita se sigue la preferencia del sistema; la elección de la persona
  se guarda en el navegador y prevalece en las visitas siguientes.
- **Videoteca:** el reproductor muestra solo el video y un título pequeño; los lomos son la única
  navegación y, en escritorio, la columna de cintas mide lo mismo que el video (16:9).
- **Móvil (< 768 px):** todo lo de dos columnas pasa a una; la videoteca muestra los lomos en
  fila horizontal desplazable sobre el reproductor; las tarjetas forman un carrusel con
  `scroll-snap` y una tarjeta y media visible. A 375 px MUST NOT haber scroll horizontal de la
  página.
- **Despliegue:** GitHub Actions a GitHub Pages; un push a `main` publica el sitio. El
  `README.md` MUST documentar cómo correr el sitio en local y cómo publicar.
- **Contenido de ejemplo:** un proyecto y cinco capítulos con textos de relleno, claramente
  reemplazables por José.

## Flujo de trabajo y control de calidad

1. Antes de escribir código se lee el brief completo, los 5 mockups y, para los cambios de la
   revisión 2, `mejoras-revision-frontend.md` y `referencia-modo-oscuro.png`.
2. Se propone la estructura de carpetas y componentes y se MUST esperar aprobación explícita.
   Antes de cambiar la disposición de una página, se MUST proponer su maqueta y esperar la
   aprobación de José.
3. Orden de construcción: tokens y componentes base (ventana, bisel, botón, tarjeta) → inicio →
   proyecto (general y técnico) → índice → Mi historia → versión móvil → inglés → despliegue.
4. Al terminar cada página se MUST mostrar una captura junto a su mockup o maqueta aprobada para
   compararlas, en los dos modos.
5. **Puertas de calidad** (criterios de aceptación del brief, sección 9, y de la revisión 2):
   fidelidad a 1440 px, sin huecos grandes, funcionamiento a 375 px sin scroll horizontal,
   selector de versión sin perder el proyecto, proyecto nuevo = solo un archivo de contenido +
   imágenes, reglas condicionales probadas con 3 y 7 proyectos, contraste AA en los dos modos,
   movimiento reducido estático y completo, sin CLS, publicación con push a `main`, Lighthouse
   rendimiento ≥ 90 y accesibilidad ≥ 95 en escritorio. Una entrega no se considera terminada si
   falla alguna.

## Governance

- Esta constitución, `kit-portafolio/BRIEF.md` y `mejoras-revision-frontend.md` (revisión 2)
  prevalecen sobre cualquier otra práctica o preferencia. En los puntos que cubre, la revisión 2
  prevalece sobre el brief. Ante otro conflicto entre fuentes, gana el brief y la constitución
  MUST enmendarse.
- Toda especificación, plan y lista de tareas MUST verificar el cumplimiento de estos principios;
  cualquier excepción MUST justificarse por escrito y contar con aprobación de José.
- **Enmiendas:** se proponen por escrito, las aprueba José y se registran en el Sync Impact
  Report con la fecha de enmienda actualizada.
- **Versionado semántico:** MAJOR para eliminar o redefinir principios de forma incompatible;
  MINOR para añadir principios o secciones o ampliar materialmente una guía; PATCH para
  aclaraciones y redacción.
- **Revisión de cumplimiento:** al cierre de cada página del flujo de trabajo y antes de cada
  publicación se revisan las puertas de calidad.

**Version**: 1.1.0 | **Ratified**: 2026-11-27 | **Last Amended**: 2026-12-06
