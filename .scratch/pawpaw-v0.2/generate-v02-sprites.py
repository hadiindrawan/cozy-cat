"""Generate v0.2.0 pixel-art sprite sheets and bubble overlays for Pawpaw.

Follows the repo's 64x64 logical pixel grid stored at 2x (128x128 per frame,
512x128 for 4-frame sheets) and 16x16 logical bubbles stored at 2x (32x32),
matching idle.png, walk.png, click.png, typing.png, and dizzy.png.

Run from repo root:
  python3 .scratch/pawpaw-v0.2/generate-v02-sprites.py
"""

from pathlib import Path
from PIL import Image

N = 64  # logical frame size; sprite sheets are stored at 2x (128x128 per frame)
BUBBLE_N = 16  # logical bubble size; stored at 2x (32x32)

OUT_DIR = Path("public/sprites")

# Pawpaw 10-color CDD palette (+ transparent)
TRANSPARENT = (0, 0, 0, 0)
SNOW = (255, 254, 253, 255)        # #FFFEFD Snow Highlight
WHITE = (245, 242, 240, 255)       # #F5F2F0 Pawpaw White
WARM_SHADOW = (233, 227, 224, 255) # #E9E3E0 Warm Shadow
SHADOW = (217, 208, 204, 255)      # #D9D0CC Deep Fur Shadow / outline
NOSE_PINK = (239, 155, 165, 255)   # #EF9BA5 Nose Pink
SOFT_PINK = (243, 193, 195, 255)   # #F3C1C3 Inner Ears / blush
DEEP_PINK = (201, 121, 132, 255)   # #C97984 Mouth / heart shadow
WARM_BROWN = (128, 96, 68, 255)    # #806044 Main iris / closed-eye line
GOLD_BROWN = (164, 134, 94, 255)   # #A4865E Iris variation / snack
DARK_BROWN = (51, 42, 39, 255)     # #332A27 Pupils / outlines / brows

CMAP = {
    ".": TRANSPARENT,
    "H": SNOW,
    "w": WHITE,
    "m": WARM_SHADOW,
    "s": SHADOW,
    "p": NOSE_PINK,
    "e": SOFT_PINK,
    "d": DEEP_PINK,
    "b": WARM_BROWN,
    "g": GOLD_BROWN,
    "#": DARK_BROWN,
}


def load_idle_frame0() -> Image.Image:
    idle = Image.open(OUT_DIR / "idle.png").convert("RGBA")
    return idle.crop((0, 0, 128, 128)).resize((N, N), Image.NEAREST)


def load_idle_blink() -> Image.Image:
    idle = Image.open(OUT_DIR / "idle.png").convert("RGBA")
    return idle.crop((4 * 128, 0, 5 * 128, 128)).resize((N, N), Image.NEAREST)


def draw_grid(img: Image.Image, rows: list[str], x0: int = 0, y0: int = 0) -> None:
    w, h = img.size
    for dy, row in enumerate(rows):
        y = y0 + dy
        if not (0 <= y < h):
            continue
        for dx, ch in enumerate(row):
            if ch == " " or ch == ".":
                continue
            x = x0 + dx
            if 0 <= x < w:
                img.putpixel((x, y), CMAP[ch])


def make_canvas(rows: list[str], size: tuple[int, int] = (N, N), x0: int = 0, y0: int = 0) -> Image.Image:
    img = Image.new("RGBA", size, TRANSPARENT)
    draw_grid(img, rows, x0=x0, y0=y0)
    return img


def shift_region(src: Image.Image, box: tuple[int, int, int, int], dx: int, dy: int, base: Image.Image | None = None) -> Image.Image:
    """Copy src, clear `box`, and paste `box` shifted by (dx, dy)."""
    out = base.copy() if base is not None else Image.new("RGBA", src.size, TRANSPARENT)
    crop = src.crop(box)
    out.paste(crop, (box[0] + dx, box[1] + dy), crop)
    return out


