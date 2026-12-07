# Data Model: Portafolio web de José Salas

**Feature**: [spec.md](./spec.md) · **Plan**: [plan.md](./plan.md) · **Fecha**: 2026-11-28

Fuente: sección 6 del brief, Key Entities de la especificación y aclaraciones de la sesión
2026-11-28. Todo vive en archivos YAML validados al construir (FR-038). El esquema formal y un
ejemplo completo están en [contracts/contenido.md](./contracts/contenido.md).

## Tipos comunes

| Tipo | Forma | Regla |
|---|---|---|
| `Texto` | `"cadena"` o `{ es: "…", en?: "…" }` | Se normaliza a `{ es, en? }`. `es` es obligatorio y no vacío. En inglés se muestra `en` si existe; si no, `es` (FR-043). |
| `Imagen` | ruta relativa al YAML (`./<slug>/archivo.webp`) | Debe existir; WebP o PNG; ≤ 1600 px de ancho (se valida en build). |
| `Evidencia` | `verificado` \| `inferido` | Cualquier otro valor rompe el build. |
| `Fecha` | `AAAA-MM-DD` | Se convierte a fecha. |
| `URLYouTube` | URL de YouTube | Se extrae el id de video; URL sin id válido rompe el build. |
| `Duracion` | `m:ss` o `h:mm:ss` | Formato validado. |

## Proyecto (`src/content/proyectos/<slug>.yml`)

| Campo | Tipo | Oblig. | Notas |
|---|---|---|---|
| `slug` | string kebab-case | sí | Debe coincidir con el nombre del archivo. Es el `id` de la entrada y el segmento de ruta. Único. |
| `fecha` | Fecha | sí | Ordena y numera. |
| `categoria` | Texto | sí | Se usa en tarjeta, etiqueta "año · tipo" y filtros. La clave del filtro es `categoria.es` normalizado. |
| `nombre` | Texto | sí | |
| `tiene_herramienta` | boolean | sí | Si `true`, exige `enlaces.herramienta` y `video_uso`. |
| `problema` | Texto | sí | Una línea en la tarjeta. |
| `resultado` | Texto | sí | Línea de resultado de la tarjeta. |
| `stack` | string[] (1–6) | sí | Etiquetas de stack (tarjeta y ficha). |
| `miniatura` | Imagen 16:9 | sí | Tarjeta, navegación anterior/siguiente y póster del video del problema. |
| `miniatura_alt` | Texto | sí | Texto alternativo de la miniatura. |
| `intro_general` | Texto | sí | |
| `intro_tecnica` | Texto | sí | |
| `resultado_general` | Texto | sí | Línea de resultado de la cabecera general. |
| `nota_alcance` | Texto | sí | Nota con borde óxido. |
| `ficha.rol` | Texto | sí | |
| `ficha.datos` | Texto | sí | |
| `ficha.resultado_tecnico` | Texto | sí | Fila RESULTADO de la ficha técnica ("[métrica] vs. base"). |
| `enlaces.github` | URL | sí | |
| `enlaces.herramienta` | URL | condicional | Obligatorio si `tiene_herramienta`. |
| `enlaces.pdf` | ruta en `public/` o URL | no | Si falta, no aparece "descargar presentación (.pdf)". |
| `video_problema` | Video | sí | Ver entidad Video. |
| `general.texto_camino` | Texto | sí | Texto breve de `02 · EL CAMINO`. |
| `general.etapas` | EtapaGeneral[] (2–8) | sí | |
| `video_uso` | VideoConCapitulos | condicional | Obligatorio si `tiene_herramienta`; prohibido si no. |
| `tecnico.etapas` | EtapaTecnica[] (2–8) | sí | |
| `tecnico.resultados` | Resultados | sí | |
| `tecnico.limites` | Texto[] (exactamente 3) | sí | FR-025. |

La "fecha" de la ficha se muestra a partir de `fecha` (mes y año); el "stack" de la ficha es el
mismo `stack`.

### EtapaGeneral

| Campo | Tipo | Oblig. | Notas |
|---|---|---|---|
| `titulo` | Texto | sí | |
| `texto` | Texto | sí | Dos líneas en lenguaje sencillo. |
| `icono` | `datos` \| `pregunta` \| `analisis` \| `modelo` \| `herramienta` \| `entrega` | no | Ícono del nodo; por defecto `datos`. El número se deriva de la posición. |

No existe campo de estado: todas las etapas se muestran completas (FR-019).

### EtapaTecnica

| Campo | Tipo | Oblig. | Notas |
|---|---|---|---|
| `titulo` | Texto | sí | |
| `decision` | Texto | sí | Decisión técnica. |
| `dato_clave` | Texto | sí | |
| `evidencia` | Evidencia | sí | Etiqueta ✓ verificado / ~ inferido. |
| `lectura` | Texto | condicional | Obligatoria si hay al menos una figura. |
| `figuras` | Figura[] (0–2) | no | Por defecto `[]`. |

### Figura

