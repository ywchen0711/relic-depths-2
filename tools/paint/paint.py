"""Paints Relic Depths II's monsters in the Monster Gallery's dark-fantasy look (Animagine XL 4.0 on the local GPU),
cuts each out (rembg, isnet-anime) and saves a game-sized standee: art/mon/<id>.webp, 512 px on the longer side.
The full painting goes to tools/paint/raw/<id>.png (not committed).

    C:/sdenv/Scripts/python tools/paint/paint.py [id,id,...] [--seed N] [--force]
"""
import os, sys, json, time
T = time.time()
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
MODELS = 'C:/sdmodels'
sys.path.insert(0, HERE)
from monsters import M, EL

STYLE = ('solo, white background, simple background, fantasy monster, full body, menacing, intricate details, '
         'painterly, dark fantasy, masterpiece, high score, absurdres')
NEG = ('human, 1girl, 1boy, text, signature, watermark, logo, frame, border, multiple views, lowres, worst quality, '
       'low quality, blurry, cropped, out of frame, scenery, detailed background, multiple monsters, group, chibi, cute, '
       'flat color, cartoon, sky, clouds, landscape, ground, smoke, fog, fire background, moon, circle, halo, backdrop, shadow')


def opt(id):
    v = M[id]
    return v[2] if len(v) > 2 else {}


def main():
    import torch
    from diffusers import StableDiffusionXLPipeline, AutoencoderKL
    from rembg import remove, new_session
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    force = '--force' in sys.argv
    seed0 = int(sys.argv[sys.argv.index('--seed') + 1]) if '--seed' in sys.argv else None
    if seed0 is not None: args = [a for a in args if a != str(seed0)]
    ids = args[0].split(',') if args else list(M)
    out, raw = os.path.join(ROOT, 'art', 'mon'), os.path.join(HERE, 'raw')
    os.makedirs(out, exist_ok=True); os.makedirs(raw, exist_ok=True)
    todo = [i for i in ids if force or not os.path.exists(os.path.join(out, i + '.webp'))]
    if not todo: return
    vae = AutoencoderKL.from_single_file(f'{MODELS}/sdxl-vae-fp16-fix.safetensors', torch_dtype=torch.float16)
    P = StableDiffusionXLPipeline.from_single_file(f'{MODELS}/animagine-xl-4.0-opt.safetensors', vae=vae, torch_dtype=torch.float16)
    P.enable_model_cpu_offload()
    P.set_progress_bar_config(disable=True)
    sess = new_session('isnet-anime')
    for n, id in enumerate(todo):
        prompt, el = M[id][0], M[id][1]
        o = opt(id)
        text = f"no humans, {prompt}, {EL[el] + ', ' if el else ''}{STYLE}"
        seed = seed0 if seed0 is not None else o.get('seed', 1)
        for tries in range(3):  # a monster cut off by the frame, or lost by the cut-out, gets another seed
            g = torch.Generator('cuda').manual_seed(seed)
            im = P(prompt=text, negative_prompt=NEG + (', ' + o['neg'] if o.get('neg') else ''), width=1024, height=1024,
                   num_inference_steps=28, guidance_scale=6, generator=g).images[0]
            c = remove(im, session=sess)
            if not bad(c) or tries == 2: break
            seed += 1000
        im.save(os.path.join(raw, id + '.png'))
        save(c, id, out)
        print(f'{time.time() - T:.0f}s [{n + 1}/{len(todo)}] {id} seed {seed}', flush=True)


def bad(c):
    """The cut-out (full frame) kept almost nothing, or the monster runs off the painting's edge."""
    a = c.getchannel('A').resize((256, 256))
    if sum(1 for v in a.get_flattened_data() if v > 128) < 256 * 256 * 0.04: return True
    edge = [a.getpixel((x, y)) for x in range(256) for y in (0, 255)] + [a.getpixel((x, y)) for y in range(256) for x in (0, 255)]
    return sum(1 for v in edge if v > 128) / len(edge) > 0.07


def save(c, id, out):
    c.putalpha(c.getchannel('A').point(lambda v: 0 if v < 70 else v))
    c = c.crop(c.getbbox())
    if opt(id).get('flip'): c = c.transpose(Image.FLIP_LEFT_RIGHT)
    k = 512 / max(c.size)
    if k < 1: c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
    c.save(os.path.join(out, id + '.webp'), quality=88, method=6)


if __name__ == '__main__':
    main()