def save_sheet(frames: list[Image.Image], path: Path, scale: int = 2) -> None:
    w, h = frames[0].size
    sheet = Image.new("RGBA", (w * len(frames), h), TRANSPARENT)
    for i, f in enumerate(frames):
        sheet.paste(f, (i * w, 0))
    sheet.resize((sheet.width * scale, sheet.height * scale), Image.NEAREST).save(path)


# ---------------------------------------------------------------------------
# 1. SLEEPING (4 frames, curled up low on y=55 ground baseline, breathing loop)
# ---------------------------------------------------------------------------
# Logical canvas 64x64; cat body sits in x=10..54, y=31..55.
SLEEP_BASE_ROWS = [
    # x=10..55 (46 cols), starting at y=30
    ".......ssssss...............ssssss............",  # 30
    ".....ssssssssss....wwwwww..sssssssss..........",  # 31
    "....ssssssseeewwwwHHHHHHHHwwweeeessss.........",  # 32
    "...ssseeeeeeeewHHHHHHHHHHHHHHeeeeeesss........",  # 33
    "...sseeeeeeeeHHHHHHHHHHHHHHHHHHeeeeeess.......",  # 34
    "...seeeeeeeHHHHHHHHHHHHHHHHHHHHHHeeeees.......",  # 35
    "...swwHHHeeHHHHHHHHHHHHHHHHHHHHHHeeHHwws......",  # 36
    "..swwHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHwwss....",  # 37
    "..swwHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHwwwws...",  # 38
    "..swwHHHHbbbbbHHHHHHHHHHHHHHbbbbbHHHHHwwwwws..",  # 39
    "..swwHHHHHHbbbHHHHHHHHHHHHHHbbbHHHHHHHwwwwwws.",  # 40
    "..swwHHeeHHHHHHHHHHHHHHHHHHHHHHHHHeeHwwwwwwwws",  # 41
    "..swwwHHHHHHHHHHHHHppppppHHHHHHHHHHHHwwwwwwwws",  # 42
    "...swwwHHHHHHHHHHHHHppppHHHHHHHHHHHHHwwwwwwwws",  # 43
    "...sswwwwHHHHHHHHHHHHddHHHHHHHHHHHHwwwwwwwwwws",  # 44
    "....sswwwwwssssssssssssssssssssssswwwwwwwwwwss",  # 45
    "....swwwwHHHHHHHHsssssssssssssswwwwwwwwwwwwws.",  # 46
    "....swwwHHHHHHHHHHwwwwwwwwwwwwwwwwwwwwwwwwwss.",  # 47
    "....swwwHHHHHHHHHwwwwwwwwwwsswwwwwwwwwwwwwss..",  # 48
    "....sswwwwHHHHHHwwwwwwwwwwsssswwwwwwwwwwwss...",  # 49
    ".....sswwwwwwwwwwwwwwssssss..sssswwwwwwwss....",  # 50
    "......sswwwwwwwwwwwssssssswwwwwwwwwwwwsss.....",  # 51
    ".......sssswwwwwwsssssssswwwwwwwwwwwwss.......",  # 52
    "........ssssssssss..sssssssssssssssss.........",  # 53
    ".........ssssssss....ssssssssssssss...........",  # 54
    "..........ssssss......sssssssssss.............",  # 55
]

