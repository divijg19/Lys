"""Near-field art for vertical framing and the six cuts between locations."""

from random import Random

from art import Art, ink, leaf, mix, pick, r, rose


def foliage(a, x, y, p):
    for _ in range(18):
        u = x + r(-27, 28)
        v = y + r(-30, 23)
        a.bush(u, v, r(10, 21), p)
        if r(0, 3) == 0:
            a.vine(u, v, r(17, 54), p, rose)


def lantern(a, x, y):
    a.box("2b1933", x - 2, y - 81, 4, 73)
    a.poly("26162a", (x - 24, y), (x, y - 24), (x + 24, y))
    a.box("53273a", x - 19, y, 39, 52)
    a.box("ef6b32", x - 16, y + 3, 33, 43)
    a.box("ffc455", x - 13, y + 6, 27, 37)
    a.box("ffef9c", x - 9, y + 8, 18, 31)
    for u in [-10, 8]:
        a.box("902738", x + u, y, 3, 47)
    a.box("24152f", x - 22, y + 47, 45, 6)
    a.oval("45233b", x, y + 56, 6, 6)
    a.box("ffab3d", x - 22, y, 44, 2)


def carriage(a, phase):
    tram = phase == "morning"
    paint = "1c5757" if tram else "9b2836"
    bright = "468377" if tram else "df3d30"
    shadow = "102039" if tram else "491d36"
    a.box("191729", 4, 0, 248, 648)
    a.box(paint, 12, 0, 232, 648)
    for x in [10, 126]:
        a.box(bright, x, 0, 110, 648)
        a.box(shadow, x + 6, 6, 100, 631)
        a.box(paint, x + 9, 9, 94, 625)
        for y in [30, 498]:
            for j in range(9):
                a.box(shadow, x + 18, y + j * 7, 74, 4)
                a.box(bright, x + 18, y + 4 + j * 7, 74)
        a.box("f8cf8a", x, 438, 111, 10)
        a.box("d28c52", x, 451, 111, 3)
        for y in [120, 417]:
            for u in [x + 15, x + 94]:
                a.oval(ink, u, y, 3, 3)
                a.box("ffcd82", u - 1, y - 2, 3)
        a.d.rounded_rectangle((x + 10, 141, x + 100, 395), radius=12, fill="#131528")
        a.box("68564c", x + 13, 153, 85, 232)
        a.box("2e4358", x + 16, 155, 79, 226)
        a.box("ffda84", x + 16, 158, 79, 7)
        a.box("152238", x + 16, 199, 79, 7)
        a.box("8a846b", x + 24, 209, 4, 169)
        a.box("1a2231", x + 17, 339, 78, 42)
        a.poly("47687e", (x + 16, 249), (x + 94, 168), (x + 94, 194), (x + 16, 275))
        if x == 10:
            a.oval("141932", x + 53, 289, 23, 26)
            a.oval("141932", x + 53, 335, 40, 32)
            a.box("f6a45d", x + 33, 275, 5, 12)
            a.box("2f4355", x + 38, 302, 28, 7)
        else:
            a.box("c69767", x + 55, 209, 2, 28)
            a.d.ellipse((x + 44, 233, x + 67, 256), outline="#e2c186", width=4)
        a.box("172034", x + 16, 366, 79, 16)
        a.box("fff6b2", x + 18, 383, 74, 2)
    a.box("272036", 121, 0, 4, 648)
    for x in [99, 136]:
        a.box(ink, x, 306, 10, 55)
        a.box("fcb962", x + 2, 307, 4, 49)


