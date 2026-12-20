"""Обложки карточек /novosti: техника на белом фоне, единые поля и пропорция 1.55.

Запуск: py -3 scripts/build-news-covers.py
"""

from pathlib import Path

from PIL import Image
from rembg import remove

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "images" / "news" / "covers"

W, H = 1240, 800
FIT_W, FIT_H = 0.80, 0.76

SOURCES = {
    "tavrida": "images/news/tavrida.webp",
    "qjmotor": "images/news/qjmotor.webp",
    "honda": "images/models/nx200/01.jpg",
    "salon": "images/models/trk702x/01.jpg",
    "atv": "images/models/guardian750/01.jpg",
    "snow": "images/models/patrol800/01.jpg",
}


def cover(src: Path) -> Image.Image:
    cut = remove(Image.open(src).convert("RGB"))
    alpha = cut.getchannel("A").point(lambda v: 255 if v > 24 else 0)
    cut = cut.crop(alpha.getbbox())

    scale = min(W * FIT_W / cut.width, H * FIT_H / cut.height)
    cut = cut.resize((round(cut.width * scale), round(cut.height * scale)), Image.LANCZOS)

    canvas = Image.new("RGB", (W, H), (255, 255, 255))
    canvas.paste(cut, ((W - cut.width) // 2, (H - cut.height) // 2), cut)
    return canvas


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, rel in SOURCES.items():
        dst = OUT / f"{name}.webp"
        cover(ROOT / rel).save(dst, "WEBP", quality=86, method=6)
        print(dst.relative_to(ROOT))


if __name__ == "__main__":
    main()
