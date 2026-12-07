/**
 * Tipos comunes de los esquemas de contenido (data-model.md, "Tipos comunes").
 * Se usan en src/content.config.ts.
 */
import { z } from 'astro/zod';
import type { SchemaContext } from 'astro:content';

type ImageFn = SchemaContext['image'];

/** "cadena" o { es, en? } → { es, en? }. `es` obligatorio y no vacío (FR-043). */
export const texto = z
  .union([
    z.string().trim().min(1, 'no puede estar vacío'),
    z.object({
      es: z.string().trim().min(1, 'el texto en español es obligatorio'),
      en: z.string().trim().min(1).optional(),
    }),
  ])
  .transform((v) => (typeof v === 'string' ? { es: v } : v));

export type TextoContenido = z.output<typeof texto>;

export const evidencia = z.enum(['verificado', 'inferido']);

export const duracion = z
  .string()
  .regex(/^(\d+:)?\d{1,2}:\d{2}$/, 'usa el formato m:ss o h:mm:ss');

/** Convierte "m:ss" o "h:mm:ss" a segundos. */
export function segundos(d: string): number {
  return d.split(':').reduce((acc, parte) => acc * 60 + Number(parte), 0);
}

const ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/;

export function idDeYouTube(valor: string): string | undefined {
  try {
    const u = new URL(valor);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = u.pathname.slice(1);
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v');
      else if (u.pathname.startsWith('/embed/')) id = u.pathname.split('/')[2] ?? null;
    }
    return id && ID_YOUTUBE.test(id) ? id : undefined;
  } catch {
    return undefined;
  }
}

/** URL de YouTube → { url, id }. */
export const urlYouTube = z.string().transform((valor, ctx) => {
  const id = idDeYouTube(valor);
  if (!id) {
    ctx.addIssue({ code: 'custom', message: `no es una URL de YouTube válida: ${valor}` });
    return z.NEVER;
  }
  return { url: valor, id };
});

export const tiposFigura = z.enum(['grafica', 'arquitectura', 'modulos', 'clases', 'tabla']);

export const figura = (image: ImageFn) =>
  z.object({
    archivo: image(),
    nombre_ventana: z.string().min(1),
    tipo: tiposFigura,
    alt: texto,
  });

export const capituloVideo = z.object({ inicio: duracion, titulo: texto });

export const video = (image: ImageFn) =>
  z.object({
    url: urlYouTube,
    duracion,
    transcripcion: z.string().min(1).optional(),
    poster: image().optional(),
    capitulos: z.array(capituloVideo).min(1).max(12).optional(),
    /** El video ya trae subtítulos en español quemados: en español no se fuerzan los de YouTube. */
    subtitulos_incrustados: z.boolean().default(false),
  });

export const iconosEtapa = z.enum(['datos', 'pregunta', 'analisis', 'modelo', 'herramienta', 'entrega']);
