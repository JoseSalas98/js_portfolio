# Brief: portafolio web de José Salas

Vas a construir el portafolio web de José Salas, científico de datos, para publicarlo en **GitHub Pages**. Este documento y las imágenes de `mockups/` definen qué construir. Si algo de este brief contradice tu criterio, gana el brief. Si algo no está cubierto, pregunta antes de inventar.

---

## 0. Material de este kit

| Carpeta | Qué es | Cómo usarlo |
|---|---|---|
| `mockups/` | 5 imágenes PNG (1440 px de ancho, a 2x) con el diseño aprobado | Es **la referencia visual obligatoria**. Respeta disposición, proporciones, jerarquía y estilo. |
| `referencia-html/` | El HTML estático con el que se generaron esas imágenes | Úsalo para tomar valores exactos: colores, tamaños, espaciados, bordes. **No es código de producción**: no lo copies tal cual; tiene posiciones absolutas y textos de relleno. |

**Importante sobre los mockups:**
- Son **armazón, no contenido**. Todo lo que está entre corchetes (`[Nombre del proyecto]`, `[Etapa 1]`, `[0.00]`) es relleno: en el sitio real sale de los archivos de contenido (sección 6).
- Algunos textos son **anotaciones del diseño** y no deben aparecer en producción, por ejemplo: "solo si el proyecto la tiene", "si aplica", "SOLO SI EL PROYECTO TIENE HERRAMIENTA", "ABRE EN EL CAPÍTULO DEL CAMBIO", "[MINIATURA DEL VIDEO]".
- Las imágenes muestran el escritorio. La versión para celular la defines tú siguiendo la sección 5.

---

## 1. Stack y despliegue

- **Astro** (sitio estático), con *content collections* para proyectos y capítulos.
- CSS propio, con variables (sección 3). No uses Tailwind, Bootstrap ni librerías de componentes.
- JavaScript mínimo, solo donde haya interacción: sonido, selector de versión, carrusel, filtros y videoteca. Nada de frameworks de UI.
- Despliegue con **GitHub Actions a GitHub Pages**. Documenta en el `README.md` cómo correr el sitio en local y cómo publicar.
- Rutas:
  - `/` (inicio)
  - `/proyectos/` (índice)
  - `/proyectos/<slug>/` (resumen general)
  - `/proyectos/<slug>/tecnico/` (resumen técnico)
  - `/mi-historia/`
- Idiomas: español por defecto, inglés en `/en/...`. El selector ES | EN de la barra superior cambia de idioma y mantiene la página en la que estás.

---

## 2. Identidad: qué debe transmitir

- **Estética de escritorio de los 90:** ventanas tipo Windows 95 con bisel y barra de título, consola, TV de tubo e indicadores VHS. Va sobre una paleta otoñal crema y óxido. Es la marca personal de José: no la "modernices".
- **Lema:** `assert understood(problem)` / `# Keep calm and ask why.` (la palabra "why" va resaltada).
- **Experiencia audiovisual, pero sin imponer nada:** el sonido **nunca** arranca solo.
- **Claridad antes que efecto.** Un reclutador debe entender en 10 segundos quién es, qué hace y qué logró, sin ver un video ni pasar el cursor por nada.

---

## 3. Sistema visual (tokens)

```css
:root {
  /* Colores */
  --crema: #F1E8D8;        /* fondo general */
  --crema-claro: #FBF7F0;
  --panel: #E6DCC8;        /* cara de ventanas y botones */
  --tinta: #2A221D;        /* texto principal y fondo oscuro */
  --texto-suave: #4A3F37;
  --texto-tenue: #5E5249;
  --etiqueta: #8A7E6C;     /* etiquetas en monoespaciada */
  --linea: #CFC3AE;
  --oxido: #8E4424;        /* acento principal, botón primario */
  --oxido-claro: #C9864F;  /* final del degradado de las barras de título */
  --resaltado: #E8C9A0;    /* "marcador" de la navegación activa */
  --oliva: #5F6B34;        /* resultados */
  --pantalla: #1F1A17;     /* pantallas de TV y video */

  /* Tipografías (Google Fonts) */
  --f-titulos: "Roboto", sans-serif;          /* 800-900 en títulos */
  --f-texto: "Inter", sans-serif;
  --f-consola: "Anonymous Pro", monospace;    /* etiquetas, consola, metadatos */

  /* Espaciado y ancho */
  --contenedor: 1280px;    /* con 32px de padding lateral */
}
```

