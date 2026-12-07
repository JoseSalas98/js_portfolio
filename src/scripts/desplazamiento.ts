/**
 * Estado de desplazamiento (revisión 2, research R13; contracts/interacciones.md).
 * Marca html[data-desplazado] cuando el centinela #arriba sale de pantalla: de ahí cuelgan la
 * sombra de la barra fija y el ocultamiento del aviso del héroe. Además mantiene --alto-barra
 * igual al alto real de la barra, para que scroll-padding-top no tape ningún ancla.
 */
let observador: IntersectionObserver | null = null;
let medidor: ResizeObserver | null = null;

function iniciar(): void {
  const raiz = document.documentElement;
  const centinela = document.getElementById('arriba');
  const barra = document.querySelector<HTMLElement>('header.barra');

  if (centinela) {
    observador = new IntersectionObserver(([entrada]) => {
      if (entrada && !entrada.isIntersecting) raiz.dataset.desplazado = '';
      else delete raiz.dataset.desplazado;
    });
    observador.observe(centinela);
  }

  if (barra) {
    medidor = new ResizeObserver(() => {
      raiz.style.setProperty('--alto-barra', `${Math.ceil(barra.getBoundingClientRect().height)}px`);
    });
    medidor.observe(barra);
  }
}

function detener(): void {
  observador?.disconnect();
  medidor?.disconnect();
  observador = null;
  medidor = null;
}

document.addEventListener('astro:page-load', iniciar);
document.addEventListener('astro:before-swap', detener);

export {};
