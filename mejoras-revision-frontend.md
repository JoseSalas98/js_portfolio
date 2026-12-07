# Mejoras del portafolio tras la revisión de un colega frontend

**Origen:** revisión de un profesional frontend (diciembre de 2026). A diferencia de las objeciones de agentes evaluadores, esta revisión sí puede cambiar el diseño; José aprobó cada punto de esta lista.
**Alcance:** sitio Astro `js_portfolio` (ES y EN). Todo cambio debe funcionar en las dos versiones de idioma.
**Referencia visual del modo oscuro:** `referencia-modo-oscuro.png` (junto a este archivo).

## Reglas para todos los cambios

- Respetar `prefers-reduced-motion: reduce`: sin animaciones de aparición, escritura ni parallax; el contenido se muestra completo de entrada.
- Contraste mínimo WCAG AA (4,5:1 en texto normal) en los dos modos; las pruebas de axe y Lighthouse del repositorio deben seguir pasando.
- Sin saltos de diseño (CLS) al cargar ni al animar.
- Nada de contenido nuevo inventado: los textos salen de los existentes o se marcan para que José los escriba.
- Antes de cambiar la disposición de una página (fase 2), proponer la maqueta y esperar la aprobación de José.

## Fase 1. Cambios rápidos

### 1.1 Barra superior fija
- `BarraSuperior.astro`: la barra queda visible al hacer scroll (`position: sticky; top: 0`), con fondo opaco y una sombra o borde que aparece solo después de bajar.
- Los destinos de los anclajes no deben quedar tapados por la barra (`scroll-margin-top` con la altura de la barra).
- **Hecho cuando:** en escritorio y móvil, la barra está siempre visible y los enlaces internos llevan al título correcto, sin taparlo.

### 1.2 Quitar el enlace "Contacto" del héroe
- En el héroe del inicio se quita el enlace "Contacto" junto a "Ver proyectos" y "Descargar CV": con la barra fija, "Contacto" ya está siempre arriba.

### 1.3 Logros que se escriben solos
- No se agrega otra consola. Las líneas que ya están dentro de `logros.txt` aparecen una por una con el mismo efecto de escritura de la consola `keep_calm.exe`, cuando la ventana entra en pantalla.
- El texto completo debe existir en el HTML desde el inicio (para lectores de pantalla y buscadores); el efecto es solo visual.
- **Hecho cuando:** al llegar a `logros.txt`, las tres líneas se escriben en orden; con movimiento reducido, se ven completas de inmediato.

### 1.4 Aviso de desplazamiento más visible
- El aviso "hay más por ver aquí abajo" / "there's more below" se hace más visible, con un movimiento leve (rebote suave), y se oculta al empezar a bajar.

## Fase 2. Disposición y espacios en blanco

Criterio general del colega: no dejar espacios en blanco grandes; ordenar los elementos en tarjetas que llenen el ancho, como en un tablero.

### 2.1 Inicio
- Hay un hueco grande en la columna derecha, debajo del TV.
- Opción sugerida: subir `logros.txt` a la columna derecha, bajo el TV, para equilibrar las dos columnas. Otras opciones: TV más grande, o llevar la disponibilidad y los botones a la columna derecha.

### 2.2 Proyectos recientes (inicio) e índice de proyectos
- La cuadrícula es de 3 columnas y solo hay 1 proyecto publicado. Los espacios libres se llenan con tarjetas "Próximamente" / "Coming soon": solo ese texto, sin nombres de proyectos, con borde punteado y el estilo de tarjeta vacía.
- Índice de proyectos: hay un hueco a la derecha del título "Proyectos". Proponer qué ocupa ese espacio (por ejemplo, una ventana corta que explique las dos versiones de cada proyecto, Resumen general y Resumen técnico) o rediseñar la cabecera para que no quede el hueco.

### 2.3 Mi historia
- Hay un hueco grande bajo la introducción, a la izquierda de `perfil.txt`.
- Proponer cómo usarlo; por ejemplo, subir la nota "La cuento por capítulos…" y la lista de capítulos de la videoteca.

### 2.4 Videoteca (Mi historia)
- Los botones de navegación del reproductor se cortan.
- Los lomos de las cintas VHS se hacen más gruesos, de modo que la columna de cintas mida lo mismo que el video en su tamaño normal (16:9).
- El reproductor queda solo con el video y un título pequeño: se quitan la descripción, la cita y los botones anterior/siguiente (las cintas ya sirven para navegar).

### 2.5 Páginas de cada proyecto
- Revisar el resumen general y el resumen técnico con el mismo criterio: identificar los huecos (por ejemplo, junto a la ficha de la cabecera) y proponer una disposición sin espacios vacíos grandes.

## Fase 3. Funcionalidades nuevas

### 3.1 Modo claro y oscuro
- Botón en la barra superior (icono de luna/sol) para alternar; por defecto sigue la preferencia del sistema; la elección se guarda en el navegador y se aplica antes de pintar la página, sin parpadeo.
- El modo claro es la paleta actual (`tokens.css`). El modo oscuro no es la inversa: usa la misma familia de colores con los papeles cambiados.

Paleta oscura propuesta (equivalencias de `tokens.css`):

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

- En modo oscuro, el interior de la consola `keep_calm.exe` y el de `logros.txt` van en claro, para que contrasten con el fondo: fondo #F1E8D8 / #E6DCC8, texto #2A221D y "why" en #8E4424.
- El interior del TV y de los reproductores sigue oscuro en los dos modos (ahí va la miniatura del video).
- El pie, que ya es oscuro, se mantiene igual en los dos modos.
- **Hecho cuando:** todas las páginas, en ES y EN, se ven bien en los dos modos, y las pruebas de contraste pasan.

### 3.2 Parallax y aparición al hacer scroll en el inicio y el resumen técnico
- Solo en dos páginas, en ES y EN: el inicio y el resumen técnico de cada proyecto (que tiene mucho texto y gana ritmo con el efecto). En Mi historia, el índice de proyectos y el resumen general no se aplica.
- Parallax: las capas se mueven a velocidades distintas al hacer scroll (fondo y decoración más lento, ventanas, tarjetas, TV y figuras un poco más rápido), para dar profundidad mientras se baja por la página.
- Aparición: las secciones, ventanas y tarjetas entran con un desplazamiento y una transparencia leves cuando llegan a pantalla (IntersectionObserver, como ya se usa en `carrusel.ts`).
- Implementarlo una sola vez como comportamiento común (un script y unas clases o atributos reutilizables), de modo que cualquier componente nuevo lo herede sin código extra.
- El movimiento del texto es menor que el de las demás capas, para que siempre se lea sin esfuerzo; sin saltos de diseño ni pérdida de fluidez en móvil.
- **Hecho cuando:** al recorrer el inicio y el resumen técnico, los elementos aparecen y se desplazan con profundidad de forma consistente; con movimiento reducido, todo se ve estático y completo.

### 3.3 Formulario de contacto
- En el pie de contacto, un formulario con nombre, email, mensaje y botón "Enviar" / "Send message", para que el visitante no tenga que abrir otra aplicación.
- GitHub Pages es estático: el envío necesita un servicio externo gratuito (Formspree o Web3Forms). José crea la cuenta y elige el servicio.
- Validación en el navegador, campo trampa contra spam, y estados visibles de enviando, enviado y error, en los dos idiomas.
- El correo sigue visible como alternativa.

## Fase 4. Después

### 4.1 Kit de componentes (UI kit)
- Prioridad baja. Ya existe una base: los componentes de `src/componentes/base` y la carpeta `kit-portafolio`. Más adelante, documentarlos en una página interna con cada componente y sus variantes.