**Patrones de estilo** (los valores exactos están en `referencia-html/`):
- **Bisel:** `border: 2px solid; border-color: #FFFDF7 #8A7E6C #8A7E6C #FFFDF7; box-shadow: 0 0 0 1px var(--tinta);`. El hundido es el mismo bisel con los colores invertidos.
- **Ventana:** barra de título de 30 a 34 px con degradado horizontal y nombre de archivo (`keep_calm.exe`, `ficha.txt`, `resultados.txt`), tres botoncitos con bisel a la derecha y contenido sobre `--panel`.
- **Pantalla:** fondo `--pantalla` con líneas de escaneo muy sutiles (`repeating-linear-gradient`) e indicadores VHS ("PAUSA ❚❚", "SP 00:00:00") en consola.
- **Resaltado tipo marcador:** fondo con degradado lineal que cubre la mitad inferior del texto. Se usa en el elemento activo del menú y en las palabras clave.
- **Etiquetas de sección:** en consola, mayúsculas, color `--etiqueta`, numeradas: `01 · EL PROCESO`.
- **Sin** sombras difusas, degradados de fondo decorativos, emojis ni esquinas redondeadas (salvo el selector de versión, la TV y los nodos de la línea de tiempo, como en los mockups).

---

## 4. Páginas y componentes

### 4.1 Barra superior (todas las páginas) · `mockups/1-landing.png`
- Izquierda: `josesalas` con resaltado y enlace al inicio. A su lado, el menú: **Mi historia · Proyectos · Contacto**. La sección actual va resaltada.
- Derecha: **"♪ Sonido: no · activar"**, que cambia de estado, y el selector **ES | EN**.
- "Contacto" no abre otra página: baja a la sección de contacto del pie.

### 4.2 Inicio · `mockups/1-landing.png`
- **Hero en dos columnas:**
  - Izquierda: la ventana `keep_calm.exe` con la consola (`> assert understood(problem)` y debajo `# Keep calm and ask why.`, escrito letra por letra al cargar, con cursor parpadeante). Debajo van el nombre y el rol ("José Salas · Científico de datos"), una línea de especialidad y los botones **Descargar CV** (primario) y **Contacto**.
  - Derecha: la TV `KEEP·CALM·TV`, con la animación de su historia, subtítulos visibles y el botón "▶ Reproducir con sonido".
- **Fondo del hero:** aviones de papel en SVG que cruzan la pantalla en bucle y estelas punteadas. La animación debe ser sutil y desactivarse con `prefers-reduced-motion`.
- Al pie del hero: "˅ hay más por ver aquí abajo ˅".
- **Proyectos recientes:** etiqueta, título, la línea "Cada proyecto tiene dos versiones: Resumen general y Resumen técnico" y las tarjetas.
  - **Carrusel:** las flechas y el contador "1–3 de N" **solo aparecen con más de 3 proyectos**. Con 3 o menos se muestra una cuadrícula fija de 3 columnas.
  - Cuando hay carrusel, la última tarjeta visible asoma cortada para indicar que hay más. En el celular se desliza con el dedo (`scroll-snap`).
  - El enlace "Ver todos →" lleva a `/proyectos/`.
- **Pie de contacto** (todas las páginas): fondo `--tinta`, llamado a la acción, correo, botón **Escríbeme** y tres columnas (Redes · Descargas · Dónde estoy). La hora local se calcula en vivo. Debajo va una barra con el copyright, el lema y "volver arriba ↑".

### 4.3 Tarjeta de proyecto (inicio e índice)
- Ventana con bisel. **Miniatura** 16:9 con botón de play y duración.
- Debajo: `proyecto 0N · categoría`, el nombre, el problema en una línea, una **línea de resultado** (borde izquierdo `--oliva`), etiquetas de stack y dos botones: **Resumen general** (oscuro) y **Resumen técnico**.
- El **play** de la miniatura lleva al Resumen general. No reproduce el video en la tarjeta.

### 4.4 Índice de proyectos · `mockups/2-proyectos-indice.png`
- Cabecera con ruta ("← inicio / proyectos"), título, una línea de introducción y la cuadrícula de 3 columnas con la misma tarjeta.
- **Filtros por categoría y orden ("Más recientes ▾"): solo aparecen con 6 proyectos o más.**

