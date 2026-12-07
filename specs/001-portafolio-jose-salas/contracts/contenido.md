# Contrato: archivos de contenido

Interfaz pública del sitio hacia quien lo mantiene (José): qué archivos crear y con qué forma. Los
campos y reglas están en [data-model.md](../data-model.md); aquí se fija la ubicación, la forma
YAML y el comportamiento ante errores.

## Ubicación

```text
src/content/
├── proyectos/
│   ├── <slug>.yml              # 1 archivo por proyecto
│   └── <slug>/                 # imágenes de ese proyecto
│       ├── miniatura.webp
│       └── fig-*.webp
├── capitulos/
│   ├── 01-<slug>.yml           # 1 archivo por capítulo
│   └── img/                    # fotos y pósters de capítulos
└── sitio/
    ├── sitio.yml               # datos personales y textos del sitio
    └── img/                    # póster de la TV
public/
├── audio/ambiente.mp3          # música ambiente (< 1 MB)
└── descargas/                  # cv-es.pdf, cv-en.pdf, transcripciones, PDFs de proyectos
tests/fixtures/proyectos/       # p01-…yml … p07-…yml, solo modo de prueba
```

## Proyecto: ejemplo mínimo válido

```yaml
slug: prediccion-demanda
fecha: 2025-09-15
categoria: { es: Pronóstico, en: Forecasting }
nombre: { es: Predicción de demanda, en: Demand forecasting }
tiene_herramienta: true

problema: Las tiendas pedían inventario a ojo y se quedaban sin producto.
resultado: Error de pronóstico 18 % menor que el método anterior.
stack: [Python, pandas, LightGBM]
miniatura: ./prediccion-demanda/miniatura.webp
miniatura_alt: Gráfica de demanda semanal real frente a la predicha.

intro_general: …
intro_tecnica: …
resultado_general: …
nota_alcance: …
ficha:
  rol: Científico de datos (proyecto individual)
  datos: 3 años de ventas diarias de 40 tiendas
  resultado_tecnico: MAPE 11.2 % vs. 13.7 % base
enlaces:
  github: https://github.com/JoseSalas98/prediccion-demanda
  herramienta: https://…
  pdf: /descargas/prediccion-demanda.pdf

video_problema:
  url: https://www.youtube.com/watch?v=XXXXXXXXXXX
  duracion: "1:30"
  transcripcion: /descargas/prediccion-demanda-transcripcion.txt

general:
  texto_camino: …
  etapas:
    - { titulo: Entender el pedido, texto: …, icono: pregunta }
    - { titulo: Limpiar los datos, texto: …, icono: datos }

video_uso:
  url: https://youtu.be/YYYYYYYYYYY
  duracion: "3:10"
  capitulos:
    - { inicio: "0:00", titulo: Cargar un archivo }
    - { inicio: "1:05", titulo: Leer el pronóstico }

tecnico:
  etapas:
    - titulo: Validación temporal
      decision: Validación por ventanas deslizantes en lugar de k-fold.
      dato_clave: 12 ventanas de 4 semanas
      evidencia: verificado
      lectura: El error se mantiene estable en todas las ventanas.
      figuras:
        - archivo: ./prediccion-demanda/fig-ventanas.webp
          nombre_ventana: error_por_ventana.png
          tipo: grafica
          alt: Barras del error por ventana, entre 10 % y 12 %.
  resultados:
    metrica: MAPE
    valor: "11.2 %"
    linea_base: "13.7 %"
    diferencia: "−2.5 pts"
    evidencia: verificado
    figura: { archivo: ./prediccion-demanda/fig-comparacion.webp, nombre_ventana: comparacion.png, tipo: grafica, alt: … }
    decision: Usar el modelo en producción para 40 tiendas.
    por_que: …
  limites:
    - No dice qué pasa en tiendas nuevas sin historial.
    - …
    - …
```

## Capítulo: ejemplo

```yaml
numero: 3
titulo: { es: De la aeronáutica a los datos, en: From aeronautics to data }
lugar: Bogotá
anio: 2021
medio: { tipo: imagen, archivo: ./img/cap03.webp, alt: … }
texto: …
aprendizaje: …
abre_por_defecto: true
```

## Comportamiento ante errores (FR-038)

- Un campo faltante, de tipo incorrecto o que viola una validación cruzada hace **fallar
  `astro build`** con un mensaje que incluye la ruta del archivo y el campo
  (p. ej. `proyectos → prediccion-demanda.yml: tecnico.limites: debe tener exactamente 3`).
- Una anotación del mockup o un corchete de armazón en la construcción normal también falla
  (validación 7 del data model).
- El CI no publica si el build falla.

## Compatibilidad

- Agregar campos opcionales nuevos es compatible. Renombrar o volver obligatorio un campo es un
  cambio incompatible: se documenta en el `README.md` y se migran los archivos existentes en el
  mismo commit.

## Revisión 2: formulario de contacto (`sitio.yml`)

```yaml
contacto:
  # ...campos existentes...
  formulario:            # opcional; sin este bloque no se muestra el formulario
    servicio: formspree  # o web3forms
    id: xyzabcd          # id del formulario (Formspree) o clave pública de acceso (Web3Forms)
```

Errores que rompen el build: `servicio` fuera de la lista, `id` vacío o con espacios.
