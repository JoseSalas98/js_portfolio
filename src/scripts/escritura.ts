/**
 * Escritura de logros.txt (revisión 2, FR-006a, research R14; contracts/interacciones.md).
 *
 * El texto real queda en el HTML y reserva su tamaño final. Al entrar en pantalla (y después de
 * que la consola termine, si así se pide) se superpone una copia aria-hidden que se escribe letra
 * por letra; el texto real se vuelve transparente mientras tanto (sigue en el árbol de
 * accesibilidad). Al terminar se quita la copia. Solo con movimiento no reducido.
 */
const MS_POR_CARACTER = 40;
const RESPALDO_CONSOLA_MS = 3400;

let temporizadores: number[] = [];
let observadores: IntersectionObserver[] = [];

const esperar = (ms: number) =>
  new Promise<void>((ok) => {
    temporizadores.push(window.setTimeout(ok, ms));
  });

/** Espera a que la consola termine su escritura (o el respaldo de 3,4 s). */
function consolaTerminada(): Promise<void> {
  const linea = document.querySelector<HTMLElement>('[data-consola] .escribir--2');
  if (!linea) return Promise.resolve();
  const animaciones = linea.getAnimations();
  if (animaciones.length === 0) return Promise.resolve();
  return Promise.race([Promise.all(animaciones.map((a) => a.finished)).then(() => undefined), esperar(RESPALDO_CONSOLA_MS)]);
}

function entraEnPantalla(el: HTMLElement): Promise<void> {
  return new Promise((ok) => {
    const io = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          io.disconnect();
          ok();
        }
      },
      { threshold: 0.5 },
    );
    observadores.push(io);
    io.observe(el);
  });
}

async function escribir(real: HTMLElement): Promise<void> {
  await entraEnPantalla(real);
  if (real.dataset.escribirDespues === 'consola') await consolaTerminada();
  if (!real.isConnected) return;

  // Copia visual: mismas líneas (mismas clases, así toma los estilos) dentro de un contenedor
  // absoluto que ocupa exactamente el lugar del texto real.
  const copia = document.createElement('span');
  copia.className = 'hero__copia';
  copia.setAttribute('aria-hidden', 'true');
  const lineas = [...real.children].map((hijo) => {
    const linea = hijo.cloneNode(false) as HTMLElement;
    linea.classList.add('hero__copia-pendiente');
    copia.append(linea);
    return { linea, texto: hijo.textContent ?? '' };
  });
  real.append(copia);
  real.dataset.escritura = 'escribiendo';

  for (const { linea, texto } of lineas) {
    linea.classList.remove('hero__copia-pendiente');
    for (let i = 1; i <= texto.length; i++) {
      linea.textContent = texto.slice(0, i);
      await esperar(MS_POR_CARACTER);
      if (!real.isConnected) return;
    }
  }
  copia.remove();
  real.dataset.escritura = 'terminada';
}

function iniciar(): void {
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-escribir][data-escritura="pendiente"]').forEach((el) => {
    void escribir(el);
  });
}

function detener(): void {
  temporizadores.forEach((t) => window.clearTimeout(t));
  observadores.forEach((o) => o.disconnect());
  temporizadores = [];
  observadores = [];
}

document.addEventListener('astro:page-load', iniciar);
document.addEventListener('astro:before-swap', detener);

export {};