### 4.5 Proyecto · Resumen general · `mockups/3-proyecto-resumen-general.png`
- **Cabecera:**
  - Ruta, etiqueta (año · tipo) y nombre en grande.
  - **Selector de versión** (pastilla): Resumen general | Resumen técnico. Cambia de ruta y conserva el proyecto.
  - Introducción en lenguaje cotidiano y una **línea de resultado**.
  - A la derecha, la ventana `ficha.txt` (rol, datos, stack, fecha) con los botones **Abrir herramienta** (solo si `tiene_herramienta`) y **GitHub**.
  - Debajo, la nota de alcance con borde izquierdo `--oxido`.
- `01 · EL PROBLEMA`: video en la ventana `el_problema.avi`, incrustado desde YouTube con subtítulos y un enlace a la transcripción.
- `02 · EL CAMINO`: texto breve a la izquierda y **línea de tiempo vertical** a la derecha. Cada etapa tiene un nodo circular con ícono, número, título y dos líneas en lenguaje sencillo. Todas las etapas van completas: **no hay estados "pendiente" ni "en curso"**.
- `03 · ÚSALO`: **solo si `tiene_herramienta`**. Video de recorrido por la herramienta, con capítulos.
- Al final: navegación al proyecto anterior y al siguiente, con miniaturas.

### 4.6 Proyecto · Resumen técnico · `mockups/4-proyecto-resumen-tecnico.png`
- **Cabecera:** igual a la del general, salvo que la introducción es técnica. En `ficha.txt` se agrega la fila **RESULTADO**: "[métrica] vs. base · ver ↓", con un ancla al bloque de resultados. También se agrega el enlace "descargar presentación (.pdf)".
- `01 · EL PROCESO`: línea de tiempo vertical **con figuras**. Cada etapa lleva:
  - A la izquierda, la decisión técnica, el dato clave con la etiqueta **✓ verificado** o **~ inferido** y la lectura de la figura.
  - A la derecha, de 0 a 2 figuras, cada una en una ventana con nombre de archivo (gráfica o diagrama de arquitectura, módulos o clases).
- `02 · RESULTADOS`: la ventana `resultados.txt` (barra oliva), en tres columnas:
  - La métrica principal en grande, comparada con la línea base, con su etiqueta de evidencia.
  - La gráfica o tabla comparativa.
  - La decisión y por qué.
- `03 · LÍMITES`: tres tarjetas con "lo que este análisis no dice".

### 4.7 Mi historia · `mockups/5-mi-historia.png`
- **Cabecera:** ruta, etiqueta con el lema, título, introducción, la ventana `perfil.txt` (base, formación, foco, idiomas) con **Descargar CV** y **LinkedIn**, y la nota de contexto.
- `01 · CAPÍTULOS`, la **videoteca**:
  - Izquierda: los capítulos como **lomos de cinta VHS** (número, título, lugar y año). El capítulo seleccionado sobresale hacia la derecha y cambia de color.
  - Derecha: el reproductor `capitulo_NN.vhs`, con una foto o un clip, el título, el texto, el aprendizaje clave y los botones de capítulo anterior y siguiente con un contador.
  - **Abre por defecto en el capítulo marcado con `abre_por_defecto`**, que es el del paso de la aeronáutica a los datos.
- `02 · LO QUE ME LLEVO`: tres tarjetas de principios.

---

## 5. Celular (pantallas de menos de 768 px)

- Todo lo que está en dos columnas pasa a **una columna**: hero (consola arriba, TV abajo), cabecera y ficha, decisión y figuras de cada etapa, columnas de resultados, pie.
- **Videoteca:** los lomos se convierten en una fila horizontal desplazable, encima del reproductor.
- **Tarjetas:** carrusel deslizable con `scroll-snap`, con una tarjeta y media visible.
- El menú superior puede pasar a un botón tipo "Inicio" de Windows 95 que abre una lista.
- Ningún texto menor de 14 px. Las áreas táctiles miden al menos 44 px.

---

## 6. Contenido (lo que alimenta las páginas)

Cada proyecto es un archivo de contenido de Astro (`src/content/proyectos/<slug>.yml` o `.md` con frontmatter). **El sitio no contiene texto de proyectos escrito a mano en los componentes.** Campos mínimos:

