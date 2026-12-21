"""Offline pixel brushes. All coordinates use the scenery's 640 × 360 grid."""

from math import cos, sin, sqrt
from pathlib import Path
from random import Random

from PIL import Image, ImageColor, ImageDraw

OUT = Path(__file__).resolve().parents[2] / "public/themes/horizon"
rng = Random(27)
r = rng.randint
pick = rng.choice


def color(c):
    return ImageColor.getrgb("#" + c) if isinstance(c, str) else c


def mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(color(a)[:3], color(b)[:3]))


class Art:
    def __init__(self, w=640, h=360):
        self.im = Image.new("RGBA", (w, h))
        self.d = ImageDraw.Draw(self.im)

    def box(self, c, x, y, w=1, h=1):
        if w <= 0 or h <= 0:
            return
        x, y = round(x), round(y)
        self.d.rectangle(
            (x, y, x + max(1, round(w)) - 1, y + max(1, round(h)) - 1), color(c)
        )

    def oval(self, c, x, y, a, b):
        self.d.ellipse((x - a, y - b, x + a, y + b), color(c))

    def path(self, c, *pts, w=1):
        self.d.line(pts, color(c), w)

    def poly(self, c, *pts):
        self.d.polygon(pts, color(c))

    def save(self, name):
        from light import exposure

        # An interrupted render must never truncate a checked-in image.
        target = OUT / (name + ".webp")
        tmp = target.with_suffix(".tmp")
        image = self.im if name.endswith("-sky") else exposure(self.im, name)
        image.save(tmp, format="WEBP", lossless=True, method=6)
        tmp.replace(target)

    def wash(self, c, points):
        layer = Art(*self.im.size)
        layer.poly(c, *points)
        self.im.alpha_composite(layer.im)

    def grad(self, y, h, a, b):
        for i in range(h):
            self.box(mix(a, b, (i // 4) * 4 / h), 0, y + i, self.im.width)

    def sky(self, name, p, stars=False):
        solar = name in ("early-morning", "evening")
        if not solar:
            self.grad(0, 100, p[0], p[1])
            self.grad(100, 116, p[1], p[2])
        if stars:
            for _ in range(720):
                x, y = r(0, 639), r(0, 144)
                self.box(p[3], x, y)
                if r(0, 52) == 0:
                    self.box(p[3], x - 1, y, 3)
                    self.box(p[3], x, y - 1, 1, 3)
                    self.box("fff9dd", x, y)
        # Keep contour variation independent of the scene's scenery seed.
        wind = Random(name)
        banks = [
            (44, 95, 96),
            (146, 79, 54),
            (247, 108, 32),
            (519, 94, 65),
            (602, 77, 99),
            (63, 142, 48),
            (493, 135, 34),
            (249, 145, 60),
            (181, 37, 28),
            (553, 24, 26),
        ]
        if solar:
            banks.extend([(92, 55, 88), (563, 58, 69), (183, 126, 53), (473, 116, 26)])
            for x, y, w in [
                (210, 29, 99),
                (175, 32, 76),
                (409, 12, 89),
                (429, 15, 50),
                (273, 81, 40),
                (445, 150, 74),
            ]:
                x += wind.randint(-18, 18)
                y += wind.randint(-6, 6)
                for j in range(w):
                    thickness = round(
                        (2 + sin(j / 6) + 0.75 * cos(j / 3)) * sin(j * 3.14 / w)
                    )
                    self.box(
                        p[4], x + j, y + round(1.4 * sin(j / 13) - j / 19), 1, thickness
                    )
        for x, y, s in banks:
            x += wind.randint(-9, 9)
            y += wind.randint(-8, 8)
            h = 0.28 if stars else 0.64
            relief = wind.uniform(0.75, 1.35)
            bank = Art()
            masses = [
                (-0.76, 0.09, 0.27),
                (-0.46, 0.22, 0.31),
                (-0.29, 0.53, 0.27),
                (0.04, 0.52, 0.48),
                (0.38, 0.34, 0.36),
                (0.58, 0.21, 0.23),
                (0.78, 0.07, 0.23),
            ]
            masses = [
                (u, v * wind.uniform(0.68, 1.24), w * wind.uniform(0.85, 1.12))
                for u, v, w in masses
            ]
            rim = max(1, round(s * h / 18))
            for shift, tone in [
                (-rim, p[4]),
                (0, mix(p[3], p[4], 0.62)),
                (2 * rim, p[3]),
            ]:
                for u, v, w in masses:
                    bank.oval(
                        tone,
                        x + int(u * s),
                        y - int(v * s * h * relief) + shift,
                        int(w * s),
                        max(2, int(w * s * h * relief)),
                    )
            silhouette = bank.im.getchannel("A")
            for j in range(11):
                u = x + r(-s, s)
                v = y - r(1, max(2, int(s * h * 0.45)))
                bank.oval(mix(p[3], p[4], 0.3), u, v, s // 8, s // 18)
            for j in range(8):
                bank.box(mix(p[3], p[4], 0.28), x + r(-s, s // 2), y - j, r(9, s), 1)
            bank.im.putalpha(silhouette)
            # A shallow condensation level with a single broad swell.
            # Lift the outer shoulders gently; keep the texture inside.
            phase = wind.random() * 6.28
            for u in range(max(0, x - 2 * s), min(640, x + 2 * s)):
                t = (u - x) / s
                base = y + round(1 + 0.015 * s * sin(4 * t + phase) - 0.065 * s * t**4)
                bank.box((0, 0, 0, 0), u, max(0, base), 1, 360)
            self.im.alpha_composite(bank.im)
        from frames import frame, passage

        state = rng.getstate()
        atlas = Art(896, 648)
        atlas.im.alpha_composite(self.im)
        top, bottom = frame(name, p[0])
        atlas.im.alpha_composite(top.im, (0, 360))
        if name == "evening":
            atlas.ground(name, bottom.im.crop((0, 36, 320, 180)))
        else:
            atlas.im.alpha_composite(bottom.im, (320, 360))
        atlas.im.alpha_composite(passage(name).im, (640, 0))
        rng.setstate(state)
        return atlas

    def ground(self, phase, strip):
        """Pack both exposures of the walkable 320 × 144 portrait foreground."""
        from light import exposure

        self.im.paste(exposure(strip, phase, offset=360), (320, 360))

    def ridge(self, y, amp, c, shift=0):
        h = 0
        for x in range(640):
            h = h * 0.93 + r(-2, 2)
            v = (
                y
                + amp * (sin(x / 81 + shift) + 0.31 * cos(x / 27) + 0.17 * sin(x / 11))
                + h
            )
            self.box(c, x, v, 1, 360 - v)

    def bush(self, x, y, s, p):
        self.oval(p[0], x, y, s, s * 0.75)
        for u, v, w in [
            (-0.67, 0.23, 0.4),
            (0.44, 0.2, 0.63),
            (-0.32, -0.14, 0.61),
            (0.74, -0.1, 0.4),
            (0.18, -0.46, 0.5),
        ]:
            a, b = x + round(s * u), y + round(s * v)
            m = max(2, round(s * w))
            self.oval(p[0], a, b, m, m * 0.82)
            self.oval(p[1], a + 1, b - m // 4, m - 1, m * 0.55)
            for j in range(m):
                dx = r(-m, m)
                dy = round(sqrt(m * m - dx * dx) * 0.62)
                col = 2 if j % 4 and v < 0.15 else 1
                self.box(p[col], a + dx - 2, b - dy, 5, 3)
                self.box(p[col], a + dx, b - dy - 2, 3, 3)
                if j % 3 == 0:
                    self.box(p[col + 1], a + dx + 1, b - dy - 2, 3)

    def vine(self, x, y, s, p, flowers):
        for i in range(s):
            u = x + int(sin(i / 4) * 2)
            self.box(p[0], u, y + i, 1, 2)
            if i % 3 == 0:
                self.box(p[r(1, 3)], u + r(-3, 0), y + i, 4, 2)
                if r(0, 2) == 1:
                    self.box(pick(flowers), u + 1, y + i + 1, 2, 2)

    def houses(self, y, x1, x2, p, size=7):
        for row in range(3):
            for x in range(x1, x2, size):
                a = r(size // 2, size + 2)
                b = y + row * size + r(-size, size)
                self.box(p[1], x, b, a * 2, a + 4)
                self.box(p[0], x, b, a // 2, a + 4)
                self.box(p[0], x + a, b - a, a // 4 + 1, a)
                self.poly(
                    p[2],
                    (x - 2, b),
                    (x + a // 2, b - a * 0.7),
                    (x + a * 1.6, b - a * 0.7),
                    (x + 2 * a + 1, b),
                )
                self.path(p[3], (x + a // 2, b - a * 0.7), (x + a * 1.6, b - a * 0.7))
                for j in range(3):
                    self.box(pick([p[0], p[3]]), x + a * j // 2 + 2, b + 2, 2, a // 2)

    def fence(self, x, y, X, Y, h, c, lit, *, bays=11, far=None):
        if far is None:
            far = h * 0.3125
        for j in range(bays + 1):
            u = x + (X - x) * j / bays
            v = y + (Y - y) * j / bays
            a = h + (far - h) * j / bays
            self.box(c, u, v - a, 5, a)
            self.box(lit, u, v - a, 1, a)
        for k in [0.32, 0.86]:
            self.path(c, (x, y - h * k), (X, Y - far * k), w=3)
            self.path(lit, (x, y - h * k - 1), (X, Y - far * k - 1))

    def water(self, y, a, b, glint):
        # A transparent base lets the evening sky drive the water color.
        if a is not None:
            self.grad(y, 360 - y, a, b)
        for _ in range(2200):
            x, v = r(0, 639), r(y, 359)
            tone, strength = pick([glint, b]), rng.random() * 0.6
            self.box(
                mix(self.im.getpixel((x, v)), tone, strength)
                if a is not None
                else (*color(tone), round(145 * strength)),
                x,
                v,
                r(1, 3 + (v - y) // 12),
            )

    def facade(self, texture, x, X, vanish):
        """Project vertical courses towards one shared street vanishing point."""
        vx, vy = vanish
        src = texture.im
        for u in range(x, X, 1 if X > x else -1):
            scale = (vx - u) / (vx - x)
            index = round(
                (u - x) / (X - x) / scale * (vx - X) / (vx - x) * (src.width - 1)
            )
            strip = src.crop((index, 0, index + 1, src.height)).resize(
                (1, round(src.height * scale)), Image.Resampling.NEAREST
            )
            self.im.alpha_composite(strip, (u, round(vy * (1 - scale))))


leaf = ["153837", "245647", "639342", "bfda55"]
rose = ["e83848", "ff8371", "ffd580", "fff4ca"]
ink = "302033"