def passage(phase):
    a = Art(256, 648)
    if phase in ("late-night", "morning"):
        carriage(a, phase)
        if phase == "late-night":
            for _ in range(95):
                x = pick([r(31, 99), r(151, 216)])
                y = r(166, 350)
                a.box("537483", x, y, 2, r(2, 12))
                a.box("c1cee3", x, y, 2)
    elif phase == "afternoon":
        # Pass the timber end of the shelter and the framed ferry timetable.
        a.box("222338", 61, 0, 133, 648)
        for x in range(66, 192, 22):
            a.box("633039", x, 0, 19, 648)
            a.box("b75837", x, 0, 4, 648)
            for _ in range(21):
                a.box("853e34", x + r(4, 14), r(0, 647), 2, r(14, 83))
        a.box(ink, 33, 211, 190, 209)
        a.box("e68442", 37, 216, 182, 198)
        a.box("f5ca85", 43, 221, 170, 186)
        a.box("235567", 43, 221, 170, 47)
        for x in range(58, 192, 13):
            a.box("fff3bd", x, 236, r(5, 10), 16)
        for y in range(280, 390, 18):
            a.box("c57751", 50, y + 10, 155)
            for x in range(53, 192, 35):
                a.box("8a4d43", x, y, r(7, 29), 5)
        for y in [105, 156, 463, 508]:
            a.box("221c31", 53, y, 149, 17)
            for x in [67, 185]:
                a.oval("976244", x, y + 7, 5, 5)
        for y in range(0, 200, 42):
            foliage(a, 60, y, leaf)
    elif phase == "early-morning":
        a.box("3f253b", 43, 0, 170, 648)
        for y in range(-12, 650, 27):
            x = r(25, 40)
            while x < 199:
                w = r(38, 81)
                a.box(pick(["764054", "603044", "79404a", "854856"]), x, y, w, 25)
                a.box("b76853", x + 1, y, w - 3, 2)
                for _ in range(8):
                    a.box("563044", x + r(0, w - 12), y + r(4, 22), r(3, 9), 2)
                x += w + 2
        for y in range(0, 660, 87):
            foliage(a, 46, y, ["202234", "303833", "535832", "a39c3b"])
        a.path(ink, (179, 333), (179, 213), (80, 213), w=8)
        lantern(a, 98, 271)
    elif phase == "evening":
        a.box("17142b", 85, 0, 85, 648)
        for j in range(24):
            x = r(41, 194)
            a.path(
                pick(["351b38", "231735", "521e3a"]),
                (x, 648),
                (x + 19, 289),
                (x - 6, 0),
                w=r(6, 24),
            )
        for y in range(0, 700, 44):
            foliage(a, r(54, 186), y, ["0c132a", "221830", "45223e", "ad4946"])
        for j in range(14):
            a.path("101124", (124, 257), (r(23, 237), r(0, 124)), w=6)
    else:
        # Wet timber upright at the lookout, with the station light beyond it.
        a.box("0e1229", 58, 0, 139, 648)
        for _ in range(190):
            a.box(
                pick(["201a35", "35304e", "43354b"]),
                r(61, 190),
                r(0, 647),
                r(1, 5),
                r(20, 158),
            )
        for y in [100, 394, 580]:
            a.box("090f20", 52, y, 150, 24)
            a.box("645877", 52, y, 150, 3)
            for x in [67, 175]:
                a.oval("47375a", x, y + 13, 6, 6)
        lantern(a, 126, 260)
    return a


