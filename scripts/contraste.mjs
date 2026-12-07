/**
 * Contraste WCAG 2.x de los pares de color de la revisión 2 (FR-051, FR-071, FR-072, research
 * R17). Termina con código 1 si algún texto normal baja de 4,5:1. Uso: npm run contraste
 */
function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
export function contraste(a, b) {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const OSCURO = {
  crema: '#211A16', cremaClaro: '#2A221D', panel: '#342A24',
  tinta: '#F1E8D8', textoSuave: '#DCCFBB', textoTenue: '#BFB19C', etiqueta: '#A3957F',
  oxido: '#D9895A', oxidoClaro: '#E8B07F', oliva: '#A7B36A',
};
const fondos = { crema: OSCURO.crema, 'crema-claro': OSCURO.cremaClaro, panel: OSCURO.panel };
const textos = {
  tinta: OSCURO.tinta, 'texto-suave': OSCURO.textoSuave, 'texto-tenue': OSCURO.textoTenue,
  etiqueta: OSCURO.etiqueta, oxido: OSCURO.oxido, 'oxido-claro': OSCURO.oxidoClaro, oliva: OSCURO.oliva,
};

/** [descripción, texto, fondo] */
const PARES = [
  ...Object.entries(fondos).flatMap(([nf, f]) => Object.entries(textos).map(([nt, t]) => [`oscuro: --${nt} sobre --${nf}`, t, f])),
  ['oscuro: botón primario (texto #211A16 sobre --oxido)', '#211A16', OSCURO.oxido],
  ['oscuro: consola, texto sobre fondo claro', '#2A221D', '#F1E8D8'],
  ['oscuro: consola, texto tenue', '#5E5249', '#F1E8D8'],
  ['oscuro: consola, "why" sobre #F1E8D8', '#8E4424', '#F1E8D8'],
  ['oscuro: logros, "why"/acento sobre #E6DCC8', '#8E4424', '#E6DCC8'],
  ['oscuro: logros, texto sobre #E6DCC8', '#2A221D', '#E6DCC8'],
  ['claro: texto sobre crema', '#2A221D', '#F1E8D8'],
  ['claro: botón primario', '#FFF8EF', '#8E4424'],
];

let fallos = 0;
for (const [desc, t, f] of PARES) {
  const r = contraste(t, f);
  const ok = r >= 4.5;
  if (!ok) fallos++;
  console.log(`${ok ? '✓' : '✗'} ${r.toFixed(2).padStart(5)}:1  ${desc}`);
}
console.log(fallos ? `\n${fallos} par(es) por debajo de 4,5:1` : '\nTodos los pares cumplen AA (4,5:1).');
process.exit(fallos ? 1 : 0);
