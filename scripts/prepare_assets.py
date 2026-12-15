#!/usr/bin/env python3
"""Genera los derivados de imagen del sitio a partir de los originales (que no se modifican).

Uso:  npm run assets      (equivale a: python3 -I scripts/prepare_assets.py)
Las rutas de los originales salen de SELECTED_ASSETS.json, en la carpeta de documentación del proyecto.
Cada derivado se recorta, se reescala y se escribe sin metadatos. Los recortes son rectángulos
normalizados [x, y, ancho, alto] sobre la imagen ya orientada.
"""
import json, os, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = Path(os.path.expanduser("~/Documents/H_ISAAC_RUBIO_WEBSITE"))
OUT = ROOT / "src/assets/images"
sel = json.load(open(DOCS / "03_CONTENT/SELECTED_ASSETS.json"))
SRC = {e["asset_id"]: e["original_location"] for e in sel["selected"]}

# id -> (archivo de salida, lado mayor en px, recorte o None)
PLAN = {
    "PORT-11": ("portrait-h-isaac-rubio.jpg", 1600, [0.18, 0.30, 0.60, 0.5625]),     # V3 · 4:5, cabeza y torso, sin la mano
    "PORT-12": ("portrait-about.jpg", 1400, [0.15, 0.26, 0.62, 0.58125]),            # V3 · 4:5, About
    "PORT-01": ("ucsd-laboratory-portrait.jpg", 900, [0.17, 0.105, 0.68, 0.6375]),   # OBLIGATORIO: sobre bordado y credencial
    # V3: not used on the site (recoverable from tag v2.1)
    #     "PORT-03": ("harvard-medical-school-quad.jpg", 1800, [0.0, 0.22, 1.0, 0.5625]),  # 4:3
    # V3: not used on the site (recoverable from tag v2.1)
    #     "HMS-09": ("massachusetts-general-hospital-entrance.jpg", 1800, [0.0, 0.295, 1.0, 0.455]),               # sin el contenedor del primer plano
    # V3: not used on the site (recoverable from tag v2.1)
    #     "PORT-06": ("uc-san-diego-portrait-geisel.jpg", 1800, [0.1, 0.2, 0.8, 0.75]),     # 16:10, persona y biblioteca
    # V3: not used on the site (recoverable from tag v2.1)
    #     "PORT-04": ("uc-san-diego-portrait-close.jpg", 1600, [0.0, 0.0, 1.0, 0.84375]),   # 16:9, OBLIGATORIO: sin el bordado inferior
    # V3: not used on the site (recoverable from tag v2.1)
    #     "PORT-09": ("harvard-medical-school-portrait.jpg", 1800, [0.0, 0.25, 1.0, 0.421875]),  # 16:9, inscripción y persona
    "LEAD-02": ("science-beyond-frontiers-talk.jpg", 1600, [0.02, 0.06, 0.96, 0.80]), # deja fuera al asistente en primer plano
    "LEAD-08": ("auditorium-talk.jpg", 1600, [0.0, 0.05, 1.0, 0.703]),
    "PERS-03": ("running-at-sunset.jpg", 1600, [0.0, 0.06, 1.0, 0.9375]),
    # V3: not used on the site (recoverable from tag v2.1)
    #     "BRG-01": ("briga-studio-website.png", 1600, [0.0, 0.0, 1.0, 0.89]),            # sin la franja clara inferior
    # V3: not used on the site (recoverable from tag v2.1)
    #     "BRG-09": ("briga-training-material.png", 1600, None),
    # V3: not used on the site (recoverable from tag v2.1)
    #     "BRG-04": ("briga-virtual-classroom.png", 1600, None),
    "SOS-01": ("sales-os-dashboard.png", 1280, [0.0, 0.0, 1.0, 0.6667]),            # OBLIGATORIO: fuera la nota de reglas internas
    "SOS-07": ("sales-os-import.png", 1086, [0.0, 0.0, 1.0, 0.93]),                 # sin la insignia del entorno de desarrollo
    "SOS-16": ("sales-os-mobile.png", 844, [0.0, 0.0, 1.0, 0.93]),                  # sin la insignia del entorno de desarrollo
    # V3.1: MECAPP sin página propia (recuperable en v3.0)
    # "MEC-02": ("mecapp-pro-panel.png", 1425, None),
    # "MEC-06": ("mecapp-pro-board.png", 1440, None),
    # V3: not used on the site (recoverable from tag v2.1)
    #     "MEC-04": ("mecapp-driver-mobile.png", 844, None),
    "CPL-03": ("residential-living-room.jpg", 1920, None),
    "CPL-04": ("residential-staircase.jpg", 1920, None),
    "CPL-05": ("residential-kitchen.jpg", 1920, None),
    "CPL-06": ("residential-suite.jpg", 1920, None),
}
OVERRIDES = ROOT / "scripts/asset_overrides.json"      # recortes ajustados tras la inspección visual
if OVERRIDES.exists():
    for k, v in json.load(open(OVERRIDES)).items():
        name, size, crop = PLAN[k]
        PLAN[k] = (v.get("out", name), v.get("max", size), v.get("crop", crop))

only = set(sys.argv[1:])
manifest = []
for aid, (name, size, crop) in PLAN.items():
    if only and aid not in only:
        continue
    item = {"src": SRC[aid], "out": str(OUT / name), "max": size, "quality": 0.9}
    if crop:
        item["crop"] = crop
    manifest.append(item)
OUT.mkdir(parents=True, exist_ok=True)
with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
    json.dump(manifest, f)
r = subprocess.run(["swift", str(ROOT / "scripts/imgprep.swift"), f.name])
os.unlink(f.name)
if r.returncode:
    sys.exit(r.returncode)


def strip_jpeg(data: bytes) -> bytes:
    """Drops APP1 (Exif, XMP), APP13 (Photoshop/IPTC) and COM segments. Image data is copied unchanged."""
    out, i = bytearray(data[:2]), 2
    while i < len(data) and data[i] == 0xFF:
        marker = data[i + 1]
        if marker == 0xDA:                      # start of scan: the rest is image data
            break
        length = int.from_bytes(data[i + 2:i + 4], "big")
        if marker not in (0xE1, 0xED, 0xFE):
            out += data[i:i + 2 + length]
        i += 2 + length
    return bytes(out + data[i:])


def strip_png(data: bytes) -> bytes:
    """Drops text, time and EXIF chunks. Image chunks are copied unchanged."""
    out, i = bytearray(data[:8]), 8
    while i < len(data):
        length = int.from_bytes(data[i:i + 4], "big")
        kind = data[i + 4:i + 8]
        if kind not in (b"eXIf", b"tEXt", b"iTXt", b"zTXt", b"tIME"):
            out += data[i:i + 12 + length]
        i += 12 + length
    return bytes(out)


for item in manifest:
    path = Path(item["out"])
    data = path.read_bytes()
    clean = strip_jpeg(data) if path.suffix == ".jpg" else strip_png(data)
    path.write_bytes(clean)
print(f"metadata stripped from {len(manifest)} derivative(s)")
