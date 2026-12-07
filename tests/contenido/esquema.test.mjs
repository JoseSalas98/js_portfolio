/**
 * FR-038 / US3 escenario 2: un archivo de contenido inválido rompe el build con un mensaje que
 * indica el archivo y el campo. Un caso por carpeta en tests/fixtures/invalidos/.
 *
 * Uso: npm run test:contenido
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { construir } from './construir.mjs';

const CASOS = [
  { carpeta: 'sin-tercer-limite', archivo: 'caso-limites', campo: 'limites' },
  { carpeta: 'evidencia-no-valida', archivo: 'caso-evidencia', campo: 'evidencia' },
  { carpeta: 'sin-herramienta-con-video-uso', archivo: 'caso-herramienta', campo: 'video_uso' },
  { carpeta: 'slug-distinto', archivo: 'caso-slug', campo: 'slug' },
  { carpeta: 'figura-sin-lectura', archivo: 'caso-lectura', campo: 'lectura' },
  { carpeta: 'anotacion-mockup', archivo: 'caso-anotacion', campo: 'MINIATURA DEL VIDEO' },
];

for (const caso of CASOS) {
  test(`contenido inválido rompe el build: ${caso.carpeta}`, () => {
    const { codigo, salida } = construir(`./tests/fixtures/invalidos/${caso.carpeta}`);
    assert.notEqual(codigo, 0, `el build debía fallar y terminó con 0:\n${salida.slice(-1500)}`);
    assert.match(salida, new RegExp(caso.archivo), `el mensaje no nombra el archivo:\n${salida.slice(-1500)}`);
    assert.match(salida, new RegExp(caso.campo.replace(/[[\]]/g, '\\$&')), `el mensaje no nombra el campo:\n${salida.slice(-1500)}`);
  });
}
