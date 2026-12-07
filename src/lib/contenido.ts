/**
 * Consultas y derivados del contenido (data-model.md, "Derivados").
 * Toda regla condicional del sitio se calcula aquí, a partir de los datos.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { conBase, t, type Idioma } from '../i18n/idioma';
import { validarCapitulos, validarProyectos, validarSitio } from './validaciones';

export type Proyecto = CollectionEntry<'proyectos'>;
export type Capitulo = CollectionEntry<'capitulos'>;
export type Sitio = CollectionEntry<'sitio'>['data'];

export const MAX_RECIENTES = 6;

let cacheProyectos: Proyecto[] | undefined;
let cacheCapitulos: Capitulo[] | undefined;
let cacheSitio: Sitio | undefined;

/** Orden de listado: fecha descendente; empate → slug ascendente. */
function compararListado(a: Proyecto, b: Proyecto): number {
  const diferencia = b.data.fecha.getTime() - a.data.fecha.getTime();
  return diferencia !== 0 ? diferencia : a.data.slug.localeCompare(b.data.slug);
}

export async function proyectos(): Promise<Proyecto[]> {
  if (!cacheProyectos) {
    const lista = await getCollection('proyectos');
    validarProyectos(lista);
    cacheProyectos = [...lista].sort(compararListado);
  }
  return cacheProyectos;
}

/** Número fijo "01", "02"… por fecha ascendente (empate → slug). */
export async function numeroProyecto(slug: string): Promise<string> {
  const lista = await proyectos();
  const ascendente = [...lista].sort((a, b) => {
    const d = a.data.fecha.getTime() - b.data.fecha.getTime();
    return d !== 0 ? d : a.data.slug.localeCompare(b.data.slug);
  });
  const i = ascendente.findIndex((p) => p.data.slug === slug);
  return String(i + 1).padStart(2, '0');
}

export async function numeros(): Promise<Map<string, string>> {
  const lista = await proyectos();
  const mapa = new Map<string, string>();
  for (const p of lista) mapa.set(p.data.slug, await numeroProyecto(p.data.slug));
  return mapa;
}

export async function recientes(): Promise<Proyecto[]> {
  return (await proyectos()).slice(0, MAX_RECIENTES);
}

export function usaCarrusel(lista: unknown[]): boolean {
  return lista.length > 3;
}

export async function usaFiltros(): Promise<boolean> {
  return (await proyectos()).length >= 6;
}

export async function categorias(idioma: Idioma): Promise<{ clave: string; nombre: string }[]> {
  const mapa = new Map<string, string>();
  for (const p of await proyectos()) mapa.set(claveCategoria(p), t(p.data.categoria, idioma));
  return [...mapa.entries()]
    .map(([clave, nombre]) => ({ clave, nombre }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, idioma));
}

export function claveCategoria(p: Proyecto): string {
  return p.data.categoria.es
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function vecinos(slug: string): Promise<{ anterior?: Proyecto; siguiente?: Proyecto }> {
  const lista = await proyectos();
  const i = lista.findIndex((p) => p.data.slug === slug);
  return { anterior: i > 0 ? lista[i - 1] : undefined, siguiente: i >= 0 && i < lista.length - 1 ? lista[i + 1] : undefined };
}

export async function capitulos(): Promise<Capitulo[]> {
  if (!cacheCapitulos) {
    const lista = await getCollection('capitulos');
    validarCapitulos(lista);
    cacheCapitulos = [...lista].sort((a, b) => a.data.numero - b.data.numero);
  }
  return cacheCapitulos;
}

export async function capituloInicial(): Promise<Capitulo | undefined> {
  const lista = await capitulos();
  return lista.find((c) => c.data.abre_por_defecto) ?? lista[0];
}

export async function sitio(): Promise<Sitio> {
  if (!cacheSitio) {
    const lista = await getCollection('sitio');
    const entrada = lista[0];
    if (!entrada) throw new Error('[contenido] Falta src/content/sitio/sitio.yml');
    validarSitio(entrada);
    cacheSitio = entrada.data;
  }
  return cacheSitio;
}

export async function cvPara(idioma: Idioma): Promise<string> {
  const { descargas } = await sitio();
  return conBase((idioma === 'en' && descargas.cv.en) || descargas.cv.es);
}
