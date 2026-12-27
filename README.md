# Web de Rubén de la Torre

Web estática en español e inglés, pensada para GitHub Pages (gratis).

## Verla en el ordenador

    npm run dev

Abre http://localhost:4173. No hace falta instalar nada más que Node.

## Cambiar contenido

| Qué | Dónde |
|---|---|
| Textos de los proyectos, categoría y orden | `content/proyectos.json` |
| Currículo y presentación | `content/sobre.json` |
| Email, teléfono, redes y textos de la interfaz | `content/site.json` |
| Qué imágenes salen y cómo se recortan | `content/images.json` |
| Ritmo de la portada (`DURACION`, en milisegundos) | `docs/assets/portada.js` |
| Colores (un degradado por sección), letra y tamaños | `docs/assets/estilos.css` |

Después de cambiar un texto: `npm run build`. No edites a mano los `.html` de `docs/`: se regeneran.

La primera imagen de cada proyecto en `content/images.json` es su portada.

## Añadir o cambiar imágenes

Los originales están fuera de esta carpeta, en `../PROYECTOS`, y no se suben. Para generar las copias optimizadas:

    pip install pillow pymupdf
    python tools/imagenes.py nombre-del-proyecto
    npm run build

## Publicar

En GitHub, el repositorio debe llamarse `rubnde.github.io` y ser público.
En Settings → Pages: Deploy from a branch, rama `main`, carpeta `/docs`.

Letra: Host Grotesk, licencia SIL OFL (`docs/assets/fonts/`).
