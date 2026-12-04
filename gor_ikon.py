#!/usr/bin/env python3
"""Ikoner för Kotten och minnesraden: tre prickar i rad, den mellersta gul. Kör: python3 gor_ikon.py"""
import os
from PIL import Image, ImageDraw

BG = (42, 111, 127)
PAPER = (251, 247, 239)
GUL = (232, 185, 74)
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")


def draw(size, maskable=False):
    S = size * 4
    im = Image.new("RGB", (S, S), BG)
    d = ImageDraw.Draw(im)
    r = S * 0.105
    for k, cx in enumerate((0.25, 0.5, 0.75)):
        col = GUL if k == 1 else PAPER
        d.ellipse([S * cx - r, S * 0.5 - r, S * cx + r, S * 0.5 + r], fill=col)
    if not maskable:
        d.ellipse([S * .82 - S * .05, S * .22 - S * .05, S * .82 + S * .05, S * .22 + S * .05], fill=PAPER)
    return im.resize((size, size), Image.LANCZOS)


def main():
    draw(48).save(os.path.join(PUB, "favicon-48.png"))
    draw(192).save(os.path.join(PUB, "icon-192.png"))
    draw(512).save(os.path.join(PUB, "icon-512.png"))
    draw(180).save(os.path.join(PUB, "apple-touch-icon.png"))
    full = Image.new("RGB", (512, 512), BG)
    inner = draw(410, maskable=True)
    full.paste(inner, (51, 51))
    full.save(os.path.join(PUB, "icon-maskable-512.png"))
    print("ikoner klara")


main()
