/** Carrusel con scroll-snap nativo: flechas y contador (contracts/interacciones.md). */
function iniciarCarrusel(raiz: HTMLElement): void {
  if (raiz.dataset.listo) return;
  raiz.dataset.listo = '1';
  const pista = raiz.querySelector<HTMLElement>('[data-carrusel-pista]');
  const prev = raiz.querySelector<HTMLButtonElement>('[data-carrusel-prev]');
  const next = raiz.querySelector<HTMLButtonElement>('[data-carrusel-next]');
  const contador = raiz.querySelector<HTMLElement>('[data-carrusel-contador]');
  if (!pista) return;
  const tarjetas = [...pista.querySelectorAll<HTMLElement>('[data-tarjeta]')];
  const total = tarjetas.length;
  const de = contador?.dataset.de ?? 'de';
  const visibles = new Set<number>();

  [prev, next, contador].forEach((el) => el?.removeAttribute('hidden'));

  const paso = (): number => {
    const primera = tarjetas[0];
    if (!primera) return pista.clientWidth;
    const gap = parseFloat(getComputedStyle(pista).columnGap || '0') || 0;
    return primera.getBoundingClientRect().width + gap;
  };

  const actualizar = (): void => {
    const max = pista.scrollWidth - pista.clientWidth;
    if (prev) prev.disabled = pista.scrollLeft <= 2;
    if (next) next.disabled = pista.scrollLeft >= max - 2;
    if (contador && visibles.size > 0) {
      const indices = [...visibles].sort((a, b) => a - b);
      contador.textContent = `${indices[0]! + 1}–${indices[indices.length - 1]! + 1} ${de} ${total}`;
    }
  };

  const observador = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        const i = tarjetas.indexOf(e.target as HTMLElement);
        if (e.intersectionRatio >= 0.9) visibles.add(i);
        else visibles.delete(i);
      }
      actualizar();
    },
    { root: pista, threshold: [0, 0.9, 1] },
  );
  tarjetas.forEach((t) => observador.observe(t));

  prev?.addEventListener('click', () => pista.scrollBy({ left: -paso(), behavior: 'smooth' }));
  next?.addEventListener('click', () => pista.scrollBy({ left: paso(), behavior: 'smooth' }));
  pista.addEventListener('scroll', actualizar, { passive: true });
  actualizar();
}

function iniciar(): void {
  document.querySelectorAll<HTMLElement>('[data-carrusel]').forEach(iniciarCarrusel);
}

document.addEventListener('astro:page-load', iniciar);
iniciar();

export {};
