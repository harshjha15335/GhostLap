"""Side-by-side of a render and a reference photo, for every visual audit (CONTRACT.md §8).
Auditor-owned. Needs Pillow (in a venv, not system-wide):

    python reel-studio/blender/audit/compare.py <render.jpg> <photo.jpg> <out.jpg>
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

render, photo, out = (Path(p) for p in sys.argv[1:4])
H = 960
a = Image.open(render).convert("RGB")
b = Image.open(photo).convert("RGB")
a = a.resize((round(a.width * H / a.height), H))
b = b.resize((round(b.width * H / b.height), H))
c = Image.new("RGB", (a.width + b.width + 12, H + 40), "white")
c.paste(a, (0, 40))
c.paste(b, (a.width + 12, 40))
d = ImageDraw.Draw(c)
d.text((8, 12), f"GhostLap render: {render.parent.name}/{render.name}", fill="black")
d.text((a.width + 20, 12), f"Reference: {photo.name} (see its CREDITS.md)", fill="black")
c.save(out, quality=88)
print(out, c.size)