SLEEP_INHALE_ROWS = [
    # Gentle +1px chest/back rise on breathing peak (y=29..55)
    ".......ssssss...............ssssss............",  # 29
    ".....ssssssssss....wwwwww..sssssssss..........",  # 30
    "....ssssssseeewwwwHHHHHHHHwwweeeessss.........",  # 31
    "...ssseeeeeeeewHHHHHHHHHHHHHHeeeeeesss........",  # 32
    "...sseeeeeeeeHHHHHHHHHHHHHHHHHHeeeeeess.......",  # 33
    "...seeeeeeeHHHHHHHHHHHHHHHHHHHHHHeeeees.......",  # 34
    "...swwHHHeeHHHHHHHHHHHHHHHHHHHHHHeeHHwws......",  # 35
    "..swwHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHwwss....",  # 36
    "..swwHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHwwwws...",  # 37
    "..swwHHHHbbbbbHHHHHHHHHHHHHHbbbbbHHHHHwwwwws..",  # 38
    "..swwHHHHHHbbbHHHHHHHHHHHHHHbbbHHHHHHHwwwwwws.",  # 39
    "..swwHHeeHHHHHHHHHHHHHHHHHHHHHHHHHeeHwwwwwwwws",  # 40
    "..swwwHHHHHHHHHHHHHppppppHHHHHHHHHHHHwwwwwwwws",  # 41
    "...swwwHHHHHHHHHHHHHppppHHHHHHHHHHHHHwwwwwwwws",  # 42
    "...sswwwwHHHHHHHHHHHHddHHHHHHHHHHHHwwwwwwwwwws",  # 43
    "....sswwwwwssssssssssssssssssssssswwwwwwwwwwss",  # 44
    "....swwwwHHHHHHHHsssssssssssssswwwwwwwwwwwwws.",  # 45
    "....swwwHHHHHHHHHHwwwwwwwwwwwwwwwwwwwwwwwwwss.",  # 46
    "....swwwHHHHHHHHHwwwwwwwwwwsswwwwwwwwwwwwwss..",  # 47
    "....sswwwwHHHHHHwwwwwwwwwwsssswwwwwwwwwwwss...",  # 48
    ".....sswwwwwwwwwwwwwwssssss..sssswwwwwwwss....",  # 49
    "......sswwwwwwwwwwwssssssswwwwwwwwwwwwsss.....",  # 50
    ".......sssswwwwwwsssssssswwwwwwwwwwwwss.......",  # 51
    "........ssssssssss..sssssssssssssssss.........",  # 52
    ".........sssssssss..sssssssssssssss...........",  # 53
    "..........sssssss....ssssssssssss.............",  # 54
    "..........ssssss......sssssssssss.............",  # 55
]


def build_sleeping() -> list[Image.Image]:
    f0 = make_canvas(SLEEP_BASE_ROWS, x0=10, y0=30)
    f2 = make_canvas(SLEEP_INHALE_ROWS, x0=10, y0=29)
    # Frame 1 & 3: mid-breath — keep head/eyes from f0, lift only the right flank/back (x>=47)
    f1 = f0.copy()
    for x in range(47, 56):
        for y in range(36, 46):
            px = f2.getpixel((x, y))
            f1.putpixel((x, y), px)
    f3 = f1.copy()
    return [f0, f1, f2, f3]


