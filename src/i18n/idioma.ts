export type Idioma = 'es' | 'en';

/** Texto bilingüe normalizado: español obligatorio, inglés opcional. */
export type Texto = { es: string; en?: string };

export const IDIOMAS: Idioma[] = ['es', 'en'];

/**
 * Idiomas con páginas publicadas. Mientras un idioma no esté aquí, el selector lo muestra
 * desactivado para no generar enlaces rotos (T034). T095 agrega 'en'.
 */
export const IDIOMAS_PUBLICADOS: Idioma[] = ['es', 'en'];

/** Devuelve el texto en el idioma pedido; si falta el inglés, cae al español (FR-043). */
export function t(texto: Texto | string | undefined, idioma: Idioma): string {
  if (texto === undefined) return '';
  if (typeof texto === 'string') return texto;
  return idioma === 'en' && texto.en ? texto.en : texto.es;
}

/**
 * Subcarpeta donde vive el sitio publicado (GitHub Pages: "/js_portfolio"); vacía en local.
 * Las rutas internas se escriben siempre desde la raíz ("/proyectos/") y se les antepone esta
 * base solo al convertirlas en href/src.
 */
const BASE = (import.meta.env?.BASE_URL ?? '/').replace(/\/$/, '');

/** Antepone la base a una ruta absoluta del sitio ("/descargas/cv-es.pdf"). Deja igual "#…" y URLs externas. */
export function conBase(ruta: string): string {
  return ruta.startsWith('/') && !ruta.startsWith('//') ? `${BASE}${ruta}` : ruta;
}

/** Quita la base de una ruta pedida (Astro.url.pathname) para trabajarla desde la raíz. */
export function sinBase(ruta: string): string {
  if (!BASE) return ruta;
  if (ruta === BASE) return '/';
  return ruta.startsWith(`${BASE}/`) ? ruta.slice(BASE.length) : ruta;
}

/** Normaliza una ruta para que termine en "/" (trailingSlash: 'always'). */
function conBarra(ruta: string): string {
  if (ruta === '') return '/';
  return ruta.endsWith('/') ? ruta : `${ruta}/`;
}

/** Quita el prefijo /en de una ruta y devuelve la ruta en español. */
export function rutaBase(ruta: string): string {
  const [camino, fragmento] = separarFragmento(ruta);
  const sinPrefijo = camino === '/en' || camino === '/en/' ? '/' : camino.replace(/^\/en(?=\/)/, '');
  return conBarra(sinPrefijo) + fragmento;
}

function separarFragmento(ruta: string): [string, string] {
  const i = ruta.indexOf('#');
  return i === -1 ? [ruta, ''] : [ruta.slice(0, i), ruta.slice(i)];
}

/** Ruta equivalente en el otro idioma, conservando página y fragmento (contracts/rutas.md). */
export function rutaEnIdioma(ruta: string, idioma: Idioma): string {
  const base = rutaBase(ruta);
  if (idioma === 'es') return base;
  const [camino, fragmento] = separarFragmento(base);
  return (camino === '/' ? '/en/' : `/en${camino}`) + fragmento;
}

/** Construye un enlace interno (href, con base) en el idioma indicado a partir de una ruta en español. */
export function url(idioma: Idioma, ruta: string): string {
  return conBase(rutaEnIdioma(ruta.startsWith('/') ? ruta : `/${ruta}`, idioma));
}

/** Idioma a partir de una ruta. */
export function idiomaDeRuta(ruta: string): Idioma {
  return ruta === '/en' || ruta.startsWith('/en/') ? 'en' : 'es';
}

const LOCALES: Record<Idioma, string> = { es: 'es-CO', en: 'en-US' };

export function locale(idioma: Idioma): string {
  return LOCALES[idioma];
}
