/** Hora local de José en vivo (contracts/interacciones.md, "Hora local"). */
function actualizar(): void {
  document.querySelectorAll<HTMLTimeElement>('time[data-hora-local]').forEach((el) => {
    const zona = el.dataset.zona;
    if (!zona) return;
    try {
      const idioma = el.dataset.idioma === 'en' ? 'en-US' : 'es-CO';
      el.textContent = new Intl.DateTimeFormat(idioma, { timeZone: zona, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
    } catch {
      /* zona inválida: se deja el texto original */
    }
  });
}

let intervalo: number | undefined;
function iniciar(): void {
  actualizar();
  if (intervalo === undefined) intervalo = window.setInterval(actualizar, 30_000);
}

document.addEventListener('astro:page-load', iniciar);
iniciar();

export {};
