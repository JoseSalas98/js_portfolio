import { test } from 'node:test';
import assert from 'node:assert/strict';
import { huecosCuadricula } from '../../src/lib/cuadricula.ts';

test('casillas libres en una cuadrícula de 3 columnas (FR-059)', () => {
  for (const [n, esperado] of [[0, 0], [1, 2], [2, 1], [3, 0], [7, 2]]) {
    assert.equal(huecosCuadricula(n), esperado, `n = ${n}`);
  }
});
