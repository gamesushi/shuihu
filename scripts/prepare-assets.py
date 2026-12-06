"""Split the 小当家 水浒 composite scans into front/back card images.

Run with a Python that has Pillow installed:
    python scripts/prepare-assets.py [source-dir] [pack-image]

The default source is the local 水浒卡素材 folder; output goes to assets/cards
and assets/pack.webp next to the project root.
"""

from pathlib import Path
import sys

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SOURCE = Path(r"G:\K_backup\BaiduNetdiskDownload\水浒卡素材\小当家 水浒童年修改版 正反 高清 108")
DEFAULT_PACK = Path(r"C:\Users\hebei\.workbuddy\clipboard-images\clipboard-2026-12-05T18-14-32-077Z-19c86bde.jpg")

# Each source jpg is a front (x 0..424), a white gutter (425..444), and a back (445..849).
FRONT_BOX = (0, 0, 425, 669)
BACK_BOX = (445, 0, 850, 669)


def prepare_cards(source: Path) -> None:
    files = sorted(source.glob("*.jpg"))
    if len(files) != 114:
        raise SystemExit(f"Expected 114 card scans in {source}, found {len(files)}")
    for kind, box in (("front", FRONT_BOX), ("back", BACK_BOX)):
        (ROOT / "assets" / "cards" / kind).mkdir(parents=True, exist_ok=True)
    for index, path in enumerate(files, 1):
        with Image.open(path) as image:
            image = image.convert("RGB")
            for kind, box in (("front", FRONT_BOX), ("back", BACK_BOX)):
                target = ROOT / "assets" / "cards" / kind / f"{index:03d}.webp"
                image.crop(box).save(target, "WEBP", quality=83, method=5)
    print(f"Prepared {len(files)} fronts and backs in assets/cards/")


def prepare_pack(source: Path) -> None:
    with Image.open(source) as image:
        image = image.convert("RGB")
        # Remove the plain white studio background around the noodle packet.
        background = Image.new("RGB", image.size, (255, 255, 255))
        difference = ImageChops.difference(image, background).convert("L")
        mask = difference.point(lambda value: 255 if value > 18 else 0)
        bounds = mask.getbbox() or (0, 0, *image.size)
        padding = 8
        bounds = (
            max(0, bounds[0] - padding), max(0, bounds[1] - padding),
            min(image.width, bounds[2] + padding), min(image.height, bounds[3] + padding),
        )
        image.crop(bounds).save(ROOT / "assets" / "pack.webp", "WEBP", quality=90, method=6)
    print("Prepared assets/pack.webp")


if __name__ == "__main__":
    card_source = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SOURCE
    pack_source = Path(sys.argv[2]) if len(sys.argv) > 2 else DEFAULT_PACK
    prepare_cards(card_source)
    prepare_pack(pack_source)
