// Planta exterior de «Habitar el espacio compartido»: la usan la portada y el logo.
// Cada punto es [x, y, radio de la esquina].
export const CASA = [
  [899, 131, 48], [993, 332, 44], [885, 376, 26], [816, 364, 14], [821, 437, 14], [986, 571, 24],
  [980, 723, 30], [768, 706, 44], [762, 603, 28], [655, 643, 24], [684, 768, 44], [430, 790, 30],
  [347, 673, 30], [657, 406, 14], [609, 273, 42],
];
export const PARCELA = [
  [288, 101, 26], [1022, 100, 30], [1066, 855, 26], [961, 857, 28], [961, 907, 16], [357, 915, 30], [222, 573, 44],
  [85, 608, 22], [71, 482, 22], [231, 446, 24],
];
export const TULIPANES = [
  [290, 144], [718, 147], [702, 230], [626, 262], [617, 312], [355, 324], [348, 352], [414, 485],
  [396, 803], [308, 788], [222, 573], [85, 608], [71, 482], [231, 446],
];
export const ALBERCA = [[356, 330, 30], [543, 321, 30], [563, 386, 26], [429, 482, 34]];

// Recorre el contorno redondeado; `lapiz` recibe las órdenes (canvas o texto SVG).
export function trazar(puntos, lapiz) {
  const n = puntos.length;
  puntos.forEach(([x, y, r = 0], i) => {
    const hacia = ([a, b]) => {
      const l = Math.hypot(a - x, b - y) || 1;
      const k = Math.min(r, l / 2) / l;
      return [x + (a - x) * k, y + (b - y) * k];
    };
    const entra = hacia(puntos[(i + n - 1) % n]);
    if (i) lapiz.lineTo(...entra); else lapiz.moveTo(...entra);
    if (r) lapiz.quadraticCurveTo(x, y, ...hacia(puntos[(i + 1) % n]));
  });
  lapiz.closePath();
}

export function comoSvg(puntos) {
  const d = [];
  const orden = (letra) => (...v) => d.push(letra + v.map((c) => c.toFixed(1)).join(' '));
  trazar(puntos, { moveTo: orden('M'), lineTo: orden('L'), quadraticCurveTo: orden('Q'), closePath: orden('Z') });
  return d.join('');
}
