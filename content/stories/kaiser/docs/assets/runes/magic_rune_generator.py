# /// script
# requires-python = ">=3.14"
# dependencies = ["numpy", "scipy", "contourpy", "pillow"]
# ///
"""Magic rune generator: every seal in the Kaiser world comes out of this file, into ../dist.

    uv run magic_rune_generator.py                          the five coin seals and the coin picture
    uv run magic_rune_generator.py "alev büyüsü" "buz"      cast: a new rune every time
    uv run magic_rune_generator.py "alev büyüsü 0198..."    the word with its old uuid7: that same cast again
    uv run magic_rune_generator.py --test 120               uniqueness and quality check

The seed of a cast is the word and the moment (uuid7), so no two casts match, not even by one mage.
A coin seed is the word alone: the three seals press the same pattern every time, or no coin could be proved.

How it works, from the inside out:
  echo    the lines where sand gathers on a vibrating plate, with hairlines that follow them;
          they thin out toward an uneven edge, so nothing closes the circle
  flame   millions of points thrown about by a few bent mirrors (a fractal flame), turned inside out:
          it starts between the last echo lines and drifts away from them
"""
import base64, io, math, os, random, re, sys, unicodedata, uuid
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from contourpy import contour_generator
from PIL import Image, ImageChops, ImageDraw, ImageFilter
from scipy.special import jv