# ---------------------------------------------------------------------------
# 2. WAKING (4 frames: sleepy half-open -> cozy stretch -> rising -> idle-ready)
# ---------------------------------------------------------------------------
WAKING_STRETCH_ROWS = [
    # Frame 1: classic low cat stretch with paws forward, hindquarters high (x=9..56, y=24..55)
    "...............................ssssss...ssssss..",  # 24
    ".............................sssssssss.ssssssss.",  # 25
    "............................ssseeeewwwwwwwweeess",  # 26
    "...........................sseeeeeeHHHHHHHHeeees",  # 27
    "..........................swwHHHHHH########HHwws",  # 28
    "..........................wwHHHHbbbHHHHHHHHbbbww",  # 29
    ".........................swwHHHHggggHHHHHHggggws",  # 30
    ".........................swwwHHHHHHppppppHHHHwws",  # 31
    "..........................sswwwHHHHHppppHHHHwwss",  # 32
    "...........................sswwwwHHHddddHHHwwss.",  # 33
    "................ssss........ssswwwwsssssswwwss..",  # 34
    "..............ssswwss........swwwwHHHHHHHHwws...",  # 35
    ".............sswwwwwss......sswwwHHHHHHHHHHws...",  # 36
    "............sswwwwwwwsssssssswwwwHHHHHHHHHHws...",  # 37
    "...........sswwwwwwwwwwwwwwwwwwwHHHHHHHHHHwws...",  # 38
    "..........sswwwwwwwwwwwwwwwwwwwwwwwwHHHHHwwws...",  # 39
    "..........swwwwwwwwwwwwwwwwwwwwwwwwwwwwwssss....",  # 40
    ".........sswwwwwwwwwwwwwwwwwwwwwwwwwwwwss.......",  # 41
    ".........swwwwwwwwwwwwwwwwwwwwwwwwwwwss.........",  # 42
    "........sswwwwwwwwwwwwwwwwwwwwwwwwwss...........",  # 43
    "........swwwwwwwwswwwwwwwwwwwwwwwss.............",  # 44
    ".......sswwwwwwwsswwwwwwwwwwwwwss...............",  # 45
    ".......swwwwwwwss.swwwwwwwwwwss.................",  # 46
    "......sswwwwwwss...sswwwwwwwss..................",  # 47
    "......swwwwwwss.....sswwwwwss...................",  # 48
    ".....sswwwwwss.......swwwwws....................",  # 49
    ".....swwwwwss........swwwwws....................",  # 50
    "....sswwwwss.........sswwwws....................",  # 51
    "....swwwwss...........swwwws....................",  # 52
    "...sswwwss............sswwwss...................",  # 53
    "...ssssss..............ssssss...................",  # 54
    "...sssss................ssss....................",  # 55
]


def build_waking(idle0: Image.Image) -> list[Image.Image]:
    # Frame 0: waking from curled sleeping pose, eyes half-opening
    f0 = make_canvas(SLEEP_BASE_ROWS, x0=10, y0=30)
    # Half-open sleepy eyes on f0
    draw_grid(
        f0,
        [
            "###HH..............###HH",
            "gg#HH..............gg#HH",
        ],
        x0=19,
        y0=39,
    )
    # Ears perk up slightly
    draw_grid(f0, ["ssssss", "seeees"], x0=16, y0=29)
    draw_grid(f0, ["ssssss", "seeees"], x0=39, y0=29)

    # Frame 1: cozy stretch
    f1 = make_canvas(WAKING_STRETCH_ROWS, x0=9, y0=24)

    # Frame 2: rising up into sitting posture (idle0 lowered 2px, head tilted slightly, sleepy wide eyes)
    f2 = Image.new("RGBA", (N, N), TRANSPARENT)
    # Lower body stays grounded
    lower = idle0.crop((0, 39, N, 56))
    f2.paste(lower, (0, 39), lower)
    # Head rising into place (+1px down)
    head = idle0.crop((0, 14, N, 39))
    f2.paste(head, (0, 15), head)
    # Half-blinking awake eyes (only inside left eye x=19..26 and right eye x=37..44)
    for ex in (19, 37):
        for x in range(ex, ex + 8):
            for y in range(24, 27):
                if f2.getpixel((x, y)) in (DARK_BROWN, WARM_BROWN, GOLD_BROWN, SNOW):
                    f2.putpixel((x, y), SNOW)
        draw_grid(f2, ["########", "##gg##g#"], x0=ex, y0=25)

    # Frame 3: settled upright sitting posture matching idle0 (ready for seamless transition)
    f3 = idle0.copy()
    return [f0, f1, f2, f3]


