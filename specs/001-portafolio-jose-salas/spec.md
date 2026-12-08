# Feature Specification: Portafolio web de José Salas

**Feature Branch**: `specify`

**Created**: 2026-11-27

**Status**: Approved (2026-11-28) · Revisión 2 en borrador (2026-12-06)

**Input**: User description: "Portafolio web de José Salas según el brief en kit-portafolio/BRIEF.md (leer el brief completo y los mockups de kit-portafolio/mockups/ como fuente de la especificación)"

**Input (revisión 2, 2026-12-06)**: "actualicemos la especificacion para solventar los siguientes
hallazgos @mejoras-revision-frontend.md"

> Fuente de verdad: `kit-portafolio/BRIEF.md` y los 5 mockups de `kit-portafolio/mockups/`.
> Esta especificación describe **qué** debe hacer el sitio y **por qué**; los valores visuales
> exactos se toman de `kit-portafolio/referencia-html/` y de la constitución del proyecto.
>
> **Revisión 2 (2026-12-06):** incorpora los hallazgos de la revisión de un colega frontend
> (`mejoras-revision-frontend.md`), que José aprobó punto por punto. Donde esa revisión cambia la
> disposición de una página, la maqueta que José apruebe pasa a ser la referencia de esa página en
> lugar del mockup original. Los requisitos nuevos o modificados llevan la marca *(rev. 2)*.

## Clarifications

### Session 2026-11-28

- Q: ¿En qué dirección de GitHub Pages se va a publicar el sitio? → A: Sitio de usuario en
  `https://<usuario>.github.io/` (repositorio `<usuario>.github.io`), con las rutas en la raíz.
- Q: ¿En qué orden se muestran los proyectos y cómo se numera `proyecto 0N` en las tarjetas?
  → A: Del más reciente al más antiguo; numeración fija por fecha, del más antiguo (01) al más
  reciente. Un proyecto nuevo recibe el siguiente número.
- Q: ¿El CV que se descarga desde el sitio es uno solo o hay una versión por idioma? → A: Un CV
  por idioma; si falta el inglés, se entrega el español.
- Q: ¿Cuántos proyectos debe mostrar el carrusel de "Proyectos recientes" en el inicio? → A: Los 6
  más recientes como máximo; el contador cuenta solo los mostrados y el resto se ve en el índice.
- Q: ¿Los proyectos de prueba para verificar con 3 y con 7 proyectos se publican en el sitio real?
  → A: No; existen aparte y solo se cargan al construir en modo de prueba. El sitio publicado
  muestra solo el proyecto de ejemplo.
- Q: ¿En el celular, el índice de proyectos también es un carrusel horizontal? → A: No; el
  carrusel deslizable es solo para el inicio y el índice apila las tarjetas en una columna vertical.
- Q: ¿El botón de sonido activo dice "♪ Sonido: sí · apagar"? → A: Sí.

### Session 2026-12-06 (revisión de un colega frontend)

Decisiones de José tomadas en `mejoras-revision-frontend.md`; no se reabren:

- La barra superior queda fija arriba al hacer scroll; por eso el hero pierde su enlace "Contacto".
- Las líneas de `logros.txt` se escriben solas, con el mismo efecto de la consola, al entrar en
  pantalla; no se agrega otra consola.
- Se busca un sitio sin huecos grandes, con elementos en tarjetas que llenen el ancho. Cada cambio
  de disposición se propone primero como maqueta y José la aprueba antes de construirlo.
- En la videoteca, el reproductor queda solo con el video y un título pequeño; las cintas son la
  única navegación.
- Se agregan modo claro/oscuro, parallax con aparición al hacer scroll (solo en el inicio y el
  resumen técnico) y un formulario de contacto mediante un servicio externo gratuito que José elige.
- El kit de componentes (UI kit) queda fuera de esta revisión (prioridad baja, fase 4).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Un reclutador entiende quién es José en 10 segundos (Priority: P1)

Un reclutador llega a la página de inicio. Sin pulsar nada, sin ver un video y sin pasar el
cursor por ningún elemento, lee el nombre y el rol ("José Salas · Científico de datos"), la línea
de especialidad y el lema escrito en la consola de la ventana `keep_calm.exe`. Ve también los
proyectos recientes, con el problema y el resultado de cada uno. Puede descargar el CV o bajar al
contacto con un clic.

**Why this priority**: es la razón de ser del portafolio. Sin esta página no hay producto.

**Independent Test**: abrir el inicio a 1440 px sin interactuar y comprobar que en 10 segundos se
identifican nombre, rol, especialidad, al menos un proyecto con su resultado y las vías para
descargar el CV y contactar.

**Acceptance Scenarios**:

1. **Given** que la persona abre el inicio, **When** termina la carga, **Then** ve la barra
   superior, el hero en dos columnas (ventana de consola a la izquierda, TV `KEEP·CALM·TV` a la
   derecha), el nombre, el rol, la especialidad, la ventana `logros.txt` / `track_record.txt`, la
   disponibilidad y los botones **Ver proyectos** (primario) y **Descargar CV**; el hero no tiene
   enlace "Contacto". *(rev. 2)*
2. **Given** que la página termina de cargar, **When** pasa el primer instante, **Then** la
   consola escribe letra por letra `> assert understood(problem)` y `# Keep calm and ask why.`,
   con "why" resaltado y un cursor parpadeante.
3. **Given** que la persona pulsa **Contacto** en el menú, **When** se ejecuta la acción,
   **Then** la página baja a la sección de contacto del pie sin cambiar de página. *(rev. 2)*
3a. **Given** cualquier página, en escritorio o en celular, **When** la persona baja por ella,
   **Then** la barra superior sigue visible arriba, con fondo opaco, y una línea de separación
   aparece solo después de empezar a bajar. *(rev. 2)*
3b. **Given** un enlace interno (Contacto, Ver proyectos, "ver ↓", etc.), **When** la persona lo
   pulsa, **Then** el título de destino queda visible justo debajo de la barra, sin quedar tapado.
   *(rev. 2)*
3c. **Given** que la ventana `logros.txt` entra en pantalla, **When** la consola ya terminó de
   escribir, **Then** las líneas de logros se escriben una por una, en orden, con el mismo efecto
   de la consola; el texto completo existe en la página desde el inicio para lectores de pantalla y
   buscadores, y la ventana no cambia de tamaño mientras se escribe. *(rev. 2)*
3d. **Given** el aviso "˅ hay más por ver aquí abajo ˅" / "˅ scroll for more ˅", **When** carga
   el inicio, **Then** el aviso se ve con más presencia que antes y un rebote suave; **When** la
   persona empieza a bajar, **Then** el aviso se oculta. *(rev. 2)*
4. **Given** que la persona pulsa **Descargar CV**, **When** se ejecuta la acción, **Then** se
   descarga o abre el CV en PDF.
5. **Given** que hay 3 o menos proyectos, **When** se ve "Proyectos recientes", **Then** aparece
   una cuadrícula fija de 3 columnas sin flechas ni contador, y los espacios que no ocupan los
   proyectos se llenan con tarjetas "Próximamente" / "Coming soon". *(rev. 2)*
6. **Given** que hay más de 3 proyectos, **When** se ve "Proyectos recientes", **Then** aparecen
   las flechas y el contador "1–3 de N", y la última tarjeta visible asoma cortada.
7. **Given** cualquier página, **When** la persona llega al pie, **Then** ve el llamado a la
   acción, el correo, el formulario de contacto, las columnas Redes · Descargas · Dónde estoy con
   la hora local actualizándose en vivo, y la barra con copyright, lema y "volver arriba ↑".
   *(rev. 2)*

---

### User Story 2 - Explorar un proyecto en dos niveles de profundidad (Priority: P1)

