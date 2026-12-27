import { fondoVivo, quieto } from './degradado.js';
import { ameba } from './ameba.js';

// Menú: un círculo negro que nace en la esquina
const menu = document.querySelector('#menu');
const abrir = document.querySelector('.abrir-menu');
// Contorno del círculo: cerrado en las tres rayas o justo hasta la esquina más lejana
const circulo = (abierto) => {
  const c = abrir.querySelector('svg').getBoundingClientRect();
  const x = c.left + c.width / 2;
  const y = c.top + c.height / 2;
  const r = abierto ? Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) : 0;
  return `circle(${r}px at ${x}px ${y}px)`;
};
async function cerrarMenu() {
  if (menu.dataset.cierra) return;
  menu.dataset.cierra = 'si';
  if (!quieto) await menu.animate({ clipPath: [circulo(true), circulo(false)] }, { duration: 550, easing: 'cubic-bezier(.5, 0, .3, 1)' }).finished;
  menu.close();
  delete menu.dataset.cierra;
}

// Dentro del menú, el cursor es un punto blanco
const punto = document.createElement('span');
punto.className = 'punto';
punto.setAttribute('aria-hidden', 'true');
punto.hidden = true;
menu.append(punto);
const seguir = (e) => {
  const raton = e.pointerType === 'mouse' && !quieto;
  punto.hidden = !raton;
  menu.classList.toggle('con-punto', raton);
  punto.style.translate = `${e.clientX}px ${e.clientY}px`;
};
menu.addEventListener('pointermove', seguir);
menu.addEventListener('pointerleave', () => { punto.hidden = true; });

abrir.addEventListener('click', (e) => {
  e.preventDefault();
  menu.showModal();
  if (!quieto) menu.animate({ clipPath: [circulo(false), circulo(true)] }, { duration: 850, easing: 'cubic-bezier(.45, .1, .5, 1)' });
});
menu.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); cerrarMenu(); });
menu.addEventListener('cancel', (e) => { e.preventDefault(); cerrarMenu(); });

// Degradados y amebas
document.querySelectorAll('.cabecera').forEach((e) => fondoVivo(e, { fondo: false, fuerza: 0.95 }));
document.querySelectorAll('.banda, .mancha').forEach((e) => fondoVivo(e));
document.querySelectorAll('.mancha, .retrato').forEach((e) => ameba(e));
document.querySelectorAll('.amebas a').forEach((a) => ameba(a.querySelector('.forma'), { flota: a }));

if (document.querySelector('.planta')) import('./portada.js').then((m) => m.portada());

// Lo que está más abajo aparece al llegar
if (!quieto) {
  const vigia = new IntersectionObserver((entradas) => {
    let i = 0;
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      target.style.transitionDelay = `${Math.min(i++, 5) * 80}ms`;
      target.classList.add('visto');
      vigia.unobserve(target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.bloque h2, .bloque li, .bloque dl > div, .margen.prosa p, .mosaico figure').forEach((e) => {
    if (e.getBoundingClientRect().top < innerHeight) return;
    e.classList.add('revela');
    vigia.observe(e);
  });
}

// Proyectos: filtro por tipo, con enlace compartible (?tipo=concursos)
const filtros = document.querySelector('.filtros');
if (filtros) {
  const botones = [...filtros.querySelectorAll('button')];
  const fichas = [...document.querySelectorAll('#proyectos > li')];
  const aplicar = (tipo) => {
    botones.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tipo === tipo)));
    fichas.forEach((f) => { f.hidden = Boolean(tipo) && f.dataset.tipo !== tipo; });
  };
  const pedido = new URLSearchParams(location.search).get('tipo') ?? '';
  if (botones.some((b) => b.dataset.tipo === pedido)) aplicar(pedido);
  filtros.hidden = false;
  filtros.addEventListener('click', (e) => {
    const boton = e.target.closest('button');
    if (!boton) return;
    const { tipo } = boton.dataset;
    history.replaceState(null, '', tipo ? `?tipo=${tipo}` : location.pathname);
    const antes = new Map(fichas.filter((f) => !f.hidden).map((f) => [f, f.getBoundingClientRect()]));
    fichas.forEach((f) => f.getAnimations().forEach((a) => a.cancel()));
    aplicar(tipo);
    if (quieto) return;
    // Las que siguen se deslizan a su sitio; las nuevas crecen
    fichas.filter((f) => !f.hidden).forEach((f, i) => {
      const a = antes.get(f);
      const b = f.getBoundingClientRect();
      const desde = a ? `translate(${a.left - b.left}px, ${a.top - b.top}px)` : 'scale(0)';
      f.animate({ transform: [desde, 'none'] }, { duration: 750, delay: a ? 0 : i * 35, fill: 'backwards', easing: 'cubic-bezier(.3, 1.35, .5, 1)' });
    });
  });
}

// Proyecto: visor de imágenes
const visor = document.querySelector('.visor');
if (visor) {
  const enlaces = [...document.querySelectorAll('[data-visor]')];
  const foto = visor.querySelector('img');
  const pie = visor.querySelector('figcaption');
  let actual = 0;
  const mostrar = (n) => {
    actual = (n + enlaces.length) % enlaces.length;
    foto.src = enlaces[actual].href;
    foto.alt = enlaces[actual].querySelector('img').alt;
    pie.textContent = foto.alt;
    if (!quieto) foto.animate({ opacity: [0, 1], transform: ['scale(.97)', 'none'] }, { duration: 350, easing: 'ease-out' });
  };
  enlaces.forEach((a, i) => a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    mostrar(i);
    visor.showModal();
  }));
  visor.querySelectorAll('[data-paso]').forEach((b) => b.addEventListener('click', () => mostrar(actual + Number(b.dataset.paso))));
  visor.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(actual - 1);
    if (e.key === 'ArrowRight') mostrar(actual + 1);
  });
}
