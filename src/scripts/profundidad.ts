/**
 * Profundidad al recorrer la página (revisión 2, FR-073 a FR-077, research R18,
 * contracts/interacciones.md § Profundidad). Solo actúa en vistas con [data-profundidad] y con
 * movimiento permitido; sin JS los atributos no hacen nada y todo queda opaco y quieto.
 *
 * - [data-aparece]: lo que está fuera de pantalla al arrancar empieza transparente y aparece una
 *   vez al entrar. Lo que ya se ve al cargar (el héroe) nunca se oculta.
 * - [data-capa="fondo|medio|texto"]: se desplaza con `transform` según cuánto de su recorrido por
 *   la ventana lleva, hasta 40 / 24 / 8 px (la mitad por debajo de 768 px). En el punto de partida
 *   el desplazamiento es 0, así el primer cuadro coincide con la maqueta.
 */
const AMPLITUD = { fondo: 40, medio: 24, texto: 8 } as const;
type Capa = keyof typeof AMPLITUD;

let limpiar: (() => void) | null = null;

function iniciar(): void {
  limpiar?.();
  if (!document.querySelector('[data-profundidad]')) return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  const raiz = document.documentElement;
  raiz.classList.add('profundidad');

  // Aparición: se ocultan solo los que no intersectan la ventana ahora mismo.
  const alto = () => window.innerHeight;
  const aparecer = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        e.target.classList.remove('por-aparecer');
        aparecer.unobserve(e.target);
      }
    },
    // Margen en vez de umbral: un bloque más alto que la ventana también llega a aparecer.
    { rootMargin: '0px 0px -15% 0px' },
  );
  for (const el of document.querySelectorAll<HTMLElement>('[data-aparece]')) {
    const r = el.getBoundingClientRect();
    // Sin caja (display: none) no se toca; lo que ya se ve tampoco.
    if (!r.width || !r.height || (r.bottom > 0 && r.top < alto())) continue;
    el.classList.add('por-aparecer');
    aparecer.observe(el);
  }

  // Parallax: solo las capas visibles se recalculan.
  const capas = [...document.querySelectorAll<HTMLElement>('[data-capa]')];
  const desplazado = new Map<HTMLElement, number>();
  const visibles = new Set<HTMLElement>();
  const vigilar = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) {
          visibles.add(el);
          el.style.willChange = 'transform';
        } else {
          visibles.delete(el);
          el.style.willChange = '';
        }
      }
      pedir();
    },
    { rootMargin: '10% 0px' },
  );
  capas.forEach((el) => vigilar.observe(el));

  let pendiente = 0;
  function mover(): void {
    pendiente = 0;
    const vh = alto();
    const escala = window.innerWidth < 768 ? 0.5 : 1;
    for (const el of visibles) {
      const amplitud = (AMPLITUD[el.dataset.capa as Capa] ?? 0) * escala;
      const r = el.getBoundingClientRect();
      const previo = desplazado.get(el) ?? 0;
      // Posición sin el desplazamiento propio, medida en la página.
      const arriba = r.top - previo + window.scrollY;
      const inicio = Math.max(0, arriba - vh);
      const fin = arriba + r.height;
      const avance = Math.min(1, Math.max(0, (window.scrollY - inicio) / Math.max(1, fin - inicio)));
      const y = Math.round(amplitud * avance * 10) / 10;
      if (y === previo) continue;
      desplazado.set(el, y);
      el.style.transform = y ? `translate3d(0, ${y}px, 0)` : '';
    }
  }
  function pedir(): void {
    if (!pendiente) pendiente = requestAnimationFrame(mover);
  }
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir, { passive: true });

  limpiar = () => {
    aparecer.disconnect();
    vigilar.disconnect();
    if (pendiente) cancelAnimationFrame(pendiente);
    window.removeEventListener('scroll', pedir);
    window.removeEventListener('resize', pedir);
    raiz.classList.remove('profundidad');
    document.querySelectorAll('.por-aparecer').forEach((el) => el.classList.remove('por-aparecer'));
    capas.forEach((el) => {
      el.style.transform = '';
      el.style.willChange = '';
    });
    limpiar = null;
  };
}

document.addEventListener('astro:page-load', iniciar);
document.addEventListener('astro:before-swap', () => limpiar?.());

export {};
