/**
 * Música ambiente opcional (contracts/interacciones.md, "Sonido").
 * Nunca suena sin un clic; el estado se guarda por pestaña en sessionStorage.
 */
type Estado = { activo: boolean; t: number };
const CLAVE = 'js:sonido';

function leer(): Estado {
  try {
    const crudo = sessionStorage.getItem(CLAVE);
    if (!crudo) return { activo: false, t: 0 };
    const datos = JSON.parse(crudo) as Partial<Estado>;
    return { activo: datos.activo === true, t: Number(datos.t) || 0 };
  } catch {
    return { activo: false, t: 0 };
  }
}

function guardar(estado: Estado): void {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(estado));
  } catch {
    /* almacenamiento no disponible: el estado vive solo en memoria */
  }
}

function audio(): HTMLAudioElement | null {
  return document.querySelector<HTMLAudioElement>('audio[data-sonido-ambiente]');
}

function pintar(activo: boolean): void {
  document.querySelectorAll<HTMLButtonElement>('[data-sonido-toggle]').forEach((boton) => {
    boton.setAttribute('aria-pressed', String(activo));
    const estado = boton.querySelector('[data-sonido-estado]');
    const accion = boton.querySelector('[data-sonido-accion]');
    if (estado) estado.textContent = activo ? boton.dataset.textoSi ?? 'Sonido: sí' : boton.dataset.textoNo ?? 'Sonido: no';
    if (accion) accion.textContent = activo ? boton.dataset.accionApagar ?? 'Apagar sonido' : boton.dataset.accionActivar ?? 'Activar sonido';
  });
}

function establecer(activo: boolean): void {
  const a = audio();
  guardar({ activo, t: a?.currentTime ?? 0 });
  pintar(activo);
}

async function reproducir(desdeClic: boolean): Promise<void> {
  const a = audio();
  // Sin archivo de música todavía: el control cambia de estado, pero no hay nada que reproducir
  // (play() sin src queda pendiente para siempre).
  if (!a || !a.getAttribute('src')) {
    establecer(true);
    return;
  }
  try {
    await a.play();
    establecer(true);
  } catch (error) {
    // Bloqueado por la política de autoplay: se vuelve a "no" sin mostrar error.
    // Otros fallos (p. ej. falta el archivo) respetan la preferencia de la persona.
    const bloqueado = error instanceof DOMException && error.name === 'NotAllowedError';
    establecer(!bloqueado && (desdeClic || leer().activo));
  }
}

function apagar(): void {
  audio()?.pause();
  establecer(false);
}

let configurado = false;
function configurarUnaVez(): void {
  if (configurado) return;
  configurado = true;

  document.addEventListener('click', (evento) => {
    const boton = (evento.target as Element | null)?.closest('[data-sonido-toggle]');
    if (!boton) return;
    if (boton.getAttribute('aria-pressed') === 'true') apagar();
    else void reproducir(true);
  });

  // La TV tiene su propio audio: al reproducirla, la música se apaga.
  document.addEventListener('video-ligero:play', (evento) => {
    const detalle = (evento as CustomEvent<{ tv?: boolean }>).detail;
    if (detalle?.tv && leer().activo) apagar();
  });

  let ultimo = 0;
  document.addEventListener(
    'timeupdate',
    (evento) => {
      const a = evento.target as HTMLAudioElement;
      if (!a.matches?.('[data-sonido-ambiente]') || Date.now() - ultimo < 2000) return;
      ultimo = Date.now();
      // Solo la posición: el estado activo lo decide la persona, no el reproductor.
      guardar({ activo: leer().activo, t: a.currentTime });
    },
    true,
  );
  window.addEventListener('pagehide', () => {
    const a = audio();
    if (a) guardar({ activo: leer().activo, t: a.currentTime });
  });
}

function alCargarPagina(): void {
  configurarUnaVez();
  const estado = leer();
  const a = audio();
  if (!estado.activo) {
    pintar(false);
    return;
  }
  // Navegación con ClientRouter: el <audio> persiste y sigue sonando.
  if (a && !a.paused) {
    pintar(true);
    return;
  }
  // Recarga completa en la misma pestaña: se intenta reanudar lo que la persona activó.
  if (a && estado.t > 0) a.currentTime = estado.t;
  pintar(true);
  void reproducir(false);
}

document.addEventListener('astro:page-load', alCargarPagina);

export {};
