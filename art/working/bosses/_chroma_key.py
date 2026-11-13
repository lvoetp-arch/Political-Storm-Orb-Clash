"""Chroma-key ChatGPT green-screen stills to RGBA PNG. One-off helper."""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image

SRC = Path(
    r"C:\Users\user\Downloads\自己專案\Political-Storm-Orb-Clash"
    r"\art\references\bosses\xu-qiaoxin\xuxiaoxin_green_assets_3x"
)
DST = Path(
    r"C:\Users\user\Downloads\自己專案\Political-Storm-Orb-Clash"
    r"\art\working\bosses\xu-qiaoxin\green-key"
)

# Green excess thresholds. Screen is ~rgb(2,249,2).
T_OPAQUE = 14.0
T_CLEAR = 78.0
DESPILL = 10.0
PAD = 6


def key_rgba(im: Image.Image) -> Image.Image:
    rgb = np.array(im.convert("RGB"), dtype=np.float32)
    r, g, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
    ge = g - np.maximum(r, b)
    rb = np.maximum(r, b)
    value = np.maximum(np.maximum(r, g), b)

    alpha = (T_CLEAR - ge) / (T_CLEAR - T_OPAQUE)
    alpha = np.clip(alpha, 0.0, 1.0)

    # Cyan / yellow / magenta are not the screen even if G is high.
    cyan = (b >= g - 18) & (b > 70)
    warm = (r >= g - 12) & (r > 70)
    alpha = np.where(cyan | warm, np.maximum(alpha, 0.92), alpha)

    # Black ink on green (dizzy scribbles): treat as black×green mix, keep the ink.
    dark_on_green = (ge > 12) & (np.abs(r - b) < 28) & (rb < 85)
    ink = np.clip(1.0 - g / 252.0, 0.0, 1.0)
    alpha = np.where(dark_on_green, np.maximum(alpha, ink), alpha)

    g2 = np.minimum(g, np.maximum(r, b) + DESPILL)
    spill = np.clip(g - g2, 0, None)
    r2 = np.clip(r + spill * 0.15, 0, 255)
    b2 = np.clip(b + spill * 0.15, 0, 255)
    ink_rgb = np.minimum(rb, 32.0)
    r2 = np.where(dark_on_green, ink_rgb, r2)
    g2 = np.where(dark_on_green, ink_rgb, g2)
    b2 = np.where(dark_on_green, ink_rgb, b2)

    out = np.dstack([r2, g2, b2, alpha * 255]).astype(np.uint8)
    out[alpha < 0.02, :3] = 0
    out[alpha < 0.02, 3] = 0
    return Image.fromarray(out, "RGBA")


def trim(im: Image.Image, pad: int = PAD) -> Image.Image:
    bbox = im.getbbox()
    if not bbox:
        return im
    l, t, r, b = bbox
    l = max(0, l - pad)
    t = max(0, t - pad)
    r = min(im.width, r + pad)
    b = min(im.height, b + pad)
    return im.crop((l, t, r, b))


def main() -> None:
    DST.mkdir(parents=True, exist_ok=True)
    files = sorted(
        f
        for f in SRC.iterdir()
        if f.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}
    )
    if not files:
        raise SystemExit(f"no images in {SRC}")

    for src in files:
        keyed = trim(key_rgba(Image.open(src)))
        dest = DST / (src.stem + ".png")
        keyed.save(dest, "PNG")
        a = np.array(keyed)
        print(
            f"{src.name:40} -> {keyed.size[0]:4}x{keyed.size[1]:<4}  "
            f"opaque={(a[:, :, 3] > 250).mean():.3f}  "
            f"{dest.stat().st_size:8}"
        )


if __name__ == "__main__":
    main()