| Campo | Tipo | Oblig. | Notas |
|---|---|---|---|
| `archivo` | Imagen | sí | |
| `nombre_ventana` | string | sí | Nombre de archivo de la barra de título (p. ej. `curva_roc.png`). |
| `tipo` | `grafica` \| `arquitectura` \| `modulos` \| `clases` \| `tabla` | sí | |
| `alt` | Texto | sí | Texto alternativo (FR-050). |

### Resultados

| Campo | Tipo | Oblig. | Notas |
|---|---|---|---|
| `metrica` | Texto | sí | Nombre de la métrica. |
| `valor` | string | sí | Valor mostrado en grande (p. ej. `0.87`). |
| `linea_base` | string | sí | |
| `diferencia` | string | sí | P. ej. `+12 pts`. |
| `evidencia` | Evidencia | sí | |
| `figura` | Figura | sí | Gráfica o tabla comparativa. |
| `decision` | Texto | sí | |
| `por_que` | Texto | sí | |

### Video / VideoConCapitulos

| Campo | Tipo | Oblig. | Notas |
|---|---|---|---|
| `url` | URLYouTube | sí | |
| `duracion` | Duracion | sí | Se muestra en la miniatura de la tarjeta (video del problema). |
| `transcripcion` | ruta o URL | sí en `video_problema` | Enlace a la transcripción. |
| `poster` | Imagen | no | Por defecto, la `miniatura` del proyecto. |
| `capitulos` | `{ inicio: Duracion, titulo: Texto }[]` (1–12) | sí en `video_uso` | Saltos dentro del video. |

## Capítulo (`src/content/capitulos/<NN>-<slug>.yml`)

| Campo | Tipo | Oblig. | Notas |
|---|---|---|---|
| `numero` | entero 1–99 | sí | Único. Ordena la videoteca y forma `capitulo_NN.vhs`. |
| `titulo` | Texto | sí | |
| `lugar` | Texto | sí | |
| `anio` | entero o string (`2019` o `2019–2021`) | sí | |
| `medio` | `{ tipo: imagen, archivo: Imagen, alt: Texto }` o `{ tipo: video, url: URLYouTube, poster: Imagen, alt: Texto }` | sí | Foto o clip del reproductor. |
| `texto` | Texto | sí | |
| `aprendizaje` | Texto | sí | |
| `abre_por_defecto` | boolean | no | Por defecto `false`. |

**Regla**: si hay varios `abre_por_defecto: true`, se usa el de menor `numero` y el build emite
un aviso; si no hay ninguno, abre el capítulo de menor `numero` (Edge Cases).

## Datos del sitio (`src/content/sitio/sitio.yml`, una sola entrada)

| Campo | Tipo | Notas |
|---|---|---|
| `persona.nombre`, `persona.rol`, `persona.especialidad` | Texto | Hero y metadatos. |
| `contacto.correo` | email | `mailto:` del botón Escríbeme. |
| `contacto.llamado` | Texto | Llamado a la acción del pie. |
| `contacto.ciudad`, `contacto.disponibilidad` | Texto | Columna "Dónde estoy". |
| `contacto.zona_horaria` | string IANA (p. ej. `America/Bogota`) | Hora local en vivo (validada con `Intl`). |
| `redes` | `{ nombre: string, url: URL }[]` (1–4) | Columna Redes; incluye LinkedIn y GitHub. |
| `descargas.cv` | `{ es: ruta, en?: ruta }` | CV por idioma con respaldo al español (FR-043a). |
| `descargas.otros` | `{ nombre: Texto, ruta: string }[]` | Opcional. |
| `tv.video` | Video | Historia de la TV (YouTube). `poster` obligatorio. |
| `tv.subtitulo` | Texto | Línea de subtítulo visible antes de reproducir. |
| `inicio.titulo_proyectos` | Texto | Título de "Proyectos recientes". |
| `indice.titulo`, `indice.intro` | Texto | Cabecera del índice. |
| `historia.titulo`, `historia.intro`, `historia.nota_contexto`, `historia.titulo_capitulos`, `historia.titulo_principios` | Texto | Cabecera y títulos de Mi historia. |
| `perfil.base`, `perfil.formacion`, `perfil.foco`, `perfil.idiomas` | Texto | Ventana `perfil.txt`. |
| `perfil.linkedin` | URL | Botón LinkedIn. |
| `principios` | `{ titulo?: Texto, texto: Texto }[]` (exactamente 3) | `02 · LO QUE ME LLEVO`. |

