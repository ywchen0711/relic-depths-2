"""C:/sdenv/Scripts/python tools/paint/sheet.py <out.png> [from] [count] — a numbered contact sheet of art/mon, to check
which paintings face left (they should face right, toward the party) or came out wrong."""
import os, sys
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
out, a, n = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 0, int(sys.argv[3]) if len(sys.argv) > 3 else 40
ids = sorted(f[:-5] for f in os.listdir(os.path.join(ROOT, 'art/mon')) if f.endswith('.webp'))[a:a + n]
C, S = 8, 190
im = Image.new('RGB', (C * S, ((len(ids) + C - 1) // C) * (S + 16)), (236, 230, 216)); d = ImageDraw.Draw(im)
for i, id in enumerate(ids):
    p = Image.open(os.path.join(ROOT, 'art/mon', id + '.webp')).convert('RGBA'); p.thumbnail((S - 10, S - 10))
    x, y = (i % C) * S, (i // C) * (S + 16)
    im.paste(p, (x + (S - p.width) // 2, y + (S - p.height) // 2), p); d.text((x + 4, y + S), f'{a + i} {id}', fill=(0, 0, 0))
im.save(out)