Desde una tarjeta, la persona abre el **Resumen general** de un proyecto, pensado para alguien
no técnico: el problema en video, el camino recorrido en etapas y, si existe, cómo usar la
herramienta. Con el selector de versión pasa al **Resumen técnico**, pensado para un perfil
técnico: el proceso con decisiones, datos clave y figuras, los resultados frente a la línea base
y los límites del análisis. En ambos casos conserva el mismo proyecto.

**Why this priority**: los proyectos son la prueba de lo que José logra; las dos versiones
atienden a los dos públicos que leen un portafolio de datos.

**Independent Test**: con el proyecto de ejemplo, abrir su resumen general, cambiar al técnico y
volver, verificando que cada versión muestra sus secciones y que el proyecto no cambia.

**Acceptance Scenarios**:

1. **Given** una tarjeta de proyecto, **When** la persona pulsa el play de la miniatura o
   **Resumen general**, **Then** llega a `/proyectos/<slug>/` sin que se reproduzca video en la
   tarjeta.
2. **Given** una tarjeta, **When** pulsa **Resumen técnico**, **Then** llega a
   `/proyectos/<slug>/tecnico/`.
3. **Given** el resumen general de un proyecto, **When** usa el selector de versión, **Then**
   llega al resumen técnico del mismo proyecto, y viceversa.
4. **Given** el resumen general, **When** carga la página, **Then** ve la cabecera (ruta,
   año · tipo, nombre, selector, introducción cotidiana, línea de resultado, ventana `ficha.txt`
   con rol, datos, stack y fecha, botón GitHub y nota de alcance), `01 · EL PROBLEMA` con el video
   y el enlace a la transcripción, y `02 · EL CAMINO` con la línea de tiempo vertical de etapas
   completas.
5. **Given** un proyecto con herramienta, **When** se ve el resumen general, **Then** aparecen el
   botón **Abrir herramienta** y la sección `03 · ÚSALO` con el video de recorrido y sus
   capítulos. **Given** un proyecto sin herramienta, **Then** no aparece ninguno de los dos.
6. **Given** el video de `01 · EL PROBLEMA`, **When** carga la página, **Then** se muestra solo la
   miniatura, y el reproductor (con subtítulos) se carga únicamente al pulsarla.
7. **Given** el resumen técnico, **When** carga la página, **Then** la ficha incluye la fila
   **RESULTADO** ("[métrica] vs. base · ver ↓") y el enlace "descargar presentación (.pdf)"; y al
   pulsar "ver ↓" la página baja a `02 · RESULTADOS`.
8. **Given** el resumen técnico, **When** se recorre `01 · EL PROCESO`, **Then** cada etapa
   muestra la decisión técnica, el dato clave con la etiqueta **✓ verificado** o **~ inferido**,
   la lectura de la figura y de 0 a 2 figuras, cada una en una ventana con nombre de archivo.
9. **Given** el resumen técnico, **When** se ve `02 · RESULTADOS`, **Then** la ventana
   `resultados.txt` muestra en tres columnas la métrica principal frente a la línea base con su
   evidencia, la gráfica o tabla comparativa y la decisión con su porqué; y `03 · LÍMITES` muestra
   tres tarjetas de "lo que este análisis no dice".
10. **Given** cualquiera de las dos versiones, **When** la persona llega al final, **Then** ve la
    navegación al proyecto anterior y al siguiente con sus miniaturas.

---

### User Story 3 - José publica y actualiza su contenido sin tocar código (Priority: P2)

José agrega un proyecto nuevo creando un único archivo de contenido y subiendo sus imágenes, o
edita un capítulo de su historia. Al subir los cambios a la rama principal, el sitio se publica
solo.

**Why this priority**: el portafolio solo sirve si se mantiene al día; si cada proyecto exige
tocar componentes, José dejará de actualizarlo.

**Independent Test**: agregar un segundo proyecto creando solo su archivo de contenido y sus
imágenes, publicar, y verificar que aparece en el inicio, en el índice y con sus dos páginas.

**Acceptance Scenarios**:

1. **Given** un archivo de contenido nuevo con los campos obligatorios, **When** se construye el
   sitio, **Then** el proyecto aparece en el inicio, en el índice y con sus páginas general y
   técnica, sin cambios en ningún otro archivo.
2. **Given** un archivo de contenido al que le falta un campo obligatorio o tiene un valor no
   válido (p. ej. una evidencia distinta de `verificado` o `inferido`), **When** se construye el
   sitio, **Then** la construcción falla con un mensaje que indica el archivo y el campo.
3. **Given** cambios en la rama principal, **When** se suben al repositorio, **Then** el sitio se
   publica automáticamente.
4. **Given** el `README.md`, **When** alguien lo sigue, **Then** puede correr el sitio en local y
   sabe cómo publicarlo.

---

### User Story 4 - Ver todos los proyectos (Priority: P2)

Desde "Ver todos →" o el menú **Proyectos**, la persona llega al índice y ve todas las tarjetas en
una cuadrícula de 3 columnas. Cuando hay muchos proyectos, puede filtrarlos por categoría y
ordenarlos.

**Why this priority**: necesario en cuanto haya más proyectos de los que caben en el inicio.

**Independent Test**: con 3 y con 7 proyectos de ejemplo, abrir `/proyectos/` y verificar la
cuadrícula y la presencia o ausencia de filtros.

**Acceptance Scenarios**:

1. **Given** el índice, **When** carga, **Then** muestra la ruta "← inicio / proyectos", el título,
   la línea de introducción y la cuadrícula con la misma tarjeta del inicio; la cabecera no deja un
   hueco grande a la derecha del título. *(rev. 2)*
1a. **Given** que el número de proyectos no completa la última fila de la cuadrícula, **When**
   carga el índice en escritorio, **Then** los espacios libres de esa fila muestran tarjetas
   "Próximamente" / "Coming soon". *(rev. 2)*
2. **Given** menos de 6 proyectos, **When** carga el índice, **Then** no se muestran filtros ni
   orden.
3. **Given** 6 o más proyectos, **When** carga el índice, **Then** aparecen los filtros por
   categoría y el orden ("Más recientes ▾"), y al usarlos la cuadrícula se actualiza sin recargar
   la página.

---

### User Story 5 - Conocer la historia de José en la videoteca (Priority: P3)

La persona abre **Mi historia**, ve el perfil resumido y recorre los capítulos de su vida
profesional como cintas VHS. La videoteca abre en el capítulo del paso de la aeronáutica a los
datos; desde ahí salta a cualquier capítulo pulsando su cinta. *(rev. 2)*

**Why this priority**: diferencia a José y explica su recorrido, pero un reclutador puede decidir
sin ella.

**Independent Test**: con los 5 capítulos de ejemplo, abrir `/mi-historia/` y verificar el
capítulo inicial, la selección por lomo y que la columna de cintas mide lo mismo que el video.

**Acceptance Scenarios**:

1. **Given** Mi historia, **When** carga, **Then** muestra la ruta, la etiqueta con el lema, el
   título, la introducción, la ventana `perfil.txt` (base, formación, foco, idiomas) con
   **Descargar CV** y **LinkedIn**, y la nota de contexto; en escritorio, el espacio bajo la
   introducción, a la izquierda de `perfil.txt`, no queda como hueco grande. *(rev. 2)*
2. **Given** la videoteca, **When** carga, **Then** el capítulo seleccionado es el marcado como
   "abre por defecto"; su lomo sobresale hacia la derecha con otro color y el reproductor
   `capitulo_NN.vhs` muestra solo su video (o foto) y un título pequeño, sin descripción, cita ni
   botones anterior/siguiente. *(rev. 2)*
2a. **Given** la videoteca en escritorio, **When** se ve, **Then** los lomos son más gruesos y la
   columna de cintas mide lo mismo de alto que el video en su tamaño normal (16:9); ningún control
   del reproductor queda cortado. *(rev. 2)*
