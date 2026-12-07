import type { Idioma } from './idioma';

/** Textos fijos de interfaz. El contenido de proyectos y del sitio vive en src/content/. */
const ui = {
  'menu.historia': { es: 'Mi historia', en: 'My story' },
  'menu.proyectos': { es: 'Proyectos', en: 'Projects' },
  'menu.contacto': { es: 'Contacto', en: 'Contact' },
  'menu.boton': { es: 'Menú', en: 'Menu' },
  'menu.principal': { es: 'Menú principal', en: 'Main menu' },
  'menu.idioma': { es: 'Idioma', en: 'Language' },
  'logo.inicio': { es: 'Ir al inicio', en: 'Go to home' },
  'saltar': { es: 'Saltar al contenido', en: 'Skip to content' },

  'sonido.no': { es: 'Sonido: no', en: 'Sound: off' },
  'sonido.si': { es: 'Sonido: sí', en: 'Sound: on' },
  'sonido.activar': { es: 'Activar sonido', en: 'Turn sound on' },
  'sonido.apagar': { es: 'Apagar sonido', en: 'Turn sound off' },

  'hero.proyectos': { es: 'Ver proyectos ↓', en: 'See projects ↓' },
  'hero.cv': { es: 'Descargar CV ↓', en: 'Download CV ↓' },
  'hero.mas': { es: '˅ hay más por ver aquí abajo ˅', en: '˅ scroll for more ˅' },
  'consola.listo': { es: 'Listo.', en: 'Ready.' },

  'tv.reproducir': { es: '▶ Reproducir con sonido', en: '▶ Play with sound' },
  'tv.pausa': { es: 'PAUSA ❚❚', en: 'PAUSE ❚❚' },
  'video.reproducir': { es: 'Reproducir', en: 'Play' },
  'video.duracion': { es: 'Duración', en: 'Duration' },
  'video.youtube': { es: 'Ver en YouTube', en: 'Watch on YouTube' },

  'recientes.etiqueta': { es: 'PROYECTOS RECIENTES', en: 'RECENT PROJECTS' },
  'recientes.versiones': { es: 'Cada proyecto tiene dos versiones:', en: 'Each project has two versions:' },
  'recientes.y': { es: 'y', en: 'and' },
  'recientes.ver-todos': { es: 'Ver todos →', en: 'See all →' },
  proximamente: { es: 'Próximamente', en: 'Coming soon' },
  'recientes.de': { es: 'de', en: 'of' },
  'recientes.anterior': { es: 'Proyectos anteriores', en: 'Previous projects' },
  'recientes.siguiente': { es: 'Proyectos siguientes', en: 'Next projects' },

  'tarjeta.proyecto': { es: 'proyecto', en: 'project' },
  'tarjeta.resultado': { es: 'Resultado:', en: 'Result:' },
  'tarjeta.ver-video': { es: 'Ver el resumen general de', en: 'See the general summary of' },
  'version.general': { es: 'Resumen general', en: 'General summary' },
  'version.tecnico': { es: 'Resumen técnico', en: 'Technical summary' },
  'version.etiqueta': { es: 'Versión del resumen', en: 'Summary version' },

  // Las secciones de proyecto se numeran al armar la página (una sección sin contenido no aparece).
  'seccion.problema': { es: 'EL PROBLEMA', en: 'THE PROBLEM' },
  'seccion.camino': { es: 'EL CAMINO', en: 'THE PATH' },
  'seccion.usalo': { es: 'ÚSALO', en: 'USE IT' },
  'seccion.proceso': { es: 'EL PROCESO', en: 'THE PROCESS' },
  'seccion.resultados': { es: 'RESULTADOS', en: 'RESULTS' },
  'seccion.limites': { es: 'LÍMITES', en: 'LIMITS' },
  'cabecera.individual': { es: 'Proyecto individual', en: 'Solo project' },
  'ficha.con-ia': { es: 'CON IA', en: 'WITH AI' },
  'fuente': { es: 'fuente', en: 'source' },
  'resultados.ventana': { es: 'medido en', en: 'measured on' },
  'resultados.desliza': { es: 'Desliza la tabla para ver todas las columnas →', en: 'Swipe the table to see every column →' },
  'figura.ampliar': { es: 'ver en tamaño completo', en: 'view full size' },
  'resultados.tabla': { es: 'Tabla comparativa de resultados (desliza para ver todas las columnas)', en: 'Results comparison table (scroll to see every column)' },
  'seccion.capitulos': { es: '01 · CAPÍTULOS', en: '01 · CHAPTERS' },
  'seccion.llevo': { es: '02 · LO QUE ME LLEVO', en: '02 · WHAT I TAKE WITH ME' },

  'ficha.rol': { es: 'ROL', en: 'ROLE' },
  'ficha.datos': { es: 'DATOS', en: 'DATA' },
  'ficha.stack': { es: 'STACK', en: 'STACK' },
  'ficha.fecha': { es: 'FECHA', en: 'DATE' },
  'ficha.resultado': { es: 'RESULTADO', en: 'RESULT' },
  'ficha.ver': { es: 'ver ↓', en: 'see ↓' },
  'ficha.pdf': { es: 'descargar presentación (.pdf)', en: 'download presentation (.pdf)' },
  'ficha.herramienta': { es: 'Abrir herramienta ↗', en: 'Open tool ↗' },
  'ficha.github': { es: 'GitHub ↗', en: 'GitHub ↗' },

  'evidencia.verificado': { es: '✓ verificado', en: '✓ verified' },
  'evidencia.inferido': { es: '~ inferido', en: '~ inferred' },
  'problema.transcripcion': { es: 'Leer la transcripción', en: 'Read the transcript' },
  'limites.titulo': { es: 'Lo que este análisis no dice', en: 'What this analysis doesn\'t say' },
  'navegacion.anterior': { es: '← anterior', en: '← previous' },
  'navegacion.siguiente': { es: 'siguiente →', en: 'next →' },
  'navegacion.etiqueta': { es: 'Otros proyectos', en: 'Other projects' },
  'titulo.problema': { es: 'El problema en menos de {n} minutos', en: 'The problem in under {n} minutes (in Spanish)' },
  'titulo.problema-uno': { es: 'El problema en un minuto', en: 'The problem in one minute (in Spanish)' },
  'titulo.camino': { es: 'Cómo lo resolví', en: 'How I solved it' },
  'titulo.usalo': { es: 'Cómo usar la herramienta', en: 'How to use the tool' },
  'titulo.proceso': { es: 'Etapas, decisiones y figuras', en: 'Stages, decisions and figures' },
  'titulo.resultados': { es: 'A dónde llegué', en: 'Where I got to' },
  'version.visible': { es: 'VERSIÓN', en: 'VERSION' },
  'resultados.metrica': { es: 'MÉTRICA PRINCIPAL', en: 'MAIN METRIC' },
  'resultados.frente': { es: 'frente a la línea base', en: 'against the baseline' },
  'resultados.decision': { es: 'DECISIÓN', en: 'DECISION' },
  'limites.limite': { es: 'LÍMITE', en: 'LIMIT' },
  'etapa.lectura': { es: 'Lectura de la figura', en: 'Reading of the figure' },
  'usalo.capitulos': { es: 'Capítulos del recorrido', en: 'Walkthrough chapters' },

  'historia.anterior': { es: '◀ Capítulo anterior', en: '◀ Previous chapter' },
  'historia.siguiente': { es: 'Capítulo siguiente ▶', en: 'Next chapter ▶' },
  'historia.aprendizaje': { es: 'Aprendizaje clave', en: 'Key lesson' },
  'historia.cap': { es: 'CAP.', en: 'CH.' },
  'historia.videoteca': { es: 'VIDEOTECA', en: 'VIDEO LIBRARY' },
  'historia.capitulos': { es: 'Capítulos de mi historia', en: 'Chapters of my story' },
  'historia.principio': { es: 'PRINCIPIO', en: 'PRINCIPLE' },
  'perfil.base': { es: 'BASE', en: 'BASED IN' },
  'perfil.formacion': { es: 'FORMACIÓN', en: 'EDUCATION' },
  'perfil.foco': { es: 'FOCO', en: 'FOCUS' },
  'perfil.idiomas': { es: 'IDIOMAS', en: 'LANGUAGES' },
  'perfil.disponible': { es: 'BUSCO', en: 'OPEN TO' },
  'perfil.linkedin': { es: 'LinkedIn ↗', en: 'LinkedIn ↗' },

  'filtros.todas': { es: 'Todos', en: 'All' },
  'filtros.etiqueta': { es: 'FILTRAR', en: 'FILTER' },
  'filtros.categoria': { es: 'Filtrar por categoría', en: 'Filter by category' },
  'filtros.orden': { es: 'Ordenar', en: 'Sort' },
  'filtros.recientes': { es: 'Más recientes', en: 'Most recent' },
  'filtros.antiguos': { es: 'Más antiguos', en: 'Oldest first' },
  'filtros.proyectos': { es: 'proyectos', en: 'projects' },

  'pie.contacto': { es: 'CONTACTO', en: 'CONTACT' },
  'pie.escribeme': { es: 'Escríbeme', en: 'Write to me' },
  'pie.redes': { es: 'REDES', en: 'ELSEWHERE' },
  'pie.descargas': { es: 'DESCARGAS', en: 'DOWNLOADS' },
  'pie.cv': { es: 'CV en PDF ↓', en: 'CV in PDF ↓' },
  'pie.arriba': { es: 'volver arriba ↑', en: 'back to top ↑' },
  'pie.lema': { es: '# keep calm and ask why.', en: '# keep calm and ask why.' },
  'pie.musica': { es: 'Música', en: 'Music' },
  'pie.musicaDe': { es: 'de', en: 'by' },
  'pie.musicaVia': { es: 'vía', en: 'via' },

  'ruta.inicio': { es: '← inicio', en: '← home' },
  'ruta.proyectos': { es: 'proyectos', en: 'projects' },
  'ruta.historia': { es: 'mi historia', en: 'my story' },
  'ruta.etiqueta': { es: 'Ruta de navegación', en: 'Breadcrumb' },
} satisfies Record<string, { es: string; en: string }>;

export type ClaveUi = keyof typeof ui;

/** Texto de interfaz con respaldo al español si falta la traducción. */
export function tui(clave: ClaveUi, idioma: Idioma): string {
  const valor = ui[clave];
  return idioma === 'en' && valor.en ? valor.en : valor.es;
}

export const claves = Object.keys(ui) as ClaveUi[];
export const diccionario = ui;
