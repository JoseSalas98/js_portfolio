import { test, type Page } from '@playwright/test';

/**
 * Maquetas de la revisión 2 (T126–T131), armadas sobre las páginas reales: se mueven elementos
 * existentes y se aplica la paleta oscura con CSS inyectado, sin texto de contenido nuevo.
 * Salida: kit-portafolio/maquetas-revision-2/<pagina>-<modo>.png. No forma parte de npm test.
 *
 * Uso: npm run build && MAQUETAS=1 npx playwright test tests/e2e/maquetas-revision2.spec.ts --project=escritorio
 * Ya aprobadas (2026-12-06) y desfasadas respecto de las páginas: correrlo sobrescribe los PNG.
 */
const SALIDA = 'kit-portafolio/maquetas-revision-2';
const GENERAL = '/proyectos/demand-driven-replenishment/';
const TECNICO = `${GENERAL}tecnico/`;

/** Paleta oscura de FR-071 y derivados propuestos en research R17. */
const CSS_OSCURO = `
:root {
  --crema:#211A16; --crema-claro:#2A221D; --panel:#342A24; --tinta:#F1E8D8;
  --texto-suave:#DCCFBB; --texto-tenue:#BFB19C; --etiqueta:#A3957F; --linea:#4C4038;
  --oxido:#D9895A; --oxido-claro:#E8B07F; --resaltado:#6A4A30; --oliva:#A7B36A; --pantalla:#120E0C;
  --texto-claro:#211A16; --etiqueta-texto:#A3957F; --oliva-texto:#A7B36A;
  --bisel-claro:#4C4038; --bisel-oscuro:#120E0C; --estela:#4C4038; --acento-oscuro:#8E4424;
  color-scheme: dark;
}
/* Zonas que no cambian: pie, interior de pantallas y cuerpo de logros.txt (FR-072). */
.pie, .pantalla > *, .hero__logros .ventana__cuerpo {
  --crema:#F1E8D8; --crema-claro:#FBF7F0; --panel:#E6DCC8; --tinta:#2A221D;
  --texto-suave:#4A3F37; --texto-tenue:#5E5249; --etiqueta:#8A7E6C; --linea:#CFC3AE;
  --oxido:#8E4424; --oxido-claro:#C9864F; --resaltado:#E8C9A0; --oliva:#5F6B34;
  --texto-claro:#FFF8EF; --etiqueta-texto:#6B604F; --oliva-texto:#4B5528;
  --bisel-claro:#FFFDF7; --bisel-oscuro:#8A7E6C; --estela:#C9B89C; --acento-oscuro:#E0A97F;
  color-scheme: light;
}
.pie { background:#2A221D; color:#F1E8D8; }
/* Las barras oscuras de ventana siguen oscuras: no se invierten con --tinta. */
.ventana--oscura > .ventana__barra { background:linear-gradient(90deg,#120E0C,#4C4038); color:#F1E8D8; }
.hero__logros .ventana__cuerpo { background:#E6DCC8; color:#2A221D; }
/* Consola en claro dentro del modo oscuro. */
.consola__pantalla { background:#F1E8D8 !important; }
.consola__linea1 { color:#5E5249 !important; }
.consola__linea2 { color:#2A221D !important; }
.consola__why { color:#8E4424 !important; }
.consola__cursor { background:#2A221D !important; }
`;

/** Casetera VHS bajo el TV (variante B del inicio): casete a medio insertar con el título del
 * video y carretes que giran (solo con movimiento permitido; en la captura quedan quietos). */