- **Identidad:** `slug`, `fecha`, `categoria`, `nombre`, `tiene_herramienta`.
- **Tarjeta:** `problema`, `resultado`, `stack[]`, `miniatura`.
- **Cabecera:** `intro_general`, `intro_tecnica`, `resultado_general`, `nota_alcance`. Ficha: `rol`, `datos`, `stack`, `resultado_tecnico`, `enlaces` (herramienta, GitHub, PDF).
- **General:** `video_problema` (URL de YouTube, duración, transcripción), `etapas[]` (título, texto) y `video_uso` (opcional, con capítulos).
- **Técnico:** `etapas[]` (título, decisión, dato clave, evidencia `verificado|inferido`, `figuras[]` con archivo, tipo, lectura y texto alternativo), `resultados` (métrica, valor, línea base, diferencia, evidencia, figura, decisión, por qué) y `limites[3]`.
- **Inglés:** todos los textos admiten una versión `en`. Si falta, se muestra el español.

Capítulos de Mi historia en `src/content/capitulos/`: `numero`, `titulo`, `lugar`, `anio`, `medio` (imagen o URL de video), `texto`, `aprendizaje`, `abre_por_defecto`.

Crea **un proyecto de ejemplo** y **cinco capítulos de ejemplo** con textos de relleno, para que se pueda ver el sitio funcionando. José los reemplazará con su contenido real.

---

## 7. Comportamientos obligatorios

1. **Sonido apagado al cargar.** La música ambiente y el audio de la TV solo empiezan si la persona pulsa "activar" o "▶ Reproducir con sonido". El estado se guarda durante la visita.
2. **Videos fuera del repositorio:** se incrustan desde YouTube, con una carga ligera (miniatura primero y el reproductor solo al hacer clic).
3. **Secciones condicionales:**
   - Flechas del carrusel solo con más de 3 proyectos.
   - Filtros del índice solo con 6 o más.
   - "Abrir herramienta" y `03 · ÚSALO` solo si `tiene_herramienta`.
4. **Anclas:** "Contacto" (menú y botón) baja al pie. "ver ↓" baja a `02 · RESULTADOS`.
5. **Accesibilidad:**
   - HTML semántico y navegación por teclado.
   - Texto alternativo en las figuras.
   - Contraste AA.
   - Las animaciones respetan `prefers-reduced-motion`.
6. **Rendimiento:**
   - Imágenes en WebP o PNG optimizado, de máximo 1600 px de ancho, con `loading="lazy"`.
   - Fuentes con `display=swap`.

---

## 8. Qué NO hacer

- No cambies la estética, la paleta ni las tipografías por algo "más limpio" o "más moderno".
- No agregues secciones, páginas ni efectos que no estén aquí (blog, testimonios, partículas, cursores personalizados).
- No reproduzcas audio automáticamente.
- No uses scroll infinito ni scroll horizontal secuestrado.
- No dejes en producción textos de relleno, anotaciones del mockup ni etiquetas de estado de proyecto.
- No subas videos ni archivos pesados al repositorio.

---

## 9. Criterios de aceptación

- [ ] Las 5 páginas reproducen fielmente la disposición de los mockups en escritorio (1440 px).
- [ ] En 375 px de ancho todo se lee y funciona, sin scroll horizontal de la página.
- [ ] El selector de versión cambia entre general y técnico sin perder el proyecto.
- [ ] Agregar un proyecto nuevo es solo crear un archivo de contenido y subir sus imágenes.
- [ ] Las reglas condicionales funcionan (prueba con 3 y con 7 proyectos de ejemplo).
- [ ] El sitio se publica en GitHub Pages con un push a `main`.
- [ ] Lighthouse: rendimiento ≥ 90 y accesibilidad ≥ 95 en escritorio.

## 10. Cómo trabajar

1. Lee todo el brief y mira los 5 mockups antes de escribir código.
2. Propón la estructura de carpetas y los componentes, y **espera aprobación**.
3. Construye en este orden: tokens y componentes base (ventana, bisel, botón, tarjeta) → inicio → página de proyecto (general y técnico) → índice → Mi historia → versión móvil → inglés → despliegue.
4. Al terminar cada página, muestra una captura junto al mockup correspondiente para compararlas.
