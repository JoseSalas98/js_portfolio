/**
 * <video-ligero>: póster local primero; el reproductor de YouTube solo tras un clic
 * (research R7, contracts/interacciones.md).
 */
class VideoLigero extends HTMLElement {
  connectedCallback(): void {
    const boton = this.querySelector<HTMLButtonElement>('[data-video-boton]');
    // Sin `once`: tras detener() el mismo botón vuelve a reproducir.
    boton?.addEventListener('click', () => {
      if (!this.cargado) this.cargar();
    });
    // Toda la pantalla reproduce, no solo el botón del centro (el botón sigue siendo el control accesible).
    this.querySelector<HTMLElement>('[data-video-marco]')?.addEventListener('click', (evento) => {
      if (this.cargado || (evento.target as Element).closest('a, button')) return;
      this.cargar();
    });
  }

  get cargado(): boolean {
    return this.hasAttribute('data-reproduciendo');
  }

  urlEmbed(inicio = 0, autoplay = true): string {
    const id = this.dataset.id ?? '';
    const idioma = this.dataset.idioma === 'en' ? 'en' : 'es';
    // Si el video ya trae subtítulos en español quemados, en español no se encienden los de YouTube
    // (se verían dos líneas encimadas); en inglés sí, para traducir.
    const forzarSubtitulos = !(this.hasAttribute('data-subtitulos-incrustados') && idioma === 'es');
    const params = new URLSearchParams({
      autoplay: autoplay ? '1' : '0',
      cc_load_policy: forzarSubtitulos ? '1' : '0',
      cc_lang_pref: idioma,
      hl: idioma,
      rel: '0',
      playsinline: '1',
    });
    if (inicio > 0) params.set('start', String(inicio));
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${params}`;
  }

  cargar(inicio = 0): void {
    const destino = this.querySelector<HTMLElement>('[data-video-marco]') ?? this;
    let iframe = destino.querySelector('iframe');
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.title = this.dataset.titulo ?? 'Video';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.className = 'video-ligero__iframe';
      destino.append(iframe);
    }
    iframe.src = this.urlEmbed(inicio);
    this.setAttribute('data-reproduciendo', '');
    iframe.focus();
    this.dispatchEvent(new CustomEvent('video-ligero:play', { bubbles: true, detail: { tv: this.hasAttribute('data-tv') } }));
  }

  /** Corta el sonido quitando el reproductor; vuelve el póster y el botón de reproducir. */
  detener(): void {
    if (!this.cargado) return;
    this.querySelector('iframe')?.remove();
    this.removeAttribute('data-reproduciendo');
  }
}

if (!customElements.get('video-ligero')) customElements.define('video-ligero', VideoLigero);

/** Enlaces de capítulo: [data-video-capitulo][data-inicio] con aria-controls al <video-ligero>. */
document.addEventListener('click', (evento) => {
  const enlace = (evento.target as Element | null)?.closest<HTMLAnchorElement>('[data-video-capitulo]');
  if (!enlace) return;
  const video = document.getElementById(enlace.getAttribute('aria-controls') ?? '') as VideoLigero | null;
  if (!video) return;
  evento.preventDefault();
  video.cargar(Number(enlace.dataset.inicio ?? 0));
  video.scrollIntoView({ block: 'nearest' });
});

export {};
