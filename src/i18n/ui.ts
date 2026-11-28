import type { Idioma } from './idioma';

/** Textos fijos de interfaz. El contenido de proyectos y del sitio vive en src/content/. */
const ui = {
  'menu.historia': { es: 'Mi historia', en: '' },
  'menu.proyectos': { es: 'Proyectos', en: '' },
  'menu.contacto': { es: 'Contacto', en: '' },
  'menu.inicio': { es: 'Inicio', en: '' },
  'menu.principal': { es: 'Menú principal', en: '' },
  'menu.idioma': { es: 'Idioma', en: '' },
  'logo.inicio': { es: 'Ir al inicio', en: '' },
  'saltar': { es: 'Saltar al contenido', en: '' },

  'sonido.no': { es: 'Sonido: no', en: '' },
  'sonido.si': { es: 'Sonido: sí', en: '' },
  'sonido.activar': { es: 'activar', en: '' },
  'sonido.apagar': { es: 'apagar', en: '' },

  'hero.cv': { es: 'Descargar CV ↓', en: '' },
  'hero.contacto': { es: 'Contacto', en: '' },
  'hero.mas': { es: '˅ hay más por ver aquí abajo ˅', en: '' },
  'consola.listo': { es: 'Listo.', en: '' },

  'tv.reproducir': { es: '▶ Reproducir con sonido', en: '' },
  'tv.pausa': { es: 'PAUSA ❚❚', en: '' },
  'video.reproducir': { es: 'Reproducir', en: '' },
  'video.youtube': { es: 'Ver en YouTube', en: '' },

  'recientes.etiqueta': { es: 'PROYECTOS RECIENTES', en: '' },
  'recientes.versiones': { es: 'Cada proyecto tiene dos versiones:', en: '' },
  'recientes.y': { es: 'y', en: '' },
  'recientes.ver-todos': { es: 'Ver todos →', en: '' },
  'recientes.de': { es: 'de', en: '' },
  'recientes.anterior': { es: 'Proyectos anteriores', en: '' },
  'recientes.siguiente': { es: 'Proyectos siguientes', en: '' },

  'tarjeta.proyecto': { es: 'proyecto', en: '' },
  'tarjeta.resultado': { es: 'Resultado:', en: '' },
  'tarjeta.ver-video': { es: 'Ver el resumen general de', en: '' },
  'version.general': { es: 'Resumen general', en: '' },
  'version.tecnico': { es: 'Resumen técnico', en: '' },
  'version.etiqueta': { es: 'Versión del resumen', en: '' },

  'seccion.problema': { es: '01 · EL PROBLEMA', en: '' },
  'seccion.camino': { es: '02 · EL CAMINO', en: '' },
  'seccion.usalo': { es: '03 · ÚSALO', en: '' },
  'seccion.proceso': { es: '01 · EL PROCESO', en: '' },
  'seccion.resultados': { es: '02 · RESULTADOS', en: '' },
  'seccion.limites': { es: '03 · LÍMITES', en: '' },
  'seccion.capitulos': { es: '01 · CAPÍTULOS', en: '' },
  'seccion.llevo': { es: '02 · LO QUE ME LLEVO', en: '' },

  'ficha.rol': { es: 'ROL', en: '' },
  'ficha.datos': { es: 'DATOS', en: '' },
  'ficha.stack': { es: 'STACK', en: '' },
  'ficha.fecha': { es: 'FECHA', en: '' },
  'ficha.resultado': { es: 'RESULTADO', en: '' },
  'ficha.ver': { es: 'ver ↓', en: '' },
  'ficha.pdf': { es: 'descargar presentación (.pdf)', en: '' },
  'ficha.herramienta': { es: 'Abrir herramienta ↗', en: '' },
  'ficha.github': { es: 'GitHub ↗', en: '' },

  'evidencia.verificado': { es: '✓ verificado', en: '' },
  'evidencia.inferido': { es: '~ inferido', en: '' },
  'problema.transcripcion': { es: 'Leer la transcripción', en: '' },
  'limites.titulo': { es: 'Lo que este análisis no dice', en: '' },
  'navegacion.anterior': { es: '← anterior', en: '' },
  'navegacion.siguiente': { es: 'siguiente →', en: '' },
  'navegacion.etiqueta': { es: 'Otros proyectos', en: '' },
  'titulo.problema': { es: 'En un minuto', en: '' },
  'titulo.camino': { es: 'Cómo lo resolví', en: '' },
  'titulo.usalo': { es: 'Cómo usar la herramienta', en: '' },
  'titulo.proceso': { es: 'Etapas, decisiones y figuras', en: '' },
  'titulo.resultados': { es: 'A dónde llegué', en: '' },
  'version.visible': { es: 'VERSIÓN', en: '' },
  'resultados.metrica': { es: 'MÉTRICA PRINCIPAL', en: '' },
  'resultados.frente': { es: 'frente a la línea base', en: '' },
  'resultados.decision': { es: 'DECISIÓN', en: '' },
  'limites.limite': { es: 'LÍMITE', en: '' },
  'etapa.lectura': { es: 'Lectura de la figura', en: '' },
  'usalo.capitulos': { es: 'Capítulos del recorrido', en: '' },

  'historia.anterior': { es: '◀ Capítulo anterior', en: '' },
  'historia.siguiente': { es: 'Capítulo siguiente ▶', en: '' },
  'historia.aprendizaje': { es: 'Aprendizaje clave', en: '' },
  'historia.cap': { es: 'CAP.', en: '' },
  'historia.videoteca': { es: 'VIDEOTECA', en: '' },
  'historia.capitulos': { es: 'Capítulos de mi historia', en: '' },
  'historia.principio': { es: 'PRINCIPIO', en: '' },
  'perfil.base': { es: 'BASE', en: '' },
  'perfil.formacion': { es: 'FORMACIÓN', en: '' },
  'perfil.foco': { es: 'FOCO', en: '' },
  'perfil.idiomas': { es: 'IDIOMAS', en: '' },
  'perfil.linkedin': { es: 'LinkedIn ↗', en: '' },

  'filtros.todas': { es: 'Todos', en: '' },
  'filtros.etiqueta': { es: 'FILTRAR', en: '' },
  'filtros.categoria': { es: 'Filtrar por categoría', en: '' },
  'filtros.orden': { es: 'Ordenar', en: '' },
  'filtros.recientes': { es: 'Más recientes', en: '' },
  'filtros.antiguos': { es: 'Más antiguos', en: '' },
  'filtros.proyectos': { es: 'proyectos', en: '' },

  'pie.contacto': { es: 'CONTACTO', en: '' },
  'pie.escribeme': { es: 'Escríbeme', en: '' },
  'pie.redes': { es: 'REDES', en: '' },
  'pie.descargas': { es: 'DESCARGAS', en: '' },
  'pie.donde': { es: 'DÓNDE ESTOY', en: '' },
  'pie.cv': { es: 'CV en PDF ↓', en: '' },
  'pie.arriba': { es: 'volver arriba ↑', en: '' },
  'pie.lema': { es: '# keep calm and ask why.', en: '' },
  'pie.hora': { es: 'Hora local', en: '' },

  'ruta.inicio': { es: '← inicio', en: '' },
  'ruta.proyectos': { es: 'proyectos', en: '' },
  'ruta.historia': { es: 'mi historia', en: '' },
  'ruta.etiqueta': { es: 'Ruta de navegación', en: '' },
} satisfies Record<string, { es: string; en: string }>;

export type ClaveUi = keyof typeof ui;

/** Texto de interfaz con respaldo al español si falta la traducción. */
export function tui(clave: ClaveUi, idioma: Idioma): string {
  const valor = ui[clave];
  return idioma === 'en' && valor.en ? valor.en : valor.es;
}

export const claves = Object.keys(ui) as ClaveUi[];
export const diccionario = ui;
