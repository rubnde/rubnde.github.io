// Portada: pantalla fija que cambia de tema sola, con la planta de la casa en movimiento.
import { CASA, PARCELA, TULIPANES, ALBERCA, trazar } from './planta.js';
import { mover, paleta, pintar, quieto } from './degradado.js';

const DURACION = 3500;
const VISTA = { x: 25, y: 55, w: 1086, h: 905 };
const FOTO = { x: 325, y: 100, w: 690, h: 715 };

export function portada() {
  const paneles = [...document.querySelectorAll('.panel')];
  const lienzo = document.querySelector('.planta');
  const mandos = document.querySelector('.mandos');
  const siguiente = mandos.querySelector('.siguiente');
  const pausa = mandos.querySelector('.pausa');
  const ctx = lienzo.getContext('2d');
  const colores = paneles.map(paleta);
  const fotos = paneles.map((p) => {
    const im = new Image();
    im.src = p.dataset.foto;
    const [fx, fy, zoom] = p.dataset.foco.split(' ').map(Number);
    return { im, fx, fy, zoom };
  });

  let actual = 0;
  let previa = 0;
  let cambio = -10; // segundo en que empezó el último cambio
  let ahora = 0;
  let color = colores[0].map((c) => [...c]);
  let gastado = 0; // milisegundos consumidos del tema actual
  let parado = quieto;
  const raton = { x: -999, y: -999 };

  document.body.classList.add('pase');
  mandos.hidden = false;

  function ir(n) {
    previa = actual;
    actual = (n + paneles.length) % paneles.length;
    cambio = ahora;
    gastado = 0;
    paneles.forEach((p, i) => {
      p.classList.toggle('activo', i === actual);
      p.classList.toggle('sale', i === previa && i !== actual);
      p.inert = i !== actual;
    });
    if (quieto) dibujar(ahora);
  }

  function pausar(si) {
    parado = si;
    pausa.setAttribute('aria-pressed', String(si));
    pausa.setAttribute('aria-label', si ? pausa.dataset.seguir : pausa.dataset.parar);
  }

  // Los vértices respiran, se agitan al cambiar de tema y se apartan del cursor.
  function vivos(puntos, t, amplitud, fase) {
    const agitado = amplitud * (1 + 4 * Math.exp(-(t - cambio) * 2.2));
    return puntos.map(([x, y, r], i) => {
      const f = fase + i * 1.9;
      let nx = x + agitado * Math.sin(t * 0.8 + f);
      let ny = y + agitado * Math.cos(t * 0.67 + f * 1.3);
      const d = Math.hypot(nx - raton.x, ny - raton.y);
      if (d < 240 && d > 1) {
        const k = (1 - d / 240) ** 2 * 38;
        nx += ((nx - raton.x) / d) * k;
        ny += ((ny - raton.y) / d) * k;
      }
      return [nx, ny, r];
    });
  }

  function foto({ im, fx, fy, zoom }, t) {
    if (!im.complete || !im.naturalWidth) return;
    const { x, y, w, h } = FOTO;
    const k = Math.max(w / im.naturalWidth, h / im.naturalHeight) * zoom * (1.05 + 0.04 * Math.sin(t * 0.35));
    const iw = im.naturalWidth * k;
    const ih = im.naturalHeight * k;
    ctx.drawImage(im, x + (w - iw) * fx, y + (h - ih) * fy, iw, ih);
  }

  function dibujar(t) {
    const ancho = lienzo.clientWidth;
    const escala = Math.min(devicePixelRatio, 1.75);
    const px = Math.round(ancho * escala);
    if (lienzo.width !== px) {
      lienzo.width = px;
      lienzo.height = Math.round((px * VISTA.h) / VISTA.w);
    }
    const k = px / VISTA.w;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    ctx.setTransform(k, 0, 0, k, -VISTA.x * k, -VISTA.y * k);

    const paso = quieto ? 1 : 0.06;
    color = color.map((c, i) => c.map((v, j) => v + (colores[actual][i][j] - v) * paso));

    // Parcela con el degradado
    ctx.save();
    ctx.beginPath();
    trazar(vivos(PARCELA, t, 7, 0), ctx);
    ctx.clip();
    pintar(ctx, VISTA.x, VISTA.y, VISTA.w, VISTA.h, color, t * 1.6);
    ctx.restore();

    // Surcos que ondean y alberca, recortados en la parcela
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    trazar(TULIPANES, ctx);
    ctx.clip();
    ctx.lineWidth = 4;
    ctx.beginPath();
    const avance = (t * 9) % 18.4;
    for (let x = 80 + avance; x < 800; x += 18.4) {
      for (let y = 90; y <= 820; y += 40) {
        const onda = 7 * Math.sin(y * 0.014 + t * 1.3 + x * 0.006);
        const xx = x + 28 - (y - 90) * 0.1655 + onda;
        if (y === 90) ctx.moveTo(xx, y); else ctx.lineTo(xx, y);
      }
    }
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    trazar(vivos(ALBERCA, t * 1.3, 6, 3), ctx);
    ctx.fill();
    ctx.restore();

    // Casa: la foto nueva se abre desde dentro como una célula
    ctx.save();
    ctx.beginPath();
    trazar(vivos(CASA, t, 5, 7), ctx);
    ctx.clip();
    ctx.fillStyle = '#fff';
    ctx.fillRect(FOTO.x, FOTO.y, FOTO.w, FOTO.h);
    const avanceFoto = quieto ? 1 : Math.min(1, (t - cambio) / 1.1);
    if (avanceFoto < 1) {
      foto(fotos[previa], t);
      const abre = 620 * (1 - (1 - avanceFoto) ** 3);
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const r = abre * (1 + 0.12 * Math.sin(3 * a + t * 2) + 0.07 * Math.sin(5 * a - t * 3));
        ctx.lineTo(700 + r * Math.cos(a), 480 + r * Math.sin(a));
      }
      ctx.clip();
    }
    foto(fotos[actual], t);
    ctx.restore();
  }

  mover(lienzo, (t) => {
    // Entre 0 y 1 s: el primer dibujo usa un instante fijo, y al volver de otra pestaña no debe saltar
    const dt = Math.min(1000, Math.max(0, (t - ahora) * 1000));
    ahora = t;
    // No se cambia de tema mientras alguien está a punto de pulsar su enlace
    const ocupado = paneles[actual].querySelector('.enlace:hover, a:focus-visible') || document.querySelector('dialog[open]');
    if (!parado && !ocupado) gastado += dt;
    siguiente.style.setProperty('--avance', Math.min(1, gastado / DURACION).toFixed(3));
    if (gastado >= DURACION) ir(actual + 1);
    dibujar(t);
  });

  ir(0);
  previa = 0;
  cambio = -10;
  pausar(quieto);
  siguiente.addEventListener('click', () => ir(actual + 1));
  pausa.addEventListener('click', () => pausar(!parado));
  if (quieto) {
    fotos[0].im.decode().then(() => dibujar(ahora)).catch(() => {});
    addEventListener('resize', () => dibujar(ahora));
  }

  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') ir(actual + 1);
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ir(actual - 1);
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const c = lienzo.getBoundingClientRect();
    raton.x = VISTA.x + ((e.clientX - c.left) / c.width) * VISTA.w;
    raton.y = VISTA.y + ((e.clientY - c.top) / c.height) * VISTA.h;
  });
  let toque = null;
  addEventListener('touchstart', (e) => { toque = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchend', (e) => {
    if (toque === null || document.querySelector('dialog[open]')) return;
    const d = toque - e.changedTouches[0].clientY;
    if (Math.abs(d) > 50) ir(actual + Math.sign(d));
    toque = null;
  }, { passive: true });
}
