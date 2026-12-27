"""The landscapes: what each of the 64 shows, and the painting of it.

    python3 tools/paint.py [--look ink] [--seed 21] [--out art/raw] [FIGURE ...]

`limn` sends the words to an image model. With no figure given it paints every
one that is not in OUT yet. `front-a` and `front-b` are the wide ones for the front page, and `cover` is for the book. The scenes are made from the figure's two halves,
with something from its words. The trials in art/trials/ used 38 and 27.
"""
import argparse, os, subprocess, time

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL, SIZE = "flux-2-klein-4b", "1216x832"
END = " A wide landscape with only what is described and nothing added, large clear shapes, the picture fills the whole frame to every edge."
LOOKS = {
    # "Rice paper" and "no seal" both brought fake red seals and made-up writing, so neither is said.
    "ink": "Loose black ink wash landscape on plain cream watercolour paper, wet washes of grey and black ink, a few quick confident brush strokes, crisp dark strokes for trees and rocks, wide empty spaces of bare paper, mist, and only one soft colour, a warm vermilion used sparingly.",
    "woodblock": "Hand-printed coloured woodblock landscape, crisp dark outlines, flat inks with smooth graded skies, visible wood grain and paper texture, colours of deep indigo, sea green, warm vermilion, ochre and cream.",
    "storybook": "Warm painted storybook landscape in gouache, soft round shapes, visible brush strokes, gentle glowing light, colours of honey, apricot, rust red, moss green, dusky blue and cream.",
}
# The upper half of the figure is the sky, or whatever is high up. The lower half is the ground.
SCENES = {
    1: "One great long dragon seen whole from head to tail, winding through clouds high in a vast open sky, low misty hills far below",
    2: "A wide quiet plain of ploughed earth seen from above, long soft furrows running to a low horizon, one calm mare standing far off, a huge empty pale sky",
    3: "Heavy rain falling from dark cloud onto rough ground, and in front one small dark shoot pushing up beside a large round stone, a faint flash of lightning low behind",
    4: "A spring of water bubbling out at the foot of a tall misty mountain and starting down as a thin new stream, a little path that loses itself in the mist",
    5: "Great rain clouds piled up in a bright sky, a wide river in flood below, and on the near bank a small open shelter with a pot steaming over a small fire",
    6: "A clear high sky with clouds blowing to the right, and below it a fast river rushing to the left, one bare rock in the middle that splits the water",
    7: "A broad plain with a dark river running hidden under its edge into a cave, and across the plain a long line of tall plain banners on poles bending in the wind, no people",
    8: "Many little streams running together across a flat plain into one shining river, seen from a hill, a flock of cranes coming down together to the water",
    9: "Dense dark rain clouds driven across a wide sky by the wind, no rain falling yet, one small red kite high up on a single string that comes down to a wooden post in the grass, tall grass bent over by the wind",
    10: "One large tiger curled up asleep on the shore of a still lake with its single long tail lying across a narrow footpath, painted in the same grey and black ink with a touch of vermilion, a wide open sky above",
    11: "Rolling spring fields with blossom trees and a gentle stream, the land above and a bright sky reflected whole in a wide flooded rice field below, everything calm",
    12: "A high cold empty sky far above, a flat bare plain far below, thick bands of mist lying between them so that they do not touch, one closed wooden gate standing alone on the plain",
    13: "A large campfire on an open plain at night, its sparks rising into a huge starry sky, a circle of empty mats laid around it, a wide river beyond",
    14: "A big red sun high in the sky at noon shining on ripe grain fields, a heavy wooden cart piled high with sheaves",
    15: "A mountain lying low behind a wide plain so that only its rounded top shows above the fields, soft level mist, one small farmhouse",
    16: "Dark thunderclouds low over a wide plain in early spring, one large red drum on a wooden stand in the middle of the field, a flock of birds bursting up into the sky",
    17: "Evening over a wide lake with thunderclouds sinking to rest behind it, a line of ducks swimming one behind another toward the reeds, one following the other",
    18: "Wind blowing low around the foot of a mountain, an old neglected orchard with fallen fruit, and one large cracked clay jar lying open on its side in the middle of the grass",
    19: "Low green hills coming right down to the shore of a full lake in spring, new willow leaves, a small boat drawing near to the bank",
    20: "A tall wooden watchtower standing alone on a wide plain, wind bending the grass in long waves all round it, far hills",
    21: "Lightning striking down through a red burning sky onto a dark ridge of rocks shaped like a row of teeth",
    22: "A warm fire glowing at the foot of a mountain at dusk and lighting its lower slopes, flowering plum branches in front",
    23: "A steep mountain crumbling at its side onto the flat plain below, loose stones sliding, an old hut with half its roof fallen in, one last fruit hanging on a bare tree",
    24: "Winter fields under snow just before dawn, a faint red light starting at the horizon, one bare tree with a single bud, a winding path coming back toward us",
    25: "A wide sky with one sudden bolt of lightning far off, below it wild flowers and wild grass growing freely on open ground, a hare sitting up",
    26: "A tall mountain with the sky and bright clouds held in a deep valley inside it, in front a strong ox resting beside a wooden fence",
    27: "One great steep mountain, calm and dark at the top, and a storm low around its foot, a single branching bolt of lightning striking the valley below the mountain, bent pine trees, rain, one small house with a lit window",
    28: "A very old wooden house beside a flooded pale grey lake, its long heavy roof sagging deeply in the middle like a hammock, the ridge bent down in a curve, crooked posts, treetops standing out of the water behind it, a small red sun",
    29: "A deep dark river gorge with rushing water, a waterfall falling into a pool and out of it into another waterfall, steep wet cliffs on both sides",
    30: "One big red sun over burning autumn hills, a great bonfire of logs on the nearest hilltop with tall flames, a second smaller bonfire answering it on a far hill",
    31: "A small round pale grey lake lying still in the hollow top of a mountain, mist rising from it, one pair of wild geese flying side by side high above it, a soft red dawn low in the sky",
    32: "Thunderclouds and strong wind over a hillside, and one very old thick pine tree standing firm with deep roots gripping the rock",
    33: "A mountain rising under a wide open sky that seems to draw back from it, a narrow path leading away over the pass into the distance, one small empty hut left behind",
    34: "Thunder and forked lightning high in a great bright sky, below it a strong ram with curled horns standing before a wooden hedge",
    35: "A big red sun just rising over the flat edge of the earth, long light reaching across wide fields toward us, horses grazing",
    36: "The sun gone down under the dark earth with only a thin red glow left along the horizon, black hills, one small lantern shining in a window",
    37: "A farmhouse at evening with warm firelight in the open door, smoke from the roof blown sideways by the wind, a tidy yard with a well-kept woodpile",
    38: "A huge red sun burning like a fire low in the sky, with flame-shaped clouds around it, above a wide still lake, its light broken on the water, reeds in front, one small empty rowing boat, low hills far away",
    39: "Heavy rain and streams pouring down a steep rocky mountain, a broken path blocked by water, and a second gentle path going round the foot of it",
    40: "A storm breaking up at last, the last lightning far away, warm rain falling on a wide river, ice gone, seed pods bursting open on a branch in front",
    41: "A lake shrinking at the foot of a tall mountain, wide rings of dry shore around it, two small plain bowls set on a flat stone in front",
    42: "Strong wind blowing over hills, a wide pale river with a boat under one big swelling red sail running fast before the wind, dark stormclouds left behind on one side",
    43: "One enormous heavy dark raincloud hanging in the sky like a lake about to burst, a strip of pale empty sky under it, one lone tree on a bare hill, a thin red line of light along the horizon",
    44: "Wind sweeping under a wide sky over open country, touching everything, bending grass and trees one way, one large melon half hidden under its leaves in front",
    45: "A lake brimming full above its low green banks, many paths across the plain all leading to one small temple with a curved roof on the shore",
    46: "One young straight tree growing up out of a round hill of dark earth, its roots shown deep in the ground, a stone stair climbing the hill beside it",
    47: "An empty dried lake bed with cracked mud, one leafless tree standing inside a tight ring of rocks, a thin trickle of water sinking into the ground",
    48: "An old stone well with a wooden frame, a long rope and a wooden bucket, under a leaning tree, clear water shining inside, an empty road passing by",
    49: "A fire burning on the shore and a lake throwing steam up where they meet, in front one leopard walking out of tall reeds in its new spotted coat",
    50: "One large bronze cooking pot with three legs and two ring handles over a wood fire in the open air, wind feeding the flames, steam rising",
    51: "A double thunderstorm, two great bolts of forked lightning one behind the other over dark hills, one small cup standing unspilled on a flat rock in front",
    52: "Two still mountains one behind the other, the near one dark and the far one pale, level mist between them, no wind at all, wide empty space",
    53: "One tall tree growing on a high mountain ridge, wild geese in a long line flying slowly up past it toward the clouds",
    54: "An autumn lake with still pale grey water under dark thunderclouds, red maple leaves falling on it, and in front a small plain covered carriage waiting by a wooden side gate",
    55: "The sun exactly at the top of the sky at noon with lightning flashing beside it, a large house with a great roof, full grain stores below, short shadows",
    56: "A grass fire running along the top of a mountain at dusk, and below it a small roadside inn with one lamp lit and a bundle on a stick leaning by the door",
    57: "Wind following wind across a bamboo grove, every stem bending softly the same way, long flowing lines in the air, scattered leaves",
    58: "Two pale grey lakes joined by a narrow channel, soft light on both, white water lilies, willow branches in front, two small boats side by side, a small red sun above",
    59: "Wind blowing over a wide river in early spring, the ice breaking into large pieces and floating apart, bright open water between",
    60: "A round pale grey pond held neatly inside its low stone banks, tall bamboo with clear joints growing beside it, a small wooden sluice gate painted red",
    61: "Wind moving in soft rings over the middle of a still lake, one white crane calling from a shady bank, its chick beside it",
    62: "Heavy dark thunderclouds high over the top of a mountain, and far below them one small bird flying low toward its nest in a bush in front, a soft red evening light near the ground",
    63: "An iron kettle of water hanging over a neat fire on a river bank, the crossing done, a boat pulled up on the shore, the far bank behind in mist",
    64: "One young fox stepping carefully across thin ice near the far bank of a wide river, its tail held high, a low red sun over the water",
}

