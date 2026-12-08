/**
 * Modo claro / oscuro (revisión 2, FR-069 a FR-071, contracts/interacciones.md § Modo). El modo
 * guardado lo aplica antes de pintar el script en línea de Base.astro; aquí se manejan los botones.
 */
const CLAVE = 'tema';
const sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)');

function guardado(): string | null {
  try {
    const v = localStorage.getItem(CLAVE);
    return v === 'claro' || v === 'oscuro' ? v : null;
  } catch {
    return null;
  }
}

function efectivo(): 'claro' | 'oscuro' {
  const fijo = document.documentElement.dataset.tema;
  if (fijo === 'claro' || fijo === 'oscuro') return fijo;
  return sistemaOscuro.matches ? 'oscuro' : 'claro';
}

function sincronizar(): void {
  const oscuro = efectivo() === 'oscuro';
  document.querySelectorAll<HTMLButtonElement>('[data-tema-toggle]').forEach((b) => {
    b.hidden = false;
    b.setAttribute('aria-pressed', String(oscuro));
    b.setAttribute('aria-label', (oscuro ? b.dataset.textoClaro : b.dataset.textoOscuro) ?? '');
  });
  // La barra del navegador acompaña al modo elegido.
  const color = getComputedStyle(document.body).backgroundColor;
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => (m.content = color));
}

function alternar(): void {
  const nuevo = efectivo() === 'oscuro' ? 'claro' : 'oscuro';
  document.documentElement.dataset.tema = nuevo;
  try {
    localStorage.setItem(CLAVE, nuevo);
  } catch {
    // Sin almacenamiento el cambio vale solo para esta página.
  }
  sincronizar();
}

function iniciar(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-tema-toggle]').forEach((b) => {
    if (b.dataset.listo) return;
    b.dataset.listo = '1';
    b.addEventListener('click', alternar);
  });
  sincronizar();
}

// Si no hay elección guardada, el sitio sigue al sistema también cuando este cambia.
sistemaOscuro.addEventListener('change', () => {
  if (!guardado()) sincronizar();
});
document.addEventListener('astro:page-load', iniciar);

export {};