const CASETERA = `
<div class="mueble" aria-hidden="true">
  <div class="mueble__tablero"></div>
  <div class="mueble__hueco">
  <div class="casetera">
    <div class="casetera__ranura">
      <div class="casetera__casete">
        <span class="casetera__etiqueta">__TITULO__</span>
        <span class="casetera__ventana"><span class="casetera__carrete"></span><span class="casetera__cinta"></span><span class="casetera__carrete"></span></span>
      </div>
    </div>
    <div class="casetera__panel">
      <span class="casetera__play">▶ PLAY</span>
      <span class="casetera__contador">00:00:00</span>
      <span class="casetera__botones"><span></span><span></span><span></span></span>
    </div>
  </div>
  </div>
  <div class="mueble__cajon">
    <span class="cinta"><span class="cinta__titulo">Juegos de guerra</span><span class="cinta__anio">1983</span></span>
    <span class="cinta cinta--2"><span class="cinta__titulo">Tron</span><span class="cinta__anio">1982</span></span>
    <span class="cinta cinta--3"><span class="cinta__titulo">Volver al futuro</span><span class="cinta__anio">1985</span></span>
  </div>
  <div class="mueble__repisa"></div>
</div>`;

const CSS_CASETERA = `
/* Mueble de TV: el TV se apoya en el tablero; la casetera va en el hueco de abajo, separada del TV. */
.mueble { display:flex; flex-direction:column; }
.mueble__tablero { height:16px; background:var(--panel); border:1.5px solid var(--tinta); box-shadow:0 3px 0 0 var(--linea); }
.mueble__hueco { margin:0 26px; padding:12px 0; display:flex; justify-content:center; border-left:12px solid var(--panel); border-right:12px solid var(--panel);
  outline:1.5px solid var(--tinta); outline-offset:-1.5px; background:color-mix(in srgb, var(--tinta) 8%, transparent); }
/* Cajón bajo la casetera: crece hasta el borde inferior de logros.txt y guarda tres cintas de los 80
   (solo títulos y año, sin logos ni carátulas). */
.mueble__cajon { flex:1; margin:0 26px; padding:10px 22px; display:flex; flex-direction:column; justify-content:center; gap:6px;
  border-left:12px solid var(--panel); border-right:12px solid var(--panel); outline:1.5px solid var(--tinta); outline-offset:-1.5px;
  border-top:1.5px solid var(--tinta); background:color-mix(in srgb, var(--tinta) 8%, transparent); }
.cinta { height:26px; display:flex; align-items:center; gap:10px; padding:0 12px 0 0; background:#1a1512; border:1.5px solid #000;
  box-shadow:3px 3px 0 rgba(42,34,29,.25); }
.cinta::before { content:''; align-self:stretch; width:10px; background:#8E4424; }
.cinta--2 { margin-left:18px; } .cinta--2::before { background:#5F6B34; }
.cinta--3 { margin-left:6px; margin-right:14px; } .cinta--3::before { background:#C9864F; }
.cinta__titulo { flex:1; height:18px; display:flex; align-items:center; padding:0 8px; background:#F1E8D8; color:#2A221D; font:800 13px/1 var(--f-titulos);
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.cinta__anio { font:700 12px/1 var(--f-consola); color:#E8B07F; }
.mueble__repisa { margin:0 26px; height:14px; background:var(--panel); border:1.5px solid var(--tinta); box-shadow:0 3px 0 0 var(--linea); }
.casetera { width:calc(100% - 32px); padding:12px 14px 14px; background:#2A221D; border:1.5px solid #1a1512;
  box-shadow: inset 0 2px 0 #4C4038; display:flex; align-items:center; gap:18px; }
.casetera__ranura { flex:1; height:56px; background:#120E0C; border:2px solid #4C4038; display:flex; align-items:flex-end; justify-content:center; overflow:hidden; }
.casetera__casete { width:94%; height:46px; background:#1a1512; border:1.5px solid #000; border-bottom:0; display:flex; align-items:center; gap:10px; padding:0 10px; }
.casetera__etiqueta { flex:1; min-width:0; height:28px; display:flex; align-items:center; padding:0 10px; background:#F1E8D8; color:#2A221D;
  font:800 15px/1 var(--f-titulos); border-left:6px solid #8E4424; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.casetera__ventana { flex:none; width:76px; height:28px; background:#3a302a; border:1px solid #5E5249; display:flex; align-items:center; justify-content:space-between; padding:0 6px; position:relative; }
.casetera__cinta { position:absolute; left:20px; right:20px; top:50%; height:8px; translate:0 -50%; background:#4a3a2e; }
.casetera__carrete { position:relative; z-index:1; width:20px; height:20px; border-radius:50%;
  background: conic-gradient(#F1E8D8 0 12%, #6B604F 0 33%, #F1E8D8 0 45%, #6B604F 0 66%, #F1E8D8 0 78%, #6B604F 0); box-shadow:0 0 0 2px #2A221D; }
@media (prefers-reduced-motion: no-preference) { .casetera__carrete { animation: girar 2.4s linear infinite; } }
@keyframes girar { to { rotate: 360deg; } }
.casetera__panel { flex:none; display:flex; flex-direction:column; align-items:flex-end; gap:6px; font:700 13px/1 var(--f-consola); }
.casetera__play { color:#A7B36A; }
.casetera__contador { color:#E8B07F; letter-spacing:.08em; }
.casetera__botones { display:flex; gap:5px; }
.casetera__botones span { width:16px; height:8px; background:#5E5249; border:1px solid #1a1512; }
@media (max-width: 767.98px) {
  .tv__base { display:none; }
  .mueble__hueco { margin:0 12px; border-width:0 8px; padding:12px 0; }
  .mueble__repisa, .mueble__cajon { margin:0 12px; }
  .mueble__cajon { border-width:1.5px 8px 0; padding:12px 14px; }
  .casetera { width:calc(100% - 16px); gap:8px; padding:8px; }
  .casetera__ranura { height:48px; }
  .casetera__casete { height:40px; }
  .casetera__casete { width:94%; gap:6px; padding:0 6px; }
  .casetera__ventana { width:50px; }
  .casetera__carrete { width:16px; height:16px; }
  .casetera__cinta { left:14px; right:14px; }
  .casetera__etiqueta { font-size:12px; padding:0 5px; border-left-width:4px; }
  .casetera__panel { font-size:11px; }
}
`;

