// Genera las páginas HTML de docs/ a partir de content/. Sin dependencias.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CASA, comoSvg } from '../docs/assets/planta.js';

const web = fileURLToPath(new URL('..', import.meta.url));
const docs = join(web, 'docs');
const leer = async (f) => JSON.parse(await readFile(join(web, f), 'utf8'));

const site = await leer('content/site.json');
const sobre = await leer('content/sobre.json');
const proyectos = await leer('content/proyectos.json');
const imagenes = await leer('content/images.json');
const medidas = {};
for (const p of Object.keys(imagenes)) medidas[p] = await leer(`docs/assets/img/${p}/medidas.json`);

const casa = comoSvg(CASA);
// Iconos del menú, macizos, en una rejilla de 24
const ICONOS = {
  correo: 'M1 4h22v1.6l-11 7.6L1 5.600zM1 8l11 7.600L23 8v12H1z',
  telefono: 'M6 1h12v22H6zM8 4v13h8V4zM11 19v2h2v-2z',
  linkedin: 'M1 1h22v22H1zM5 9.500V19h3V9.500zM5 5v2.800h3V5zM10 9.500V19h3v-5c0-1.500.7-2.300 1.900-2.300S16.500 12.500 16.500 14v5h3v-5.600c0-2.700-1.500-4.100-3.500-4.100-1.400 0-2.400.6-3 1.500V9.500z',
  instagram: 'M7 1h10a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H7a6 6 0 0 1-6-6V7a6 6 0 0 1 6-6zM7 3a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4V7a4 4 0 0 0-4-4zM12 6.500a5.500 5.500 0 1 0 0 11a5.500 5.500 0 0 0 0-11zM12 8.500a3.500 3.500 0 1 1 0 7a3.500 3.500 0 0 1 0-7zM16.700 5.200h2.200v2.200h-2.200z',
};
const LANGS = ['es', 'en'];
const RUTAS = {
  es: { inicio: '/', sobre: '/sobre-mi/', proyectos: '/proyectos/', contacto: '/contacto/' },
  en: { inicio: '/en/', sobre: '/en/about/', proyectos: '/en/projects/', contacto: '/en/contact/' },
};
const ruta = (lang, clave) => RUTAS[lang][clave] ?? `${RUTAS[lang].proyectos}${clave}/`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function img(proyecto, id, alt, { sizes, eager = false } = {}) {
  const m = medidas[proyecto]?.[id];
  if (!m) throw new Error(`Falta la imagen ${proyecto}/${id}: ejecuta tools/imagenes.py`);
  const base = `/assets/img/${proyecto}/${id}`;
  const medio = m.anchos[Math.min(1, m.anchos.length - 1)];
  return `<img src="${base}-${medio}.webp" srcset="${m.anchos.map((a) => `${base}-${a}.webp ${a}w`).join(', ')}" sizes="${sizes}" width="${m.w}" height="${m.h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}
// Cada palabra sube por separado al aparecer; el texto sigue siendo texto normal.
const palabras = (s) => s.split(' ').map((w, i) => `<span class="palabra"><span style="--i:${i}">${w}</span></span>`).join(' ');
const ratio = (p, id) => (medidas[p][id].w / medidas[p][id].h).toFixed(3);
const fotoMedia = (p, id) => `/assets/img/${p}/${id}-${medidas[p][id].anchos[Math.min(1, medidas[p][id].anchos.length - 1)]}.webp`;
const grande = (p, id) => `/assets/img/${p}/${id}-${medidas[p][id].w}.webp`;

const flecha = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="${d}"/></svg>`;
const ABAJO = 'M12 4v16M5 13l7 7 7-7';
const marca = `<svg class="marca" viewBox="340 120 655 680" width="34" height="35" aria-hidden="true"><path d="${casa}"/></svg>`;

function pagina({ lang, clave, seccion, titulo, descripcion, cuerpo, imagen = '/assets/og.jpg', noindex = false }) {
  const t = site.ui[lang];
  const otro = lang === 'es' ? 'en' : 'es';
  const titular = titulo ? `${titulo} | ${site.nombre}` : `${site.nombre}, ${t.oficio.toLowerCase().replace('valladolid', 'Valladolid').replace('spain', 'Spain')}`;
  const url = (l) => site.url + ruta(l, clave);
  const enlaces = ['inicio', 'sobre', 'proyectos', 'contacto'];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titular)}</title>
