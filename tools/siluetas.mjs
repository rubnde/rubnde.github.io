// Siluetas de la portada y el logo, calcadas de la planta exterior de
// «Habitar el espacio compartido». Cada punto es [x, y, radio de la esquina].
const CASA = [
  [899, 131, 38], [993, 332, 34], [885, 376, 22], [816, 364, 10], [821, 437, 8], [986, 571, 16],
  [980, 723, 22], [768, 706, 36], [762, 603, 22], [655, 643, 16], [684, 768, 36], [430, 790, 20],
  [347, 673, 22], [657, 406, 7], [609, 273, 34],
];
const PARCELA = [
  [288, 101], [1022, 100], [1066, 855], [961, 857, 26], [961, 907], [357, 915], [222, 573, 34],
  [85, 608], [71, 482], [231, 446, 16],
];
const TULIPANES = [[290, 144], [718, 147], [702, 230], [626, 262], [617, 312], [355, 324], [348, 352], [414, 485], [396, 803], [308, 788], [222, 573], [85, 608], [71, 482], [231, 446]];
const ALBERCA = [[356, 330, 14], [543, 321, 14], [563, 386, 14], [429, 482, 16]];

function redondear(puntos) {
  const n = puntos.length;
  let d = '';
  puntos.forEach(([x, y, r = 0], i) => {
    const hacia = ([a, b]) => {
      const l = Math.hypot(a - x, b - y);
      const k = Math.min(r, l / 2) / l;
      return `${(x + (a - x) * k).toFixed(1)} ${(y + (b - y) * k).toFixed(1)}`;
    };
    d += `${i ? 'L' : 'M'}${hacia(puntos[(i + n - 1) % n])}`;
    if (r) d += `Q${x} ${y} ${hacia(puntos[(i + 1) % n])}`;
  });
  return `${d}Z`;
}

export const casa = redondear(CASA);

// Los surcos de tulipanes y la alberca se recortan en blanco.
const surcos = Array.from({ length: 36 }, (_, i) => {
  const x = 100 + i * 18.4;
  return `M${(x + 28).toFixed(1)} 90L${(x - 92).toFixed(1)} 815`;
}).join('');
export const parcela = `<defs><clipPath id="t"><path d="${redondear(TULIPANES)}"/></clipPath><mask id="m"><rect x="60" y="90" width="1016" height="835" fill="#fff"/><path d="${surcos}" stroke="#000" stroke-width="4" clip-path="url(#t)"/><path d="${redondear(ALBERCA)}" fill="#000"/></mask></defs><path d="${redondear(PARCELA)}" mask="url(#m)"/>`;