# ---------------------------------------------------------------------------
# 3. PETTING (4 frames: blissful squinting eyes + rosy blush + gentle nuzzle)
# ---------------------------------------------------------------------------
def apply_happy_squint_and_blush(img: Image.Image, dx: int = 0, dy: int = 0, mouth: bool = False) -> None:
    # Clear open eyes in idle0 (left: x=19..26, y=23..31; right: x=37..44, y=23..31) shifted by (dx, dy)
    for ex in (19 + dx, 37 + dx):
        for x in range(ex, ex + 8):
            for y in range(23 + dy, 32 + dy):
                px = img.getpixel((x, y))
                if px in (DARK_BROWN, WARM_BROWN, GOLD_BROWN, SNOW):
                    img.putpixel((x, y), SNOW)
    # Draw happy ^ ^ curved squinting eyes
    squint = [
        "..####..",
        ".##..##.",
        "##....##",
    ]
    draw_grid(img, squint, x0=19 + dx, y0=26 + dy)
    draw_grid(img, squint, x0=37 + dx, y0=26 + dy)
    # Rosy cheeks
    draw_grid(img, ["epp"], x0=17 + dx, y0=31 + dy)
    draw_grid(img, ["ppe"], x0=44 + dx, y0=31 + dy)
    if mouth:
        draw_grid(img, ["d.d", ".d."], x0=31 + dx, y0=36 + dy)


def make_sitting_head_shift(idle0: Image.Image, dx: int = 0, dy: int = 0, tail_dx: int = 0) -> Image.Image:
    """Create a sitting pose frame based on idle0 with subtle head & tail motion."""
    img = Image.new("RGBA", (N, N), TRANSPARENT)
    # Torso & paws (grounded at y=55)
    torso = idle0.crop((14, 38, 50, 56))
    img.paste(torso, (14, 38), torso)
    # Tail (right side x=49..58, y=41..53)
    tail = idle0.crop((49, 41, 59, 54))
    img.paste(tail, (49 + tail_dx, 41), tail)
    # Head (x=8..57, y=13..39)
    head = idle0.crop((8, 13, 57, 39))
    img.paste(head, (8 + dx, 13 + dy), head)
    return img


def build_petting(idle0: Image.Image) -> list[Image.Image]:
    frames = []
    # Smooth nuzzle loop: left lean -> center lift -> right lean -> center settle
    configs = [
        (-1, 0, 0, False),
        (0, -1, 1, True),
        (1, 0, 1, True),
        (0, 0, 0, False),
    ]
    for dx, dy, tail_dx, mouth in configs:
        f = make_sitting_head_shift(idle0, dx=dx, dy=dy, tail_dx=tail_dx)
        apply_happy_squint_and_blush(f, dx=dx, dy=dy, mouth=mouth)
        frames.append(f)
    return frames


# ---------------------------------------------------------------------------
# 4. HAPPY (4 frames: delighted snack-eating / joyful bounce + tail wag)
# ---------------------------------------------------------------------------
def build_happy(idle0: Image.Image) -> list[Image.Image]:
    # Frame 0: delighted eyes + cute pink tongue lick (mouth open happily)
    f0 = idle0.copy()
    apply_happy_squint_and_blush(f0, mouth=True)
    # Little pink tongue licking cheek/nose
    draw_grid(f0, ["ppp", "pdp"], x0=30, y0=36)

    # Frame 1: joyful upward bounce (whole body up 2px, paws tucked slightly, tail perked)
    f1 = Image.new("RGBA", (N, N), TRANSPARENT)
    body = idle0.crop((8, 13, 59, 55))
    f1.paste(body, (8, 11), body)
    apply_happy_squint_and_blush(f1, dx=0, dy=-2, mouth=True)
    # Happy raised paws
    draw_grid(f1, ["sHHHHs", "ssssss"], x0=20, y0=48)
    draw_grid(f1, ["sHHHHs", "ssssss"], x0=38, y0=48)

    # Frame 2: bouncy landing settle (grounded y=55, bright sparkly eyes + rosy blush + wag tail)
    f2 = make_sitting_head_shift(idle0, dx=0, dy=1, tail_dx=1)
    # Extra eye sparkle highlights
    f2.putpixel((21, 26), SNOW)
    f2.putpixel((39, 26), SNOW)
    draw_grid(f2, ["epp"], x0=17, y0=32)
    draw_grid(f2, ["ppe"], x0=44, y0=32)
    draw_grid(f2, ["ppp", ".d."], x0=30, y0=37)

    # Frame 3: happy squint settle back toward f0
    f3 = make_sitting_head_shift(idle0, dx=0, dy=0, tail_dx=0)
    apply_happy_squint_and_blush(f3, mouth=True)
    return [f0, f1, f2, f3]


