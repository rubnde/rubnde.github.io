// Amebas: contornos orgánicos que cambian de forma sin parar.
import { mover } from './degradado.js';

const PUNTOS = 84;
let semilla = 0;

export function ameba(forma, { flota = null } = {}) {
  const s = (semilla += 2.399);
  let ultimo = 0;
  let suelto = 1; // 1 = flota, 0 = quieta bajo el cursor
  mover(flota ?? forma, (t) => {
    const p = [];
    for (let i = 0; i < PUNTOS; i++) {
      const a = (i / PUNTOS) * Math.PI * 2;
      const r = 42.5
        + 4.2 * Math.sin(2 * a + s + t * 0.55)
        + 2.9 * Math.sin(3 * a + s * 2 - t * 0.7)
        + 1.2 * Math.sin(5 * a + s * 3 + t * 0.9);
      p.push(`${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`);
    }
    forma.style.clipPath = `polygon(${p.join(',')})`;
    if (!flota) return;
    const dt = Math.min(0.05, Math.max(0, t - ultimo));
    ultimo = t;
    const meta = flota.matches(':hover, :focus-visible') ? 0 : 1;
    suelto += (meta - suelto) * Math.min(1, dt * 5);
    flota.style.transform = `translate(${(14 * suelto * Math.sin(t * 0.6 + s)).toFixed(2)}px, ${(16 * suelto * Math.cos(t * 0.5 + s * 1.3)).toFixed(2)}px)`;
  });
}
