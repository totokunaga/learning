"""Measure an AMD Ryzen 7000 (AM5) package from Fritzchens Fritz's CC0 photos on Wikimedia Commons.

Writes src/lessons/multitasking/am5-measured.json with the positions, in millimeters on the
40 x 40 mm package seen from the top, of every LGA pad, every top-side capacitor and both dies.

    uv run --with numpy --with pillow --with scipy python -I scripts/measure-am5.py
"""

import json
import sys
import tempfile
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

BASE = "AMD@5nmCCD(6nmIOD)@Zen4@Raphael@Ryzen 7 7800X3D@100-000000910 BS 2312PGY 9LW3390030138 DSCx"
PHOTOS = {"bare_dies": BASE + "03.jpg", "bottom": BASE + "05.jpg"}
PACKAGE_MM = 40
OUT = Path(__file__).resolve().parent.parent / "src/lessons/multitasking/am5-measured.json"


def fetch(name: str, into: Path) -> np.ndarray:
    url = "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(name.replace(" ", "_"))
    path = into / (name[-7:])
    req = urllib.request.Request(url, headers={"User-Agent": "course-builder/1.0"})
    path.write_bytes(urllib.request.urlopen(req).read())
    return np.asarray(Image.open(path).convert("RGB")).astype(int)


def substrate_box(img: np.ndarray) -> tuple[int, int, int, int]:
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    board = ((b > r + 30) & (g > r + 30)) | gold_mask(img)
    cols = np.where(board.mean(0) > 0.3)[0]
    rows = np.where(board.mean(1) > 0.3)[0]
    return cols.min(), cols.max(), rows.min(), rows.max()


def gold_mask(img: np.ndarray, floor: int = 140) -> np.ndarray:
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    return (r > floor) & (r > b + 35) & (g > 110)


def blobs(mask: np.ndarray):
    lab, n = ndimage.label(mask)
    idx = range(1, n + 1)
    return ndimage.find_objects(lab), np.array(ndimage.sum(mask, lab, idx)), ndimage.center_of_mass(mask, lab, idx)


def measure_pads(img: np.ndarray) -> list[list[float]]:
    x0, x1, y0, y1 = substrate_box(img)
    sx, sy = PACKAGE_MM / (x1 - x0), PACKAGE_MM / (y1 - y0)
    _, area, centers = blobs(gold_mask(img))
    typical = np.median(area[(area > 150) & (area < 3000)])
    pads = []
    for a, (cy, cx) in zip(area, centers):
        if not typical * 0.55 < a < typical * 1.6:
            continue
        # The photo shows the underside, so mirror x to get top-view coordinates.
        x, y = PACKAGE_MM - (cx - x0) * sx, (cy - y0) * sy
        # Gold-plated rims of the two keying notches are not contacts.
        if y < 1.2 or y > PACKAGE_MM - 1.2:
            continue
        pads.append([round(x, 2), round(y, 2)])
    return sorted(pads, key=lambda p: (p[1], p[0]))


def measure_top(img: np.ndarray) -> tuple[list[list[float]], list[dict]]:
    x0, x1, y0, y1 = substrate_box(img)
    s = PACKAGE_MM / (x1 - x0)
    objs, _, _ = blobs(gold_mask(img, floor=150))
    caps = []
    for o in objs:
        w, h = (o[1].stop - o[1].start) * s, (o[0].stop - o[0].start) * s
        # Populated capacitors are about 0.6 x 0.6 mm from above. Smaller gold shapes are empty pads.
        if 0.45 < w < 0.95 and 0.45 < h < 0.95:
            cx, cy = ((o[1].start + o[1].stop) / 2 - x0) * s, ((o[0].start + o[0].stop) / 2 - y0) * s
            caps.append([round(cx, 2), round(cy, 2), round(w, 2), round(h, 2)])
    # Lone gold squares are alignment marks. Capacitors always sit in clusters.
    caps = [c for c in caps if any(0 < np.hypot(c[0] - d[0], c[1] - d[1]) < 1.6 for d in caps)]
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    teal = (b > r + 30) & (g > r + 30)
    dark = ndimage.binary_opening((img.mean(2) < 70) & ~teal, iterations=3)
    objs, area, _ = blobs(dark)
    dies = []
    for o, a in zip(objs, area):
        if a > 20000:
            dies.append({
                "x0": round((o[1].start - x0) * s, 2), "x1": round((o[1].stop - x0) * s, 2),
                "y0": round((o[0].start - y0) * s, 2), "y1": round((o[0].stop - y0) * s, 2),
            })
    return sorted(caps, key=lambda c: (c[1], c[0])), sorted(dies, key=lambda d: d["y0"])


def main() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        pads = measure_pads(fetch(PHOTOS["bottom"], Path(tmp)))
        caps, dies = measure_top(fetch(PHOTOS["bare_dies"], Path(tmp)))
    print(f"pads {len(pads)}  caps {len(caps)}  dies {dies}", file=sys.stderr)
    OUT.write_text(json.dumps({"source": [f"File:{v}" for v in PHOTOS.values()], "dies": dies, "caps": caps, "pads": pads}) + "\n")


if __name__ == "__main__":
    main()