const TARJETA_VACIA = (alto: number, texto: string) =>
  `<li aria-hidden="true" style="height:${alto}px;display:flex;align-items:center;justify-content:center;border:2px dashed var(--linea);font:700 15px var(--f-consola);color:var(--etiqueta-texto);list-style:none">${texto}</li>`;

function ventana(archivo: string, variante: string, cuerpo: string): string {
  return `<div class="ventana bisel ventana--${variante}"><div class="ventana__barra"><span class="ventana__archivo">${archivo}</span><span class="ventana__botones" aria-hidden="true"><span class="bisel"></span><span class="bisel"></span><span class="bisel"></span></span></div><div class="ventana__cuerpo">${cuerpo}</div></div>`;
}

/** Cabecera de proyecto con la disposición aprobada de Mi historia: título e intro a la izquierda, la nota
 * de alcance a la derecha y ficha.txt horizontal a todo el ancho, justo encima de la primera sección. */
async function cabeceraComoHistoria(page: Page): Promise<void> {
  await page.evaluate(() => {
    const interior = document.querySelector('.cabecera__interior') as HTMLElement;
    const fila = interior.querySelector('.cabecera__fila') as HTMLElement;
    const columna = interior.querySelector('.cabecera__ficha') as HTMLElement;
    const ficha = columna.querySelector('.ficha') as HTMLElement;
    const nota = interior.querySelector(':scope > .nota') as HTMLElement;
    fila.style.alignItems = 'flex-end';
    Object.assign(columna.style, { flex: '0 0 420px', width: '420px' });
    columna.append(nota);
    nota.style.margin = '0';
    interior.append(ficha);
    ficha.style.marginTop = '32px';
    const filas = ficha.querySelector('.ficha__filas') as HTMLElement;
    const n = filas.querySelectorAll('.ficha__fila').length;
    const pesos = ['0.8fr', '1.7fr', '1.1fr', '0.8fr', '1.7fr', '1.1fr'].slice(0, n).join(' ');
    Object.assign(filas.style, { gridTemplateColumns: pesos, columnGap: '26px', padding: '18px 22px 16px', flex: '1' });
    filas.querySelectorAll<HTMLElement>('.ficha__fila').forEach((f) => Object.assign(f.style, { gridTemplateColumns: '1fr', gap: '6px', alignContent: 'start' }));
    const botones = ficha.querySelector('.ficha__botones') as HTMLElement | null;
    const cuerpo = filas.parentElement as HTMLElement;
    Object.assign(cuerpo.style, { display: 'flex', alignItems: 'center' });
    if (botones) {
      Object.assign(botones.style, { flexDirection: 'column', flexWrap: 'nowrap', alignItems: 'stretch', padding: '18px 22px' });
      const pdf = ficha.querySelector('.ficha__pdf');
      if (pdf) botones.append(pdf);
      cuerpo.append(botones);
    }
  });
}