def frame(phase, sky):
    """Two 320×180 portrait extensions overlap the main view by 36 px."""
    a = Art(320, 180)
    b = Art(320, 180)
    dark = phase in ("late-night", "night")
    p = {
        "night": ["080e25", "101c3c", "283958", "42638a"],
        "late-night": ["0b1022", "1d1b36", "372752", "70577d"],
        "early-morning": ["231735", "3c223d", "693455", "ae584b"],
        "evening": ["26152e", "471a35", "772540", "b94e45"],
    }.get(phase, leaf)
    if phase not in ("early-morning", "evening"):
        a.grad(0, 144, mix(sky, "070b2a", 0.6), sky)
    if dark:
        for _ in range(260):
            a.box("8495ac", r(0, 319), r(0, 132))
    station = phase in ("late-night", "afternoon")
    if station:
        a.poly("191932" if dark else "483344", (0, 0), (320, 0), (190, 144), (0, 144))
        for v in range(0, 144, 13):
            a.box("302334" if dark else "714236", 0, v, 320 - v * 0.9, 10)
            a.box("54384a" if dark else "bf7342", 0, v, 320 - v * 0.9, 2)
        for u in [48, 193]:
            a.path(ink, (u, 0), (u - 25, 150), w=13)
            a.path("5e4151", (u - 5, 0), (u - 30, 150), w=2)
        a.path(ink, (0, 140), (190, 140), (324, -7), w=12)
        a.box("ffe498" if dark else "ab8779", 58, 128, 99, 4)
        a.box(ink, 74, 48, 73, 46)
        a.path("f8c380", (90, 72), (131, 72), (119, 60), w=4)
        a.path("f8c380", (131, 72), (119, 84), w=4)
    elif phase == "morning":
        a.poly("372235", (0, 0), (108, 0), (206, 157), (0, 161))
        for u in range(-47, 116, 14):
            a.path("b44835", (u, 0), (u + 87, 151), w=9)
        lantern(a, 45, 67)
    # Leave the overlap transparent where the coastal paths meet the crop.
    if phase != "evening":
        b.grad(36 if phase == "night" else 29, 151, p[1], p[0])
    if station:
        a.path(ink, (0, 145), (48, 180), w=6)
    elif phase == "evening":
        for i in range(9):
            for k in range(172 - i * 15):
                y = i * 14 + k * k // 162 - k
                a.box("30162e", 319 - k, y, 3, 3)
                if k % 5 == 0:
                    a.path(p[i % 3], (319 - k, y), (296 - k, y + r(15, 38)), w=4)
        a.path(ink, (0, 15), (120, 62), (221, 79), (320, 82), w=2)
        for x, y in [(27, 26), (79, 46), (135, 65), (184, 73), (234, 79)]:
            a.box(ink, x, y, 2, 11)
            a.oval("ec8041", x, y + 14, 6, 8)
            a.oval("ffe785", x, y + 14, 4, 6)
    else:
        for x in range(-15, 353, 41):
            if phase == "morning" and x < 200:
                foliage(a, x, 131, p)
            elif x < 38 or x > 274:
                a.path(p[0], (0 if x < 38 else 320, 0), (x, 67), w=13)
                foliage(a, x, 50, p)
    if phase == "night":
        # Continue the path at landscape x=216, half-width 97.
        b.poly("474c71", (0, 36), (154, 36), (315, 180), (0, 180))
        for j in range(170):
            y = r(40, 179)
            b.box(pick(["555a87", "353c61"]), r(0, 105 + y), y, r(3, 18), 2)
        b.fence(319, 174, 156, 36, 59, ink, "7398bd", bays=6, far=24)
        for x in range(0, 320, 24):
            if x < 65 or x > 240:
                foliage(b, x, 51, p)
        return a, b
    if phase == "evening":
        b.grad(36, 144, "994f53", "51203c")
        for j in range(310):
            b.box(pick(["d37051", "79324b"]), r(0, 319), r(36, 179), r(1, 5))
        for x in range(205, 350, 34):
            foliage(b, x, 61, p)
            foliage(b, x - 30, 143, p)
        # In portrait the terrace ends above the crop. Follow the sand
        # below its steps instead of introducing a second detached railing.
        for i in range(9):
            x, y = 26 + i * 12, 55 + i * 15
            x += (-1) ** i * 7
            b.oval("713542", x, y, 3, 5)
            b.path("bf6951", (x - 3, y + 3), (x, y + 5), (x + 3, y + 3))
        sand = Random("evening-sand")
        for x in range(180):
            for y in range(16, 36):
                if sand.randrange(20) < y - 16:
                    b.box("994f53", x, y)
        return a, b
    for x in range(-10, 352, 40):
        foliage(b, x, 50, p)
        foliage(b, x, 132, p)
    if station:
        for x in (27, 259):
            b.box("0a1225", x, 21, 24, 159)
            b.box("494057", x, 21, 4, 159)
            b.box("665775", x, 21, 24, 4)
        for y in [28, 87, 145]:
            b.box("12142a", 0, y, 320, 14)
            b.box("806182" if dark else "d89a5c", 0, y, 320, 3)
            for x in [37, 270]:
                b.oval("4e4358", x, y + 7, 3, 3)
    if phase == "morning":
        b.box("542238", 0, 31, 320, 149)
        for j in range(6):
            b.box("933637", 0, 40 + j * 26, 320, 22)
            b.box("c2583c", 0, 40 + j * 26, 320, 3)
        for x in range(0, 320, 36):
            foliage(b, x, 26, p)
            for _ in range(15):
                u, v = x + r(-17, 19), r(12, 55)
                b.oval(pick(rose), u, v, 4, 4)
                b.box("fff7bc", u, v, 2, 2)
        # Small bronze wheat medallion set into the flower box.
        for radius, col in [(44, ink), (40, "c57544"), (37, "653237")]:
            b.oval(col, 161, 119, radius, radius)
        for dx in [-1, 0, 1]:
            b.path("ffb25b", (161, 147), (161 + dx * 16, 96), w=2)
            for j in range(4):
                u = 161 + dx * (16 - 2 * j)
                b.path("ffd890", (u, 99 + j * 7), (u - 5, 95 + j * 7), w=3)
                b.path("ffd890", (u, 99 + j * 7), (u + 5, 95 + j * 7), w=3)
        return a, b
    if phase == "early-morning":
        for x in range(0, 320, 6):
            u = x + r(-15, 16)
            v = r(32, 120)
            b.path(p[0], (x, 180), (u, v), w=3)
            b.oval(pick(["c46a47", "6c3445"]), u, v, 3, 11)
            b.path("ffc578", (u + 2, v - 9), (u + 2, v), w=2)
    for _ in range(140):
        x, y = r(0, 317), r(55, 165)
        b.path(p[2], (x, y + 20), (x + 6, y), w=2)
        if r(0, 2) == 0:
            b.oval(pick(rose if not dark else ["cb9cea", "b5e0fa"]), x + 6, y, 3, 2)
    return a, b