# ---------------------------------------------------------------------------
# 5. GRUMPY (4 frames: lowered folded ears, furrowed brows, pout, tail flick)
# ---------------------------------------------------------------------------
def apply_grumpy_face(img: Image.Image, head_dx: int = 0) -> None:
    # Lower the top folded ears by 1px to read as flattened/annoyed without breaking folded silhouette
    for ex in (14, 41):
        ear_crop = img.crop((ex + head_dx, 14, ex + head_dx + 11, 21))
        # Clear original ear top rows
        for x in range(ex + head_dx, ex + head_dx + 11):
            for y in range(14, 16):
                img.putpixel((x, y), TRANSPARENT)
        img.paste(ear_crop, (ex + head_dx, 15), ear_crop)

    # Furrowed brow + narrowed eyes (still warm amber-brown irises, not aggressive)
    left_brow = [
        "HH######",
        "HHH#####",
        "HHHHHHHH",
    ]
    right_brow = [
        "######HH",
        "#####HHH",
        "HHHHHHHH",
    ]
    # Clear upper 2 rows of eyes and add angled furrowed brow
    for x in range(19 + head_dx, 27 + head_dx):
        for y in range(23, 26):
            img.putpixel((x, y), SNOW)
    for x in range(37 + head_dx, 45 + head_dx):
        for y in range(23, 26):
            img.putpixel((x, y), SNOW)
    draw_grid(img, ["###.....", "..#####.", "...#####"], x0=19 + head_dx, y0=24)
    draw_grid(img, [".....###", ".#####..", "#####..."], x0=37 + head_dx, y0=24)
    # Small grumpy pout under nose
    draw_grid(img, [".dd.", "d..d"], x0=30 + head_dx, y0=36)


def build_grumpy(idle0: Image.Image) -> list[Image.Image]:
    frames = []
    # Flick tail & slight head turn away / huff
    # Frame 0: annoyed glare, tail poised
    f0 = make_sitting_head_shift(idle0, dx=0, dy=0, tail_dx=0)
    apply_grumpy_face(f0, head_dx=0)
    frames.append(f0)

    # Frame 1: head turns slightly away (-1), tail flicks up-right, tiny huff puff
    f1 = make_sitting_head_shift(idle0, dx=-1, dy=0, tail_dx=2)
    apply_grumpy_face(f1, head_dx=-1)
    # Raise tail tip 2px for crisp tail flick
    tail = idle0.crop((50, 41, 59, 53))
    for x in range(50, 61):
        for y in range(41, 54):
            f1.putpixel((x, y), TRANSPARENT)
    f1.paste(tail, (51, 39), tail)
    # Subtle huff puff on left cheek
    draw_grid(f1, [".s.", "sHs", ".s."], x0=8, y0=31)
    frames.append(f1)

    # Frame 2: head snaps right (+1), tail whips back down
    f2 = make_sitting_head_shift(idle0, dx=1, dy=0, tail_dx=-1)
    apply_grumpy_face(f2, head_dx=1)
    draw_grid(f2, ["s.", "Hs"], x0=7, y0=30)
    frames.append(f2)

    # Frame 3: glare settles back toward center
    f3 = make_sitting_head_shift(idle0, dx=0, dy=0, tail_dx=1)
    apply_grumpy_face(f3, head_dx=0)
    frames.append(f3)

    return frames