# The front page: one view with all eight halves in it, and bare paper on the left for the words.
FRONT = {
    "front-a": "A very wide panorama. The whole left half is empty bare cream paper with only faint mist. On the right half a tall dark mountain with a thin waterfall falling into a calm lake, wind-bent pine trees on a rocky shore, a small red campfire burning beside the water, dark thunderclouds over the peak with one thin flash of lightning, ploughed fields low in front",
    "front-b": "A very wide panorama seen from high up. The left half is pale empty sky and mist over still water, almost bare paper. On the right a steep mountain rising out of a lake, a river winding down from it, a large low red sun behind the mountain, storm clouds blowing in from the right, bamboo bending in the wind on the near shore, a tiny boat on the lake",
}
# The cover of the book, with bare paper at the top for its name.
COVER = {
    "cover": "The upper half is empty bare cream paper with only faint mist and one pale distant peak. In the lower half a long thin waterfall falls from dark steep mountains into a calm lake, one tiny boat, a low red sun in the notch between two mountains, wind-bent pine trees leaning in from the rocky shore at the bottom corners",
}
FRONT.update(COVER)
WIDE, PAGE = "1792x768", "1536x1088"

def paint(scene, look, seed, out):
    front = scene in FRONT
    path = os.path.join(out, f"{scene if front else format(int(scene), '02d')}-{look}-{seed}.png")
    if os.path.exists(path):
        return
    t = time.time()
    r = subprocess.run(["limn", "generate", LOOKS[look] + " " + (FRONT[scene] if front else SCENES[int(scene)]) + "." + END, "-m", MODEL, "-s", PAGE if scene in COVER else WIDE if front else SIZE, "--seed", str(seed), "-o", path],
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
            for look in a.look or ["ink"]:
                paint(s, look, seed, a.out)
