"""Turn full-size photos into the two web sizes the site uses.

    pip install pillow
    python scripts/photos.py originals/*.jpg

"sea-house-living.jpg" becomes sea-house-living-540.webp and -1080.webp in public/photos.
Then list it in src/data/properties.json as {"id": "sea-house-living", "alt": "..."}.
"""
import sys
from pathlib import Path

from PIL import Image, ImageOps

out = Path(__file__).resolve().parent.parent / "public" / "photos"
out.mkdir(parents=True, exist_ok=True)
for name in sys.argv[1:]:
    src = Path(name)
    image = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    for width in (540, 1080):
        ImageOps.fit(image, (width, width * 2 // 3), Image.Resampling.LANCZOS).save(
            out / f"{src.stem}-{width}.webp", quality=80, method=6
        )
    print(src.stem)
