"""Genera las imágenes optimizadas de la web a partir de los originales.

Uso:  python tools/imagenes.py [proyecto ...]
Requiere:  pip install pillow pymupdf

Lee content/images.json, busca los originales en la carpeta que contiene a
web/ y escribe docs/assets/img/<proyecto>/<id>-<ancho>.webp. No modifica los
originales y no copia metadatos (cámara, fecha, ubicación).
"""
import json
import sys
from pathlib import Path

import pymupdf
from PIL import Image, ImageOps

WEB = Path(__file__).resolve().parent.parent
ORIGINALES = WEB.parent
SALIDA = WEB / "docs" / "assets" / "img"
ANCHOS = (640, 1280, 2200)
Image.MAX_IMAGE_PIXELS = None


def abrir_pdf(ruta, pagina, crop):
    with pymupdf.open(ruta) as doc:
        page = doc[pagina - 1]
        r = page.rect
        l, t, rr, b = crop or (0, 0, 1, 1)
        clip = pymupdf.Rect(r.width * l, r.height * t, r.width * rr, r.height * b)
        zoom = ANCHOS[-1] / clip.width
        pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=clip, alpha=False)
        return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)


def abrir_imagen(ruta, crop):
    im = Image.open(ruta)
    if im.format == "JPEG" and not crop:
        im.draft("RGB", (ANCHOS[-1], ANCHOS[-1]))
    im = ImageOps.exif_transpose(im)
    if crop:
        w, h = im.size
        im = im.crop((round(w * crop[0]), round(h * crop[1]), round(w * crop[2]), round(h * crop[3])))
    if im.mode != "RGB":
        rgba = im.convert("RGBA")
        im = Image.new("RGB", rgba.size, "white")
        im.paste(rgba, mask=rgba.getchannel("A"))
    return im


def generar(proyecto, item):
    ruta = ORIGINALES / item["src"]
    if ruta.suffix.lower() == ".pdf":
        im = abrir_pdf(ruta, item.get("page", 1), item.get("crop"))
    else:
        im = abrir_imagen(ruta, item.get("crop"))
    carpeta = SALIDA / proyecto
    carpeta.mkdir(parents=True, exist_ok=True)
    w, h = im.size
    anchos = [a for a in ANCHOS if a < w] or []
    if len(anchos) < len(ANCHOS):
        anchos.append(w)
    for a in anchos:
        copia = im if a == w else im.resize((a, round(h * a / w)), Image.LANCZOS)
        copia.save(carpeta / f"{item['id']}-{a}.webp", quality=80, method=4)
    return {"w": anchos[-1], "h": round(h * anchos[-1] / w), "anchos": anchos}


def main():
    datos = json.loads((WEB / "content" / "images.json").read_text("utf-8"))
    pedidos = sys.argv[1:] or list(datos)
    for proyecto in pedidos:
        medidas = {i["id"]: generar(proyecto, i) for i in datos[proyecto]}
        (SALIDA / proyecto / "medidas.json").write_text(json.dumps(medidas, indent=1) + "\n", "utf-8")
        print(proyecto, len(medidas), flush=True)


if __name__ == "__main__":
    main()
