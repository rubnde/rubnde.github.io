// Degradados en movimiento: manchas de color que se desplazan sobre un lienzo.
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function paleta(elemento) {
  const estilo = getComputedStyle(elemento);
  return ['--a', '--b', '--c'].map((v) => {
    const n = parseInt(estilo.getPropertyValue(v).trim().slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  });
}

const rgba = ([r, g, b], alfa) => `rgba(${r | 0},${g | 0},${b | 0},${alfa})`;

// [color, centro x, centro y, recorrido x, recorrido y, radio, velocidad, fase]
const MANCHAS = [
  [2, 0.75, 0.30, 0.25, 0.30, 0.60, 0.31, 1.0],
  [0, 0.20, 0.15, 0.30, 0.35, 0.62, 0.43, 0.0],
  [1, 0.70, 0.85, 0.35, 0.30, 0.62, 0.37, 2.1],
  [0, 0.90, 0.60, 0.30, 0.45, 0.38, 0.53, 4.2],
  [1, 0.10, 0.75, 0.25, 0.35, 0.46, 0.47, 5.3],
];

export function pintar(ctx, x, y, w, h, colores, t, { fondo = true, fuerza = 1 } = {}) {
  if (fondo) {
    ctx.fillStyle = rgba(colores[2], 1);
    ctx.fillRect(x, y, w, h);
  }
  for (const [c, cx, cy, dx, dy, radio, v, f] of MANCHAS) {
    const px = x + w * (cx + dx * Math.sin(t * v + f));
    const py = y + h * (cy + dy * Math.cos(t * v * 0.83 + f * 1.7));
    const r = Math.max(w, h) * radio * (1 + 0.15 * Math.sin(t * 0.4 + f));
    const g = ctx.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, rgba(colores[c], fuerza));
    g.addColorStop(0.45, rgba(colores[c], fuerza * 0.55));
    g.addColorStop(1, rgba(colores[c], 0));
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }
}

// Un solo bucle para todo lo que se mueve; cada pieza solo trabaja mientras se ve.
const visibles = new Set();
const piezas = new WeakMap();
const vigia = new IntersectionObserver((entradas) => {
  for (const e of entradas) {
    if (e.isIntersecting) visibles.add(piezas.get(e.target)); else visibles.delete(piezas.get(e.target));
  }
  if (visibles.size && !marcha) marcha = requestAnimationFrame(cuadro);
}, { rootMargin: '80px' });
let marcha = 0;
function cuadro(ms) {
  visibles.forEach((dibujar) => dibujar(ms / 1000));
  marcha = visibles.size ? requestAnimationFrame(cuadro) : 0;
}

export function mover(elemento, dibujar) {
  dibujar(8);
  if (quieto) return;
  piezas.set(elemento, dibujar);
  vigia.observe(elemento);
}

// El lienzo es pequeño a propósito: al ampliarlo queda difuminado y apenas cuesta.
export function fondoVivo(elemento, opciones) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 160;
  lienzo.height = 100;
  lienzo.className = 'fondo-vivo';
  lienzo.setAttribute('aria-hidden', 'true');
  const ctx = lienzo.getContext('2d');
  const colores = paleta(elemento);
  elemento.prepend(lienzo);
  mover(lienzo, (t) => {
    ctx.clearRect(0, 0, 160, 100);
    pintar(ctx, 0, 0, 160, 100, colores, t * 1.5, opciones);
  });
}
