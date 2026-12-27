// Vista previa local de docs/. No publica nada.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = normalize(fileURLToPath(new URL('../docs', import.meta.url)));
const puerto = Number(process.env.PORT ?? 4173);
const tipos = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
  '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};

createServer(async (req, res) => {
  try {
    let ruta = normalize(join(raiz, decodeURIComponent(new URL(req.url, 'http://localhost').pathname)));
    if (ruta !== raiz && !ruta.startsWith(raiz + sep)) throw new Error('fuera de docs');
    if ((await stat(ruta)).isDirectory()) ruta = join(ruta, 'index.html');
    const datos = await readFile(ruta);
    res.writeHead(200, { 'content-type': tipos[extname(ruta)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(datos);
  } catch {
    res.writeHead(404, { 'content-type': tipos['.html'] });
    res.end(await readFile(join(raiz, '404.html')).catch(() => '404'));
  }
}).listen(puerto, '127.0.0.1', () => console.log(`Vista previa: http://localhost:${puerto}`));
