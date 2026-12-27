"""The picture of the open book on the front page: python3 tools/book_picture.py, after tools/book.py. Needs Pillow and pdftoppm."""
import os, subprocess, tempfile

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(["pdftoppm", "-r", "120", "-f", "108", "-l", "109", "-png", os.path.join(ROOT, "public", "hexon-book.pdf"), tmp + "/p"], check=True)
    out = Image.new("RGB", (1400, 495), "white")
    for k, f in enumerate(sorted(f for f in os.listdir(tmp) if f.startswith("p-"))):
        out.paste(Image.open(os.path.join(tmp, f)).convert("RGB").resize((700, 495), Image.LANCZOS), (700 * k, 0))
for x in range(-26, 27):                    # the fold
    for y in range(495):
        p = out.getpixel((700 + x, y))
        out.putpixel((700 + x, y), tuple(int(c * (0.80 + 0.2 * abs(x) / 26)) for c in p))
out.save(os.path.join(ROOT, "public", "art", "book.webp"), quality=84)
