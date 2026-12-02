import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { capituloVideo, evidencia, figura, iconosEtapa, texto, urlYouTube, video } from './lib/esquemas';

/* ---------- Proyectos ---------- */

/**
 * Modo de prueba (research R11): PROYECTOS_PRUEBA=3|7 carga los N primeros proyectos de
 * tests/fixtures/proyectos/. PROYECTOS_BASE apunta el loader a otra carpeta (pruebas de contenido).
 * Sin variables se usa src/content/proyectos/ (lo que se publica).
 */
function loaderProyectos() {
  const prueba = process.env.PROYECTOS_PRUEBA;
  const baseExplicita = process.env.PROYECTOS_BASE;
  let base = './src/content/proyectos';
  let pattern: string | string[] = '*.yml';
  if (prueba) {
    if (prueba !== '3' && prueba !== '7') {
      throw new Error(`PROYECTOS_PRUEBA debe ser 3 o 7 (recibido: ${prueba})`);
    }
    base = './tests/fixtures/proyectos';
    pattern = Array.from({ length: Number(prueba) }, (_, i) => `p0${i + 1}-*.yml`);
  }
  if (baseExplicita) base = baseExplicita;
  return glob({
    base,
    pattern,
    generateId: ({ data, entry }) => (typeof data.slug === 'string' ? data.slug : entry.replace(/\.ya?ml$/, '')),
  });
}

const proyectos = defineCollection({
  loader: loaderProyectos(),
  schema: ({ image }) =>
    z
      .object({
        slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'usa minúsculas, números y guiones (kebab-case)'),
        fecha: z.coerce.date(),
        categoria: texto,
        nombre: texto,
        /** Trabajo de una sola persona: la cabecera dice "Proyecto individual". */
        individual: z.boolean().default(false),
        tiene_herramienta: z.boolean(),

        problema: texto,
        resultado: texto,
        stack: z.array(z.string().min(1)).min(1).max(6),
        miniatura: image(),
        miniatura_alt: texto,

        intro_general: texto,
        intro_tecnica: texto,
        resultado_general: texto,
        nota_alcance: texto,
        ficha: z.object({
          rol: texto,
          datos: texto,
          /** Stack completo de la ficha; si falta, se usa `stack` (el de la tarjeta). */
          stack: texto.optional(),
          /** Herramientas de IA sin versiones, p. ej. "Claude Code · Spec Kit (la IA guía, yo decido)". */
          con_ia: texto.optional(),
          resultado_tecnico: texto,
        }),
        /** Todos opcionales: un enlace que aún no existe no se muestra. */
        enlaces: z
          .object({
            github: z.url().optional(),
            herramienta: z.url().optional(),
            /** Texto del botón de la herramienta (p. ej. "Abrir tablero"); por defecto "Abrir herramienta". */
            herramienta_texto: texto.optional(),
            pdf: z.string().min(1).optional(),
            flujo_ia: z.url().optional(),
          })
          .default({}),

        /** Opcional: sin video, la sección "El problema" no aparece. */
        video_problema: video(image).optional(),
        general: z.object({
          texto_camino: texto,
          etapas: z
            .array(z.object({ titulo: texto, texto: texto, icono: iconosEtapa.default('datos') }))
            .min(2)
            .max(8),
        }),
        video_uso: video(image)
          .extend({ capitulos: z.array(capituloVideo).min(1).max(12) })
          .optional(),

        tecnico: z.object({
          etapas: z
            .array(
              z.object({
                titulo: texto,
                decision: texto,
                dato_clave: texto,
                /** Dónde se comprueba el dato ("lámina 14", "notebook 03"). Preferible a `evidencia`. */
                fuente: texto.optional(),
                evidencia: evidencia.optional(),
                lectura: texto.optional(),
                figuras: z.array(figura(image)).max(2).default([]),
              }),
            )
            .min(2)
            .max(8),
          resultados: z.object({
            metrica: texto,
            /** Texto (no solo cadena) para poder escribir 9,3 % en español y 9.3% en inglés. */
            valor: texto,
            linea_base: texto,
            diferencia: z.string().min(1).optional(),
            /** Ventana en la que se mide, p. ej. "año de prueba". */
            ventana: texto.optional(),
            fuente: texto.optional(),
            evidencia: evidencia.optional(),
            figura: figura(image).optional(),
            /** Tabla comparativa: encabezados y filas del mismo largo. */
            tabla: z
              .object({
                columnas: z.array(texto).min(2).max(8),
                filas: z.array(z.array(texto)).min(1).max(12),
              })
              .refine((tb) => tb.filas.every((f) => f.length === tb.columnas.length), 'cada fila debe tener tantas celdas como columnas')
              .optional(),
            /** Definiciones y supuestos bajo la tabla (contra qué se mide, comparabilidad…).
             *  Una lista se muestra como definiciones cortas, una por línea. */
            nota: z.union([z.array(texto).min(1), texto]).optional(),
            decision: texto,
            por_que: texto,
          }),
          limites: z.array(texto).length(3, 'debe tener exactamente 3'),
        }),
      })
      .superRefine((p, ctx) => {
        // Con herramienta, el enlace y el video de uso pueden faltar todavía: lo que falta no se muestra.
        if (!p.tiene_herramienta && p.video_uso) {
          ctx.addIssue({ code: 'custom', path: ['video_uso'], message: 'no debe existir si tiene_herramienta es false' });
        }
        p.tecnico.etapas.forEach((etapa, i) => {
          if (etapa.figuras.length > 0 && !etapa.lectura) {
            ctx.addIssue({ code: 'custom', path: ['tecnico', 'etapas', i, 'lectura'], message: 'obligatoria si la etapa tiene figuras' });
          }
        });
      }),
});

