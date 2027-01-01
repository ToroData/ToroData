#!/usr/bin/env python3
"""Render a paper's PDF into the page images used by its 3D book.

    python immersive/render_pages.py 2612.37018 paper.pdf

Needs poppler (pdftoppm) and Pillow. Writes assets/pages/<id>/01.webp, 02.webp, ...
"""
import glob, os, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image

paper, pdf = sys.argv[1:3]
out = Path(__file__).resolve().parent.parent / "assets" / "pages" / paper
out.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(["pdftoppm", "-hide-annotations", "-r", "180", "-png", pdf, f"{tmp}/p"], check=True)
    for i, png in enumerate(sorted(glob.glob(f"{tmp}/p*.png")), 1):
        im = Image.open(png).convert("RGB")
        im = im.resize((1040, round(1040 * im.height / im.width)), Image.LANCZOS)
        im.save(out / f"{i:02d}.webp", quality=58, method=6)
print(f"{paper}: {i} pages, ratio {im.height / im.width:.3f}")
