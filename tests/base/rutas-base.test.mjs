/**
 * El sitio publicado vive en una subcarpeta de GitHub Pages (/js_portfolio/).
 * Revisa el dist/ construido con `npm run build:pages`: todo enlace o recurso interno debe
 * llevar la base y apuntar a un archivo que exista.
 *
 * Uso: npm run test:base
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const BASE = process.env.BASE_PATH || '/js_portfolio';
const DIST = join(process.cwd(), 'dist');

function htmls(dir) {
  return readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) return htmls(ruta);
    return nombre.endsWith('.html') ? [ruta] : [];
  });
}

/** Rutas internas (empiezan con "/" pero no "//") de href, src, srcset y content (og:image no: es absoluta). */
function rutasInternas(html) {
  const rutas = [];
  for (const [, attr, valor] of html.matchAll(/\s(href|src|srcset|poster)="([^"]*)"/g)) {
    const candidatos = attr === 'srcset' ? valor.split(',').map((p) => p.trim().split(/\s+/)[0]) : [valor];
    for (const c of candidatos) if (c.startsWith('/') && !c.startsWith('//')) rutas.push(c);
  }
  return rutas;
}

function existeEnDist(ruta) {
  const limpia = decodeURI(ruta.slice(BASE.length).split(/[?#]/)[0]);
  const archivo = join(DIST, limpia);
  return existsSync(archivo) && (statSync(archivo).isFile() || existsSync(join(archivo, 'index.html')));
}

test(`todas las rutas internas llevan ${BASE}/ y existen`, () => {
  assert.ok(existsSync(DIST), 'falta dist/: corre `npm run build:pages`');
  const paginas = htmls(DIST);
  assert.ok(paginas.length > 0, 'dist/ sin páginas');
  const problemas = [];
  for (const pagina of paginas) {
    const donde = relative(DIST, pagina);
    for (const ruta of rutasInternas(readFileSync(pagina, 'utf8'))) {
      if (!ruta.startsWith(`${BASE}/`)) problemas.push(`${donde}: sin base → ${ruta}`);
      else if (!existeEnDist(ruta)) problemas.push(`${donde}: no existe → ${ruta}`);
    }
  }
  assert.deepEqual(problemas, []);
});

test('las URL absolutas (canonical, hreflang, og:image) incluyen la base', () => {
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  for (const [, url] of html.matchAll(/(?:href|content)="(https:\/\/josesalas98\.github\.io[^"]*)"/g)) {
    assert.ok(url.startsWith(`https://josesalas98.github.io${BASE}/`), url);
  }
});
