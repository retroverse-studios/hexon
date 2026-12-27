"""Trims the chosen paintings and makes the page's copies: public/art/ink/NN.webp, and small ones for
lists in public/art/small/. Needs Pillow.

    python3 tools/pack.py

art/picked.json says which seed was chosen for each figure. The edges come off,
because the model likes to paint the edge of the paper, and sometimes a red seal.
"""
import json, os
from PIL import Image, ImageOps

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
picked = json.load(open(os.path.join(HERE, "art", "picked.json")))
SIZE, small = (1160, 792), []
for d in ("ink", "small"):
    os.makedirs(os.path.join(HERE, "public", "art", d), exist_ok=True)
for n in range(1, 65):
    path = os.path.join(HERE, "art", "raw", f"{n:02d}-ink-{picked[str(n)]}.png")
    if not os.path.exists(path):
        print("no painting for", n)
        continue
    im = Image.open(path).convert("RGB")
    im = im.crop((38, 26, im.width - 38, im.height - 26))
    im = ImageOps.fit(im, SIZE, Image.LANCZOS)
    im.save(os.path.join(HERE, "public", "art", "ink", f"{n:02d}.webp"), quality=80, method=6)
    im.resize((360, 246), Image.LANCZOS).save(os.path.join(HERE, "public", "art", "small", f"{n:02d}.webp"), quality=74, method=6)
    small.append((n, im.resize((290, 198), Image.LANCZOS)))
sheet = Image.new("RGB", (8 * 298 + 8, 8 * 206 + 8), (241, 235, 221))
for n, im in small:
    sheet.paste(im, (8 + (n - 1) % 8 * 298, 8 + (n - 1) // 8 * 206))
sheet.save(os.path.join(HERE, "art", "ink.jpg"), quality=86)
# the wide one for the front page, and a piece of it for the picture shown when somebody shares a link
im = Image.open(os.path.join(HERE, "art", "raw", picked["front"] + ".png")).convert("RGB")
im = im.crop((40, 24, im.width - 40, im.height - 24))
# its paper is made white, so that on the page it takes the page's own colour and has no edge
paper = [sorted(c.crop((0, 0, c.width // 3, c.height)).getdata())[c.width * c.height // 24] for c in im.split()]
white = Image.merge("RGB", [c.point([min(255, round(v * 255 / p)) for v in range(256)]) for c, p in zip(im.split(), paper)])
white.resize((1700, 720), Image.LANCZOS).save(os.path.join(HERE, "public", "art", "front.webp"), quality=84, method=6)
ImageOps.fit(im, (1200, 630), Image.LANCZOS, centering=(1, 1)).save(os.path.join(HERE, "public", "art", "card.jpg"), quality=86)
# a screen from the cartridge, whose folder is beside this one
screen = os.path.join(os.path.dirname(HERE), "hexon-2600", "site", "img", "m-halves.png")
if os.path.exists(screen):
    Image.open(screen).convert("RGB").crop((0, 24, 640, 364)).save(os.path.join(HERE, "public", "art", "atari.png"), optimize=True)
print(len(small), "packed")
