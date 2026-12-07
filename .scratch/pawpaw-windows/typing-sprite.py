# Generates public/sprites/typing.png: Pawpaw (idle frame 0) behind a tiny 75% keyboard.
# Run from the repo root: python .scratch/pawpaw-windows/typing-sprite.py [preview.png]
import sys
from PIL import Image

N = 64  # logical frame size; sprite sheets are stored at 2x
cat = Image.open('public/sprites/idle.png').convert('RGBA').crop((0, 0, 128, 128)).resize((N, N), Image.NEAREST)

WHITE, WHITE_S = (246, 247, 247, 255), (200, 206, 209, 255)
BLUE, BLUE_S = (124, 198, 216, 255), (78, 159, 179, 255)
NAVY, NAVY_S = (44, 44, 58, 255), (22, 22, 30, 255)
CASE, CASE_EDGE, CASE_FRONT = (236, 239, 240, 255), (150, 160, 166, 255), (205, 212, 215, 255)
PLATE = (112, 124, 131, 255)  # dark gaps between keys so the keycaps read at this size
KNOB, KNOB_TOP = (150, 180, 192, 255), (250, 251, 251, 255)
PAW, PAW_EDGE, PAW_PINK = (255, 254, 253, 255), (164, 150, 144, 255), (239, 155, 165, 255)
COL = {'w': (WHITE, WHITE_S), 'b': (BLUE, BLUE_S), 'n': (NAVY, NAVY_S)}

# (colour, width in key units); one unit = 3px (2px key + 1px gap); every row is 16 units
ROWS = [
    [('n', 1), (None, .5), *[('w', 1)] * 4, *[('b', 1)] * 4, *[('w', 1)] * 4, (None, 2.5)],
    [*[('w', 1)] * 13, ('b', 2), ('b', 1)],
    [('b', 1.5), *[('w', 1)] * 12, ('w', 1.5), ('b', 1)],
    [('b', 1.75), *[('w', 1)] * 11, ('n', 2.25), ('b', 1)],
    [('b', 2.25), *[('w', 1)] * 10, ('b', 1.75), ('n', 1), ('b', 1)],
    [('b', 1.25), ('b', 1.25), ('b', 1.25), ('n', 7.25), ('b', 1), ('b', 1), ('n', 1), ('n', 1), ('n', 1)],
]
assert all(abs(sum(w for _, w in r) - 16) < 1e-9 for r in ROWS), 'every row must span 16 units'
# Pawpaw sits behind the keyboard facing the viewer: rotate 180 degrees (space row nearest Pawpaw)
ROWS = [row[::-1] for row in ROWS[::-1]]

X0, Y0 = 6, 41           # keyboard outer top-left
W, H = 16 * 3 + 3, 6 * 2 + 4  # 51 x 16 plate, plus a 2px front lip


def rect(img, x, y, w, h, c):
    for i in range(x, x + w):
        for j in range(y, y + h):
            if 0 <= i < N and 0 <= j < N:
                img.putpixel((i, j), c)


def keys():
    """Returns [(x, y, w, colour)] for every key, key face at row y, shadow at y+1."""
    out = []
    for r, row in enumerate(ROWS):
        u = 0.0
        for c, w in row:
            if c:
                x = X0 + 2 + round(u * 3)
                out.append((x, Y0 + 2 + r * 2, round((u + w) * 3) - round(u * 3) - 1, c))
            u += w
    return out


KEYS = keys()


def key_at(x, y):
    return min((k for k in KEYS if k[1] == y), key=lambda k: abs(k[0] + k[2] / 2 - x))


def frame(pressed):
    img = cat.copy()
    rect(img, X0, Y0, W, H, CASE_EDGE)
    rect(img, X0 + 1, Y0 + 1, W - 2, H - 2, CASE)
    rect(img, X0 + 2, Y0 + 2, W - 4, H - 4, PLATE)
    rect(img, X0 + 1, Y0 + H, W - 2, 2, CASE_FRONT)
    rect(img, X0 + 1, Y0 + H + 2, W - 2, 1, CASE_EDGE)
    for x, y, w, c in KEYS:
        face, shadow = COL[c]
        if (x, y) in pressed:  # pressed key sinks: shadow colour on top, no lip
            rect(img, x, y, w, 2, shadow)
        else:
            rect(img, x, y, w, 1, face)
            rect(img, x, y + 1, w, 1, shadow)
    # knob sits in the F-row gap, which is front-left after the rotation
    kx, ky = X0 + 3, Y0 + H - 6
    rect(img, kx + 1, ky, 2, 5, KNOB)
    rect(img, kx, ky + 1, 4, 3, KNOB)
    rect(img, kx + 1, ky + 1, 2, 2, KNOB_TOP)
    return img


def paw(img, x, y):
    rect(img, x + 1, y - 3, 4, 3, PAW)  # forearm reaching over the case
    rect(img, x, y - 3, 1, 3, PAW_EDGE)
    rect(img, x + 5, y - 3, 1, 3, PAW_EDGE)
    rect(img, x, y, 6, 4, PAW_EDGE)
    rect(img, x + 1, y, 4, 3, PAW)
    img.putpixel((x + 2, y + 2), PAW_PINK)
    img.putpixel((x + 3, y + 2), PAW_PINK)


# paw rests on the home row; a pressing paw drops 1px onto the key below it
LEFT, RIGHT = (21, Y0 + 5), (37, Y0 + 5)
frames = []
for left_down, right_down in [(True, False), (False, False), (False, True), (False, False)]:
    pressed = set()
    for (px, py), down in ((LEFT, left_down), (RIGHT, right_down)):
        if down:
            k = key_at(px + 2, Y0 + 8)
            pressed.add((k[0], k[1]))
    f = frame(pressed)
    paw(f, LEFT[0], LEFT[1] + left_down)
    paw(f, RIGHT[0], RIGHT[1] + right_down)
    frames.append(f)

sheet = Image.new('RGBA', (N * len(frames), N))
for i, f in enumerate(frames):
    sheet.paste(f, (i * N, 0))
sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save('public/sprites/typing.png')
if len(sys.argv) > 1:
    sheet.resize((sheet.width * 6, sheet.height * 6), Image.NEAREST).save(sys.argv[1])
