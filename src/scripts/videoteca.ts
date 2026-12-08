/**
 * Videoteca de Mi historia: patrón de pestañas WAI-ARIA (contracts/interacciones.md). Los lomos son la
 * única navegación (revisión 2); un enlace a #capitulo-NN abre ese capítulo.
 */
function iniciarVideoteca(lista: HTMLElement): void {
  if (lista.dataset.listo) return;
  lista.dataset.listo = '1';
  const lomos = [...lista.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const paneles = lomos.map((l) => document.getElementById(l.getAttribute('aria-controls') ?? ''));
  const total = lomos.length;
  if (total === 0) return;

  const seleccionar = (i: number, enfocar = false): void => {
    const indice = Math.max(0, Math.min(total - 1, i));
    lomos.forEach((lomo, j) => {
      const activo = j === indice;
      lomo.setAttribute('aria-selected', String(activo));
      lomo.tabIndex = activo ? 0 : -1;
      const panel = paneles[j];
      if (!panel) return;
      panel.hidden = !activo;
      // Una cinta que se guarda deja de sonar.
      if (!activo) panel.querySelectorAll<HTMLElement & { detener?: () => void }>('video-ligero').forEach((v) => v.detener?.());
    });
    if (enfocar) lomos[indice]?.focus();
  };

  // En teléfono la lista va encima del reproductor: al elegir una cinta se baja hasta el capítulo.
  const estrecho = window.matchMedia('(max-width: 767.98px)');
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mostrarPanel = (i: number): void => {
    if (estrecho.matches) paneles[i]?.scrollIntoView({ block: 'start', behavior: quieto.matches ? 'auto' : 'smooth' });
  };

  const actual = (): number => Math.max(0, lomos.findIndex((l) => l.getAttribute('aria-selected') === 'true'));

  lomos.forEach((lomo, i) => {
    lomo.addEventListener('click', () => {
      seleccionar(i);
      mostrarPanel(i);
    });
    lomo.addEventListener('keydown', (e) => {
      const mapa: Record<string, number> = { ArrowUp: i - 1, ArrowLeft: i - 1, ArrowDown: i + 1, ArrowRight: i + 1, Home: 0, End: total - 1 };
      const destino = mapa[e.key];
      if (destino === undefined) return;
      e.preventDefault();
      seleccionar((destino + total) % total, true);
    });
  });

  // #capitulo-NN es el id del lomo: abre ese capítulo al cargar y cuando cambia el hash.
  const desdeHash = (): boolean => {
    const i = lomos.findIndex((l) => `#${l.id}` === location.hash);
    if (i < 0) return false;
    seleccionar(i);
    return true;
  };
  if (!desdeHash()) seleccionar(actual());
  window.addEventListener('hashchange', desdeHash);
  // Al salir de la página (ClientRouter) se quita el oyente, que apunta a lomos que ya no existen.
  document.addEventListener('astro:before-swap', () => window.removeEventListener('hashchange', desdeHash), { once: true });
}

function iniciar(): void {
  document.querySelectorAll<HTMLElement>('[data-videoteca]').forEach(iniciarVideoteca);
}

document.addEventListener('astro:page-load', iniciar);

export {};