# ---------------------------------------------------------------------------
# 6. PIXEL-ART BUBBLES (16x16 logical -> 32x32 PNG, rendered 24x24 CSS)
# ---------------------------------------------------------------------------
BUBBLE_ZZZ_ROWS = [
    "................",
    "........#######.",
    ".......#HHHHHHH#",
    ".......####HHH##",
    "..........#HH#..",
    ".........#HH#...",
    "........#HH####.",
    ".......#HHHHHHH#",
    "...#####.######.",
    "..#HHHHH#.......",
    "..###HH#...####.",
    "...#HH#...#HHHH#",
    "..#HHHH#..###H#.",
    "..#####....#H#..",
    "..........#HHH#.",
    "..........#####.",
]

BUBBLE_HEART_ROWS = [
    "................",
    "..####....####..",
    ".#pppp#..#pppp#.",
    "#pHHppp##pppppp#",
    "#pHpppppppppppp#",
    "#ppppppppppppdp#",
    "#ppppppppppppdp#",
    ".#ppppppppppdd#.",
    ".#ppppppppppdd#.",
    "..#ppppppppdd#..",
    "...#ppppppdd#...",
    "....#ppppdd#....",
    ".....#ppdd#.....",
    "......#dd#......",
    ".......##.......",
    "................",
]

BUBBLE_SNACK_ROWS = [
    "................",
    "................",
    "....#####.......",
    "..##ggggg##...##",
    ".#ggHHHHggg#.#g#",
    "#gg#gggggggg#gg#",
    "#g#H#gggggggggg#",
    "#ggpggggdgggggg#",
    "#ggggggggdggggg#",
    ".#gggggggggg#gg#",
    "..##ggggggg#.#g#",
    "....#######...##",
    "................",
    "................",
    "................",
    "................",
]


def save_bubble(rows: list[str], filename: str) -> None:
    img = make_canvas(rows, size=(BUBBLE_N, BUBBLE_N))
    img.resize((BUBBLE_N * 2, BUBBLE_N * 2), Image.NEAREST).save(OUT_DIR / filename)


def verify_outputs() -> None:
    expected_sheets = [
        ("sleeping.png", (512, 128)),
        ("waking.png", (512, 128)),
        ("petting.png", (512, 128)),
        ("happy.png", (512, 128)),
        ("grumpy.png", (512, 128)),
    ]
    expected_bubbles = [
        ("bubble-zzz.png", (32, 32)),
        ("bubble-heart.png", (32, 32)),
        ("bubble-snack.png", (32, 32)),
    ]

    for name, expected_size in expected_sheets + expected_bubbles:
        p = OUT_DIR / name
        assert p.exists(), f"Missing generated asset: {p}"
        im = Image.open(p)
        assert im.mode == "RGBA", f"{p} must be RGBA, got {im.mode}"
        assert im.size == expected_size, f"{p} expected {expected_size}, got {im.size}"
        # Verify transparent corners/background and non-empty pixels
        alpha = im.getchannel("A")
        bbox = alpha.getbbox()
        assert bbox is not None, f"{p} has no non-transparent pixels"
        assert im.getpixel((0, 0))[3] == 0, f"{p} top-left pixel is not transparent"
        print(f"OK {p}: mode={im.mode} size={im.size} bbox={bbox}")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    idle0 = load_idle_frame0()

    save_sheet(build_sleeping(), OUT_DIR / "sleeping.png")
    save_sheet(build_waking(idle0), OUT_DIR / "waking.png")
    save_sheet(build_petting(idle0), OUT_DIR / "petting.png")
    save_sheet(build_happy(idle0), OUT_DIR / "happy.png")
    save_sheet(build_grumpy(idle0), OUT_DIR / "grumpy.png")

    save_bubble(BUBBLE_ZZZ_ROWS, "bubble-zzz.png")
    save_bubble(BUBBLE_HEART_ROWS, "bubble-heart.png")
    save_bubble(BUBBLE_SNACK_ROWS, "bubble-snack.png")

    verify_outputs()


if __name__ == "__main__":
    main()