test.describe('Maquetas revisión 2 @capturas', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'escritorio'));

  for (const modo of ['claro', 'oscuro'] as const) {
    const preparar = async (page: Page, ruta: string) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(ruta);
      await page.evaluate(() => document.fonts.ready);
      if (modo === 'oscuro') await page.addStyleTag({ content: CSS_OSCURO });
    };

    for (const movil of [false, true]) {
      test(`inicio vhs${movil ? ' movil' : ''} (${modo})`, async ({ page }) => {
        if (movil) await page.setViewportSize({ width: 375, height: 812 });
        await preparar(page, '/');
        await page.addStyleTag({ content: CSS_CASETERA });
        await page.evaluate(
          ({ html, vhs, movil }) => {
            const grilla = document.querySelector('.hero__grilla') as HTMLElement;
            const izquierda = document.querySelector('.hero__izquierda') as HTMLElement;
            const derecha = document.querySelector('.hero__derecha') as HTMLElement;
            // logros.txt se queda bajo el nombre (decisión de José). Bajo el TV: casetera con el casete
            // insertado, y los dos sobre una mesa.
            const titulo = document.querySelector('.tv__subtitulo')!.textContent!.split(',')[0]!.trim();
            derecha.insertAdjacentHTML('beforeend', vhs.replace('__TITULO__', titulo));
            if (movil) return;
            // Escritorio: el borde superior del TV coincide con el de la consola; la pantalla pasa a 4:3 y
            // el TV se apoya en un mueble cuyo cajón termina en el borde inferior de logros.txt; disponibilidad
            // y botones pasan a una fila centrada a todo el ancho, debajo de las dos columnas.
            grilla.style.paddingBottom = '0';
            const disponible = document.querySelector('.hero__disponible') as HTMLElement;
            const botones = document.querySelector('.hero__botones') as HTMLElement;
            const fila = document.createElement('div');
            fila.className = 'contenedor';
            Object.assign(fila.style, { position: 'relative', zIndex: '1', paddingTop: '40px', paddingBottom: '96px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' });
            Object.assign(botones.style, { justifyContent: 'center', margin: '0' });
            disponible.style.margin = '0';
            fila.append(disponible, botones);
            grilla.after(fila);
            const tv = document.querySelector('.tv') as HTMLElement;
            const consola = document.querySelector('[data-consola]')!.closest('.ventana') ?? document.querySelector('[data-consola]')!;
            tv.style.marginTop = `${(consola as HTMLElement).getBoundingClientRect().top - tv.getBoundingClientRect().top}px`;
            const pantalla = document.querySelector('.tv__pantalla') as HTMLElement;
            pantalla.style.height = `${Math.round((pantalla.getBoundingClientRect().width * 3) / 4)}px`;
            (document.querySelector('.tv__base') as HTMLElement).style.display = 'none';
            // El fondo del mueble coincide con el borde inferior de logros.txt: si sobra alto, crece el cajón;
            // si falta, se achica la pantalla.
            const logrosAbajo = document.querySelector('.hero__logros')!.getBoundingClientRect().bottom;
            const mueble = document.querySelector('.mueble') as HTMLElement;
            const diferencia = logrosAbajo - mueble.getBoundingClientRect().bottom;
            const cajon = document.querySelector('.mueble__cajon') as HTMLElement;
            if (diferencia >= 0) cajon.style.minHeight = `${cajon.getBoundingClientRect().height + diferencia}px`;
            else pantalla.style.height = `${pantalla.getBoundingClientRect().height + diferencia}px`;
            const cuadricula = document.querySelector('.recientes__cuadricula') as HTMLElement;
            const alto = (cuadricula.firstElementChild as HTMLElement).getBoundingClientRect().height;
            cuadricula.insertAdjacentHTML('beforeend', html.replaceAll('__ALTO__', String(alto)).repeat(2));
          },
          { html: TARJETA_VACIA(0, 'Próximamente').replace('height:0px', 'height:__ALTO__px'), vhs: CASETERA, movil },
        );
        await page.screenshot({
          path: `${SALIDA}/1-inicio${movil ? '-movil' : ''}-${modo}.png`,
          clip: movil ? { x: 0, y: 0, width: 375, height: 1900 } : { x: 0, y: 0, width: 1440, height: 1120 },
          fullPage: true,
        });
      });
    }

    test(`indice (${modo})`, async ({ page }) => {
      await preparar(page, '/proyectos/');
      await page.evaluate(
        ({ vacia, caja }) => {
          // FR-060: la frase de las dos versiones sale de la intro a una ventana a la derecha del título.
          const interior = document.querySelector('.indice-cabecera__interior') as HTMLElement;
          const titulo = interior.querySelector('.indice-cabecera__titulo') as HTMLElement;
          const intro = interior.querySelector('.indice-cabecera__intro') as HTMLElement;
          const primera = intro.firstChild!.textContent!.split('Cada proyecto')[0]!.trim();
          intro.textContent = primera;
          const fila = document.createElement('div');
          Object.assign(fila.style, { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 420px', gap: '48px', alignItems: 'end' });
          const izq = document.createElement('div');
          titulo.before(fila);
          izq.append(titulo, intro);
          fila.append(izq);
          fila.insertAdjacentHTML('beforeend', caja);
          const cuadricula = document.querySelector('.indice-lista') as HTMLElement;
          const alto = (cuadricula.firstElementChild as HTMLElement).getBoundingClientRect().height;
          cuadricula.insertAdjacentHTML('beforeend', vacia.replaceAll('__ALTO__', String(alto)).repeat(2));
        },
        {
          vacia: TARJETA_VACIA(0, 'Próximamente').replace('height:0px', 'height:__ALTO__px'),
          caja: ventana(
            'versiones.txt',
            'oscura',
            '<div style="padding:16px 18px;font:15px/1.6 var(--f-consola)"><p style="margin:0 0 8px">Cada proyecto tiene dos versiones:</p><p style="margin:0">▸ <strong>Resumen general</strong></p><p style="margin:0">▸ <strong>Resumen técnico</strong></p></div>',
          ),
        },
      );
      await page.screenshot({ path: `${SALIDA}/2-indice-${modo}.png`, fullPage: true });
    });

    test(`proyecto general (${modo})`, async ({ page }) => {
      await preparar(page, GENERAL);
      await cabeceraComoHistoria(page);
      await page.evaluate(() => {
        // El video del problema ocupa todo el ancho del contenedor.
        const video = document.querySelector('.problema .ventana-video') as HTMLElement;
        Object.assign(video.style, { maxWidth: 'none', width: '100%' });
      });
      await page.screenshot({ path: `${SALIDA}/3-proyecto-general-${modo}.png`, clip: { x: 0, y: 0, width: 1440, height: 1900 }, fullPage: true });
    });

    test(`proyecto tecnico (${modo})`, async ({ page }) => {
      await preparar(page, TECNICO);
      // RESULTADO ya se ve en la ficha horizontal, así que no hace falta repetirlo bajo la intro.
      await cabeceraComoHistoria(page);
      await page.screenshot({ path: `${SALIDA}/4-proyecto-tecnico-${modo}.png`, clip: { x: 0, y: 0, width: 1440, height: 1500 }, fullPage: true });
    });

    test(`mi historia (${modo})`, async ({ page }) => {
      await preparar(page, '/mi-historia/');
      await page.evaluate(() => {
        // FR-061 (cambio de José): sin lista de capítulos; perfil.txt horizontal, a lo ancho, justo encima
        // de la videoteca; la nota de contexto ocupa la columna derecha de la cabecera.
        const fila = document.querySelector('.historia-cabecera__fila') as HTMLElement;
        const columnaPerfil = document.querySelector('.historia-cabecera__perfil') as HTMLElement;
        const perfil = columnaPerfil.querySelector('.perfil') as HTMLElement;
        const nota = document.querySelector('.historia-cabecera__interior > .nota') as HTMLElement;
        fila.style.alignItems = 'flex-end';
        columnaPerfil.style.flex = '0 0 420px';
        columnaPerfil.append(nota);
        nota.style.margin = '0';
        const interior = document.querySelector('.historia-cabecera__interior') as HTMLElement;
        interior.append(perfil);
        perfil.style.marginTop = '32px';
        const filas = perfil.querySelector('.perfil__filas') as HTMLElement;
        Object.assign(filas.style, { gridTemplateColumns: '1fr 1.6fr 1.2fr 1fr 1fr', columnGap: '28px', padding: '18px 22px 14px' });
        perfil.querySelectorAll<HTMLElement>('.perfil__fila').forEach((f) => Object.assign(f.style, { gridTemplateColumns: '1fr', gap: '6px', alignContent: 'start' }));
        const botones = perfil.querySelector('.perfil__botones') as HTMLElement;
        // Botones en una columna a la derecha de las filas, para no dejar una franja vacía abajo.
        const cuerpo = botones.parentElement as HTMLElement;
        Object.assign(cuerpo.style, { display: 'flex', alignItems: 'center' });
        filas.style.flex = '1';
        Object.assign(botones.style, { flexDirection: 'column', flexWrap: 'nowrap', alignItems: 'stretch', padding: '18px 22px' });
        // FR-027 / FR-028a: reproductor solo con video y título; lomos que miden lo mismo que el video.
        document.querySelectorAll('.panel__cuerpo, .panel__aprendizaje, .panel__navegacion').forEach((e) => ((e as HTMLElement).style.display = 'none'));
        document.querySelectorAll<HTMLElement>('.panel__titulo').forEach((e) => (e.style.fontSize = '16px'));
        const grilla = document.querySelector('.videoteca__grilla') as HTMLElement;
        grilla.style.alignItems = 'stretch';
        const columna = grilla.firstElementChild as HTMLElement;
        Object.assign(columna.style, { display: 'flex', flexDirection: 'column' });
        const lomos = document.querySelector('.lomos') as HTMLElement;
        lomos.style.flex = '1';
        document.querySelectorAll<HTMLElement>('.lomo').forEach((l) => (l.style.flex = '1'));
        document.querySelectorAll<HTMLElement>('.lomo__etiqueta').forEach((e) => Object.assign(e.style, { alignSelf: 'stretch', margin: '12px 0' }));
      });
      await page.screenshot({ path: `${SALIDA}/5-mi-historia-${modo}.png`, fullPage: true });
    });
  }
});
