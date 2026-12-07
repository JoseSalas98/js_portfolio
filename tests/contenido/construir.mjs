/**
 * Construye el sitio con otra carpeta de proyectos (PROYECTOS_BASE, research R11) en un dist
 * temporal, para no pisar el dist/ de las pruebas e2e. Devuelve código de salida y salida.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function construir(proyectosBase, extraEnv = {}) {
  const outDir = mkdtempSync(join(tmpdir(), 'portafolio-dist-'));
  const r = spawnSync('npx', ['astro', 'build', '--outDir', outDir], {
    cwd: process.cwd(),
    env: { ...process.env, PROYECTOS_BASE: proyectosBase, ...extraEnv },
    encoding: 'utf8',
    timeout: 240_000,
  });
  return { codigo: r.status, salida: `${r.stdout ?? ''}\n${r.stderr ?? ''}`, outDir };
}
