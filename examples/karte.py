"""Build the portfolio's shaded relief from the adjacent WupperMap snapshot.
Roads and water © OpenStreetMap contributors (ODbL), DGM1 Geobasis NRW (dl-de/zero-2-0).
"""
import gzip
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageOps

root = Path(__file__).resolve().parents[1]
src = root.parent / "WupperMap" / "city"
packs = json.loads((src / "manifest.json").read_bytes())["packs"]


def load(key):
    return json.loads(gzip.decompress(b"".join((src / p).read_bytes() for p in packs[key])))


net = load("net")
# Bounds in metres relative to WupperMap origin, north up. Fixed 1:5 m raster.
west, north, width, height = 4500, 17200, 2800, 2160
nodes = net["nodes"]


def project(x, y):
    return round((x - west) / 5), round((north - y) / 5)


def line(values):
    return [project(x, y) for x, y in zip(values[::2], values[1::2])]


def way(ids):
    return [project(nodes[2*i] / 10, nodes[2*i+1] / 10) for i in ids]


grid = np.cumsum(load("ground"), dtype="f").reshape(1000, 1200) / 10
tile = grid[(north-height*5)//20:north//20, west//20:(west+width*5)//20]
z = np.asarray(Image.fromarray(tile[::-1]).resize((width, height), Image.Resampling.BICUBIC))
dy, dx = np.gradient(z)
light = np.clip(115 + (dx+dy) * 55, 0, 240)
contour = np.abs((z+10) % 20 - 10) < .36
tone = np.clip(light + 23 * contour, 0, 255).astype("uint8")
image = ImageOps.colorize(Image.fromarray(tone), "#091351", "#6498ff", mid="#2346be")
draw = ImageDraw.Draw(image, "RGBA")
for p in net["water"]:
    if len(p) >= 6:
        draw.polygon(line(p), "#89deff")
for p in net["river"]:
    draw.line(line(p), "#8aebff", 13, joint="curve")
for p in net["rail"]:
    draw.line(line(p), (4, 17, 91, 170), 3)
styles = {
    "service": (1, 84), "living_street": (2, 134), "unclassified": (2, 140),
    "residential": (2, 168), "tertiary": (3, 202), "secondary": (4, 216),
    "primary": (5, 245), "trunk": (5, 245), "motorway": (6, 248)
}
for name, kind, key, flags, ids in net["roads"]:
    kind = kind.removesuffix("_link")
    if kind in styles and not flags & 4:
        size, alpha = styles[kind]
        draw.line(way(ids), (233, 243, 255, alpha), size, joint="curve")
for name, kind, key, flags, ids in net["roads"]:
    if key in (35111852, 139513886, 154867857):
        draw.line(way(ids), "#ffed62", 14, joint="curve")
image.resize((2100, 1620), Image.Resampling.LANCZOS).save(root / "wuppertal.webp", quality=89, method=6)
