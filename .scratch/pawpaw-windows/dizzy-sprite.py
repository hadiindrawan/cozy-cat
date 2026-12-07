# Generates public/sprites/dizzy.png: Pawpaw (idle frame 0) with spiral eyes, swaying, stars circling its head.
# Run from the repo root: python .scratch/pawpaw-windows/dizzy-sprite.py [preview.png]
import math
import sys
from PIL import Image

N = 64  # logical frame size; sprite sheets are stored at 2x
cat = Image.open('public/sprites/idle.png').convert('RGBA').crop((0, 0, 128, 128)).resize((N, N), Image.NEAREST)

FACE, DARK = (255, 254, 253, 255), (51, 42, 39, 255)
EYE_COLOURS = {DARK, (128, 96, 68, 255), (164, 134, 94, 255)}
STAR, STAR_CORE = (255, 205, 80, 255), (255, 244, 200, 255)
EYES = [(19, 23), (37, 23)]  # top-left of each 8x9 eye in the idle frame

SPIRAL = [
    '.#####.',
    '#.....#',
    '#.###.#',
    '#.#.#.#',
    '#.#..##',
    '#..#...',
    '.##....',
]


def rotate(rows):
    return [''.join(rows[len(rows) - 1 - c][r] for c in range(len(rows))) for r in range(len(rows))]


def face(spiral):
    img = cat.copy()
    for ex, ey in EYES:
        for x in range(ex, ex + 8):
            for y in range(ey, ey + 9):
                if img.getpixel((x, y)) in EYE_COLOURS or img.getpixel((x, y)) == FACE:
                    img.putpixel((x, y), FACE)
        for r, row in enumerate(spiral):
            for c, ch in enumerate(row):
                if ch == '#':
                    img.putpixel((ex + c, ey + 1 + r), DARK)
    return img


def star(img, x, y):
    for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
        img.putpixel((x + dx, y + dy), STAR)
    img.putpixel((x, y), STAR_CORE)


frames = []
spiral = SPIRAL
for i in range(4):
    spiral = rotate(spiral)  # spirals turn a quarter each frame
    body = face(spiral)
    f = Image.new('RGBA', (N, N))
    f.paste(body, ([-1, 0, 1, 0][i], 0))  # sway side to side
    for s in range(3):
        a = 2 * math.pi * (s / 3 + i / 12)
        star(f, round(32 + 17 * math.cos(a)), round(10 + 4 * math.sin(a)))
    frames.append(f)

sheet = Image.new('RGBA', (N * len(frames), N))
for i, f in enumerate(frames):
    sheet.paste(f, (i * N, 0))
sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save('public/sprites/dizzy.png')
if len(sys.argv) > 1:
    sheet.resize((sheet.width * 6, sheet.height * 6), Image.NEAREST).save(sys.argv[1])