<meta name="description" content="${esc(descripcion)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(lang)}">
${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${url(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${url('es')}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(titular)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${url(lang)}">
<meta property="og:image" content="${site.url}${imagen}">
<meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/assets/icono.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/host-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/estilos.css">
<script src="/assets/web.js" type="module"></script>
</head>
<body class="s-${seccion}">
<a class="saltar" href="#contenido">${t.saltar}</a>
<header class="barra">
<a class="logo" href="${ruta(lang, 'inicio')}">${marca}<span translate="no">${site.nombre}</span></a>
<nav class="barra-nav" aria-label="${t.menu}">
<a class="idioma" href="${noindex ? RUTAS[otro].inicio : ruta(otro, clave)}" lang="${otro}" hreflang="${otro}">${t.idioma}</a>
<a class="abrir-menu" href="#menu" aria-haspopup="dialog">${t.menu}<svg viewBox="0 0 32 24" width="32" height="24" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M0 3h32M0 12h32M0 21h32"/></svg></a>
</nav>
</header>
<main id="contenido" tabindex="-1">
${cuerpo}
</main>
<dialog class="menu" id="menu" aria-label="${t.menu}">
<a class="menu-logo" href="${ruta(lang, 'inicio')}" aria-label="${site.nombre}">${marca}</a>
<form method="dialog"><button class="cerrar-menu" aria-label="${t.cerrar}"><svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="1.1" aria-hidden="true"><path d="M2 2l20 20M22 2L2 22"/></svg></button></form>
<nav aria-label="${t.menu}">
${enlaces.map((e, i) => `<a class="enlace-menu s-${e}" style="--i:${i}" href="${ruta(lang, e)}"${e === seccion ? ' aria-current="true"' : ''}><span class="numero" aria-hidden="true">00${i + 1}<span class="copia" data-texto="00${i + 1}"></span></span><span class="texto">${t[e]}<span class="copia" data-texto="${t[e]}" aria-hidden="true"></span></span></a>`).join('\n')}
</nav>
<p class="menu-ficha"><span>${site.nombre}</span><br>${t.oficio}</p>
<ul class="menu-util">
${[
    ['correo', `mailto:${site.email}`, t.email],
    ['telefono', `tel:${site.telefono.replaceAll(' ', '')}`, t.telefono],
    ['linkedin', site.linkedin, 'LinkedIn'],
    ['instagram', site.instagram, 'Instagram'],
  ].map(([icono, href, texto]) => `<li><a href="${href}"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${ICONOS[icono]}"/></svg>${texto}</a></li>`).join('\n')}
</ul>
</dialog>
</body>
</html>
`;
}

function pie(lang) {
  const t = site.ui[lang];
  return `<footer class="pie">
<p>${site.nombreCompleto}</p>
<ul>
<li><a href="mailto:${site.email}">${t.email}</a></li>
<li><a href="${site.linkedin}">LinkedIn</a></li>
<li><a href="${site.instagram}">Instagram</a></li>
</ul>
</footer>`;
}

function inicio(lang) {
  const t = site.ui[lang];
  const paneles = [
    { s: 'inicio', h: site.nombre, p: `${t.oficio}. ${t.homeIntro}`, foto: ['refugio', 'exterior'], foco: '0.32 0.5 1' },
    { s: 'sobre', h: t.sobre, p: t.homeSobre, a: t.verSobre, foto: ['retrato', 'retrato'], foco: '0.1 0.02 1.3' },
    { s: 'proyectos', h: t.proyectos, p: t.homeProyectos, a: t.verProyectos, foto: ['ossian', '2027'], foco: '0.5 0.5 1' },
    { s: 'contacto', h: t.contacto, p: t.homeContacto, a: t.verContacto, foto: ['barcelona', '0431'], foco: '0.5 0.5 1' },
  ];
  return pagina({
    lang, clave: 'inicio', seccion: 'inicio', descripcion: `${t.oficio}. ${t.homeIntro}`,
    cuerpo: `<canvas class="planta" aria-hidden="true"></canvas>
${paneles.map((p, i) => `<section class="panel s-${p.s}${i ? '' : ' activo'}" data-foto="${fotoMedia(...p.foto)}" data-foco="${p.foco}">
<div>
${i ? `<h2><a href="${ruta(lang, p.s)}">${palabras(p.h)}</a></h2>` : `<h1>${palabras(p.h)}</h1>`}
<p>${p.p}</p>
${p.a ? `<a class="enlace" href="${ruta(lang, p.s)}">${p.a}</a>` : ''}
</div>
</section>`).join('\n')}
<div class="mandos" hidden>
<button type="button" class="siguiente" aria-label="${t.pasar}"><svg class="anillo" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><circle cx="32" cy="32" r="30" pathLength="1"/></svg>${flecha(ABAJO)}</button>
<button type="button" class="pausa" aria-pressed="false" aria-label="${t.parar}" data-parar="${t.parar}" data-seguir="${t.seguir}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path class="i-pausa" d="M9 5v14M15 5v14"/><path class="i-seguir" d="M8 5l11 7-11 7z"/></svg></button>
</div>`,
  });
}

function lista(lang, titulo, items) {
  return `<section class="bloque"><h2>${titulo}</h2><ol>
${items.map((i) => `<li><span class="fecha">${i.fecha}</span><div><h3>${i.titulo[lang]}</h3>${i.detalle[lang].map((d) => `<p>${d}</p>`).join('')}</div></li>`).join('\n')}
</ol></section>`;
}

function sobreMi(lang) {
  const t = site.ui[lang];
  return pagina({
    lang, clave: 'sobre', seccion: 'sobre', titulo: t.sobre, descripcion: t.descSobre,
    cuerpo: `<div class="cabecera presentacion">
<div><h1>${palabras(t.sobre)}</h1>
<p class="titular">${sobre.titular[lang]}</p></div>
<div class="retrato">${img('retrato', 'retrato', t.retratoAlt, { sizes: '(max-width: 800px) 90vw, 42vw', eager: true })}</div>
</div>
<div class="prosa margen">${sobre.texto[lang].map((p) => `<p>${p}</p>`).join('\n')}</div>
<div class="margen curriculo">
${lista(lang, t.experiencia, sobre.experiencia)}
${lista(lang, t.formacion, sobre.formacion)}
${lista(lang, t.premios, sobre.premios)}
${lista(lang, t.cursos, sobre.cursos)}
${lista(lang, t.voluntariado, sobre.voluntariado)}
<section class="bloque"><h2>${t.software}</h2><dl>${sobre.software.map((s) => `<div><dt>${s[lang]}</dt><dd>${s.lista}</dd></div>`).join('')}</dl></section>
<section class="bloque"><h2>${t.idiomas}</h2><dl>${sobre.idiomas.map((s) => `<div><dt>${s[lang]}</dt><dd>${s.nivel[lang]}</dd></div>`).join('')}</dl></section>
</div>
<a class="banda s-proyectos" href="${ruta(lang, 'proyectos')}">${t.verProyectos}</a>
${pie(lang)}`,
  });
}

function listado(lang) {
  const t = site.ui[lang];
  return pagina({
    lang, clave: 'proyectos', seccion: 'proyectos', titulo: t.proyectos, descripcion: t.descProyectos,
    cuerpo: `<div class="cabecera"><h1>${palabras(t.proyectos)}</h1>
<div class="filtros" role="group" aria-label="${t.filtrar}" hidden>
<button type="button" data-tipo="" aria-pressed="true">${t.todos}</button>
${Object.entries(site.categorias).map(([k, c]) => `<button type="button" data-tipo="${k}" aria-pressed="false">${c[lang]}</button>`).join('\n')}
</div></div>
<ul class="amebas" id="proyectos">
${proyectos.map((p, i) => {
    const id = imagenes[p.slug][0].id;
    return `<li data-tipo="${p.categoria}" style="--n:${i}"><a href="${ruta(lang, p.slug)}"><span class="forma" style="--foco:${p.foco}">${img(p.slug, id, '', { sizes: '(max-width: 700px) 70vw, 45vw', eager: i < 4 })}<span class="nombre">${p.titulo[lang]}</span></span></a></li>`;
  }).join('\n')}
</ul>
${pie(lang)}`,
  });
}

function proyecto(lang, p, sig) {
  const t = site.ui[lang];
  const datos = [
    [t.anio, p.anio], [t.lugar, p.lugar?.[lang]], [t.tipo, site.categorias[p.categoria][lang]],
    [t.marco, p.marco?.[lang]], [t.equipo, p.equipo],
  ].filter(([, v]) => v);
  const idx = lang === 'es' ? 0 : 1;
  const figura = ({ id }, portada) => {
    const texto = p.fotos[id][idx];
    const dibujo = p.categoria === 'universidad' || p.categoria === 'concursos';
    return `<figure${portada ? ' class="portada"' : ''} style="--r:${ratio(p.slug, id)}"><a href="${grande(p.slug, id)}" data-visor aria-label="${t.ampliar}: ${esc(texto)}">${img(p.slug, id, texto, { sizes: portada ? '96vw' : '(max-width: 700px) 94vw, 60vw', eager: portada })}</a>${dibujo ? `<figcaption>${texto}</figcaption>` : ''}</figure>`;
  };
  const [primera, ...resto] = imagenes[p.slug];
  return pagina({
    lang, clave: p.slug, seccion: 'proyectos', titulo: p.titulo[lang], descripcion: p.texto[lang][0],
    cuerpo: `<article>
<div class="cabecera ficha">
<h1>${palabras(p.titulo[lang])}</h1>
<dl>${datos.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<div class="prosa">${p.texto[lang].map((x) => `<p>${x}</p>`).join('\n')}</div>
</div>
<div class="mosaico grande">
${figura(primera, Number(ratio(p.slug, primera.id)) > 1.2)}
${resto.map((i) => figura(i, false)).join('\n')}
</div>
</article>
<nav class="tras-proyecto">
<a class="volver" href="${ruta(lang, 'proyectos')}">${t.volver}</a>
<a class="banda s-proyectos" href="${ruta(lang, sig.slug)}"><small>${t.siguiente}</small>${sig.titulo[lang]}</a>
</nav>
${pie(lang)}
<dialog class="visor" aria-label="${t.visor}">
<form method="dialog"><button>${t.cerrar}</button></form>
<button type="button" data-paso="-1" aria-label="${t.anterior}">${flecha('M20 12H4M11 5l-7 7 7 7')}</button>
<figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
<button type="button" data-paso="1" aria-label="${t.posterior}">${flecha('M4 12h16M13 5l7 7-7 7')}</button>
</dialog>`,
  });
}

function contacto(lang) {
  const t = site.ui[lang];
  return pagina({
    lang, clave: 'contacto', seccion: 'contacto', titulo: t.contacto, descripcion: t.descContacto,
    cuerpo: `<div class="cabecera contacto">
<div class="mancha" aria-hidden="true"></div>
<h1>${palabras(t.contacto)}</h1>
<p class="titular">${t.contactoIntro}</p>
<dl>
<div><dt>${t.email}</dt><dd><a href="mailto:${site.email}">${site.email.replace('@', '<wbr>@')}</a></dd></div>
<div><dt>${t.telefono}</dt><dd><a href="tel:${site.telefono.replace(/ /g, '')}">${site.telefono}</a></dd></div>
<div><dt>LinkedIn</dt><dd><a href="${site.linkedin}">Rubén de la Torre Herrero</a></dd></div>
<div><dt>Instagram</dt><dd><a href="${site.instagram}">@rubn_de</a></dd></div>
</dl>
</div>`,
  });
}

async function escribir(url, contenido) {
  const f = join(docs, url.endsWith('/') ? `${url}index.html` : url);
  await mkdir(dirname(f), { recursive: true });
  await writeFile(f, contenido);
}

// Solo se borran las carpetas que genera este script.
for (const d of ['en', 'proyectos', 'sobre-mi', 'contacto']) await rm(join(docs, d), { recursive: true, force: true });

const urls = [];
for (const lang of LANGS) {
  const paginas = [
    ['inicio', inicio(lang)], ['sobre', sobreMi(lang)], ['proyectos', listado(lang)], ['contacto', contacto(lang)],
    ...proyectos.map((p, i) => [p.slug, proyecto(lang, p, proyectos[(i + 1) % proyectos.length])]),
  ];
  for (const [clave, html] of paginas) {
    await escribir(ruta(lang, clave), html);
    urls.push(site.url + ruta(lang, clave));
  }
}

const t = site.ui.es;
await escribir('/404.html', pagina({
  lang: 'es', clave: 'inicio', seccion: 'inicio', titulo: t.noTitulo, descripcion: t.noTexto, noindex: true,
  cuerpo: `<div class="cabecera contacto"><h1>${t.noTitulo}</h1><p class="titular">${t.noTexto}</p><a class="enlace" href="/proyectos/">${t.verProyectos}</a></div>`,
}));

const svg = (vb, d, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${extra}${d}</svg>\n`;
await escribir('/assets/icono.svg', svg('330 122 675 675', `<path d="${casa}"/>`, '<style>path{fill:#000}@media(prefers-color-scheme:dark){path{fill:#fff}}</style>'));
await escribir('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
await escribir('/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
await escribir('/.nojekyll', '');
console.log(`${urls.length + 1} páginas generadas en docs/`);