3. **Given** un capítulo seleccionado, **When** la persona pulsa otro lomo (con el ratón, el dedo o
   el teclado), **Then** el reproductor muestra ese capítulo. *(rev. 2)*
4. **Given** la página, **When** se llega a `02 · LO QUE ME LLEVO`, **Then** se ven tres tarjetas
   de principios.

---

### User Story 6 - Experiencia audiovisual a elección de la persona (Priority: P3)

La persona decide si quiere sonido. Al llegar, todo está en silencio. Puede activar la música
ambiente desde la barra superior o reproducir la historia de la TV con sonido. Su elección se
mantiene mientras navega por el sitio.

**Why this priority**: refuerza la identidad, pero el sitio debe funcionar completo sin ella.

**Independent Test**: cargar cualquier página y verificar silencio; activar el sonido, navegar a
otra página y verificar que el estado se conserva.

**Acceptance Scenarios**:

1. **Given** la primera visita a cualquier página, **When** termina la carga, **Then** no suena
   nada y la barra muestra "♪ Sonido: no · activar".
2. **Given** el sonido apagado, **When** la persona pulsa "activar", **Then** empieza la música
   ambiente y el indicador cambia de estado; al pulsarlo de nuevo se apaga.
3. **Given** la TV del inicio, **When** la persona pulsa "▶ Reproducir con sonido", **Then** el
   video de la historia se carga y se reproduce con audio y subtítulos dentro de la TV; antes de
   eso la TV muestra la miniatura y una línea de subtítulo visible, sin cargar el reproductor.
4. **Given** que la música ambiente está sonando, **When** la persona reproduce la historia de la
   TV, **Then** la música ambiente se pausa para que no se superpongan.
5. **Given** que la persona activó el sonido, **When** navega a otra página en la misma visita,
   **Then** el estado elegido se conserva; en una visita nueva vuelve a empezar apagado.
6. **Given** que la persona tiene activada la preferencia de movimiento reducido, **When** carga
   cualquier página, **Then** los aviones de papel, la escritura de la consola y de `logros.txt`,
   el rebote del aviso, el parallax, la aparición al hacer scroll y demás animaciones no se mueven,
   y todo el contenido queda visible y completo desde el inicio. *(rev. 2)*

---

### User Story 7 - Leer y navegar el sitio en el celular (Priority: P2)

La persona abre el sitio en un teléfono de 375 px de ancho. Todo se lee y funciona sin scroll
horizontal de la página: las columnas se apilan, las tarjetas se deslizan con el dedo y la
videoteca muestra los lomos en una fila deslizable.

**Why this priority**: muchos reclutadores revisan enlaces desde el teléfono.

**Independent Test**: recorrer las 5 páginas a 375 px y verificar lectura, interacción, tamaños
mínimos y ausencia de scroll horizontal.

**Acceptance Scenarios**:

1. **Given** una pantalla de menos de 768 px, **When** se ve cualquier bloque de dos columnas
   (hero, cabecera y ficha, decisión y figuras, resultados, pie), **Then** pasa a una columna; en
   el hero la consola queda arriba y la TV abajo.
2. **Given** las tarjetas del inicio en el celular, **When** se ven, **Then** forman un carrusel
   deslizable con una tarjeta y media visible, que se ajusta a cada tarjeta al soltar. En el índice,
   las tarjetas se apilan en una sola columna vertical.
3. **Given** la videoteca en el celular, **When** se ve, **Then** los lomos forman una fila
   horizontal desplazable encima del reproductor.
4. **Given** el menú en el celular, **When** la persona pulsa el botón tipo "Inicio" de Windows 95,
   **Then** se abre una lista con Mi historia, Proyectos y Contacto.
5. **Given** cualquier página en el celular, **When** se inspecciona, **Then** ningún texto mide
   menos de 14 px y todas las áreas táctiles miden al menos 44 px.

---

### User Story 8 - Navegar el sitio en inglés (Priority: P3)

Una persona angloparlante pulsa **EN** y ve la misma página en inglés. Puede volver a **ES** sin
perder la página en la que está.

**Why this priority**: amplía el alcance a oportunidades internacionales; el español es el idioma
por defecto.

**Independent Test**: desde cada una de las 5 páginas, cambiar a EN y de vuelta a ES verificando
que la página (y el proyecto, si aplica) se conserva.

**Acceptance Scenarios**:

1. **Given** cualquier página en español, **When** la persona pulsa **EN**, **Then** llega a la
   misma página bajo `/en/...`, con la interfaz y el contenido en inglés.
2. **Given** un texto de contenido sin versión en inglés, **When** se ve la página en inglés,
   **Then** se muestra el texto en español.
3. **Given** una página en inglés, **When** la persona pulsa **ES**, **Then** vuelve a la misma
   página en español.

---

### User Story 9 - Páginas sin huecos, ordenadas como un tablero *(rev. 2)* (Priority: P2)

La persona recorre cualquier página en escritorio y no encuentra zonas grandes vacías: los
elementos se ordenan en ventanas y tarjetas que llenan el ancho, como en un tablero, y las dos
columnas de cada bloque quedan equilibradas.

**Why this priority**: los huecos hacen que el sitio parezca incompleto o descuidado; la revisión
frontend lo señaló en el inicio, el índice, Mi historia y las páginas de proyecto.

**Independent Test**: a 1440 px, recorrer las 5 páginas (ES y EN) y comprobar que ninguna tiene un
hueco grande (ver Assumptions) y que cada una coincide con la maqueta aprobada por José.

**Acceptance Scenarios**:

1. **Given** el inicio en escritorio, **When** carga, **Then** la columna derecha no queda con un
   hueco bajo la TV: las dos columnas del hero terminan a una altura parecida. La opción por
   defecto es subir `logros.txt` a la columna derecha, bajo la TV, salvo que José apruebe otra en
   la maqueta.
2. **Given** "Proyectos recientes" o el índice con una fila incompleta, **When** se ven en
   escritorio, **Then** los huecos muestran tarjetas "Próximamente" / "Coming soon" con solo ese
   texto, borde punteado y estilo de tarjeta vacía, sin nombres de proyectos ni enlaces.
