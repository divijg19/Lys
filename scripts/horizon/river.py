"""The old crossing, from the bank below Via del Ponte."""

from math import cos, pi, sin

from art import Art, ink, pick, r, rng
from people import people


def wheel(frame):
    a = Art(100, 108)
    for x in (54, 44):
        for radius, width, tone in [
            (51, 9, "291930"),
            (49, 5, "914234"),
            (45, 2, "e78747"),
        ]:
            w = round(radius * 0.81)
            a.d.ellipse(
                (x - w, 54 - radius, x + w, 54 + radius),
                outline="#" + tone,
                width=width,
            )
        for i in range(16):
            # Water enters left of the axle and drives that side down.
            angle = pi * (i / 8 - frame / 120)
            u, v = round(38 * cos(angle)), round(47 * sin(angle))
            if i % 2 == 0:
                a.path("342039", (x, 54), (x + u, 54 + v), w=7)
                a.path("ab5235", (x, 53), (x + u, 53 + v), w=3)
                a.path("f39148", (x, 52), (x + u, 52 + v))
            if x == 54:
                a.box("381833", 42 + u, 50 + v, 16, 9)
                a.box("cb6737", 42 + u, 50 + v, 16, 3)
                a.box("ffbe65", 42 + u, 50 + v, 16)
            a.box("20172c", x + u - 1, 53 + v, 3, 3)
        for radius, tone in [(12, ink), (9, "b25436"), (6, "46243a"), (3, "e18745")]:
            a.oval(tone, x, 54, radius, radius)
    return a.im


def deck(x):
    # The turn starts over the second pier. Match laneY in sprites.ts.
    bend = max(0, x - 207)
    return round(
        101 + 0.055 * x + 0.00072 * x * x - (0.00208 + 0.000018 * bend) * bend**2
    )


def depth(x):
    # Projected height above the water, which recedes to the horizon at 183.
    return 63 - 0.16 * x


def parapet(x):
    return deck(x) + round(6 * (max(0, x - 225) / 72) ** 2)