HERE, TAU = Path(__file__).resolve().parent, math.tau
DIST = HERE.parent / "dist"
COINS = ["bakır para", "gümüş para", "altın para", "siyah para", "beyaz para"]
STAMP = re.compile(r" [0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$")
EDGE, CORE = 1.2, .46                                           # half the picture, and where the echo gives way to the flame
WORKERS = max(1, (os.cpu_count() or 2) // 2)


def clean(word):
    """'Alev  Büyüsü' and 'alev büyüsü' are one word."""
    return unicodedata.normalize("NFC", " ".join(word.split()).replace("İ", "i").replace("I", "ı").lower())


def cast(word):
    """The seed: a coin name or an already stamped word as it is, any other word with the moment added."""
    word = clean(word)
    return word if word in COINS or STAMP.search(word) else f"{word} {uuid.uuid7()}"


def wobble(rng, waves, size):
    """A smooth random curve round the circle, about `size` high."""
    parts = [(k, rng.gauss(0, 1) / k ** .6, rng.uniform(0, TAU)) for k in waves]
    total = math.sqrt(sum(a * a for _, a, _ in parts)) + 1e-9
    return lambda t: size * sum(a / total * np.cos(k * t + p) for k, a, p in parts)


# ---- echo ------------------------------------------------------------------
def echo(rng, twist, size=1200):
    """Below zero is ink, over a square grid."""
    axis = (np.arange(size) + .5) / size * 2 * EDGE - EDGE
    X, Y = np.meshgrid(axis, axis)
    r, a = np.hypot(X, Y), np.arctan2(Y, X)
    while True:
        turn = a - twist * np.clip(r - .5 * CORE, 0, None) * 1.6         # the rim bends the way the flame drifts
        u, v, bend = r * np.cos(turn) / CORE, r * np.sin(turn) / CORE, rng.uniform(.03, .085)
        one, two = wobble(rng, [2, 3, 5], bend), wobble(rng, [2, 3, 5], bend)
        x, y = u + one(v) + two(.7 * (u + v)), v + two(u) + one(.7 * (u - v))
        R, T, f = np.hypot(x, y), np.arctan2(y, x), 0
        for n in rng.sample(range(10), rng.choice([2, 3, 3, 4])):
            table = jv(n, np.linspace(0, rng.uniform(n + 4, n + 10) * 3, 1200))
            f = f + rng.uniform(.5, 1) * np.interp(R, np.linspace(0, 3, 1200), table / abs(table[:400]).max()) * np.cos(n * T + rng.uniform(0, TAU))
        down, across = np.gradient(f, 2 * EDGE / size)
        slope = np.hypot(down, across) + .4 / CORE
        rim, fine = CORE * (1.12 + wobble(rng, [1, 2, 3, 5, 7], .17)(a)), CORE * (1.3 + wobble(rng, [2, 3, 5, 7], .17)(a))
        ink = abs(f) / slope - .0135 * rng.uniform(.8, 1.2) * np.clip((rim - r) / (.6 * CORE), 0, 1) ** .8
        step = rng.uniform(.2, .34)
        for c in (1, 2, 3, 4):
            hair = (.0038 - .0004 * c) * np.clip((fine - r) / (.7 * CORE), 0, 1) ** .6
            for level in (-c * step, c * step):
                ink = np.minimum(ink, np.where((slope > 1.2 / CORE) & (hair > .0009), abs(f - level) / slope - hair, 9))
        black = (ink < 0) * 1. * (r < CORE)
        mark = (black - black.sum() / (r < CORE).sum()) * (r < CORE)
        if (mark * np.rot90(mark)).sum() < .2 * (mark * mark).sum() and .2 < black.sum() / (r < CORE).sum() < .6:
            return ink                                          # a core that repeats every quarter turn looks like a hooked cross


# ---- flame -----------------------------------------------------------------
MIRRORS = [lambda x, y, r, a: (np.sin(x), np.sin(y)),
           lambda x, y, r, a: (x / r ** 2, y / r ** 2),
           lambda x, y, r, a: (x * np.sin(r * r) - y * np.cos(r * r), x * np.cos(r * r) + y * np.sin(r * r)),
           lambda x, y, r, a: ((x - y) * (x + y) / r, 2 * x * y / r),
           lambda x, y, r, a: (a / math.pi, r - 1),
           lambda x, y, r, a: (r * np.sin(a + r), r * np.cos(a - r)),
           lambda x, y, r, a: ((np.cos(a) + np.sin(r)) / r, (np.sin(a) - np.cos(r)) / r),
           lambda x, y, r, a: (2 * y / (r + 1), 2 * x / (r + 1))]


def throw(rule, dice, points, rounds):
    x, y, xs, ys = dice.rand(points) * 2 - 1, dice.rand(points) * 2 - 1, [], []
    for k in range(rounds + 25):
        which, nx, ny = dice.randint(0, len(rule), points), np.zeros(points), np.zeros(points)
        for j, (m, blend) in enumerate(rule):
            i = which == j
            u, v = m[0] * x[i] + m[1] * y[i] + m[2], m[3] * x[i] + m[4] * y[i] + m[5]
            r, a = np.hypot(u, v) + 1e-5, np.arctan2(u, v)
            (p, q), (s, t) = (MIRRORS[f](u, v, r, a) for _, f in blend)
            nx[i], ny[i] = blend[0][0] * p + blend[1][0] * s, blend[0][0] * q + blend[1][0] * t
        lost = ~(abs(nx) + abs(ny) < 30)
        nx[lost], ny[lost] = dice.rand(lost.sum()), dice.rand(lost.sum())
        x, y = nx, ny
        if k >= 25:
            xs.append(x), ys.append(y)
    return np.concatenate(xs), np.concatenate(ys)


def unfold(x, y, shape, twist, size):
    """Turns the flame inside out round the echo and counts the points per pixel: 0 is bare, 1 is black."""
    rng = random.Random(shape)
    x, y = x - np.median(x), y - np.median(y)
    r, a = np.hypot(x, y), np.arctan2(y, x)
    cell = (a / TAU + .5) * 72
    reach = np.array([np.percentile(r[b], 90) if b.sum() > len(r) / 4000 else 0 for b in (cell.astype(int) % 72 == i for i in range(72))])
    usual = np.median(reach[reach > 0])
    wave = np.fft.rfft(np.maximum(reach, .4 * usual))
    wave[5:] = 0
    reach = np.maximum(np.fft.irfft(wave, 72), .35 * usual)
    out = (r / np.interp(cell - .5, np.arange(72), reach, period=72)) ** rng.uniform(.75, 1.1)
    R = CORE * (.72 + wobble(rng, [2, 3, 5], .1)(a)) + out * (.62 + wobble(rng, [1, 2, 3, 5], .15)(a))
    a = a + twist * (R - CORE)
    weight = np.clip(out / .4, 0, 1) ** 1.5 * np.clip((EDGE - .02 - R) / .25, 0, 1)
    i, j = (((R * w(a)) / EDGE + 1) / 2 * size for w in (np.cos, np.sin))
    ok = weight > 0
    count = np.bincount(j[ok].astype(int) * size + i[ok].astype(int), weight[ok], size * size).reshape(size, size)
    tone = np.log1p(count) / np.log1p(np.percentile(count[count > .5], 99.2))
    return np.clip((tone - .2) / .66, 0, 1) ** 1.35


def flame(rng, twist, points, size=1600):
    """Tries rules until one spreads well round the circle, then throws that one in full."""
    axis = (np.arange(160) + .5) / 80 * EDGE - EDGE
    X, Y = np.meshgrid(axis, axis)
    r, side = np.hypot(X, Y), ((np.arctan2(Y, X) / TAU + .5) * 12).astype(int) % 12
    band, best = (r > CORE) & (r < .84), (-9,)
    for _ in range(400):
        rule = []
        for _ in range(rng.choice([2, 3, 3, 4])):
            a, s, k, c = rng.uniform(0, TAU), rng.uniform(.45, 1.05), rng.uniform(.6, 1.1), rng.uniform(.55, 1)
            rule.append(((s * math.cos(a), -s * k * math.sin(a), rng.uniform(-.9, .9), s * math.sin(a), s * k * math.cos(a), rng.uniform(-.9, .9)),
                         ((c, rng.randrange(8)), (1 - c, rng.randrange(8)))))
        dice, shape = rng.getrandbits(32), rng.getrandbits(32)
        x, y = throw(rule, np.random.RandomState(dice), 2500, 20)        # this stream is frozen across numpy versions
        (a, b), (c, d) = np.percentile(x, [1, 99]), np.percentile(y, [1, 99])
        crowd = np.sort(np.histogram2d(x, y, 50, [[a, b + 1e-6], [c, d + 1e-6]])[0].ravel())[::-1] / len(x)
        if min(b - a, d - c) < .3 or crowd[:5].sum() > .12 or not .25 < (crowd > 0).mean() < .7:
            continue
        ink = unfold(*throw(rule, np.random.RandomState(dice), 5000, 60), shape, twist, 160)
        cover, bare = (ink[band] > .12).mean(), sum(ink[band & (side == i)].mean() < .06 for i in range(12))
        score = -abs(cover - .65) - .12 * bare
        if score > best[0]:
            best = score, rule, dice, shape
        if .48 < cover < .85 and not bare:
            break
    _, rule, dice, shape = best
    return unfold(*throw(rule, np.random.RandomState(dice), points, 110), shape, twist, size)


# ---- rune ------------------------------------------------------------------
def rune(seed, points=60000):
    """Fully decided by the seed: (echo as point loops in a disc of radius 100, flame as a grey picture)."""
    rng = random.Random("rune:" + seed)
    twist = rng.uniform(.4, 1.4) * rng.choice([-1, 1])
    ink = echo(rng, twist)
    grey = Image.fromarray((flame(rng, twist, points) * 255).astype("uint8")).resize((800, 800), Image.Resampling.BOX)
    return trace(ink), grey


def trace(ink):
    """Outlines of the ink. Specks and pinholes are dropped."""
    area = lambda p: abs(np.dot(p[:, 0], np.roll(p[:, 1], 1)) - np.dot(p[:, 1], np.roll(p[:, 0], 1))) / 2
    axis = ((np.arange(len(ink)) + .5) / len(ink) * 2 - 1) * EDGE * 100
    loops = []
    for points, offsets in zip(*contour_generator(axis, axis, ink, fill_type="OuterOffset").filled(-1e9, 0)):
        outer, *holes = [points[a:b - 1] for a, b in zip(offsets, offsets[1:])]
        if area(outer) > .8:
            loops += [outer] + [h for h in holes if area(h) > .3]
    return loops


def paint(seal, size):
    """The seal as a grey picture, white is ink."""
    loops, grey = seal
    big = Image.new("1", (size * 4, size * 4))
    for p in loops:
        one = Image.new("1", big.size)
        ImageDraw.Draw(one).polygon([tuple(q) for q in (p / 100 / EDGE + 1) * size * 2], fill=1)
        big = ImageChops.logical_xor(big, one)
    fit = lambda picture: picture.convert("L").resize((size, size), Image.Resampling.LANCZOS)
    return ImageChops.lighter(fit(big), fit(grey))


def svg(seed, seal):
    """The echo stays a vector; the flame is made of greys, so it rides along as a picture used as a mask."""
    loops, grey = seal
    data, e, name, d = io.BytesIO(), EDGE * 100, seed.replace(" ", "-"), []
    grey.quantize(32).save(data, "png", optimize=True)
    for p in loops:
        p = p[::2] if len(p) > 40 else p
        mid = (p + np.roll(p, -1, axis=0)) / 2                  # curves through the midpoints, so no corners
        d.append("M%.1f %.1f" % tuple(mid[-1]) + "".join("Q%.1f %.1f %.1f %.1f" % (*a, *b) for a, b in zip(p, mid)) + "Z")
    box = f'x="-{e:g}" y="-{e:g}" width="{2 * e:g}" height="{2 * e:g}"'
    return (f'<mask id="{name}"><image {box} href="data:image/png;base64,{base64.b64encode(data.getvalue()).decode()}"/></mask>'
            f'<rect {box} mask="url(#{name})"/><path d="{"".join(d)}" fill-rule="evenodd"/>')


def save_svg(seed, seal):
    DIST.mkdir(exist_ok=True)
    file, e = DIST / (seed.replace(" ", "-") + ".svg"), EDGE * 100
    file.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-{e:g} -{e:g} {2 * e:g} {2 * e:g}" fill="currentColor">{svg(seed, seal)}</svg>\n', "utf-8")
    return file


def save_sheet():
    """dist/all-runes.svg: everything in dist side by side, oldest first."""
    files = sorted((f for f in DIST.glob("*.svg") if f.name != "all-runes.svg"), key=lambda f: f.stat().st_mtime)
    cells = "".join(f'<g transform="translate({130 + i % 4 * 250} {125 + i // 4 * 270})">{re.search("<svg.*?>(.*)</svg>", f.read_text("utf-8"))[1]}'
                    f'<text y="136" text-anchor="middle" font-family="Georgia,serif" font-size="16">'
                    f'{STAMP.sub("", f.stem.replace("-", " ", f.stem.count("-") - 4 if re.search("[0-9a-f]{12}$", f.stem) else -1))}</text></g>'
                    for i, f in enumerate(files))
    high = 20 + math.ceil(len(files) / 4) * 270
    (DIST / "all-runes.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1010 {high}"><rect width="1010" height="{high}" '
                                        f'fill="#e8e2d4"/>{cells}</svg>\n', "utf-8")


def save_coins(seals):
    """Presses the five coin seals into the painted blank coins."""
    picture, size = Image.open(HERE / "coins-blank.png").convert("RGB"), 184
    for word, at in zip(COINS, [(151, 513), (376, 512), (616, 513), (857, 513), (1204, 512)]):
        seal = paint(seals[word], size)
        soft = seal.filter(ImageFilter.GaussianBlur(.9))
        layers = [(soft, -1, -1, "#b9bec6", .55), (soft, 1, 1, "#5d6168", .5), (seal, 0, 0, "#020203", 1)] if word == "siyah para" \
            else [(soft, 1, 1, "#ffffff", .35), (seal, 0, 0, "#0d0b0a", .93)]
        for mask, dx, dy, colour, strength in layers:
            picture.paste(colour, (at[0] - size // 2 + dx, at[1] - size // 2 + dy), mask.point(lambda v: int(v * strength)))
    picture.save(HERE.parent / "coins-set.png", optimize=True)


# ---- check -----------------------------------------------------------------
def polar(seed):
    """The seal sampled on circles with each circle's mean removed, so that turning the rune is a shift."""
    ink = np.asarray(paint(rune(seed, 12000), 400).filter(ImageFilter.GaussianBlur(1.6)), float)
    r, a = np.meshgrid(np.linspace(.04, 1.1, 90), np.arange(360) * TAU / 360, indexing="ij")
    cell = lambda v: ((v / EDGE + 1) * 200).astype(int)
    ring = ink[cell(r * np.sin(a)), cell(r * np.cos(a))]
    ring = (ring - ring.mean(1, keepdims=True)) * np.sqrt(r)
    return np.fft.rfft(ring / np.linalg.norm(ring), axis=1)


def test(n):
    """Every pair of runes is compared at every rotation (1 degree steps): 1 is the same rune, 0 is nothing shared."""
    words = COINS + [cast("alev büyüsü") for _ in range(n - len(COINS))] + [COINS[0]]       # one word, cast again and again
    with ProcessPoolExecutor(WORKERS) as pool:
        rings = list(pool.map(polar, words))
    same = lambda a, b: np.fft.irfft((a * np.conj(b)).sum(0), 360).max()
    assert same(rings[0], rings.pop()) > .999, "not repeatable"
    pairs = sorted(((same(rings[i], rings[j]), words[i], words[j]) for i in range(n) for j in range(i)), reverse=True)
    print(f"{n} runes, {len(pairs)} pairs; likeness: median {pairs[len(pairs) // 2][0]:.2f}, closest:")
    for s, one, two in pairs[:3]:
        print(f"  {s:.2f}  {one} / {two}")
    assert pairs[0][0] < .6, "two runes look alike"
    assert len(set(words)) == n and cast(words[-2]) == words[-2] and cast(" Bakır  Para") == "bakır para"


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    words = sys.argv[1:]
    if words[:1] == ["--test"]:
        test(int(words[1]) if len(words) > 1 else 120)
    else:
        seeds = [cast(word) for word in words or COINS]
        with ProcessPoolExecutor(min(WORKERS, len(seeds))) as pool:
            seals = dict(zip(seeds, pool.map(rune, seeds)))
        for seed, seal in seals.items():
            print(save_svg(seed, seal))
        if not words:
            save_coins(seals)
        save_sheet()