3. **Given** la cabecera del índice, **When** carga, **Then** el espacio a la derecha del título
   está ocupado o la cabecera está rediseñada para no dejarlo vacío. Por defecto, una ventana
   corta con la línea que ya existe ("Cada proyecto tiene dos versiones: Resumen general y Resumen
   técnico").
4. **Given** Mi historia, **When** carga, **Then** el hueco bajo la introducción está ocupado. Por
   defecto, la nota "La cuento por capítulos…" y la lista de capítulos de la videoteca suben a ese
   espacio.
5. **Given** el resumen general y el técnico de un proyecto, **When** cargan, **Then** no hay
   huecos grandes (por ejemplo, junto a la ficha de la cabecera), según la maqueta aprobada.
6. **Given** cualquier cambio de disposición de los puntos anteriores, **When** se va a construir,
   **Then** antes existe una maqueta aprobada por José.

---

### User Story 10 - Elegir modo claro u oscuro *(rev. 2)* (Priority: P2)

La persona llega con el modo que usa su sistema. Si prefiere el otro, lo cambia con el botón de
luna/sol de la barra superior. El sitio recuerda su elección en visitas siguientes y la aplica
desde el primer instante, sin destello del otro modo.

**Why this priority**: muchas personas navegan en modo oscuro, y un sitio crema muy claro de noche
cansa la vista. El modo oscuro conserva la marca: misma familia de colores con los papeles
cambiados.

**Independent Test**: con el sistema en claro y luego en oscuro, abrir las 5 páginas en ES y EN y
verificar el modo inicial, el cambio con el botón, la elección recordada tras recargar y el
contraste en los dos modos.

**Acceptance Scenarios**:

1. **Given** una primera visita, **When** carga cualquier página, **Then** el modo coincide con la
   preferencia del sistema.
2. **Given** cualquier página, **When** la persona pulsa el botón de luna/sol (en escritorio o
   desde el celular), **Then** el sitio cambia de modo al instante y el botón indica, también a
   lectores de pantalla, qué modo activa.
3. **Given** que la persona eligió un modo, **When** navega a otra página o vuelve otro día en el
   mismo navegador, **Then** se aplica su elección desde el primer pintado, sin parpadeo.
4. **Given** el modo oscuro, **When** se ve el hero, **Then** el interior de `keep_calm.exe` y de
   `logros.txt` va en claro (fondo crema, texto tinta y "why" en óxido), el interior de la TV y de
   los reproductores sigue oscuro, y el pie se ve igual que en el modo claro.
5. **Given** cualquiera de los dos modos, **When** se audita el contraste, **Then** todo el texto
   cumple WCAG AA.

---

### User Story 11 - Escribirle a José sin salir del sitio *(rev. 2)* (Priority: P2)

Desde el pie de contacto, la persona escribe su nombre, su correo y un mensaje, y pulsa **Enviar**
/ **Send message**. Ve con claridad si el mensaje se está enviando, si llegó o si falló. El correo
de José sigue visible por si prefiere escribirle desde su propia aplicación.

**Why this priority**: abrir el cliente de correo es una fricción y en muchos equipos no está
configurado; un formulario aumenta la probabilidad de que un reclutador escriba.

**Independent Test**: en ES y EN, enviar un mensaje válido y comprobar que llega a José; intentar
enviar con campos vacíos o un correo mal escrito; simular un fallo del servicio y verificar el
mensaje de error.

**Acceptance Scenarios**:

1. **Given** el pie de cualquier página, **When** la persona llega a él, **Then** ve el formulario
   con nombre, email, mensaje y el botón **Enviar** / **Send message**, junto al correo visible.
2. **Given** un campo obligatorio vacío o un email sin formato válido, **When** pulsa enviar,
   **Then** el envío no ocurre y el campo con problema muestra qué corregir, en el idioma de la
   página.
3. **Given** un formulario válido, **When** pulsa enviar, **Then** ve el estado "enviando", el
   botón no admite un segundo envío y, al terminar, ve "enviado" o un mensaje de error que ofrece
   el correo como alternativa.
4. **Given** un robot que rellena el campo trampa, **When** envía, **Then** el mensaje no llega a
   José.
5. **Given** un lector de pantalla, **When** cambia el estado del envío, **Then** el estado se
   anuncia.

---

### User Story 12 - Profundidad al recorrer el inicio y el resumen técnico *(rev. 2)* (Priority: P3)

Al bajar por el inicio o por el resumen técnico de un proyecto, las capas se mueven a velocidades
distintas (el fondo y la decoración más lento; ventanas, tarjetas, TV y figuras un poco más rápido)
y las secciones, ventanas y tarjetas aparecen con un desplazamiento y una transparencia leves al
llegar a pantalla. El texto se mueve menos que el resto, de modo que siempre se lee sin esfuerzo.

**Why this priority**: da ritmo a las dos páginas más largas, pero el sitio debe comunicar igual sin
ello.

**Independent Test**: recorrer el inicio y el resumen técnico en ES y EN, en escritorio y celular,
con y sin movimiento reducido, y con JavaScript desactivado.

**Acceptance Scenarios**:

1. **Given** el inicio o el resumen técnico, **When** la persona baja, **Then** las capas se
   desplazan con profundidad y los elementos aparecen al llegar a pantalla, de forma consistente
   en todos los bloques.
2. **Given** Mi historia, el índice o el resumen general, **When** la persona baja, **Then** no hay
   parallax ni aparición al hacer scroll.
3. **Given** un componente nuevo en una de las dos páginas con efecto, **When** se marca como
   capa o como elemento que aparece, **Then** hereda el efecto sin código propio.
4. **Given** movimiento reducido o JavaScript desactivado, **When** carga la página, **Then** todo
   se ve estático y completo, sin elementos ocultos ni transparentes.
5. **Given** el efecto activo, **When** se mide la página, **Then** no hay saltos de diseño y el
   desplazamiento sigue fluido en un celular de gama media.

---

### Edge Cases

- **Exactamente 3 proyectos**: cuadrícula fija sin flechas. **Exactamente 4**: aparecen flechas y
  contador "1–3 de 4".
- **7 o más proyectos**: el inicio muestra solo los 6 más recientes (contador "1–3 de 6"); el
  índice muestra todos.
- **Exactamente 5 proyectos**: sin filtros en el índice. **Exactamente 6**: aparecen filtros.
- **Un solo proyecto**: la navegación anterior/siguiente no muestra enlaces vacíos ni rotos.
  **Primer o último proyecto**: se muestra solo el enlace que existe.
- **Dos proyectos con la misma fecha**: el orden y la numeración se desempatan por slug en orden
  alfabético, de modo que el resultado sea siempre el mismo.
- **Etapa técnica con 0 figuras**: la etapa se muestra completa sin un hueco vacío para figuras.
- **Proyecto sin herramienta o sin PDF**: no se muestran el botón ni el enlace correspondiente, ni
  ningún texto de "no disponible".
- **Ningún capítulo marcado "abre por defecto"** o **más de uno**: la videoteca abre en el primero
  marcado; si no hay ninguno, en el capítulo 01.
- **Primer y último capítulo** *(rev. 2)*: sin botones anterior/siguiente, no hay estados límite;
  todos los lomos se pueden pulsar.
- **Proyectos que llenan la fila** *(rev. 2)*: con 3, 6 o 9 proyectos no aparece ninguna tarjeta
  "Próximamente". Con más de 3 proyectos el inicio es carrusel y no lleva tarjetas "Próximamente".
  En el celular no se muestran: en el índice las tarjetas van en una columna y no hay huecos.
- **Logros visibles al cargar** *(rev. 2)*: si `logros.txt` ya está en pantalla al cargar, su
  escritura empieza cuando termina la de la consola, nunca a la vez. Si la persona baja antes de
  que termine, la escritura sigue sin saltos de diseño.
- **Aviso de desplazamiento** *(rev. 2)*: si la página se abre ya desplazada (recarga o enlace con
  ancla), el aviso no aparece.
- **Ancla con la barra fija** *(rev. 2)*: un enlace con ancla abierto desde otra página (p. ej.
  `/#contacto`) también deja el título visible bajo la barra.
- **Menú móvil abierto con la barra fija** *(rev. 2)*: la lista del menú sigue usable y no queda
  cortada al bajar.
- **Modo oscuro sin JavaScript o sin almacenamiento** *(rev. 2)*: el sitio sigue la preferencia
  del sistema; si no se puede guardar la elección, el botón funciona en la visita actual sin dar
  error.
- **Figuras e imágenes en modo oscuro** *(rev. 2)*: las figuras de los proyectos y las miniaturas
  conservan sus colores originales dentro de su ventana; el modo no las invierte.
- **Formulario sin conexión o con el servicio caído** *(rev. 2)*: se muestra el error con el correo
  como alternativa, y lo escrito no se borra.
- **Formulario sin JavaScript** *(rev. 2)*: el correo visible sigue siendo una vía de contacto; no
  se pierde ningún texto ni aparece una página rota.
- **Parallax en pantallas pequeñas o lentas** *(rev. 2)*: el movimiento se reduce o se apaga antes
  de perder fluidez; el contenido nunca se sale del ancho de la pantalla.
- **Sin JavaScript disponible**: todo el contenido (proyectos, etapas, capítulos, resultados) sigue
  visible y los enlaces funcionan; solo se pierden las interacciones.
- **YouTube no disponible o bloqueado**: la miniatura y el enlace a la transcripción siguen
  presentes.
- **El navegador bloquea el audio**: no aparece ningún error y el indicador vuelve a "no".
- **Zona horaria de la persona distinta de la de José**: "Dónde estoy" muestra la hora local de la
  ciudad de José, no la de la persona visitante.

## Requirements *(mandatory)*

### Functional Requirements

**Generales y navegación**

- **FR-001**: El sitio MUST ofrecer cinco tipos de página: inicio (`/`), índice de proyectos
  (`/proyectos/`), resumen general de proyecto (`/proyectos/<slug>/`), resumen técnico de
  proyecto (`/proyectos/<slug>/tecnico/`) y Mi historia (`/mi-historia/`).
- **FR-002**: Todas las páginas MUST mostrar la barra superior con `josesalas` (resaltado, enlace
  al inicio), el menú Mi historia · Proyectos con la sección actual resaltada, el
  control de sonido, el botón de modo claro/oscuro y el selector ES | EN. La barra MUST quedar
  fija arriba al hacer scroll, con fondo opaco y una línea de separación (borde o sombra dura, sin
  difuminar) que aparece solo después de empezar a bajar. *(rev. 2)*
- **FR-002a**: Todo destino de un enlace interno MUST quedar visible bajo la barra fija, sin que
  esta tape su título. *(rev. 2)*
- **FR-003**: ~~"Contacto" del menú MUST desplazar la página hasta la sección de contacto
  del pie, sin abrir otra página.~~ Retirado el 2026-12-08 por decisión de José
  (`hotfix_008/quitar_contacto_menu`): el menú no tiene "Contacto" y al pie de contacto se llega
  bajando.
- **FR-004**: Todas las páginas MUST incluir el pie de contacto: llamado a la acción, correo
  visible, formulario de contacto (FR-064 a FR-068), columnas Redes · Descargas · Dónde estoy, hora
  local de José calculada en vivo, y barra con copyright, lema y "volver arriba ↑". *(rev. 2)*
- **FR-005**: La identidad visual MUST reproducir fielmente los 5 mockups en escritorio (1440 px):
  estética de escritorio de los 90 (ventanas con bisel y barra de título, consola, TV de tubo,
  indicadores VHS) sobre la paleta crema y óxido, con las tipografías y tokens definidos en el
  brief. En las páginas cuya disposición cambia en la revisión 2, la referencia es la maqueta
  aprobada por José en lugar del mockup original. *(rev. 2)*

**Inicio**

- **FR-006**: El hero MUST mostrar la ventana `keep_calm.exe` con el lema escrito letra por letra
  al cargar y cursor parpadeante; nombre y rol; línea de especialidad; la ventana `logros.txt`
  (`track_record.txt` en inglés); la disponibilidad; y los botones **Ver proyectos** (primario) y
  **Descargar CV**. El hero MUST NOT mostrar un enlace "Contacto". *(rev. 2)*
- **FR-006a**: Las líneas que ya contiene `logros.txt` MUST escribirse una por una, en orden y con
  el mismo efecto de escritura de la consola, cuando la ventana entra en pantalla y después de que
  la consola termine. El texto completo MUST estar en la página desde el inicio (el efecto es solo
  visual) y la ventana MUST reservar su tamaño final, sin saltos de diseño. No se agrega otra
  consola. *(rev. 2)*
  **Retirado el 2026-12-08** por decisión de José (`hotfix_009/quitar_escritura_logros`): el
  texto se quedaba en blanco mientras se escribía. `logros.txt` se lee completo de entrada; quedan
  la entrada y el parallax de la profundidad (FR-073 a FR-077).
- **FR-007**: El hero MUST mostrar la TV `KEEP·CALM·TV` con la historia de José como video de
  YouTube: antes de reproducir muestra la miniatura del video, los indicadores VHS ("PAUSA ❚❚",
  "SP 00:00:00"), una línea de subtítulo visible y el botón "▶ Reproducir con sonido"; al pulsarlo,
  el video se reproduce con sonido dentro de la TV y con los subtítulos activados por defecto.
- **FR-008**: El fondo del hero MUST mostrar aviones de papel con estelas punteadas cruzando en
  bucle, de forma sutil.
- **FR-009**: El hero MUST cerrar con el aviso "˅ hay más por ver aquí abajo ˅" / "˅ scroll for
  more ˅", más visible que en la versión anterior (mayor tamaño o contraste), con un rebote suave,
  y MUST ocultarse en cuanto la persona empieza a bajar. *(rev. 2)*
- **FR-010**: "Proyectos recientes" MUST mostrar etiqueta, título, la línea "Cada proyecto tiene
  dos versiones: Resumen general y Resumen técnico", las tarjetas y el enlace "Ver todos →" al
  índice.
- **FR-011**: "Proyectos recientes" MUST mostrar como máximo los 6 proyectos más recientes. Con
  más de 3 proyectos MUST mostrarse como carrusel con flechas, contador "1–3 de N" (N = proyectos
  mostrados, máximo 6) y la última tarjeta visible cortada; con 3 o menos, MUST mostrarse como
  cuadrícula fija de 3 columnas sin flechas ni contador, con los espacios libres ocupados por
  tarjetas "Próximamente" (FR-059). *(rev. 2)*

**Tarjeta de proyecto**

- **FR-012**: Cada tarjeta MUST mostrar miniatura 16:9 con botón de play y duración,
  `proyecto 0N · categoría`, nombre, problema en una línea, línea de resultado, etiquetas de stack
  y los botones **Resumen general** y **Resumen técnico**. El número `0N` MUST ser fijo por
  proyecto: se asigna por fecha del más antiguo (01) al más reciente y no cambia al agregar
  proyectos nuevos.
- **FR-012a**: En el inicio y en el índice (orden por defecto), los proyectos MUST mostrarse del
  más reciente al más antiguo; la navegación anterior/siguiente MUST seguir ese mismo orden.
- **FR-013**: El play de la miniatura MUST llevar al resumen general y MUST NOT reproducir video en
  la tarjeta.

**Índice**

- **FR-014**: El índice MUST mostrar la ruta "← inicio / proyectos", título, introducción y todas
  las tarjetas en cuadrícula de 3 columnas, con los espacios libres de la última fila ocupados por
  tarjetas "Próximamente" (FR-059) y una cabecera sin hueco a la derecha del título (FR-060).
  *(rev. 2)*
- **FR-015**: Con 6 o más proyectos, el índice MUST ofrecer filtro por categoría y orden ("Más
  recientes ▾"); con menos de 6, MUST NOT mostrarlos.

**Proyecto: resumen general**

- **FR-016**: La cabecera MUST mostrar ruta, año · tipo, nombre, selector de versión, introducción
  en lenguaje cotidiano, línea de resultado, ventana `ficha.txt` (rol, datos, stack, fecha) con
  botón **GitHub**, y nota de alcance.
- **FR-017**: El selector de versión MUST alternar entre resumen general y técnico conservando el
  proyecto.
- **FR-018**: `01 · EL PROBLEMA` MUST mostrar el video del problema en la ventana `el_problema.avi`
  con subtítulos y un enlace a su transcripción.
- **FR-019**: `02 · EL CAMINO` MUST mostrar un texto breve y una línea de tiempo vertical donde
  cada etapa tiene nodo circular con ícono, número, título y dos líneas en lenguaje sencillo. Todas
  las etapas se muestran completas, sin estados "pendiente" ni "en curso".
- **FR-020**: Solo si el proyecto tiene herramienta, la página MUST mostrar el botón **Abrir
  herramienta** en la ficha y la sección `03 · ÚSALO` con el video de recorrido y sus capítulos.
- **FR-021**: Ambas versiones del proyecto MUST terminar con navegación al proyecto anterior y al
  siguiente, con miniaturas.

**Proyecto: resumen técnico**

- **FR-022**: La cabecera MUST ser igual a la del resumen general, con introducción técnica, la
  fila **RESULTADO** "[métrica] vs. base · ver ↓" en la ficha (con salto a `02 · RESULTADOS`) y el
  enlace "descargar presentación (.pdf)" cuando exista.
- **FR-023**: `01 · EL PROCESO` MUST mostrar una línea de tiempo vertical donde cada etapa presenta
  la decisión técnica, el dato clave con etiqueta **✓ verificado** o **~ inferido**, la lectura de
  la figura y de 0 a 2 figuras, cada una en una ventana con nombre de archivo y texto alternativo.
- **FR-024**: `02 · RESULTADOS` MUST mostrar la ventana `resultados.txt` (barra oliva) con tres
  columnas: métrica principal frente a línea base con su evidencia; gráfica o tabla comparativa;
  decisión y por qué.
- **FR-025**: `03 · LÍMITES` MUST mostrar exactamente tres tarjetas de "lo que este análisis no
  dice".

**Mi historia**

- **FR-026**: La cabecera MUST mostrar ruta, etiqueta con el lema, título, introducción, ventana
  `perfil.txt` (base, formación, foco, idiomas) con **Descargar CV** y **LinkedIn**, y nota de
  contexto.
- **FR-027**: `01 · CAPÍTULOS` MUST presentar los capítulos como lomos de cinta VHS (número, título,
  lugar, año) junto a un reproductor `capitulo_NN.vhs` que muestra solo el video (o la foto) del
  capítulo y un título pequeño. El reproductor MUST NOT mostrar la descripción, la cita
  (aprendizaje clave), el contador ni los botones anterior/siguiente; los lomos son la navegación.
  *(rev. 2)*
- **FR-028**: El lomo seleccionado MUST sobresalir y cambiar de color; la videoteca MUST abrir en
  el capítulo marcado "abre por defecto". Los lomos MUST poder elegirse con teclado.
- **FR-028a**: En escritorio, los lomos MUST ser más gruesos que en la versión anterior, de modo que
  la columna de cintas mida lo mismo de alto que el video en su tamaño normal (16:9), y ningún
  control del reproductor MUST quedar cortado. *(rev. 2)*
- **FR-029**: `02 · LO QUE ME LLEVO` MUST mostrar tres tarjetas de principios.

**Sonido y movimiento**

- **FR-030**: Ningún sonido MUST reproducirse sin una acción explícita de la persona ("activar" o
  "▶ Reproducir con sonido").
- **FR-031**: El estado del sonido MUST conservarse entre páginas durante la misma visita y
  empezar apagado en cada visita nueva.
- **FR-032**: Todas las animaciones (incluidas la escritura de `logros.txt`, el rebote del aviso,
  el parallax y la aparición al hacer scroll) MUST detenerse cuando la persona prefiere movimiento
  reducido, dejando el contenido final visible y completo desde el inicio. *(rev. 2)*
- **FR-033**: El sitio MUST NOT usar scroll infinito ni secuestrar el desplazamiento.

**Videos**

- **FR-034**: Los videos MUST alojarse fuera del repositorio (YouTube) y cargarse de forma
  ligera: primero la miniatura, y el reproductor solo al pulsarla.

**Contenido**

- **FR-035**: Cada proyecto MUST definirse en un único archivo de contenido con los campos del
  brief (sección 6): identidad, tarjeta, cabecera, ficha, versión general, versión técnica e
  inglés. Agregar un proyecto MUST requerir solo ese archivo y sus imágenes.
- **FR-036**: Cada capítulo MUST definirse en un archivo de contenido con número, título, lugar,
  año, medio (imagen o URL de video), texto, aprendizaje y "abre por defecto".
- **FR-037**: Los datos personales y textos propios del sitio (correo, redes, CV, ciudad y zona
  horaria, especialidad, perfil, principios, textos de la TV y de las cabeceras) MUST editarse
  desde contenido, no desde los componentes.
- **FR-038**: La construcción del sitio MUST fallar con un mensaje claro si un archivo de
  contenido no cumple el esquema.
- **FR-039**: El sitio MUST incluir un proyecto de ejemplo y cinco capítulos de ejemplo con textos
  de relleno reemplazables.
- **FR-039a**: MUST existir un conjunto aparte de proyectos de prueba que permita construir el
  sitio con 3 y con 7 proyectos mediante un modo de prueba explícito. La construcción normal (y la
  publicación) MUST NOT incluir esos proyectos.
- **FR-040**: En producción MUST NOT aparecer anotaciones del mockup ("solo si el proyecto la
  tiene", "si aplica", "ABRE EN EL CAPÍTULO DEL CAMBIO", "[MINIATURA DEL VIDEO]", etc.), textos
  entre corchetes del armazón ni etiquetas de estado de proyecto.

**Idiomas**

- **FR-041**: El español MUST ser el idioma por defecto y el inglés MUST servirse bajo `/en/...`
  con las mismas páginas.
- **FR-042**: El selector ES | EN MUST llevar a la misma página (y al mismo proyecto) en el otro
  idioma.
- **FR-043**: Todo texto de contenido MUST admitir versión en inglés; si falta, MUST mostrarse el
  español.
- **FR-043a**: Todos los enlaces "Descargar CV" / "CV en PDF" MUST entregar el CV del idioma de la
  página; si no existe el CV en inglés, la versión en inglés MUST entregar el CV en español.

**Celular (< 768 px)**

- **FR-044**: Todos los bloques de dos columnas MUST pasar a una columna; en el hero, consola
  arriba y TV abajo.
- **FR-045**: En el inicio, las tarjetas MUST mostrarse en carrusel deslizable con una tarjeta y
  media visible y ajuste a cada tarjeta. En el índice MUST apilarse en una sola columna vertical.
- **FR-046**: Los lomos de la videoteca MUST formar una fila horizontal desplazable encima del
  reproductor.
- **FR-047**: El menú MUST poder abrirse desde un botón tipo "Inicio" de Windows 95.
- **FR-048**: Ningún texto MUST medir menos de 14 px y ninguna área táctil menos de 44 px.

**Accesibilidad y rendimiento**

- **FR-049**: Todas las interacciones (sonido, modo claro/oscuro, idioma, selector de versión,
  carrusel, filtros, videoteca, menú móvil, videos, formulario de contacto) MUST poder usarse solo con teclado y con foco visible.
- **FR-050**: Todas las figuras e imágenes informativas MUST tener texto alternativo.
- **FR-051**: Todo el texto MUST cumplir contraste WCAG AA (4,5:1 en texto normal) en el modo
  claro y en el oscuro. *(rev. 2)*
- **FR-052**: Las imágenes MUST servirse optimizadas, con un ancho máximo de 1600 px, y cargarse
  de forma diferida cuando estén fuera de la vista inicial.
- **FR-053**: Las fuentes MUST mostrar texto de inmediato con una fuente de respaldo mientras
  cargan.

**Publicación**

- **FR-054**: Un push a la rama principal MUST publicar el sitio en GitHub Pages sin pasos
  manuales, como sitio de usuario en `https://<usuario>.github.io/`, con todas las rutas colgando
  de la raíz y sin prefijo de repositorio.
- **FR-055**: El `README.md` MUST explicar cómo correr el sitio en local y cómo publicar.

**Disposición sin huecos** *(rev. 2)*

- **FR-056**: A 1440 px, ninguna página MUST presentar un hueco grande (definido en Assumptions);
  los elementos MUST ordenarse en ventanas y tarjetas que llenen el ancho del contenedor.
- **FR-057**: Todo cambio de disposición de esta sección MUST proponerse como maqueta y contar con
  la aprobación de José antes de construirse. La maqueta aprobada pasa a ser la referencia de esa
  página en el criterio SC-002.
- **FR-058**: En el hero del inicio, las dos columnas MUST terminar a una altura parecida, sin
  hueco bajo la TV. Opción por defecto: `logros.txt` sube a la columna derecha, bajo la TV.
  Alternativas que la maqueta puede elegir: TV más grande, o disponibilidad y botones en la
  columna derecha.
- **FR-059**: Las tarjetas "Próximamente" / "Coming soon" MUST ocupar solo los espacios libres de
  una fila de la cuadrícula en escritorio (inicio con 3 o menos proyectos; última fila del
  índice). MUST mostrar solo ese texto, con borde punteado y estilo de tarjeta vacía, sin nombres
  de proyectos, sin enlaces y sin ser foco del teclado; los lectores de pantalla MUST NOT
  contarlas como proyectos.
- **FR-060**: La cabecera del índice MUST NOT dejar un hueco grande a la derecha del título. Opción
  por defecto: una ventana corta con la línea existente sobre las dos versiones de cada proyecto
  (Resumen general y Resumen técnico); alternativa: rediseñar la cabecera.
- **FR-061**: En Mi historia, el espacio bajo la introducción, a la izquierda de `perfil.txt`, MUST
  quedar ocupado. Opción por defecto: subir la nota de contexto ("La cuento por capítulos…") y la
  lista de capítulos de la videoteca.
- **FR-062**: El resumen general y el resumen técnico de cada proyecto MUST revisarse con el mismo
  criterio (por ejemplo, el espacio junto a la ficha de la cabecera) y quedar sin huecos grandes,
  según la maqueta aprobada.
- **FR-063**: Ningún cambio de la revisión 2 MUST inventar contenido: los textos salen de los
  existentes o quedan marcados para que José los escriba antes de publicar. Las únicas
  excepciones son los textos de interfaz nuevos (botón de modo, formulario y sus estados,
  "Próximamente"), que MUST existir en ES y EN.

**Formulario de contacto** *(rev. 2)*

- **FR-064**: El pie de contacto MUST incluir un formulario con nombre, email, mensaje y botón
  **Enviar** / **Send message**, con etiquetas visibles, en el idioma de la página.
- **FR-065**: Nombre, email y mensaje MUST ser obligatorios y el email MUST tener formato válido;
  la validación MUST hacerse en el navegador antes de enviar y señalar cada campo con problema con
  un texto que diga qué corregir.
- **FR-066**: El formulario MUST incluir un campo trampa, invisible para las personas y fuera del
  orden del teclado, que descarte los envíos automáticos.
- **FR-067**: El formulario MUST mostrar los estados enviando, enviado y error en ES y EN,
  anunciados a lectores de pantalla; durante el envío MUST impedir un segundo envío, y ante un
  error MUST conservar lo escrito y ofrecer el correo como alternativa.
- **FR-068**: Los mensajes MUST entregarse mediante un servicio externo gratuito de formularios,
  porque el sitio es estático. El correo de José MUST seguir visible en el pie como vía
  alternativa.

**Modo claro y oscuro** *(rev. 2)*

- **FR-069**: La barra superior MUST ofrecer un botón con icono de luna/sol para alternar entre modo
  claro y oscuro, disponible también en el celular, con nombre accesible que indique el modo que
  activa. En la primera visita el modo MUST seguir la preferencia del sistema.
- **FR-070**: La elección MUST guardarse en el navegador y aplicarse en las visitas siguientes
  antes de pintar la página, sin parpadeo del otro modo.
- **FR-071**: El modo claro MUST ser la paleta actual. El modo oscuro MUST usar la misma familia de
  colores con los papeles cambiados (no la inversa), según esta equivalencia:

  | Token | Claro (actual) | Oscuro |
  |---|---|---|
  | `--crema` (fondo general) | #F1E8D8 | #211A16 |
  | `--crema-claro` | #FBF7F0 | #2A221D |
  | `--panel` (ventanas y botones) | #E6DCC8 | #342A24 |
  | `--tinta` (texto principal y bordes) | #2A221D | #F1E8D8 |
  | `--texto-suave` | #4A3F37 | #DCCFBB |
  | `--texto-tenue` | #5E5249 | #BFB19C |
  | `--etiqueta` | #8A7E6C | #A3957F |
  | `--linea` | #CFC3AE | #4C4038 |
  | `--oxido` (botón primario) | #8E4424 | #D9895A, con texto #211A16 |
  | `--oxido-claro` | #C9864F | #E8B07F |
  | `--resaltado` | #E8C9A0 | #6A4A30 |
  | `--oliva` | #5F6B34 | #A7B36A |
  | `--pantalla` (TV y videos) | #1F1A17 | #120E0C |

- **FR-072**: En modo oscuro, el interior de la consola `keep_calm.exe` y el de `logros.txt` MUST ir
  en claro (fondo #F1E8D8 / #E6DCC8, texto #2A221D y "why" en #8E4424); el interior de la TV y de
  los reproductores MUST seguir oscuro en los dos modos; y el pie MUST verse igual en los dos
  modos.

**Profundidad al hacer scroll** *(rev. 2)*

- **FR-073**: El parallax y la aparición al hacer scroll MUST aplicarse solo en el inicio y en el
  resumen técnico de cada proyecto, en ES y EN; MUST NOT aplicarse en Mi historia, el índice ni el
  resumen general.
- **FR-074**: Parallax: el fondo y la decoración MUST moverse más lento que las ventanas, tarjetas,
  TV y figuras, para dar profundidad. El texto MUST moverse menos que cualquier otra capa.
- **FR-075**: Aparición: las secciones, ventanas y tarjetas MUST entrar con un desplazamiento y una
  transparencia leves al llegar a pantalla, una sola vez por carga.
- **FR-076**: El efecto MUST ser un comportamiento común del sitio: un elemento nuevo de esas dos
  páginas MUST heredarlo con solo marcarlo como capa o como elemento que aparece, sin código
  propio.
- **FR-077**: El efecto MUST NOT producir saltos de diseño, secuestrar el desplazamiento (FR-033),
  causar scroll horizontal ni perder fluidez en el celular. Sin JavaScript o con movimiento
  reducido, todo el contenido MUST verse estático, completo y opaco.

### Key Entities *(include if feature involves data)*

- **Proyecto**: un trabajo de José. Identidad (slug, fecha, categoría, nombre, tiene
  herramienta), datos de tarjeta (problema, resultado, stack, miniatura), cabecera (intro general,
  intro técnica, resultado general, nota de alcance), ficha (rol, datos, stack, resultado técnico,
  enlaces a herramienta, GitHub y PDF), versión general y versión técnica. Su número de orden
  (`proyecto 0N`) y su anterior/siguiente se derivan de la fecha.
- **Etapa general**: paso del camino en lenguaje sencillo (título, texto); pertenece a un proyecto.
- **Etapa técnica**: paso del proceso (título, decisión, dato clave, evidencia, 0–2 figuras);
  pertenece a un proyecto.
- **Figura**: gráfica o diagrama (archivo, tipo, lectura, texto alternativo); pertenece a una etapa
  técnica o a los resultados.
- **Resultados**: métrica, valor, línea base, diferencia, evidencia, figura, decisión y porqué;
  uno por proyecto.
- **Límite**: una de las tres afirmaciones de "lo que este análisis no dice"; tres por proyecto.
- **Video**: URL externa, duración, transcripción y, para el video de uso, capítulos.
- **Capítulo**: etapa de la historia de José (número, título, lugar, año, medio, texto,
  aprendizaje, abre por defecto).
- **Datos del sitio**: información personal y textos comunes (correo, redes, CV en español y CV
  opcional en inglés, ciudad y zona
  horaria, disponibilidad, especialidad, perfil, principios, video de la historia de la TV).
- **Texto traducible**: cualquier texto de las entidades anteriores, con versión en español
  obligatoria y en inglés opcional.
- **Preferencia de modo** *(rev. 2)*: claro u oscuro, elegida por la persona y guardada en su
  navegador; si no existe, manda la preferencia del sistema.
- **Mensaje de contacto** *(rev. 2)*: nombre, email y mensaje de la persona visitante, más el
  idioma de la página desde la que escribe. No se guarda en el sitio: lo recibe el servicio externo
  y lo reenvía a José.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En una prueba con al menos 5 personas, al menos 4 identifican nombre, rol y un logro
  de José tras ver el inicio durante 10 segundos sin interactuar.
- **SC-002**: Las 5 páginas coinciden con la disposición, proporciones y jerarquía de sus mockups
  (o de la maqueta aprobada en la revisión 2, si la página cambió) a 1440 px, verificado con una
  comparación lado a lado por página aprobada por José. *(rev. 2)*
- **SC-003**: A 375 px de ancho, las 5 páginas no presentan scroll horizontal y todas sus
  interacciones funcionan.
- **SC-004**: Agregar un proyecto nuevo requiere crear 1 archivo de contenido más sus imágenes,
  sin modificar ningún otro archivo, y queda publicado tras un único push.
- **SC-005**: Las reglas condicionales (carrusel, filtros, herramienta, capítulo por defecto) se
  comportan correctamente al construir en modo de prueba con 3 y con 7 proyectos, y el sitio
  publicado contiene solo el proyecto de ejemplo.
- **SC-006**: En el 100 % de las cargas de página no se reproduce ningún sonido sin acción de la
  persona.
- **SC-007**: En una auditoría estándar de calidad web en escritorio, cada página obtiene
  rendimiento ≥ 90 y accesibilidad ≥ 95.
- **SC-008**: Cambiar entre resumen general y técnico, o entre ES y EN, conserva la página y el
  proyecto en el 100 % de los casos.
- **SC-009**: Ninguna página publicada contiene anotaciones del mockup ni textos entre corchetes
  del armazón (verificado con una búsqueda en el sitio construido, excluyendo el contenido de
  ejemplo).
- **SC-010** *(rev. 2)*: A 1440 px, ninguna de las 5 páginas (ES y EN) presenta un hueco grande, y
  cada página cuya disposición cambió coincide con su maqueta aprobada por José.
- **SC-011** *(rev. 2)*: En escritorio y a 375 px, la barra superior está visible en el 100 % de
  las posiciones de scroll, y el 100 % de los enlaces internos deja su título de destino visible
  bajo la barra.
- **SC-012** *(rev. 2)*: Las 5 páginas, en ES y EN y en los dos modos, pasan las pruebas
  automáticas de contraste sin fallos, y la auditoría de accesibilidad sigue ≥ 95 en los dos modos.
- **SC-013** *(rev. 2)*: Con una elección de modo guardada, el 100 % de las cargas de página se
  pintan desde el primer cuadro en el modo elegido, sin destello del otro.
- **SC-014** *(rev. 2)*: Un mensaje válido enviado desde el formulario llega a José en menos de 1
  minuto, en ES y EN; el 100 % de los envíos con campos vacíos o email no válido se bloquea antes
  de salir, y un envío que rellena el campo trampa no llega.
- **SC-015** *(rev. 2)*: En el inicio y el resumen técnico, el desplazamiento acumulado de diseño
  sigue en el rango "bueno" de la auditoría estándar, el rendimiento en escritorio sigue ≥ 90 y,
  con movimiento reducido, ningún elemento se mueve ni queda oculto.
- **SC-016** *(rev. 2)*: Al llegar a `logros.txt`, sus líneas se escriben en orden; con
  movimiento reducido o sin JavaScript se ven completas de inmediato, y un lector de pantalla lee
  el texto completo en cualquier caso.

## Assumptions

- **Público**: reclutadores, gerentes de contratación y pares técnicos; en su mayoría llegan desde
  un enlace (CV, LinkedIn) en escritorio o celular.
- **Contacto** *(rev. 2)*: el pie ofrece un formulario además del correo visible. El sitio sigue
  siendo estático y sin servidor propio: los mensajes pasan por un servicio externo gratuito
  (Formspree o Web3Forms). José crea la cuenta y elige el servicio antes de construir el
  formulario; esa elección es una dependencia de FR-064 a FR-068. El correo visible sigue
  abriendo el cliente de correo de la persona.
- **Hora local**: se muestra la hora de la ciudad de José, según una zona horaria definida en los
  datos del sitio.
- **Estado del sonido**: "durante la visita" significa mientras la pestaña siga abierta; se
  reinicia en una visita nueva.
- **Audio**: José provee la música ambiente en un formato comprimido y ligero (menos de 1 MB);
  mientras no exista, el control funciona y no suena nada. El audio de la historia de la TV es el
  del propio video de YouTube.
- **Contenido de ejemplo**: el proyecto de ejemplo marca que tiene herramienta, para que se vean
  todas las secciones. Al menos uno de los proyectos de prueba no tiene herramienta, para
  verificar que su botón y su sección se ocultan.
- **Textos de relleno**: el contenido de ejemplo usa textos de relleno legibles, no los
  corchetes del mockup, de modo que el criterio SC-009 se pueda comprobar.
- **Dominio**: el sitio se publica como sitio de usuario de GitHub Pages
  (`https://<usuario>.github.io/`), lo que exige que el repositorio se llame
  `<usuario>.github.io`. Un dominio propio queda fuera del alcance.
- **Fuera de alcance**: blog, testimonios, partículas, cursores personalizados, analítica y
  cualquier sección o página que no esté en el brief ni en la revisión 2. El formulario de
  contacto, el modo oscuro y el parallax dejan de estar fuera de alcance por la revisión 2. El kit
  de componentes documentado (UI kit, fase 4 de la revisión) queda para después. *(rev. 2)*
- **Hueco grande** *(rev. 2)*: zona vacía dentro del contenedor de una página, sin contar los
  márgenes normales entre secciones, de al menos un tercio del ancho del contenedor y 200 px de
  alto a 1440 px.
- **Paleta oscura** *(rev. 2)*: la equivalencia de FR-071 ya cumple AA según el cálculo previo:
  sobre los tres fondos oscuros, el texto más tenue (`--etiqueta` sobre `--panel`) da 4,77:1 y el
  resto supera 5:1; el botón primario (texto #211A16 sobre #D9895A) da 6,27:1. La referencia
  visual es `referencia-modo-oscuro.png` (raíz del repositorio, entregada por José el
  2026-12-06): los dos modos lado a lado, con el botón circular de luna/sol en la barra, la consola
  y `logros.txt` en claro dentro del modo oscuro y las tarjetas "Próximamente".
- **Línea de la barra fija** *(rev. 2)*: la constitución prohíbe las sombras difusas, así que la
  separación que aparece al bajar es un borde o una sombra dura al estilo del bisel.
- **Logros con la consola** *(rev. 2)*: si `logros.txt` sube a la columna derecha (FR-058), sigue
  esperando a que la consola termine para no tener dos escrituras a la vez.
- **Videoteca sin texto** *(rev. 2)*: el texto y el aprendizaje de cada capítulo siguen en su
  archivo de contenido (FR-036) aunque el reproductor ya no los muestre; el video de cada capítulo
  cuenta la historia.
- **Relación con la constitución** *(rev. 2)*: la revisión 2 agrega efectos y funcionalidades que
  la constitución 1.0.0 no contempla (Principio I: mockups como única referencia; Principio III:
  nada fuera del brief; Principio VI: lista cerrada de usos de JavaScript; Fuera de alcance:
  formularios). José aprobó cada punto por escrito en `mejoras-revision-frontend.md`, y la
  constitución se enmendó a la versión 1.1.0 (2026-12-06) para incluirlos.
- **Historia de la TV** (aclarado con José, opción A): es un video de YouTube con su propio audio
  y subtítulos. Su URL, duración y la línea de subtítulo visible previa se definen en los datos del
  sitio.
- **Música y video a la vez**: si la música ambiente suena y se reproduce un video (la TV, un
  capítulo de Mi historia o el video de un proyecto), la música se pausa.
