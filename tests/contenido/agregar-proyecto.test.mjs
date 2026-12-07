/**
 * US3 escenario 1 / SC-004: agregar un proyecto es crear un archivo .yml y su carpeta de
 * imágenes, sin tocar ningún otro archivo. Copia el proyecto publicado con otro slug a una
 * carpeta temporal, construye con PROYECTOS_BASE y comprueba sus dos páginas y su tarjeta.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { construir } from './construir.mjs';

const ORIGEN = 'src/content/proyectos';
const ORIGINAL = 'demand-driven-replenishment';
const NUEVO = 'proyecto-agregado-prueba';

test('un archivo de contenido más sus imágenes publican un proyecto nuevo', () => {
  const carpeta = mkdtempSync(join(tmpdir(), 'portafolio-proyectos-'));
  cpSync(join(ORIGEN, `${ORIGINAL}.yml`), join(carpeta, `${ORIGINAL}.yml`));
  cpSync(join(ORIGEN, ORIGINAL), join(carpeta, ORIGINAL), { recursive: true });
  // Copia con otro slug: mismo contenido, su propia carpeta de imágenes y fecha posterior.
  const yml = readFileSync(join(ORIGEN, `${ORIGINAL}.yml`), 'utf8')
    .replace(new RegExp(`^slug: ${ORIGINAL}$`, 'm'), `slug: ${NUEVO}`)
    .replaceAll(`./${ORIGINAL}/`, `./${NUEVO}/`)
    .replace(/^fecha: .*$/m, 'fecha: 2099-01-01');
  writeFileSync(join(carpeta, `${NUEVO}.yml`), yml);
  cpSync(join(ORIGEN, ORIGINAL), join(carpeta, NUEVO), { recursive: true });

  const { codigo, salida, outDir } = construir(carpeta);
  assert.equal(codigo, 0, `el build falló:\n${salida.slice(-2000)}`);
  assert.ok(existsSync(join(outDir, 'proyectos', NUEVO, 'index.html')), 'falta el resumen general');
  assert.ok(existsSync(join(outDir, 'proyectos', NUEVO, 'tecnico', 'index.html')), 'falta el resumen técnico');
  const indice = readFileSync(join(outDir, 'proyectos', 'index.html'), 'utf8');
  assert.match(indice, new RegExp(`/proyectos/${NUEVO}/`), 'el índice no enlaza la tarjeta del proyecto nuevo');
});