Los textos de interfaz fijos (etiquetas de botones, "Resumen general", "hay más por ver aquí
abajo", etiquetas de sección) no son contenido del sitio: viven en el diccionario
`src/i18n/ui.ts` con su versión `es` y `en`.

## Derivados (calculados en build, no se escriben a mano)

| Derivado | Regla |
|---|---|
| Orden de listado | `fecha` descendente; empate → `slug` ascendente. Inicio, índice (por defecto) y anterior/siguiente (FR-012a). |
| Número `proyecto 0N` | Posición en orden `fecha` ascendente (empate → `slug`), empezando en 1, con dos dígitos. Fijo al agregar proyectos más recientes (FR-012). |
| Proyectos recientes | Los 6 primeros del orden de listado (FR-011). |
| ¿Carrusel? | `recientes.length > 3`. |
| ¿Filtros? | `proyectos.length >= 6` (FR-015). |
| Categorías del filtro | Valores únicos de `categoria`, en orden alfabético. |
| Anterior / siguiente | Vecinos en el orden de listado; en los extremos solo existe uno; con un solo proyecto, ninguno. |
| Capítulo inicial | Ver regla de Capítulo. |
| CV del idioma | `descargas.cv[idioma] ?? descargas.cv.es`. |

## Validaciones cruzadas (rompen el build)

1. `slug` ≠ nombre de archivo, o slug repetido.
2. `tiene_herramienta: true` sin `enlaces.herramienta` o sin `video_uso`; o `false` con `video_uso`.
3. `tecnico.limites` con un número de elementos distinto de 3; `principios` distinto de 3.
4. Etapa técnica con figuras pero sin `lectura`.
5. `numero` de capítulo repetido.
6. Imagen inexistente o de más de 1600 px de ancho.
7. En la construcción normal (sin `PROYECTOS_PRUEBA`; ver variables en plan.md y research R11), cualquier texto que contenga una anotación
   del mockup de la lista negra (`[MINIATURA DEL VIDEO]`, `solo si el proyecto`, `si aplica`,
   `ABRE EN EL CAPÍTULO DEL CAMBIO`, `SOLO SI EL PROYECTO TIENE HERRAMIENTA`) o un corchete de
   armazón (`[Nombre del proyecto]`, `[Etapa N]`, `[0.00]`) (FR-040, SC-009).

## Ciclo de vida

No hay estados ni transiciones: el contenido es estático y se publica tal cual al hacer push a
`main`. Los únicos estados son de interfaz y viven en el navegador: sonido (`apagado` ⇄
`activado`, por pestaña) y capítulo seleccionado (no persistente).

---

## Revisión 2 (2026-12-06)

### Datos del sitio: campo nuevo (rama `feature_012/formulario_contacto`)

| Campo | Tipo | Notas |
|---|---|---|
| `contacto.formulario` | `{ servicio: 'formspree' \| 'web3forms', id: string }`, **opcional** | Si falta, el formulario no se renderiza (R19). `id` no es secreto: es el id público del formulario o la clave pública de acceso. |

Validación: `id` no vacío, sin espacios; con `servicio: formspree`, solo letras y números.

### Capítulo: campos que dejan de mostrarse

`texto` y `aprendizaje` siguen en el esquema y en los archivos, pero el reproductor ya no los
muestra (FR-027). No se borran: siguen sirviendo de guion de cada video y se pueden volver a usar.

### Estados de interfaz nuevos (en el navegador, no son contenido)

| Estado | Valores | Dónde vive | Persistencia |
|---|---|---|---|
| Modo | `claro` \| `oscuro` \| sin elegir (sigue al sistema) | `localStorage['tema']` y `html[data-tema]` | Entre visitas, mismo navegador (FR-070). |
| Desplazado | presente \| ausente | `html[data-desplazado]` | Ninguna; se recalcula en cada página. |
| Escritura de logros | pendiente → escribiendo → terminada | atributo en la ventana | Una vez por carga de página. |
| Aparición | oculto → visible (nunca vuelve) | clase en cada `[data-aparece]` | Una vez por carga de página. |
| Envío del formulario | inactivo → enviando → enviado \| error; error → inactivo al editar | `data-estado` en el `<form>` | Ninguna; lo escrito se conserva tras un error. |

### Mensaje de contacto (no se guarda en el sitio)

| Campo | Regla |
|---|---|
| `nombre` | Obligatorio, 1–100 caracteres. |
| `email` | Obligatorio, formato de email, ≤ 254 caracteres. |
| `mensaje` | Obligatorio, 1–5000 caracteres. |
| `idioma` | Oculto: `es` \| `en`, el de la página. |
| campo trampa | Oculto; si llega con valor, el servicio descarta el envío. |

### Derivados nuevos

| Derivado | Regla |
|---|---|
| Huecos "Próximamente" en el inicio | Sin carrusel (≤ 3 recientes): `3 − n`; con carrusel: 0. |
| Huecos "Próximamente" en el índice | `(3 − n mod 3) mod 3`; se ocultan con un filtro activo. |
| ¿Formulario? | `contacto.formulario` definido. |
| ¿Profundidad? | La vista es `Inicio` o `ProyectoTecnico`. |

### Textos de interfaz nuevos (`src/i18n/ui.ts`, ES y EN)

`tema.activar_oscuro`, `tema.activar_claro`, `proximamente` ("Próximamente" / "Coming soon"),
`formulario.nombre`, `formulario.email`, `formulario.mensaje`, `formulario.enviar` ("Enviar" /
"Send message"), `formulario.enviando`, `formulario.enviado`, `formulario.error`,
`formulario.error_correo` (ofrece el correo), y un mensaje de error por campo
(`formulario.falta_nombre`, `formulario.email_invalido`, `formulario.falta_mensaje`). José revisa
la redacción en la maqueta; ningún texto de contenido es nuevo (FR-063).
