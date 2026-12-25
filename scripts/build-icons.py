#!/usr/bin/env python3
"""Regenerate the ScrollShot extension icons from the master logo.

Requires Pillow:
    python -m pip install Pillow

Usage:
    python scripts/build-icons.py
"""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent

# 16/32/48/128 are the manifest ("icons") sizes, 24 is the extra toolbar
# density Chrome's action docs recommend alongside 16, 32 and 48.
ICON_SIZES = (16, 24, 32, 48, 128)

# The master export peaks at alpha 253 and carries a few stray, barely
# visible pixels (alpha 1-7) outside the artwork. Clean both up so that
# every icon is crisp and fully opaque inside the logo shape.
ALPHA_NOISE_FLOOR = 8
ALPHA_PEAK = 253


def build_master(source: Path) -> Image.Image:
    """Return the logo cropped to its artwork, on a transparent square."""
    image = Image.open(source).convert("RGBA")
    alpha = image.getchannel("A").point(
        lambda value: 0
        if value < ALPHA_NOISE_FLOOR
        else min(255, round(value * 255 / ALPHA_PEAK))
    )
    image.putalpha(alpha)

    bbox = alpha.getbbox()
    if bbox is None:
        raise SystemExit(f"No visible artwork found in {source}")

    artwork = image.crop(bbox)
    width, height = artwork.size
    side = max(width, height)
    if width != height:
        # Keep non-square replacement artwork centred and square.
        canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        canvas.paste(artwork, ((side - width) // 2, (side - height) // 2))
        artwork = canvas
    return artwork


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=ROOT / "assets" / "logo.png")
    parser.add_argument("--out", type=Path, default=ROOT / "icons")
    args = parser.parse_args()

    args.out.mkdir(parents=True, exist_ok=True)
    master = build_master(args.source)
    print(f"Master artwork: {master.width}x{master.height}px from {args.source}")

    for size in ICON_SIZES:
        icon = master.resize((size, size), Image.Resampling.LANCZOS, reducing_gap=2.0)
        target = args.out / f"icon{size}.png"
        icon.save(target, optimize=True)
        print(f"  {target}  ({size}x{size}, {target.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
