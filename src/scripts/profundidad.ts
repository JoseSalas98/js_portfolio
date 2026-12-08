/**
 * Profundidad al recorrer la página (revisión 2, FR-073 a FR-077, research R18,
 * contracts/interacciones.md § Profundidad). Actúa en todas las páginas (decisión de José,
 * 2026-12-07) y solo con movimiento permitido; sin JS todo queda opaco y quieto.
 *
 * Además de los atributos puestos a mano, cada objeto de la página (títulos, párrafos, elementos
 * de lista, ventanas, tarjetas, figuras, botones, casetes) recibe los dos efectos. Se marca solo el
 * más externo, para que un bloque y su contenido no se animen dos veces.
 *
 * - [data-aparece]: lo que está fuera de pantalla al arrancar empieza transparente y aparece una
 *   vez al entrar. Lo que ya se ve al cargar (el héroe) nunca se oculta.
 * - [data-capa="fondo|medio|texto"]: se desplaza con `transform` según cuánto de su recorrido por
 *   la ventana lleva, hasta 48 / 32 / 16 px (la mitad por debajo de 768 px). En el punto de partida
 *   el desplazamiento es 0, así el primer cuadro coincide con la maqueta.
 */
const AMPLITUD = { fondo: 48, medio: 32, texto: 16 } as const;
const OBJETOS = 'h1, h2, h3, h4, p, li, figure, table, .ventana, .nota, .boton, .lomo, .tarjeta-vacia, [data-tarjeta]';
/** Objetos que van en la capa media; el resto (texto, botones) va en la de texto. */
const MEDIOS = 'figure, table, .ventana, .nota, .lomo, .tarjeta-vacia, [data-tarjeta]';
const MARCADOS = `${OBJETOS}, [data-aparece], [data-capa]`;

/** Marca los objetos de la página que no traen atributos; devuelve los marcados para limpiarlos. */
function marcarObjetos(): HTMLElement[] {
  const marcados: HTMLElement[] = [];
  const zonas = document.querySelectorAll<HTMLElement>('main, footer.pie');
  for (const zona of zonas) {
    for (const el of zona.querySelectorAll<HTMLElement>(OBJETOS)) {
      if (el.closest('[data-sin-profundidad], [aria-hidden="true"]:not([data-aparece])')) continue;
      const padre = el.parentElement?.closest(MARCADOS);
      if (padre && zona.contains(padre)) continue;
      if (!el.hasAttribute('data-aparece')) {
        el.setAttribute('data-aparece', '');
        el.dataset.autoAparece = '';
      }
      if (!el.hasAttribute('data-capa') && !el.querySelector('[data-capa]')) {
        el.dataset.capa = el.matches(MEDIOS) ? 'medio' : 'texto';
        el.dataset.autoCapa = '';
      }
      marcados.push(el);
    }
  }
  return marcados;
}
type Capa = keyof typeof AMPLITUD;

let limpiar: (() => void) | null = null;

/** Escalón entre un objeto y el siguiente en la entrada al cargar, y tope de escalones. */
const ESCALON = 70;
const ESCALONES = 10;

function iniciar(): void {
  limpiar?.();
  const raiz = document.documentElement;
  if (!document.querySelector('[data-profundidad]') || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    raiz.classList.remove('entrada');
    return;
  }
  raiz.classList.add('profundidad', 'sin-transicion');
  const automaticos = marcarObjetos();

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
  // Todo empieza oculto: lo que está fuera de pantalla aparece al llegar; lo que ya se ve entra
  // escalonado, de arriba abajo y de izquierda a derecha.
  const entrantes: { el: HTMLElement; top: number; left: number }[] = [];
  for (const el of document.querySelectorAll<HTMLElement>('[data-aparece]')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue; // sin caja (display: none)
    el.classList.add('por-aparecer');
    if (r.bottom > 0 && r.top < alto()) entrantes.push({ el, top: r.top, left: r.left });
    else aparecer.observe(el);
  }
  entrantes.sort((a, b) => a.top - b.top || a.left - b.left);
  void raiz.offsetHeight; // aplica el estado oculto sin transición
  raiz.classList.remove('entrada');
  let tiempoEntrada = 0;
  const marcoEntrada = requestAnimationFrame(() => {
    raiz.classList.remove('sin-transicion');
    tiempoEntrada = requestAnimationFrame(() => {
      entrantes.forEach(({ el }, i) => {
        el.style.setProperty('--retraso', `${Math.min(i, ESCALONES) * ESCALON}ms`);
        el.classList.remove('por-aparecer');
      });
      tiempoEntrada = window.setTimeout(() => entrantes.forEach(({ el }) => el.style.removeProperty('--retraso')), 500 + ESCALONES * ESCALON);
    });
  });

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
      // El recorrido se acota a lo que la página deja bajar: en una página corta, lo de arriba
      // igual llega a su tope, y lo del final tiene al menos media pantalla de recorrido.
      const maximo = document.documentElement.scrollHeight - vh;
      if (maximo <= 0) continue;
      const inicio = Math.min(Math.max(0, arriba - vh), Math.max(0, maximo - vh / 2));
      const fin = Math.max(inicio + 1, Math.min(arriba + r.height, maximo));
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
    cancelAnimationFrame(marcoEntrada);
    cancelAnimationFrame(tiempoEntrada);
    clearTimeout(tiempoEntrada);
    raiz.classList.remove('sin-transicion', 'entrada');
    entrantes.forEach(({ el }) => el.style.removeProperty('--retraso'));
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
    // Los objetos marcados por el script vuelven a quedar sin atributos.
    automaticos.forEach((el) => {
      if (el.dataset.autoAparece !== undefined) el.removeAttribute('data-aparece');
      if (el.dataset.autoCapa !== undefined) el.removeAttribute('data-capa');
      delete el.dataset.autoAparece;
      delete el.dataset.autoCapa;
    });
    limpiar = null;
  };
}

document.addEventListener('astro:page-load', iniciar);
document.addEventListener('astro:before-swap', () => limpiar?.());

export {};
