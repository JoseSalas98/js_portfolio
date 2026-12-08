/** Filtros por categoría y orden del índice (contracts/interacciones.md). Sin recargar la página. */
function iniciarFiltros(raiz: HTMLElement): void {
  if (raiz.dataset.listo) return;
  raiz.dataset.listo = '1';
  const lista = document.querySelector<HTMLElement>('[data-indice-lista]');
  if (!lista) return;
  const botones = [...raiz.querySelectorAll<HTMLButtonElement>('[data-filtro]')];
  const orden = raiz.querySelector<HTMLSelectElement>('select[data-orden]');
  const estado = raiz.querySelector<HTMLElement>('[data-filtros-estado]');
  const palabra = estado?.dataset.palabra ?? 'proyectos';
  const tarjetas = (): HTMLElement[] => [...lista.querySelectorAll<HTMLElement>('[data-tarjeta]')];
  const vacias = (): HTMLElement[] => [...lista.querySelectorAll<HTMLElement>('[data-tarjeta-vacia]')];
  raiz.hidden = false;

  const contar = (): void => {
    if (estado) estado.textContent = `${tarjetas().filter((t) => !t.hidden).length} ${palabra}`;
  };

  const filtrar = (clave: string): void => {
    botones.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filtro === clave)));
    tarjetas().forEach((t) => (t.hidden = clave !== 'todas' && t.dataset.categoria !== clave));
    // Las casillas "Próximamente" solo completan la cuadrícula completa (FR-059).
    vacias().forEach((v) => (v.hidden = clave !== 'todas'));
    contar();
  };

  const ordenar = (sentido: string): void => {
    const signo = sentido === 'antiguos' ? 1 : -1;
    const ordenadas = tarjetas().sort((a, b) => {
      const f = (a.dataset.fecha ?? '').localeCompare(b.dataset.fecha ?? '');
      // Empate por fecha: slug ascendente en ambos sentidos (data-model.md).
      return f !== 0 ? f * signo : (a.dataset.slug ?? '').localeCompare(b.dataset.slug ?? '');
    });
    lista.append(...ordenadas, ...vacias());
  };

  botones.forEach((b) => b.addEventListener('click', () => filtrar(b.dataset.filtro ?? 'todas')));
  orden?.addEventListener('change', () => ordenar(orden.value));
  contar();
}

function iniciar(): void {
  document.querySelectorAll<HTMLElement>('[data-filtros]').forEach(iniciarFiltros);
}

document.addEventListener('astro:page-load', iniciar);

export {};
