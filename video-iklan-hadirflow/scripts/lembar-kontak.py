#!/usr/bin/env python3
"""Gabungkan out/stills/*.png (atau berkas yang disebut) menjadi satu lembar kontak berlabel."""
import sys, glob, os
from PIL import Image, ImageDraw
files = sys.argv[2:] or sorted(glob.glob("out/stills/f*.png"))
out = sys.argv[1] if len(sys.argv) > 1 else "out/lembar.png"
ims = [Image.open(f).convert("RGB") for f in files]
w, h = ims[0].size
cols = min(4, len(ims)); rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w, rows * (h + 30)), "white")
d = ImageDraw.Draw(sheet)
for i, (im, f) in enumerate(zip(ims, files)):
    x, y = (i % cols) * w, (i // cols) * (h + 30)
    sheet.paste(im, (x, y + 30)); d.text((x + 8, y + 8), os.path.basename(f), fill="black")
sheet.save(out); print(out, sheet.size)
