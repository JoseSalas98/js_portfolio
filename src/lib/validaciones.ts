/**
 * Validaciones cruzadas que Zod no cubre entrada por entrada (data-model.md,
 * "Validaciones cruzadas"). Lanzan Error con archivo y campo para que el build falle (FR-038).
 */
import type { CollectionEntry } from 'astro:content';

const ANCHO_MAXIMO = 1600;

const ANOTACIONES_MOCKUP = [
  '[MINIATURA DEL VIDEO]',
  'solo si el proyecto',
  'si aplica',
  'ABRE EN EL CAPÍTULO DEL CAMBIO',
  'SOLO SI EL PROYECTO TIENE HERRAMIENTA',
];
const CORCHETE_ARMAZON = /\[[^\]\n]+\]/;

type Proyecto = CollectionEntry<'proyectos'>;
type Capitulo = CollectionEntry<'capitulos'>;

function archivo(entrada: { filePath?: string; id: string }): string {
  return entrada.filePath ?? entrada.id;
}

function falla(donde: string, campo: string, mensaje: string): never {
  throw new Error(`[contenido] ${donde}: ${campo}: ${mensaje}`);
}

function esImagen(valor: unknown): valor is ImageMetadata {
  return typeof valor === 'object' && valor !== null && 'src' in valor && 'width' in valor && 'format' in valor;
}

/** Recorre un valor y llama `visitar` con la ruta de cada hoja. */
function recorrer(valor: unknown, ruta: string, visitar: (ruta: string, hoja: unknown) => void): void {
  if (esImagen(valor) || typeof valor !== 'object' || valor === null || valor instanceof Date) {
    visitar(ruta, valor);
    return;
  }
  if (Array.isArray(valor)) {
    valor.forEach((v, i) => recorrer(v, `${ruta}[${i}]`, visitar));
    return;
  }
  for (const [clave, v] of Object.entries(valor)) recorrer(v, ruta ? `${ruta}.${clave}` : clave, visitar);
}

function revisarImagenesYTextos(donde: string, datos: unknown, revisarRelleno: boolean): void {
  recorrer(datos, '', (ruta, hoja) => {
    if (esImagen(hoja) && hoja.width > ANCHO_MAXIMO) {
      falla(donde, ruta, `la imagen mide ${hoja.width}px de ancho; el máximo es ${ANCHO_MAXIMO}px`);
    }
    if (revisarRelleno && typeof hoja === 'string') {
      const anotacion = ANOTACIONES_MOCKUP.find((a) => hoja.toLowerCase().includes(a.toLowerCase()));
      if (anotacion) falla(donde, ruta, `contiene una anotación del mockup ("${anotacion}")`);
      if (CORCHETE_ARMAZON.test(hoja)) falla(donde, ruta, `contiene un texto de relleno entre corchetes ("${hoja.match(CORCHETE_ARMAZON)?.[0]}")`);
    }
  });
}

function modoPrueba(): boolean {
  return Boolean(process.env.PROYECTOS_PRUEBA);
}

export function validarProyectos(lista: Proyecto[]): void {
  const vistos = new Set<string>();
  for (const p of lista) {
    const donde = archivo(p);
    const nombre = donde.split('/').pop()?.replace(/\.ya?ml$/, '');
    if (nombre && nombre !== p.data.slug) {
      falla(donde, 'slug', `"${p.data.slug}" no coincide con el nombre del archivo ("${nombre}")`);
    }
    if (vistos.has(p.data.slug)) falla(donde, 'slug', `"${p.data.slug}" está repetido`);
    vistos.add(p.data.slug);
    revisarImagenesYTextos(donde, p.data, !modoPrueba());
  }
}

export function validarCapitulos(lista: Capitulo[]): void {
  const numeros = new Set<number>();
  for (const c of lista) {
    const donde = archivo(c);
    if (numeros.has(c.data.numero)) falla(donde, 'numero', `el capítulo ${c.data.numero} está repetido`);
    numeros.add(c.data.numero);
    revisarImagenesYTextos(donde, c.data, true);
  }
  const porDefecto = lista.filter((c) => c.data.abre_por_defecto);
  if (porDefecto.length > 1) {
    console.warn(
      `[contenido] Hay ${porDefecto.length} capítulos con abre_por_defecto: true; se usa el de menor número.`,
    );
  }
}

export function validarSitio(entrada: CollectionEntry<'sitio'>): void {
  revisarImagenesYTextos(archivo(entrada), entrada.data, true);
}
