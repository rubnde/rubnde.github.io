// Menú a pantalla completa
const menu = document.querySelector('#menu');
document.querySelector('.abrir-menu').addEventListener('click', (e) => {
  e.preventDefault();
  menu.showModal();
});

// Inicio: el degradado y la foto cambian con el panel visible
const paneles = [...document.querySelectorAll('.panel')];
if (paneles.length) {
  const grupos = [...document.querySelectorAll('.parcela, .casa')].map((g) => [...g.children]);
  const vigia = new IntersectionObserver((entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      const n = paneles.indexOf(target);
      grupos.forEach((capas) => capas.forEach((c, i) => c.classList.toggle('activa', i === n)));
    }
  }, { rootMargin: '-50% 0px -50% 0px' });
  paneles.forEach((p) => vigia.observe(p));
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
    aplicar(tipo);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelector('#proyectos').animate({ opacity: [0, 1] }, { duration: 350, easing: 'ease-out' });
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
