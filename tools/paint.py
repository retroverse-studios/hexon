"""The landscapes: what each one shows, and the painting of it.

    python3 tools/paint.py --look ink --seed 21 [--out art/raw] [SCENE ...]

`limn` sends the words to an image model. For now this holds the trials: two
scenes in three looks. When a look is chosen, the 64 scenes go here.
"""
import argparse, os, subprocess, time

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL, SIZE = "flux-2-klein-4b", "1216x832"
END = (" A wide landscape with only what is described and nothing added, large clear shapes, the picture fills the whole frame to every edge. "
       "No border, no text, no letters, no writing, no seal, no stamp, no signature.")
LOOKS = {
    "ink": "Brush and ink landscape painting on pale rice paper, wet washes of grey and black ink, a few quick confident strokes, wide empty spaces of bare paper, mist, and only one soft colour, a warm vermilion used sparingly.",
    "woodblock": "Hand-printed coloured woodblock landscape, crisp dark outlines, flat inks with smooth graded skies, visible wood grain and paper texture, colours of deep indigo, sea green, warm vermilion, ochre and cream.",
    "storybook": "Warm painted storybook landscape in gouache, soft round shapes, visible brush strokes, gentle glowing light, colours of honey, apricot, rust red, moss green, dusky blue and cream.",
}
SCENES = {
    "38": "A huge red sun burning like a fire low in the sky, with flame-shaped clouds around it, above a wide still lake, its light broken on the water, reeds in front, one small empty rowing boat, low hills far away",
    "27": "One great steep mountain, calm and dark at the top, and a storm low around its foot, a single branching bolt of lightning striking the valley below the mountain, bent pine trees, rain, one small house with a lit window",
}


def paint(scene, look, seed, out):
    path = os.path.join(out, f"{scene}-{look}-{seed}.png")
    if os.path.exists(path):
        return
    t = time.time()
    r = subprocess.run(["limn", "generate", LOOKS[look] + " " + SCENES[scene] + "." + END, "-m", MODEL, "-s", SIZE, "--seed", str(seed), "-o", path],
                       capture_output=True, text=True, timeout=400)
    print(scene, look, seed, f"{time.time() - t:.0f} s", "" if r.returncode == 0 else "FAILED", flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("scenes", nargs="*")
    p.add_argument("--look", choices=list(LOOKS), action="append")
    p.add_argument("--seed", type=int, action="append")
    p.add_argument("--out", default=os.path.join(HERE, "art", "raw"))
    a = p.parse_args()
    os.makedirs(a.out, exist_ok=True)
    for seed in a.seed or [21]:
        for s in a.scenes or SCENES:
            for look in a.look or LOOKS:
                paint(s, look, seed, a.out)
