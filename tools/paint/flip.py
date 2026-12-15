"""C:/sdenv/Scripts/python tools/paint/flip.py id,id,... — mirrors those paintings (art/mon/<id>.webp) so they face right,
and records them in flips.txt so a later re-paint flips them too."""
import os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
F = os.path.join(HERE, 'flips.txt')
have = set(open(F).read().split()) if os.path.exists(F) else set()
for id in sys.argv[1].split(','):
    p = os.path.join(ROOT, 'art/mon', id + '.webp')
    Image.open(p).transpose(Image.FLIP_LEFT_RIGHT).save(p, quality=88, method=6)
    have ^= {id}
open(F, 'w').write('\n'.join(sorted(have)) + '\n')