/* ---------- Capítulos de Mi historia ---------- */

const capitulos = defineCollection({
  loader: glob({ base: './src/content/capitulos', pattern: '*.yml' }),
  schema: ({ image }) =>
    z.object({
      numero: z.number().int().min(1).max(99),
      titulo: texto,
      /** Línea breve bajo el título, en el lomo del casete. */
      bajada: texto,
      medio: z.discriminatedUnion('tipo', [
        z.object({ tipo: z.literal('imagen'), archivo: image(), alt: texto }),
        z.object({ tipo: z.literal('video'), url: urlYouTube, poster: image(), alt: texto }),
      ]),
      texto,
      aprendizaje: texto,
      abre_por_defecto: z.boolean().default(false),
    }),
});

/* ---------- Datos del sitio ---------- */

function zonaValida(zona: string): boolean {
  try {
    new Intl.DateTimeFormat('es', { timeZone: zona });
    return true;
  } catch {
    return false;
  }
}

const sitio = defineCollection({
  loader: glob({ base: './src/content/sitio', pattern: 'sitio.yml' }),
  schema: ({ image }) =>
    z.object({
      persona: z.object({ nombre: z.string().min(1), rol: texto, especialidad: texto, trayectoria: texto.optional() }),
      contacto: z.object({
        correo: z.email(),
        llamado: texto,
        ciudad: texto,
        disponibilidad: texto,
        zona_horaria: z.string().refine(zonaValida, 'zona horaria IANA no válida (p. ej. America/Bogota)'),
      }),
      redes: z.array(z.object({ nombre: z.string().min(1), url: z.url() })).min(1).max(4),
      descargas: z.object({
        cv: z.object({ es: z.string().min(1), en: z.string().min(1).optional() }),
        otros: z.array(z.object({ nombre: texto, ruta: z.string().min(1) })).default([]),
      }),
      tv: z.object({ video: video(image).extend({ poster: image() }), subtitulo: texto }),
      inicio: z.object({ titulo_proyectos: texto }),
      indice: z.object({ titulo: texto, intro: texto }),
      historia: z.object({
        titulo: texto,
        intro: texto,
        nota_contexto: texto,
        titulo_capitulos: texto,
        titulo_principios: texto,
      }),
      perfil: z.object({
        base: texto,
        formacion: texto,
        foco: texto,
        idiomas: texto,
        linkedin: z.url(),
      }),
      principios: z.array(z.object({ titulo: texto.optional(), texto })).length(3, 'debe tener exactamente 3'),
    }),
});

export const collections = { proyectos, capitulos, sitio };
