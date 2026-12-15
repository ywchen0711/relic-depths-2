"""C:/sdenv/Scripts/python tools/paint/check.py — lists paintings that went wrong: the monster runs off the painting's edge
(it comes out cut off), or the cut-out kept almost nothing. Prints a comma list to re-paint with another seed."""
import os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)


_S = None
def mask(im):
    global _S
    from rembg import remove, new_session
    _S = _S or new_session('isnet-anime')
    return remove(im, session=_S, only_mask=True)


def problem(id):
    a = Image.open(os.path.join(ROOT, 'art/mon', id + '.webp')).getchannel('A')
    cover = sum(1 for v in a.get_flattened_data() if v > 128) / (a.width * a.height)
    if cover < 0.1: return f'cut-out nearly empty ({cover:.2f})'
    rp = os.path.join(HERE, 'raw', id + '.png')
    if os.path.exists(rp):
        m = mask(Image.open(rp)).resize((256, 256))
        edge = [m.getpixel((x, y)) for x in range(256) for y in (0, 255)] + [m.getpixel((x, y)) for y in range(256) for x in (0, 255)]
        off = sum(1 for v in edge if v > 128) / len(edge)
        if off > 0.07: return f'runs off the painting ({off:.2f} of the edge)'
    return None


if __name__ == '__main__':
    ids = sorted(f[:-5] for f in os.listdir(os.path.join(ROOT, 'art/mon')) if f.endswith('.webp'))
    bad = [(i, p) for i in ids if (p := problem(i))]
    for i, p in bad: print(i, p)
    print(','.join(i for i, _ in bad) or 'all fine')
