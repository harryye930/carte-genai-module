"""Draws the pictures used on the slides: two students in a hand-drawn style, and a timeline strip.

Run:  python3 module/part1-lecture/slides/art/make_art.py
It also copies the drawings the practice tool uses into webapp/public/art.
Needs Pillow (pip install pillow). The PNG files it writes are kept next to this script. Run it again
only to change a drawing; then, to use the new drawing on a slide, replace the picture in lecture.pptx.

Student A is orange with spiky hair. Student B is teal with a bun. "You", the student in the
opening who has not yet become either, is slate grey with a side fringe and no letter. The agent
is a violet robot. The manager, only in the opening and the close, wears a navy jacket, a red tie
and glasses. They differ in shape as well as colour, so the slides still read in greyscale.
The round yellow signs mark the yellow box on every slide where students have to do something.
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
S = 4  # draw at 4x, save at 2x

INK = (38, 38, 38, 255)
WHITE = (255, 255, 255, 255)
GREY = (150, 156, 163, 255)
PEOPLE = {
    "A": {"main": (232, 116, 59, 255), "tint": (255, 228, 209, 255)},
    "B": {"main": (15, 139, 141, 255), "tint": (209, 240, 236, 255)},
    "you": {"main": (84, 96, 116, 255), "tint": (226, 231, 238, 255)},
}
VIOLET = (124, 92, 220, 255)
LAVENDER = (232, 225, 255, 255)
GREEN = (46, 160, 67, 255)
RED = (207, 54, 54, 255)
BLUE = (64, 148, 222, 255)
YELLOW = (255, 214, 79, 255)


def font(size):
    for path in ("/System/Library/Fonts/MarkerFelt.ttc", "/System/Library/Fonts/Supplemental/ChalkboardSE.ttc", "/Library/Fonts/Arial.ttf"):
        try:
            return ImageFont.truetype(path, int(size * S))
        except OSError:
            continue
    return ImageFont.load_default()


class Sketch:
    """A canvas where every line wobbles a little, as if drawn by hand with a marker."""

    def __init__(self, width, height, seed):
        self.w, self.h = width, height
        self.im = Image.new("RGBA", (width * S, height * S), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
        self.rnd = random.Random(seed)

    def _wobble(self, pts, amp):
        dense = []
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 3))
            dense += [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n)]
        dense.append(pts[-1])
        f1, f2 = self.rnd.uniform(0.025, 0.04), self.rnd.uniform(0.08, 0.12)
        p1, p2 = self.rnd.uniform(0, 6.28), self.rnd.uniform(0, 6.28)
        out, dist = [], 0.0
        for i, (x, y) in enumerate(dense):
            ax, ay = dense[max(0, i - 1)]
            bx, by = dense[min(len(dense) - 1, i + 1)]
            if i:
                dist += math.hypot(x - dense[i - 1][0], y - dense[i - 1][1])
            length = math.hypot(bx - ax, by - ay) or 1.0
            nx, ny = -(by - ay) / length, (bx - ax) / length
            off = amp * (0.7 * math.sin(f1 * dist + p1) + 0.3 * math.sin(f2 * dist + p2))
            out.append((x + nx * off, y + ny * off))
        return out

    def stroke(self, pts, color=INK, width=8, amp=2.2):
        for x, y in self._wobble(pts, amp):
            r = width / 2 * self.rnd.uniform(0.92, 1.08)
            self.d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=color)

    def fill(self, pts, color, amp=3.0):
        self.d.polygon([(x * S, y * S) for x, y in self._wobble(pts + [pts[0]], amp)], fill=color)

    @staticmethod
    def ring(cx, cy, rx, ry, start=0.0, end=360.0, steps=48):
        return [(cx + rx * math.cos(math.radians(start + (end - start) * i / steps)), cy + ry * math.sin(math.radians(start + (end - start) * i / steps))) for i in range(steps + 1)]

    def circle(self, cx, cy, r, color=INK, width=8, fill=None):
        if fill:
            self.fill(self.ring(cx, cy, r, r)[:-1], fill, amp=1.5)
        self.stroke(self.ring(cx, cy, r, r, -100, 275), color, width, amp=1.8)  # overshoots, like a pen

    def dot(self, cx, cy, r, color=INK):
        self.d.ellipse([(cx - r) * S, (cy - r) * S, (cx + r) * S, (cy + r) * S], fill=color)

    def text(self, xy, content, size, color=INK, anchor="mm"):
        self.d.text((xy[0] * S, xy[1] * S), content, font=font(size), fill=color, anchor=anchor)

    def save(self, name):
        out = self.im.resize((self.w * 2, self.h * 2), Image.LANCZOS)
        out.save(HERE / name)
        print("wrote", name, out.size)


# ---------- the two students ----------

def student(who, mood="calm", pose="down", props=(), seed=1):
    """A figure on a 420 x 600 canvas. who: A, B or you. mood: calm, happy, worried, shocked, proud, bored. pose: down, cheer, scratch, point."""
    c = PEOPLE[who]
    k = Sketch(420, 600, seed)
    k.fill(Sketch.ring(210, 330, 185, 245, steps=40)[:-1], c["tint"], amp=7)  # a patch of marker behind the figure

    # legs and feet
    k.stroke([(182, 380), (170, 540)], INK, 9)
    k.stroke([(238, 380), (252, 540)], INK, 9)
    k.stroke([(170, 540), (140, 546)], INK, 9)
    k.stroke([(252, 540), (284, 546)], INK, 9)

    # arms, behind the shirt
    arms = {
        "down": ([(152, 205), (112, 300), (120, 345)], [(268, 205), (308, 300), (300, 345)]),
        "cheer": ([(152, 205), (96, 130), (84, 78)], [(268, 205), (324, 130), (336, 78)]),
        "scratch": ([(152, 205), (112, 300), (120, 345)], [(268, 205), (322, 150), (278, 76)]),
        "point": ([(152, 205), (112, 300), (120, 345)], [(268, 205), (340, 215), (392, 190)]),
    }[pose]
    for arm in arms:
        k.stroke(arm, INK, 9)

    # shirt, with the student's letter
    shirt = [(150, 182), (270, 182), (286, 380), (134, 380)]
    k.fill(shirt, c["main"], amp=3)
    k.stroke(shirt + [shirt[0]], INK, 8)
    if who != "you":
        k.text((210, 286), who, 104, WHITE)

    # head and hair
    k.circle(210, 105, 62, INK, 9, fill=WHITE)
    if who == "A":
        for x0, x1, top in ((168, 160, 22), (192, 190, 10), (218, 222, 8), (244, 254, 20)):
            k.stroke([(x0, 52), (x1, top)], INK, 8, amp=1)
    elif who == "B":
        k.circle(262, 44, 22, INK, 8, fill=c["main"])
    else:
        k.stroke(Sketch.ring(196, 78, 54, 34, 200, 330, 14), INK, 8, amp=1)

    # face
    eye_y = 98
    if mood == "shocked":
        k.circle(188, eye_y, 9, INK, 5, fill=WHITE)
        k.circle(232, eye_y, 9, INK, 5, fill=WHITE)
        k.circle(210, 136, 11, INK, 6)
    elif mood == "bored":
        k.stroke([(178, eye_y), (198, eye_y)], INK, 6, amp=0.6)
        k.stroke([(222, eye_y), (242, eye_y)], INK, 6, amp=0.6)
        k.stroke([(192, 134), (228, 134)], INK, 7, amp=0.8)
    else:
        k.dot(188, eye_y, 6.5)
        k.dot(232, eye_y, 6.5)
    if mood in ("happy", "proud"):
        k.stroke(Sketch.ring(210, 118, 30, 24, 20, 160, 16), INK, 7, amp=1)
    elif mood == "calm":
        k.stroke(Sketch.ring(210, 122, 20, 12, 25, 155, 12), INK, 7, amp=1)
    elif mood == "worried":
        k.stroke(Sketch.ring(210, 146, 22, 14, 205, 335, 12), INK, 7, amp=1)
        k.stroke([(172, 80), (198, 72)], INK, 6, amp=0.8)
        k.stroke([(222, 72), (248, 80)], INK, 6, amp=0.8)
    if mood == "shocked":
        k.stroke([(174, 72), (200, 70)], INK, 6, amp=0.8)
        k.stroke([(220, 70), (246, 72)], INK, 6, amp=0.8)

    # props
    for prop in props:
        if prop == "sweat":
            for x, y in ((296, 66), (316, 104), (120, 76)):
                k.fill([(x, y - 16), (x + 9, y + 4), (x, y + 12), (x - 9, y + 4)], BLUE, amp=1)
        elif prop == "questions":
            k.text((92, 96), "?", 84, c["main"])
            k.text((340, 64), "?", 64, GREY)
        elif prop == "check":
            k.stroke([(318, 96), (340, 124), (392, 52)], GREEN, 15, amp=1.5)
        elif prop == "cross":
            k.stroke([(322, 50), (386, 118)], RED, 15, amp=1.5)
            k.stroke([(386, 50), (322, 118)], RED, 15, amp=1.5)
        elif prop == "sparks":
            for (x0, y0), (x1, y1) in (((50, 150), (26, 136)), ((56, 108), (40, 80)), ((368, 150), (392, 136)), ((362, 108), (378, 80))):
                k.stroke([(x0, y0), (x1, y1)], YELLOW, 10, amp=0.8)
        elif prop == "dots":
            for i in range(3):
                k.dot(330 + i * 26, 70, 8, GREY)
        elif prop == "speech":
            for y, x1 in ((52, 398), (78, 384), (104, 396)):
                k.stroke([(322, y), (x1, y)], c["main"], 9, amp=1.2)
        elif prop == "laptop":
            lid = [(286, 286), (396, 280), (400, 356), (290, 362)]
            k.fill(lid, (60, 66, 80, 255), amp=1.5)
            k.stroke(lid + [lid[0]], INK, 6, amp=1.2)
            k.fill([(298, 296), (386, 291), (389, 346), (301, 351)], (190, 225, 255, 255), amp=1)
            k.stroke([(276, 368), (410, 360)], INK, 9, amp=1.2)
        elif prop == "note":
            sheet = [(292, 300), (392, 292), (398, 396), (298, 404)]
            k.fill(sheet, WHITE, amp=1.5)
            k.stroke(sheet + [sheet[0]], INK, 6, amp=1.2)
            for y in (326, 350, 374):
                k.stroke([(310, y), (380, y - 6)], GREY, 5, amp=1)
    return k


# ---------- the agent ----------

def robot(mood="calm", pose="down", props=(), seed=3):
    """The coding agent, on a 420 x 600 canvas. mood: calm, happy. pose: down, give, shrug, cheer, ask."""
    k = Sketch(420, 600, seed)
    k.fill(Sketch.ring(210, 330, 185, 245, steps=40)[:-1], LAVENDER, amp=7)

    # legs and feet
    for x in (180, 240):
        k.stroke([(x, 380), (x, 505)], INK, 9)
        k.fill(Sketch.ring(x, 522, 30, 16, steps=20)[:-1], INK, amp=1)

    # arms and hands, behind the body
    arms = {
        "down": ([(140, 232), (100, 300), (104, 352)], [(280, 232), (320, 300), (316, 352)]),
        "give": ([(140, 232), (100, 300), (104, 352)], [(280, 232), (330, 262), (352, 300)]),
        "shrug": ([(140, 240), (84, 262), (56, 214)], [(280, 240), (336, 262), (364, 214)]),
        "cheer": ([(140, 232), (88, 160), (74, 104)], [(280, 232), (332, 160), (346, 104)]),
        "ask": ([(140, 232), (100, 300), (104, 352)], [(280, 232), (334, 190), (330, 132)]),
    }[pose]
    for arm in arms:
        k.stroke(arm, INK, 9)
        k.circle(arm[-1][0], arm[-1][1], 13, INK, 7, fill=WHITE)

    # body, with a screen and three lights
    body = [(140, 204), (280, 204), (284, 380), (136, 380)]
    k.fill(body, VIOLET, amp=3)
    k.stroke(body + [body[0]], INK, 8)
    screen = [(172, 232), (248, 232), (248, 286), (172, 286)]
    k.fill(screen, WHITE, amp=1.5)
    k.stroke(screen + [screen[0]], INK, 6, amp=1)
    k.stroke([(184, 250), (236, 250)], VIOLET, 5, amp=1)
    k.stroke([(184, 268), (220, 268)], VIOLET, 5, amp=1)
    for x, color in ((178, YELLOW), (210, GREEN), (242, RED)):
        k.dot(x, 330, 10, color)

    # neck, head, ears, antenna
    k.stroke([(210, 182), (210, 204)], INK, 9)
    head = [(132, 62), (288, 62), (292, 182), (128, 182)]
    k.fill(head, WHITE, amp=3)
    k.stroke(head + [head[0]], INK, 9)
    for x in (118, 302):
        k.stroke([(x, 104), (x, 142)], INK, 12, amp=0.8)
    k.stroke([(210, 62), (210, 30)], INK, 8, amp=0.8)
    k.dot(210, 22, 13, YELLOW)
    k.circle(210, 22, 13, INK, 6)

    # face
    for x in (176, 244):
        k.dot(x, 110, 15, VIOLET)
        k.dot(x + 4, 105, 5, WHITE)
    if mood == "happy":
        k.stroke(Sketch.ring(210, 138, 30, 20, 20, 160, 14), INK, 7, amp=1)
    else:
        k.stroke([(188, 152), (232, 152)], INK, 7, amp=0.8)

    for prop in props:
        if prop == "code":
            sheet = [(330, 250), (412, 244), (416, 352), (334, 358)]
            k.fill(sheet, WHITE, amp=1.5)
            k.stroke(sheet + [sheet[0]], INK, 6, amp=1.2)
            for y, x0, x1 in ((270, 344, 400), (290, 356, 396), (310, 356, 388), (330, 344, 402)):
                k.stroke([(x0, y), (x1, y - 4)], GREY, 5, amp=0.8)
        elif prop == "stack":
            for dx, dy in ((18, -22), (9, -11), (0, 0)):
                sheet = [(316 + dx, 262 + dy), (392 + dx, 256 + dy), (396 + dx, 352 + dy), (320 + dx, 358 + dy)]
                k.fill(sheet, WHITE, amp=1.2)
                k.stroke(sheet + [sheet[0]], INK, 6, amp=1)
            k.stroke([(332, 310), (350, 330), (384, 284)], GREEN, 11, amp=1.2)
        elif prop == "check":
            k.stroke([(322, 96), (344, 124), (396, 52)], GREEN, 15, amp=1.5)
        elif prop == "question":
            bubble = Sketch.ring(352, 70, 54, 46, steps=28)[:-1]
            k.fill(bubble, YELLOW, amp=3)
            k.stroke(bubble + [bubble[0]], INK, 7, amp=2)
            k.fill([(318, 100), (300, 140), (338, 112)], YELLOW, amp=1)
            k.text((352, 70), "?", 76, INK)
        elif prop == "speed":
            for y, x0 in ((250, 36), (290, 20), (330, 40)):
                k.stroke([(x0, y), (x0 + 60, y)], VIOLET, 8, amp=1)
    return k


# ---------- the manager, who asks the question in the opening and the close ----------

NAVY = (36, 62, 138, 255)
NAVY_TINT = (222, 229, 247, 255)
HAIR = (66, 66, 74, 255)


def manager(mood="calm", pose="mug", seed=81):
    """The manager, on a 420 x 600 canvas: a navy jacket, a red tie, glasses and a mug. pose: mug, ask (one hand open)."""
    k = Sketch(420, 600, seed)
    k.fill(Sketch.ring(210, 330, 185, 245, steps=40)[:-1], NAVY_TINT, amp=7)

    # legs and shoes
    k.stroke([(182, 384), (176, 540)], INK, 9)
    k.stroke([(238, 384), (246, 540)], INK, 9)
    k.fill(Sketch.ring(166, 546, 26, 12, steps=20)[:-1], INK, amp=1)
    k.fill(Sketch.ring(256, 546, 26, 12, steps=20)[:-1], INK, amp=1)

    # arms, behind the jacket
    right = {"mug": [(272, 205), (322, 288), (340, 250)], "ask": [(272, 205), (332, 160), (352, 104)]}[pose]
    for arm in ([(148, 205), (110, 300), (118, 348)], right):
        k.stroke(arm, INK, 9)

    # jacket, open over a white shirt, with a red tie
    jacket = [(146, 182), (274, 182), (290, 386), (130, 386)]
    k.fill(jacket, NAVY, amp=3)
    k.stroke(jacket + [jacket[0]], INK, 8)
    k.fill([(184, 184), (236, 184), (210, 272)], WHITE, amp=1)
    k.fill([(203, 192), (217, 192), (222, 254), (210, 272), (198, 254)], RED, amp=0.8)
    k.stroke([(184, 184), (206, 276)], INK, 6, amp=0.8)
    k.stroke([(236, 184), (214, 276)], INK, 6, amp=0.8)
    for y in (308, 344):
        k.dot(210, y, 6, WHITE)

    # head, short hair, glasses
    k.circle(210, 105, 62, INK, 9, fill=WHITE)
    k.fill(Sketch.ring(210, 102, 64, 60, 198, 342, 20), HAIR, amp=1.5)
    for x in (188, 232):
        k.circle(x, 102, 17, INK, 5)
        k.dot(x, 102, 5.5)
    k.stroke([(205, 100), (215, 100)], INK, 5, amp=0.4)
    k.stroke([(171, 98), (152, 92)], INK, 5, amp=0.4)
    k.stroke([(249, 98), (268, 92)], INK, 5, amp=0.4)
    if mood == "happy":
        k.stroke(Sketch.ring(210, 124, 26, 18, 20, 160, 14), INK, 7, amp=1)
    else:
        k.stroke(Sketch.ring(210, 128, 18, 10, 25, 155, 12), INK, 7, amp=1)

    if pose == "mug":
        mug = [(318, 196), (366, 196), (362, 254), (322, 254)]
        k.fill(mug, WHITE, amp=1)
        k.stroke(mug + [mug[0]], INK, 7, amp=1)
        k.stroke(Sketch.ring(366, 222, 16, 16, -80, 90, 12), INK, 7, amp=0.8)
        k.stroke([(332, 216), (352, 216)], NAVY, 7, amp=0.6)
        for x in (332, 352):
            k.stroke([(x, 182), (x - 6, 166), (x + 2, 150)], GREY, 5, amp=1)
    return k


def bubble(width, height, seed=91):
    """A speech bubble on a canvas of width x height units (100 units = 1 inch on the slide). The tail points down to the left."""
    k = Sketch(width, height, seed)
    x0, y0, x1, y1, r = 70, 12, width - 10, height - 58, 70
    tail = [(int(width * 0.23), y1), (8, height - 8), (int(width * 0.1), y1)]
    path = Sketch.ring(x0 + r, y0 + r, r, r, 180, 270, 10)
    path += Sketch.ring(x1 - r, y0 + r, r, r, 270, 360, 10)
    path += Sketch.ring(x1 - r, y1 - r, r, r, 0, 90, 10)
    path += tail
    path += Sketch.ring(x0 + r, y1 - r, r, r, 90, 180, 10)
    k.fill(path, WHITE, amp=2)
    k.stroke(path + [path[0]], INK, 7, amp=2.5)
    return k


# ---------- the signs on the yellow activity boxes ----------

def sign(kind, seed=95):
    """A 300 x 300 round yellow sign. laptop: do this in the practice tool. paper: write it down and talk.
    think: think about it, without writing anything (used in the practice tool)."""
    k = Sketch(300, 300, seed)
    k.circle(150, 150, 128, INK, 9, fill=YELLOW)
    if kind == "laptop":
        lid = [(82, 84), (218, 80), (220, 176), (84, 180)]
        k.fill(lid, (60, 66, 80, 255), amp=1.5)
        k.stroke(lid + [lid[0]], INK, 7, amp=1)
        k.fill([(96, 96), (206, 93), (207, 164), (98, 167)], (190, 225, 255, 255), amp=1)
        for y, x1 in ((114, 180), (132, 160), (150, 186)):
            k.stroke([(110, y), (x1, y - 2)], (15, 110, 110, 255), 6, amp=0.6)
        base = [(64, 188), (236, 184), (252, 214), (50, 218)]
        k.fill(base, (60, 66, 80, 255), amp=1)
        k.stroke(base + [base[0]], INK, 7, amp=1)
    elif kind == "think":
        # a thought cloud with a question mark, trailing down to the left
        puffs = ((120, 112), (168, 92), (212, 120), (204, 168), (156, 186), (106, 160))
        body = Sketch.ring(160, 138, 70, 52, steps=30)[:-1]
        for cx, cy in puffs:
            k.fill(Sketch.ring(cx, cy, 38, 32, steps=20)[:-1], WHITE, amp=1)
        k.fill(body, WHITE, amp=1)
        for cx, cy in puffs:  # outline every puff, then paint over the insides so only the outer edge shows
            k.stroke(Sketch.ring(cx, cy, 38, 32, steps=20), INK, 6, amp=0.8)
        for cx, cy in puffs:
            k.fill(Sketch.ring(cx, cy, 33, 27, steps=20)[:-1], WHITE, amp=0.5)
        k.fill(body, WHITE, amp=0.5)
        k.circle(92, 214, 15, INK, 6, fill=WHITE)
        k.circle(68, 240, 9, INK, 5, fill=WHITE)
        k.text((160, 140), "?", 96, (15, 110, 110, 255))
    else:
        page = [(70, 74), (186, 66), (194, 226), (78, 234)]
        k.fill(page, WHITE, amp=1.5)
        k.stroke(page + [page[0]], INK, 7, amp=1)
        for y, x1 in ((104, 166), (134, 172), (164, 150)):
            k.stroke([(92, y), (x1, y - 4)], GREY, 6, amp=0.8)
        # a pencil, writing on the page
        body = [(246, 82), (268, 104), (174, 198), (152, 176)]
        k.fill(body, (255, 255, 255, 255), amp=0.8)
        k.stroke(body + [body[0]], INK, 6, amp=0.6)
        k.fill([(246, 82), (268, 104), (282, 90), (260, 68)], (240, 150, 160, 255), amp=0.6)
        k.stroke([(246, 82), (260, 68), (282, 90), (268, 104)], INK, 6, amp=0.6)
        k.fill([(152, 176), (174, 198), (140, 212)], (240, 210, 160, 255), amp=0.5)
        k.stroke([(152, 176), (140, 212), (174, 198)], INK, 6, amp=0.5)
        k.dot(144, 206, 5)
    return k


# ---------- one picture for each habit ----------

# The two assignments, as the practice tool and the slides colour them: blue for the current one, green for the next.
WORK = {
    "current": {"main": (43, 93, 155, 255), "tint": (220, 232, 247, 255)},
    "next": {"main": (61, 122, 31, 255), "tint": (223, 240, 211, 255)},
}


def sheet(which, seed=61):
    """A 300 x 300 assignment sheet: a page with a folded corner on a patch of the assignment's colour,
    its lines written in that colour. It marks which assignment a slide or a screen is about."""
    c = WORK[which]
    k = Sketch(300, 300, seed + (0 if which == "current" else 7))
    k.fill(Sketch.ring(150, 152, 122, 120, steps=36)[:-1], c["tint"], amp=5)  # a patch of marker behind it
    page = [(84, 50), (184, 44), (224, 84), (230, 252), (90, 258)]
    k.fill(page, WHITE, amp=1.2)
    k.stroke(page + [page[0]], INK, 7, amp=0.8)
    fold = [(184, 44), (188, 88), (224, 84)]
    k.fill(fold, c["tint"], amp=0.5)
    k.stroke(fold + [fold[0]], INK, 6, amp=0.5)
    k.stroke([(106, 104), (168, 100)], c["main"], 11, amp=0.8)  # its title
    for y, x1 in ((144, 204), (174, 196), (204, 208), (232, 168)):
        k.stroke([(106, y), (x1, y - 3)], c["main"], 6, amp=0.8)
    return k


def icon(name, seed=5):
    """A 420 x 420 picture: ask (a speech bubble with a question), review (a magnifying glass on code), own (a signed page)."""
    k = Sketch(420, 420, seed)
    if name == "ask":
        bubble = Sketch.ring(210, 180, 170, 130, steps=44)[:-1]
        k.fill(bubble, YELLOW, amp=6)
        k.stroke(bubble + [bubble[0]], INK, 10, amp=3)
        tail = [(120, 280), (84, 380), (190, 304)]
        k.fill(tail, YELLOW, amp=1)
        k.stroke([(124, 284), (84, 380), (186, 306)], INK, 10, amp=1.5)
        k.text((210, 176), "?", 210, (15, 110, 110, 255))
    elif name == "review":
        page = [(60, 40), (300, 30), (310, 380), (70, 390)]
        k.fill(page, WHITE, amp=2)
        k.stroke(page + [page[0]], INK, 8, amp=2)
        for i, (x0, x1) in enumerate(((90, 250), (114, 270), (114, 230), (90, 262), (114, 240), (114, 276), (90, 210))):
            k.stroke([(x0, 84 + i * 42), (x1, 80 + i * 42)], RED if i == 5 else GREY, 8, amp=1)
        k.fill(Sketch.ring(262, 262, 84, 84, steps=36)[:-1], (209, 240, 236, 200), amp=2)
        k.circle(262, 262, 84, INK, 12)
        k.stroke([(322, 322), (392, 394)], INK, 20, amp=1.5)
        k.stroke([(214, 276), (300, 270)], RED, 11, amp=1)
    else:
        page = [(70, 40), (330, 30), (340, 380), (80, 390)]
        k.fill(page, WHITE, amp=2)
        k.stroke(page + [page[0]], INK, 8, amp=2)
        for i, x1 in enumerate((290, 260, 300)):
            k.stroke([(104, 96 + i * 52), (x1, 92 + i * 52)], GREY, 8, amp=1)
        sig = [(110 + t * 2.0, 310 + 26 * math.sin(t / 9.0) * (1 - t / 140)) for t in range(0, 100, 2)]
        k.stroke(sig, (15, 110, 110, 255), 9, amp=1.5)
        k.stroke([(100, 346), (300, 338)], INK, 5, amp=1)
        k.stroke([(300, 250), (334, 292), (402, 196)], GREEN, 20, amp=2)
    return k


# ---------- the timeline ----------

STOPS = 5
STOP_X = [100 + i * 252 for i in range(STOPS)]
LINE_A = [136, 139, 142, 144, 146]
LINE_B = [136, 114, 92, 70, 48]


def timeline(reached, seed=7):
    """A 1210 x 206 strip. Both students' lines are drawn as far as stop `reached` (1 to 5); the next stop is a question mark.
    With `reached` 0 it is the bare line, for the opening, before anyone is on it."""
    k = Sketch(1210, 206, seed)
    k.stroke([(40, 180), (1180, 180)], GREY, 5, amp=1.5)  # the time axis
    for x in STOP_X:
        k.stroke([(x, 170), (x, 190)], GREY, 5, amp=0.6)
    if reached == 0:
        return k
    for who, ys in (("A", LINE_A), ("B", LINE_B)):
        color = PEOPLE[who]["main"]
        pts = [(STOP_X[i], ys[i]) for i in range(reached)]
        if reached == 1:  # they start level: draw them side by side so both can be seen
            x = STOP_X[0] + (-20 if who == "A" else 20)
            k.dot(x, ys[0], 15, color)
            k.text((x, ys[0] - 44), who, 44, color)
            continue
        if len(pts) > 1:
            k.stroke(pts, color, 11, amp=2.4)
        for i, (x, y) in enumerate(pts):
            k.dot(x, y, 15 if i == reached - 1 else 10, color)
        x, y = pts[-1]
        k.text((x + 36, y + (14 if who == "A" else -14)), who, 44, color)
    if reached < STOPS:
        k.text((STOP_X[reached], 118), "?", 78, GREY)
    return k


# ---------- the practice tool uses the same drawings ----------

APP_ART = HERE.parents[3] / "webapp" / "public" / "art"
USED_BY_APP = ["you-laptop", "you-asked", "you-note", "you-cheer", "agent", "agent-done", "agent-code", "agent-ask", "agent-stack", "icon-ask", "icon-review", "icon-own", "sign-laptop", "sign-think", "b-note", "sheet-current", "sheet-next"]


def share_with_app():
    """Copies the drawings the practice tool shows into webapp/public/art, so the tool and the slides match."""
    import shutil
    APP_ART.mkdir(parents=True, exist_ok=True)
    for name in USED_BY_APP:
        shutil.copyfile(HERE / (name + ".png"), APP_ART / (name + ".png"))
    print("copied", len(USED_BY_APP), "drawings to", APP_ART)


if __name__ == "__main__":
    scenes = {
        # this week
        "a-week.png": ("A", "happy", "cheer", ("sparks",)),
        "b-week.png": ("B", "calm", "scratch", ()),
        # the midterm, on paper
        "a-midterm.png": ("A", "worried", "scratch", ("sweat", "questions")),
        "b-midterm.png": ("B", "calm", "down", ("check",)),
        # the second-year project
        "a-project.png": ("A", "shocked", "down", ("cross",)),
        "b-project.png": ("B", "happy", "point", ("check",)),
        # the internship interview
        "a-interview.png": ("A", "worried", "down", ("dots",)),
        "b-interview.png": ("B", "proud", "point", ("speech",)),
        # the Own section and the last slide
        "a-note.png": ("A", "calm", "down", ("note",)),
        "b-note.png": ("B", "calm", "down", ("note",)),
        "b-proud.png": ("B", "proud", "cheer", ("sparks",)),
    }
    for i, (name, (who, mood, pose, props)) in enumerate(scenes.items()):
        student(who, mood, pose, props, seed=11 + i).save(name)

    you = {
        "you-bored.png": ("bored", "down", ()),          # the job: nothing left to do
        "you-asked.png": ("worried", "scratch", ("questions",)),  # the manager's question
        "you-laptop.png": ("calm", "down", ("laptop",)),   # back to this term
        "you-note.png": ("calm", "down", ("note",)),       # your own prediction, your own note
        "you-cheer.png": ("happy", "cheer", ("sparks",)),
        "you-answer.png": ("proud", "point", ("speech",)),  # the close: now you have an answer
    }
    for i, (name, (mood, pose, props)) in enumerate(you.items()):
        student("you", mood, pose, props, seed=41 + i).save(name)

    agents = {
        "agent.png": ("calm", "down", ()),
        "agent-done.png": ("happy", "cheer", ("check", "speed")),   # finished in four minutes
        "agent-code.png": ("happy", "give", ("code",)),            # hands you the code
        "agent-stack.png": ("happy", "give", ("stack",)),          # code, tests and summary, all its own
        "agent-shrug.png": ("calm", "shrug", ()),                  # what it cannot do for you
        "agent-ask.png": ("happy", "ask", ("question",)),          # asked to tutor: it asks you a question
    }
    for i, (name, (mood, pose, props)) in enumerate(agents.items()):
        robot(mood, pose, props, seed=61 + i).save(name)

    manager("calm", "mug").save("manager.png")           # asks the question in the opening
    manager("happy", "ask", seed=82).save("manager-ask.png")  # asks it again in the close
    bubble(1000, 330).save("bubble.png")
    for kind in ("laptop", "paper", "think"):
        sign(kind).save(f"sign-{kind}.png")

    for name in ("ask", "review", "own"):
        icon(name).save(f"icon-{name}.png")
    for which in ("current", "next"):
        sheet(which).save(f"sheet-{which}.png")
    for reached in range(0, STOPS + 1):
        timeline(reached).save(f"timeline-{reached}.png")

    share_with_app()
