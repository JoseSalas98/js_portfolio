/**
 * Casillas libres en la última fila de una cuadrícula de `columnas` columnas con `n` tarjetas
 * (data-model § Derivados nuevos, FR-059). Se llenan con tarjetas "Próximamente".
 * Sin dependencias de Astro, para poder probarla con node:test.
 */
export function huecosCuadricula(n: number, columnas = 3): number {
  return (columnas - (n % columnas)) % columnas;
}