def span(a, left, right):
    """Project a round vault between successive piers, including the far lip."""
    near, far = depth(left), depth(right)
    width = right - left

    def project(t, height):
        # Interpolate reciprocal depth along the span, before rounding to pixels.
        scale = 1 / ((1 - t) / near + t / far)
        return round(left + width * t * scale / far), round(183 + scale * (1 - height))

    def rim(theta, extra=0):
        return project(
            0.5 + (0.40 + extra * 0.31) * cos(theta), 0.23 + (1.21 + extra) * sin(theta)
        )

    def opening(x):
        scale = depth(x)
        t = (x - left) / width * far / scale
        u = (t - 0.5) / 0.4
        h = 0.23 + 1.21 * (1 - u * u) ** 0.5 if abs(u) < 1 else 0
        return round(183 + scale * (1 - h))

    for x in range(max(0, left), right):
        scale = depth(x)
        top = parapet(x)
        bottom = opening(x)
        base = round(183 + scale)
        # Reveal the shaded return only where it projects into the opening.
        back = opening(x + scale * (0.26 + 0.18 * (x / 274) ** 2))
        back = min(base, round(183 + (back - 183) * 0.88))
        if bottom < back:
            a.box("301e40", x, bottom, 1, back - bottom)
            a.box("64304e", x, back - 1)
            if back - bottom > 4:
                a.box("482443", x, bottom, 1, (back - bottom) // 2)
            for v in range(bottom, back):
                if (base - v + round((right - x) * 0.35)) % max(
                    3, round(scale * 0.135)
                ) == 0:
                    a.box("241d3c", x, v)
        # Course joints follow the water plane rather than horizontal rows.
        a.box("482443", x, top, 1, bottom - top)
        t = (x - left) / width * far / scale
        for v in range(top, bottom):
            course = (183 + scale - v) * 8 / scale
            joint = t * 11 + int(course) * 0.5
            if (course % 1) * scale >= 7 and (joint % 1) * scale >= 4:
                a.box(
                    ["824055", "733850", "633257", "924b53"][
                        (int(course) + int(joint) * 3) % 4
                    ],
                    x,
                    v,
                )

    for k in range(26):
        lo, hi = k * pi / 26, (k + 1) * pi / 26
        thickness = 0.224 if k in (12, 13) else 0.154
        a.poly(
            pick(["a55355", "955052", "c86957", "a5605a"]),
            rim(lo),
            rim(hi),
            rim(hi, thickness),
            rim(lo, thickness),
        )
        a.path("ffa465", rim(lo), rim(hi))
        a.path("5c3049", rim(lo), rim(lo, thickness))
        if k in (12, 13):
            a.path("ffcb83", rim(lo, thickness), rim(hi, thickness), w=2)

    for x in range(max(0, left), right):
        v = parapet(x)
        scale = depth(x)
        h = round(0.24 * scale)
        joint = (x - left) * far / width / scale * 8 % 1
        a.box("472443", x, v, 1, h + 3)
        if joint * scale > 3:
            a.box("a45450", x, v + 1, 1, h - 2)
            a.box("ffc47b", x, v, 1, 2)
            a.box("da7851", x, v + h, 1, 2)
        if h >= 8 and 0.23 < joint < 0.84:
            a.box("633149", x, v + 4, 1, h - 6)


def crossing():
    rng.seed(715)
    sky = Art()
    sky.sky("early-morning", ["635099", "f89688", "ffe795", "eb8b8c", "ffc788"]).save(
        "early-morning-sky"
    )
    a = Art()
    lamps = Art(640, 64)
    for j, c in enumerate(["cc7986", "ad6683", "724777"]):
        a.ridge(121 + j * 16, 25 - j * 3, c, 1.9 + j * 0.39)
    a.houses(137, 0, 640, ["593758", "e48164", "993f49", "ffce78"], 8)
    for x, y, s in [(132, 78, 27), (208, 110, 17)]:
        a.box("e98061", x, y, s, 172 - y)
        a.box("693357", x, y, s * 0.43, 172 - y)
        a.poly("793354", (x - 3, y), (x + s * 0.5, y - 1.35 * s), (x + s + 4, y))
        a.path("ffab64", (x + s * 0.5, y - 1.35 * s), (x + s + 4, y), w=2)
        a.box(ink, x + s * 0.5, y - s * 1.52, 1, s * 0.3)
        a.box("ffa15f", x - 3, y, s + 6, 3)
        for i in range(3):
            a.box("442648", x + 3 + s * 0.3 * i, y + 7, s * 0.16, s * 0.46)
    a.houses(156, 0, 640, ["452748", "ce655d", "71324a", "ffce85"], 9)
    # Carve an opening down to the river. Keep the two banks staggered,
    # with successively darker spurs on the near side of the haze.
    for x in range(222, 550):
        # Overlap the village on the left. On the right, let the slope
        # disappear behind the gable before ending the last tree line.
        fringe = max(0, 254 - x)
        edge = round(min(183, fringe * 4 + fringe * 0.35 * sin(x / 4)))
        a.im.paste((0, 0, 0, 0), (x, 0, x + 1, 183 - edge))
        d = max(0, abs(x - 364) - 55)
        if x > 470:
            d = 51 + (x - 470) * 0.22 - max(0, x - 490) * 0.48
        for i, c in enumerate(["e7958b", "c57380", "934f73", "683962"]):
            h = round(
                max(0, d - i * 10)
                * (1 + 0.1 * sin(x / 9 + i) + 0.06 * sin(x / 3))
                * (1.08 - i * 0.17)
                + (sin(x * 2.1 + i) + sin(x * 0.7)) * min(1, d / 14)
            )
            a.box(c, x, 183 - h, 1, h)
            if h > 10 and (x + i) % 3 == 0:
                tip = 183 - h
                a.poly(
                    c,
                    (x - 2, tip + 2),
                    (x, tip - 2 - (x * 7 + i) % 5),
                    (x + 2, tip + 2),
                )
    for x in range(230, 273, 3):
        a.bush(x, 132 + (x - 230) * 1.21, 14, ["492045", "77314d", "ad4443", "ff9958"])
    for x in range(476, 519, 4):
        a.bush(x, 179 - (x - 476) * 0.68, 16, ["683962", "934f73", "ad5e71", "e7958b"])
    a.water(183, "ffb983", "503b79", "ffecae")
    for x in range(192, 293, 5):
        a.bush(x, 161 + (x - 192) * 0.28, 9, ["442243", "77314d", "ad4443", "ff9958"])
    # Carry the wooded slope down to the water behind the last arch.
    a.poly(
        "71344e",
        (222, 141),
        (242, 119),
        (269, 133),
        (294, 147),
        (322, 182),
        (270, 191),
        (224, 181),
    )
    foliage = ["442043", "77314d", "aa4746", "f79052"]
    state = rng.getstate()
    for x in range(232, 319, 4):
        a.bush(x, 124 + (x - 232) * 0.68, min(13, 322 - x), foliage)
    rng.setstate(state)
    bank = a.im.copy()
    # Set the far parapet back from the near one as the path turns inland.
    for x in range(298):
        y = deck(x)
        a.box("612945", x, y - 4, 1, parapet(x) - y + 6)
        a.box("ffac64", x, y - 4)
        a.box("ce6850", x, y - 2, 1, parapet(x) - y + 2)
        if x % 5:
            a.box("ffd481", x, y - 1)
    for left, right in [(-40, 121), (121, 215), (215, 274)]:
        span(a, left, right)
    for x in (121, 215, 274):
        y = parapet(x)
        cy = round(183 + depth(x))
        w = round(depth(x) * 0.15)
        a.box("442340", x - w, y, 2 * w, int(cy - y))
        a.box("a85654", x, y, w, cy - y)
        for j in range(y, cy, round(depth(x) * 0.15)):
            a.box("623049", x - w, j, w * 2)
        a.poly(
            "512844",
            (x - w * 2, cy - 1),
            (x - w * 2, cy - w * 2),
            (x, cy - w * 4),
            (x + w * 2, cy - w * 2),
            (x + w * 2, cy - 1),
            (x, cy + 5),
        )
        a.poly(
            "985151",
            (x, cy - w * 3),
            (x + w * 2, cy - w * 2),
            (x + w * 2, cy - 1),
            (x, cy + 5),
        )
        a.path(
            "f6a461", (x - w * 2, cy - w * 2), (x, cy - w * 3), (x + w * 2, cy - w * 2)
        )
        for k in range(w, 2 * w + 2, w // 2 + 1):
            a.path("693149", (x - w * 2, cy - k), (x, cy - k + 4), (x + w * 2, cy - k))
        a.path("331e3a", (x - w * 2, cy - 2), (x, cy + 3), (x + w * 2, cy - 2), w=3)
        for k in [0, 3, 6]:
            a.box("ffcc83", x - 2 * w + k, cy + 4 + k, 4 * w - k)
        a.box("eb885c", x - w - 2, y, w * 2 + 5, 4)
        # Pack the near lanterns separately for occlusion as a walker passes.
        lamp = Art(24, 60)
        h = {121: 34, 215: 25, 274: 19}[x]
        b = round(h / 7)
        v = 58 - h
        lamp.box("38203a", 11, v, 3, h)
        lamp.box("bf7150", 13, v, 1, h)
        lamp.box(ink, 9, 51, 7, 7)
        lamp.box("ef9c53", 9, 52, 7, 2)
        lamp.poly(
            ink,
            (12 - b, v),
            (12 + b, v),
            (12 + b - 1, v + 2 * b + 4),
            (13 - b, v + 2 * b + 4),
        )
        lamp.box("ffa64e", 13 - b, v + 1, 2 * b - 1, 2 * b)
        lamp.box("fff6ad", 11, v + 2, 3, 2 * b - 2)
        lamp.poly(ink, (10 - b, v), (12, v - b - 2), (14 + b, v))
        lamp.path("ffae63", (12, v - b - 2), (14 + b, v))
        lamp.box(ink, 11, v - b - 5, 3, 5)
        a.im.alpha_composite(lamp.im, (x - 12, y - 58))
        lamps.im.alpha_composite(lamp.im, (x, 0))
        for j in range(8):
            a.vine(
                x + r(-10, 9),
                y + 5,
                r(7, 26),
                ["342035", "484030", "817130", "cc9638"],
                ["dd5329", "ffc35e"],
            )
    # The lane curves behind a short wing wall into the gatehouse arch.
    a.poly("62304a", (278, 159), (300, 144), (317, 156), (326, 183), (281, 200))
    a.box("502540", 290, 132, 24, 22)
    a.box("c26650", 291, 133, 15, 18)
    a.box("8e3947", 306, 134, 8, 18)
    for x in (291, 304, 313):
        a.box("582442", x, 135, 2, 17)
    a.oval("361e3b", 297, 144, 5, 6)
    a.box("361e3b", 292, 144, 11, 8)
    a.path("ffb366", (292, 149), (292, 143), (294, 140), (297, 138), (300, 139))
    for x in (307, 310):
        a.box("ffde87", x, 140, 2, 6)
    a.box("773649", 306, 117, 4, 11)
    a.box("ff9257", 305, 117, 6, 2)
    a.poly("432140", (286, 136), (297, 120), (308, 121), (317, 136))
    a.poly("a43e41", (298, 121), (308, 121), (317, 134), (307, 134))
    for k in range(4):
        a.box("df6745", 300 + 2 * k, 123 + 3 * k, 9)
    a.path("ffb756", (287, 135), (297, 120), (307, 134), (316, 134))
    a.box("ffbc66", 296, 128, 3, 5)
    for x in range(278, 305):
        d = x - 278
        top = parapet(x)
        base = 206 - round(d * 0.58)
        a.box("462140", x, top, 1, base - top)
        for y in range(top + 3, base - 3):
            course = y + round(d * 0.4)
            if course % 4 and (x + course // 4 * 4) % 8:
                a.box("874050" if d < 7 else "69314b", x, y)
        a.box("e58453", x, top, 1, 2)
        if d % 6:
            a.box("ffbe70", x, top)
    # Broken rock shelves and roots cover the toe of the retaining wall.
    for x, y in [
        (284, 190),
        (287, 186),
        (295, 181),
        (301, 181),
        (309, 165),
        (310, 170),
        (313, 177),
        (309, 180),
        (306, 180),
        (298, 185),
        (290, 188),
        (286, 192),
        (279, 195),
    ]:
        a.bush(x, y, 11, foliage)
    for x in range(278, 325, 4):
        base = 206 - round((x - 278) * 0.45) + round(1.5 * sin(x))
        a.poly(
            "402141",
            (x - 4, base),
            (x - 2, base - 5),
            (x + 3, base - 7),
            (x + 6, base - 1),
        )
        a.path("ac5050", (x - 2, base - 5), (x + 3, base - 7), (x + 4, base - 4))
        a.box("ffb975", x - 1, base + 1, 5)
    # Project only the masonry and bank onto the river, independently per
    # column. Pack one sample per two scanlines beside the lanterns.
    for x in range(66, 327):
        base = round(183 + depth(x))
        for pier in (121, 215, 274):
            base += max(0, 5 - round(abs(x - pier) * 0.5))
        if x >= 278:
            base = 206 - round((x - 278) * 0.45)
        length = round(1.34 * depth(x))
        for y in range(base + 1, base + length, 2):
            source = (x, base - 2 * (y - base))
            pixel = a.im.getpixel(source)
            if pixel != bank.getpixel(source):
                lamps.box(
                    (*pixel[:3], round(147 * (1 - (y - base) / length))),
                    300 + x,
                    (y - 183) // 2,
                )
    mill(a)
    for i in range(48):
        x = r(519, 655)
        a.bush(x, r(229, 256), 12, ["34203f", "542344", "ab3e35", "f7863e"])
    foreground(a)
    atlas = Art(640, 964)
    atlas.im.alpha_composite(a.im)
    atlas.im.alpha_composite(lamps.im, (0, 360))
    for i in range(30):
        atlas.im.alpha_composite(wheel(i), (100 * (i % 6), 424 + 108 * (i // 6)))
    people(atlas, ["traveler"]).save("early-morning")


def mill(a):
    # Both roof edges and every side beam recede to the river horizon.
    def side(x, y, distance):
        return x + distance, round(y + (183 - y) * distance / (1080 - x))

    peak = (540, 82)
    left, right = (499, 134), (581, 134)
    a.box("93494b", 505, 134, 71, 113)
    a.poly("522647", (575, 134), side(575, 134, 65), side(575, 247, 65), (575, 247))
    a.poly("bc6451", left, peak, right)
    for x in (505, 537, 570, 608, 635):
        start = side(575, 134, max(0, x - 575))[1]
        a.box("442342", x, start, 6, 247 - start)
        a.box("ef8758", x, start, 1, 247 - start)
    for y in (134, 175, 212, 239):
        a.path("47223e", (505, y + 3), (575, y + 3), side(575, y + 3, 65), w=6)
        a.path("fa9156", (505, y), (575, y), side(575, y, 65))
    for x in [518, 549, 585, 617]:
        for y in [144, 186]:
            v = side(575, y, max(0, x - 575))[1]
            a.box(ink, x, v, 15, 23)
            a.box("ff9845", x + 2, v + 2, 11, 18)
            a.box("fff899", x + 3, v + 2, 4, 15)
            a.box(ink, x + 6, v, 2, 22)
            a.box(ink, x, v + 9, 15, 2)
    for x in (513, 567):
        a.path("693044", (x, 134), (540, 101), w=3)
    a.oval("522647", 540, 114, 10, 10)
    for x in (535, 539, 543):
        a.box("f1945c", x, 109, 2, 11)
    roof = Art()
    ridge = side(*peak, 100)
    eave = side(*right, 59)
    roof.poly("642442", peak, ridge, eave, right)
    outline = roof.im.getchannel("A")

    def tile(row, offset):
        u = row / 11
        return side(
            round(peak[0] + (right[0] - peak[0]) * u),
            round(peak[1] + (right[1] - peak[1]) * u),
            offset,
        )

    for k in range(11):
        for x in range(0, 101 - k * 3, 8):
            tone = pick(["b64d43", "e76543", "872d3f"])
            u = x - (k % 2) * 4
            roof.poly(
                tone,
                tile(k, u),
                tile(k, u + 6),
                tile(k + 0.75, u + 6),
                tile(k + 0.75, u),
            )
            roof.path("da744d", tile(k, u), tile(k, u + 4))
    roof.im.putalpha(outline)
    a.im.alpha_composite(roof.im)
    a.path(ink, peak, ridge, w=5)
    a.path(ink, left, peak, right, eave, w=6)
    a.path("ffaf65", *((x, y - 2) for x, y in [left, peak, right, eave]), w=2)
    a.path("f99454", (540, 80), (640, ridge[1] - 2))
    # Wheel axle (485,213) and timber flume.
    a.box(ink, 485, 206, 52, 16)
    a.box("c96841", 485, 206, 52, 3)
    a.path(ink, (549, 223), (526, 158), (476, 160), w=10)
    a.path("c3663d", (549, 220), (526, 154), (476, 156), w=3)
    a.box("372038", 521, 146, 11, 16)
    a.path("ffb966", (530, 153), (476, 157), (472, 163), w=3)
    a.path("ffeaa1", (522, 152), (476, 156))
    a.path("693248", (516, 188), (495, 161), w=5)
    for x in range(486, 530, 8):
        a.box("76313a", x, 154, 3, 11)
        a.box("ffc36a", x, 155, 1, 4)
    a.path(ink, (514, 248), (536, 191), (558, 247), w=6)
    a.path("df8253", (514, 248), (536, 191), (558, 247), w=2)


def foreground(a):
    for x in range(640):
        h = int(335 - 115 * abs(x / 320 - 1) ** 2 + 9 * sin(x / 21))
        a.box("231a3b", x, h, 1, 360 - h)
        if x % 5 == 0:
            a.bush(x, h, 15, ["301e40", "512747", "963755", "ea6550"])
            for j in range(6):
                u = x + r(-7, 7)
                v = h - r(1, 36)
                a.path("42213b", (x, h), (u, v))
                a.box(pick(["fea557", "ffdb84", "943954"]), u, v, 2, 3)
    for j in range(32):
        x = r(-24, 155)
        a.bush(x, 30 - x * 0.34, 26, ["231938", "402043", "853354", "bd4e4e"])
        a.vine(
            x,
            30 - x * 0.34,
            r(12, 65),
            ["231938", "402043", "853354", "bd4e4e"],
            ["f07f67", "ffbe73"],
        )
    for _ in range(230):
        x = pick([r(0, 167), r(453, 639)])
        y = round(360 - 101 * abs(x / 320 - 1) ** 2 + r(-5, 78))
        a.bush(x, y, 10, ["191834", "2c2040", "633151", "b7454a"])
        a.oval(pick(["fc6627", "fcbd62", "e35a6a"]), x, y - 9, 2, 1)


if __name__ == "__main__":
    crossing()
