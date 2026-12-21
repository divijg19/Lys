"""Via del Ponte: the street and cafe share the same perspective."""

from math import cos, sin

from art import Art, ink, leaf, mix, pick, r, rng, rose
from light import exposure
from people import people


def building(width, wall, shop=False):
    a = Art(width, 338)
    a.box(wall, 0, 0, width, 318)
    for _ in range(width * 3):
        x, y = r(0, width), r(0, 57) * 5
        a.box(mix(wall, pick(["fff2aa", "993447"]), 0.24), x, y, r(3, 12), 4)
    for y in [0, 121, 292]:
        a.box("68303c", 0, y, width, 9)
        a.box("fca14e", 0, y, width, 2)
    for x in range(10, width, 74):
        a.box("864438", x, 14, 47, 83)
        a.box("ffe5ab", x + 2, 15, 43, 81)
        a.box("253349", x + 5, 18, 37, 76)
        for i in range(2):
            for j in range(4):
                a.box(
                    pick(["2e4f63", "50798a", "40637b"]),
                    x + 7 + i * 17,
                    21 + j * 18,
                    14,
                    15,
                )
                a.box("95c0bd", x + 7 + i * 17, 21 + j * 18, 1, 15)
        for u in [x - 10, x + 45]:
            a.box("133344", u, 17, 13, 79)
            for j in range(18):
                a.box("337069", u + 1, 19 + j * 4, 11, 2)
        a.box("552735", x - 6, 92, 58, 18)
        a.box("bb5339", x - 5, 93, 55, 7)
        for j in range(8):
            u = x + j * 7
            a.bush(u, 88, 8, leaf)
            a.vine(u, 91, r(3, 30), leaf, rose)
            for _ in range(6):
                a.box(pick(rose), u + r(-5, 4), r(79, 89), 3, 3)
    for x in range(0, width, 81):
        a.box("613135", x, 151, 81, 145)
        a.box(ink, x + 4, 157, 72, 134)
        for j in range(4):
            v = 198 + j * 20
            a.box("7c4140", x + 7, v, 66, 4)
            a.box("f39d54", x + 7, v, 65)
            if shop:
                if (x // 81) % 3 == 1:
                    # Recessed entrance with a glazed transom and brass pull.
                    a.box("133442", x + 5, 178, 71, 116)
                    for k in range(3):
                        a.box("326569", x + 10 + k * 20, 187, 18, 57)
                        a.box("fda562", x + 11 + k * 20, 190, 15, 24)
                        a.box("963e32", x + 11 + k * 20, 213, 15, 2)
                    a.box("ffba61", x + 63, 229, 4, 23)
                    a.box("fff8bb", x + 63, 230, 2, 15)
                    a.box("582539", x + 19, 208, 35, 13)
                    for u in range(x + 23, x + 51, 6):
                        a.box("ffd37a", u, 211, 3, 6)
                    break
                if j == 1:
                    for k in range(7):
                        u = x + 10 + 9 * k
                        a.path("b9542d", (u, v - 3), (u + 6, v - 18), w=7)
                        a.path("ffc45e", (u, v - 4), (u + 6, v - 17), w=4)
                        for z in [5, 9, 13]:
                            a.box("fff699", u + z // 3, v - z, 4)
                    continue
                for k in range(5):
                    if (j + k + x) % 7 == 0:
                        continue
                    u = x + 13 + k * 13
                    a.oval("ae4729", u, v - 5, 6, 5)
                    a.oval("f29639", u, v - 6, 6, 4)
                    for i in range(3):
                        a.path(
                            "ffe188", (u - 4 + i * 3, v - 6), (u - 2 + i * 3, v - 10)
                        )
        for k in range(3):
            a.box("b86a40", x + 4 + 34 * k, 154, 2, 118)
        a.oval("ffc458", x + 37, 170, 8, 5)
        a.box("fff7b1", x + 31, 171, 13, 4)
        a.box("184247", x + 4, 265, 71, 26)
        a.box("337569", x + 7, 268, 64, 18)
        a.box("143a3e", x + 10, 270, 58, 14)
        a.wash("acdae633", [(x + 6, 224), (x + 55, 163), (x + 71, 163), (x + 6, 251)])
    for x in range(0, width, 14):
        c = "df3e35" if x % 28 else "ffeab4"
        a.box(c, x, 128, 14, 49)
        a.box(mix(c, ink, 0.3), x, 162, 14, 14)
        a.oval(mix(c, ink, 0.3), x + 6, 175, 7, 6)
        a.box(mix(c, "ffffff", 0.3), x, 132, 2, 30)
    for j in range(20):
        x = r(0, width)
        a.bush(x, r(-10, 5), 12, leaf)
    return a


def chair(a, x, y):
    side = 1 if x < 80 else -1
    back = x - 12 * side
    a.oval("462639", x, y + 22, 16, 3)
    for dx, dy in [(-9, -3), (8, -3), (-11, 1), (10, 1)]:
        u = x + dx * side
        a.path(ink, (u, y + dy), (u + dx // 4, y + 21 + dy), w=3)
        a.path("bc6b38", (u, y + dy), (u + dx // 4, y + 20 + dy))
    a.path(
        ink,
        (back, y),
        (back - 4 * side, y - 21),
        (back + 2 * side, y - 24),
        (back + 6 * side, y - 21),
        (back + 6 * side, y - 3),
        w=4,
    )
    a.path(
        "ec9747",
        (back, y),
        (back - 4 * side, y - 21),
        (back + 2 * side, y - 24),
        (back + 6 * side, y - 21),
    )
    a.oval(ink, x, y, 14, 5)
    a.oval("c6703b", x, y - 2, 13, 3)
    a.box("ffb359", x - 10, y, 20)


def table(a, x, y):
    a.oval("513338", x, y + 31, 16, 4)
    a.box(ink, x - 2, y, 5, 31)
    a.box("99614a", x - 1, y, 1, 29)
    for dy in [10, 24, 28]:
        a.oval("562e34", x, y + dy, 5, 2)
        a.box("d38751", x - 3, y + dy - 1, 5)
    a.oval("842f33", x, y + 3, 28, 8)
    a.oval("ea8d51", x, y, 28, 8)
    a.oval("ffe2a3", x, y - 2, 27, 7)
    a.oval("f8faf1", x + 8, y - 1, 9, 3)
    a.oval("b44824", x + 7, y - 2, 6, 2)
    a.oval("47a9ac", x - 4, y - 7, 3, 5)
    for i in range(5):
        u, v = x - 4 + r(-6, 6), y - r(12, 18)
        a.path("338154", (x - 4, y - 8), (u, v))
        a.oval(pick(rose), u, v, 2, 2)


def patisserie(a):
    """The corner bay: stone reveal, cut glass, pastry case and copper urn."""
    a.poly("53253a", (0, 163), (153, 166), (153, 251), (0, 312))
    a.poly("241f35", (0, 174), (144, 175), (144, 247), (0, 298))
    for x in range(6, 142, 9):
        a.box("542738", x, 175, 7, 74)
    for u in [6, 85, 126]:
        a.box("301f33", u, 166, 2, 24)
        a.oval("e87337", u, 189, 9, 4)
        a.oval("fff898", u, 191, 6, 3)
        a.box("ffc154", u - 7, 190, 14)
    for j in range(3):
        y = 211 + j * 16
        for k in range(6):
            x = 75 + k * 11
            if j == 1:
                a.oval("b34c33", x, y - 4, 6, 5)
                a.oval("e78f36", x, y - 6, 5, 3)
                a.box("ffe898", x - 2, y - 8, 4, 2)
            else:
                a.path("bf562b", (x - 3, y - 2), (x + 4, y - 13), w=7)
                a.path("ffd26c", (x - 4, y - 3), (x + 3, y - 13), w=3)
        a.box("2b2132", 69, y, 73, 4)
        a.box("bb633b", 69, y, 73)
    # Enamel boiler with a pressure dial, spout and handle.
    a.box("311c30", 2, 204, 23, 39)
    a.box("ad4832", 4, 207, 19, 29)
    a.box("ffc061", 6, 207, 4, 28)
    a.oval("d08449", 13, 207, 10, 4)
    a.oval("ffe596", 15, 215, 5, 5)
    a.path(ink, (15, 215), (17, 213))
    a.path("ed9846", (23, 223), (29, 223), (29, 228), w=3)
    a.box("ffe6a1", 25, 231, 8, 6)
    for x in range(150):
        y = 242 - int(x * 0.06)
        a.box("4b2131", x, y, 1, round(64 - x * 0.33))
        a.box("e39054", x, y, 1, 3)
        a.box("66303a", x, y + 4, 1, 8)
    for i in range(5):
        x = 6 + i * 22
        y = 263 - i * 3
        a.oval("dc9951", x + 9, y, 11, 3)
        a.box("f7c357", x + 2, y - 8, 14, 7)
        a.box("b94c3c", x + 2, y - 6, 14, 2)
        a.oval("ffecc1", x + 9, y - 9, 7, 3)
        a.oval("e33845", x + 9, y - 12, 2, 2)
    for y in [273, 290]:
        a.path("e79f64", (0, y), (143, y - 44), w=2)
    for x in [34, 69, 112, 141]:
        h = round(124 - x * 0.39)
        a.box("341c2d", x, 169, 5, h)
        a.box("c57343", x, 171, 1, h - 2)
    for x in [7, 80]:
        a.wash("8fe9f52b", [(x, 219), (x + 35, 177), (x + 47, 177), (x, 237)])
    # Recessed threshold, worn stone steps and an open paneled door.
    a.poly("233242", (149, 169), (222, 170), (222, 235), (149, 263))
    a.poly("70353b", (149, 169), (177, 177), (177, 247), (149, 262))
    a.poly("d8883b", (154, 179), (172, 185), (172, 210), (154, 214))
    a.box("fbe68a", 155, 218, 4, 11)
    a.box("b45830", 181, 179, 30, 38)
    for u in [183, 198]:
        a.box("ffbd5f", u, 180, 11, 24)
        a.box("fff29f", u, 181, 2, 20)
    for j in range(3):
        a.path("502738", (146, 254 + j * 5), (219, 228 + j * 4), w=5)
        a.path("e29760", (146, 252 + j * 5), (219, 226 + j * 4), w=2)
    for x in (144, 219):
        for y in range(174, round(315 - x * 0.37), 9):
            a.box("cd764c", x, y, 9, 8)
            a.box("fbb76c", x, y, 3, 8)
    # Exposed joists, vines and ornate cast-iron gallery.
    for x in range(0, 176, 7):
        v = 76 + int(x * 0.22)
        a.box("382033", x, v - 26, 2, 27)
        a.oval("fcb05c", x, v - 22, 1, 1)
        a.d.ellipse((x - 3, v - 18, x + 4, v - 9), outline="#42233a")
    for h in [48, 72, 78]:
        a.path("362035", (0, h), (178, h + 39), w=4)
        a.path("e48844", (0, h - 2), (178, h + 37))
    for x in [19, 96, 153]:
        y = 81 + int(x * 0.22)
        a.poly("633043", (x - 8, y), (x + 22, y + 6), (x, y + 20))
        a.path("d07243", (x - 7, y), (x, y + 16), (x + 17, y + 5), w=2)
    for x in range(7, 148, 13):
        a.vine(x, 73 + x // 5, r(7, 34), leaf, ["9160a2", "d384d4", "ffb3da"])


def baker(a, frame):
    x = 344 + frame * 35
    y = 476 + [0, 1, 2, 4, 4, 2, 1, 0][frame]
    a.oval("8f4340", x, y + 18, 12, 14)
    a.box("ffcf97", x - 7, y + 11, 15, 19)
    a.oval("412338", x, y, 9, 10)
    a.box("f79658", x - 2, y, 10, 8)
    a.box("421f33", x + 4, y + 2, 2, 2)
    for dx in [-6, 0, 6]:
        a.oval("ffe3a5", x + dx, y - 9, 6, 5)
    a.box("efaf70", x - 8, y - 7, 17, 4)
    a.path("ea8d5b", (x - 9, y + 14), (x - 7, y + 21), (x + 11, y + 14 + frame), w=4)


def upper_storey(a):
    # The street vanishing point in the portrait crop is (400-132, 161+144).
    wall = Art(294, 208)
    wall.im.paste(
        building(294, "f6b865").im.crop((0, 0, 294, 128)).resize((294, 208), 0)
    )
    a.facade(wall, -1, 130, (268, 305))
    for x, y, w in [(52, 25, 17), (96, 84, 11)]:
        a.box("983e36", x, y, w, 36)
        a.box("ed8751", x, y, w * 0.65, 36)
        a.box(ink, x - 2, y - 4, w + 4, 5)
        a.box("ffbd6b", x - 2, y - 5, w + 4, 2)
    for x in range(137):
        y = round(1.14 * x)
        h = round(26 * (1 - x / 268))
        a.box("592337", x, y - h, 1, h + 6)
        for j in range(4):
            v = y - h + j * h // 4
            a.box("b44031", x, v, 1, h // 4 - 1)
            if (x + j * 3) % 8:
                a.box("ff9152", x, v, 1, 2)
        a.box("ffc065", x, y, 1, 2)


def bakery():
    rng.seed(79)
    sky = Art()
    sky = sky.sky("morning", ["1c76c5", "6bcbef", "fffbc6", "b4e5f3", "fffde5"])
    a = Art(640, 504)
    for j, c in enumerate(["8dbac7", "64a2b2", "438e8b"]):
        a.ridge(120 + j * 14, 21 - j * 5, c, j * 0.6)
    a.houses(145, 230, 590, ["715c67", "ffd790", "ce6044", "fff4bc"], 6)
    a.box("ffd699", 426, 93, 18, 64)
    a.box("ba6752", 438, 93, 7, 65)
    for x in [429, 434, 440]:
        a.box("60364a", x, 101, 3, 10)
    a.poly("a34e3d", (422, 95), (435, 70), (448, 95))
    a.path(ink, (435, 72), (435, 62))
    a.path(ink, (432, 66), (438, 66))
    a.water(168, "7bdaec", "19637d", "fffdcf")
    for j in range(6):
        x = 309 + j * 34
        a.box("835464", x, 171, 5, 19)
        for i in range(4):
            a.d.arc((x + 2, 172 + i, x + 37, 197 + i), 180, 360, fill="#ad6850")
    a.box("e1a46b", 305, 169, 220, 5)
    a.box("683b49", 305, 168, 220)
    a.box("84535a", 0, 194, 640, 310)
    van = (400, 161)

    def project(slope, y):
        return round(van[0] + slope * (y - van[1]))

    y = 194
    row = 0
    while y < 504:
        h = 2 + (y - 194) // 11
        w = int(1.55 * h)
        for x in range(-r(1, w), 640, w):
            # Alternate half courses. Both edges of each stone converge
            # on the same point as the curb and the shop fronts.
            slope = ((x - 400) // w + (row % 2) * 0.5) * 0.16
            u = project(slope, y)
            right = project(slope + 0.16, y)
            lower = project(slope, y + h - 1)
            end = project(slope + 0.16, y + h - 1)
            chip = r(0, 2)
            c = pick(["d49979", "e8ae7f", "bf886f", "d6a082", "e1b28d", "ffc98f"])
            a.poly(
                c,
                (u, y),
                (right - 2, y),
                (end - 2, y + h - 1),
                (lower, y + h - 1),
            )
            if h > 4:
                a.box("875062", u, y, chip + 1)
                a.box("935758", end - 3, y + h - 1, 2)
                a.path("ffdc9a", (u + 2 + chip, y + 1), (u + r(3, w - 2), y + 1))
                a.box("a66f64", lower + 1, y + h - 1, end - lower - 3)
                if r(0, 8) == 1:
                    a.path(
                        "925851",
                        (u + 2, y),
                        (u + w // 2, y + h // 3),
                        (u + w // 2 - 2, y + h // 2),
                    )
            for j in range(h // 3):
                a.box(mix(c, ink, 0.12), u + r(1, w - 2), y + r(1, h - 1), r(1, 3))
        if y < 360 <= y + h:
            # Extra courses must not advance the landscape's scenery seed.
            state = rng.getstate()
        y += h
        row += 1
    rng.setstate(state)
    # Raised apron and a gutter of smaller setts on the street side.
    y = 194
    row = 0
    while y < 504:
        bottom = y + max(3, round((y - 161) ** 2 * 0.00075))
        for v in range(y, bottom):
            edge = project(-0.78, v)
            lip = project(-0.83, v)
            a.box("7e4446", 0, v, project(-0.74, v))
            a.box("e89f6d", lip, v, edge - lip)
            if v > y:
                a.box("ffda97", edge - 1, v, 2)
                a.box("bf7d64", 0, v, lip - 1)
                for j in range(1, 34):
                    seam = project(-0.83 - (j - 0.5 * (row % 2)) * 0.33, v)
                    if seam < 0:
                        break
                    a.box("965459", seam, v)
        y = bottom
        row += 1
    a.wash("4c325b80", [(0, 191), (346, 196), (229, 340), (0, 360)])
    a.wash("4b33696e", [(640, 182), (480, 205), (492, 225), (410, 360), (640, 360)])
    for x, y in [(20, 327), (134, 296), (620, 311), (540, 356), (397, 340)]:
        for j in range(120):
            u, v = x + r(-87, 84), y + r(-21, 21)
            a.wash("42264b55", [(u, v), (u + 9, v - 3), (u + 16, v), (u + 4, v + 4)])
    a.wash("4b33696e", [(410, 361), (640, 361), (640, 504), (323, 504)])
    sky.ground("morning", a.im.crop((132, 360, 452, 504)))
    street = Art()
    street.im.paste(a.im.crop((0, 0, 640, 360)))
    a = street
    a.facade(building(215, "d77650"), 640, 558, van)
    # Rooftops recede behind the bakery; leave a wedge of sky over the bridge.
    for x, y, w, h in [
        (332, 117, 34, 83),
        (286, 80, 46, 135),
        (452, 112, 31, 91),
        (483, 77, 42, 142),
        (525, 41, 62, 205),
    ]:
        a.box(["ffe3a1", "f5a765", "f3c487", "f18e60", "ffcf88"][x % 5], x, y, w, h)
        a.box("613245", x + 3, y - 21, 6, 23)
        a.box("ff9254", x + 2, y - 23, 9, 3)
        a.box("ad5550", x, y, w // 4, h)
        for u in range(x + 4, x + w - 4, 11):
            for v in range(y + 6, y + h - 8, 19):
                a.box("552f47", u, v, 6, 12)
                a.box("429187", u + 1, v, 3, 9)
                a.box("ec8156", u - 1, v + 11, 9, 2)
                if (u + v) % 3 == 0:
                    a.box("233846", u - 2, v, 3, 10)
                    a.box("2b695a", u - 1, v, 1, 9)
                    a.box("37563c", u, v + 9, 7, 3)
                    a.box("ff5671", u + 2, v + 8, 3, 2)
        a.poly("88353b", (x - 5, y), (x + w // 2, y - w * 0.5), (x + w + 8, y))
        a.path(
            "e87639",
            (x - 5, y - 2),
            (x + w // 2, y - w * 0.5 - 2),
            (x + w + 8, y - 2),
            w=3,
        )
        a.box(ink, x, y + h - 27, w, 27)
        for k in range(x, x + w, 8):
            a.box("eb8e4a", k + 1, y + h - 23, 5, 16)
            a.box("842f3a", k, y + h - 29, 8, 6)
        a.box("73393d", x - 3, y + h - 31, w + 6, 4)
        for k in range(0, w, 7):
            a.bush(x + k, y + h - 37, 5, leaf)
    # The shaded bookshop turns the opposite corner. Project the carved
    # timber, stone jambs and display together, including the underside.
    books = Art(142, 318)
    books.box("954a3e", 0, 0, 142, 318)
    for y in range(0, 318, 12):
        for x in range(-12 if y % 24 else 0, 142, 25):
            books.box(pick(["d78051", "c1694d", "e98d56"]), x, y, 24, 11)
            books.box("ffbb6e", x, y, 23)
    for x in (13, 82):
        books.box("46253a", x, 13, 48, 97)
        books.box("295666", x + 5, 20, 37, 82)
        for k in range(9):
            books.box("366f70", x + 6, 24 + 8 * k, 36, 5)
        books.box("733342", x - 7, 107, 60, 9)
        books.box("e4955d", x - 8, 107, 62, 2)
    books.box("40253c", 0, 142, 142, 160)
    for i in range(4):
        for j in range(24):
            h = r(13, 25)
            books.box(
                pick(["4c7165", "ac563c", "cc9052", "64405a"]),
                j * 6,
                201 + i * 28 - h,
                5,
                h,
            )
            books.box("fab85a", j * 6, 198 + i * 28, 4)
        books.box("a84b36", 0, 201 + i * 28, 142, 3)
    for x in (0, 65, 128):
        books.box("13283c", x, 130, 12, 183)
        books.box("337072", x + 2, 130, 3, 178)
    for y in (123, 133, 162, 288, 302):
        books.box("1d3341", 0, y, 142, 9)
        books.box("50827b", 0, y, 142, 3)
    a.facade(books, 640, 566, van)
    a.facade(building(368, "f6b865", True), -1, 302, van)
    patisserie(a)
    for u in range(0, 294, 14):
        k = (400 - u) / 400
        x = u - 12 * k
        y = 161 + 3 * k
        X = u + 14 - 12 * k
        c = "fa5441" if u % 28 else "ffefb8"
        a.poly(c, (u, 161 - 34 * k), (u + 14, 161 - 34 * (k - 0.035)), (X, y), (x, y))
        a.path("ffcd73", (x, y), (X, y))
    for j in range(34):
        x = r(0, 293)
        y = 122 + int(x * 0.098)
        a.wash("43203e42", [(x, y), (x + 8, y + 4), (x + 13, y + 12), (x, y + 6)])
    for x in [285, 336, 473, 522]:
        for v in [122, 151]:
            a.box("713142", x - 3, v, 39, 4)
            for j in range(9):
                a.box(ink, x + j * 4, v - 9, 1, 9)
                a.box(pick(rose), x + j * 4, v - 4, 3, 3)
            a.box(ink, x - 2, v - 10, 37, 2)
    a.path(ink, (616, 95), (589, 114), (541, 114), w=4)
    a.path("ffc35a", (615, 93), (589, 112), (543, 112))
    for x in [550, 578]:
        a.box(ink, x, 114, 2, 18)
    for radius, tone in [(24, ink), (21, "b6653d"), (19, "ffd078"), (17, "56313a")]:
        a.oval(tone, 564, 146, radius, radius)
    for side in [-1, 1]:
        a.poly(
            "ffdc89",
            (564, 141),
            (564 + side * 12, 137),
            (564 + side * 12, 150),
            (564, 154),
        )
        a.path("ad5e42", (564 + side, 149), (564 + side * 9, 146))
    a.box("6e3441", 563, 141, 2, 15)
    # Laundry on a bowed wire across a side alley.
    for x in range(464, 540):
        y = round(78 + 11 * sin((x - 464) / 25))
        a.box(ink, x, y)
        for start, tone, h in [
            (475, "ffe6bb", 16),
            (490, "e2644b", 12),
            (506, "fdc97a", 19),
        ]:
            if start <= x < start + 12:
                a.box(tone, x, y + 1, 1, h)
                if (x - start) % 5 == 1:
                    a.box("cb7559", x, y + 1, 1, h - 2)
    for i in range(32):
        u = 300 + i * 6
        v = 91 + i - 0.038 * i * i
        a.box("49303b", u, v, 6)
        if i % 3 == 1:
            a.box("fff9c4", u, v + 1, 3, 4)
    # Bolt the projecting ironwork to the ochre pier between the shutters.
    a.box(ink, 119, 48, 10, 46)
    a.box("8e4940", 121, 49, 6, 43)
    a.box("b76943", 121, 49, 1, 42)
    for v in (51, 77, 88):
        a.box("ffca69", 122, v, 3, 3)
    a.path(ink, (125, 73), (182, 54), (275, 61), w=4)
    a.path(ink, (124, 54), (182, 54), w=4)
    a.path("df9550", (126, 52), (182, 52), (275, 59))
    a.path("b66b44", (126, 71), (178, 54))
    a.oval(ink, 276, 61, 4, 4)
    a.oval("efb152", 276, 61, 2, 2)
    for x in [194, 262]:
        v = 55 + (x - 194) // 14
        a.box(ink, x, v, 3, 86 - v)
        a.box("ca8249", x + 1, v + 2, 1, 79 - v)
        a.oval(ink, x + 1, 81, 3, 4)
        a.oval("ffbc5c", x + 1, 81, 1, 2)
    a.d.rounded_rectangle(
        (182, 83, 279, 118), radius=8, fill="#512631", outline="#261d32", width=3
    )
    a.d.rounded_rectangle((186, 87, 275, 114), radius=5, outline="#ffba50")
    for i, ch in enumerate(
        [
            "1e111e111e",
            "0e111f1111",
            "11121c1211",
            "1f101e101f",
            "1e111e1211",
            "11110a0404",
        ]
    ):
        # Small engraved pixel type, no platform fonts.
        for j, row in enumerate(ch[k : k + 2] for k in range(0, 10, 2)):
            for k in range(5):
                if int(row, 16) & (16 >> k):
                    a.box("ffe39a", 196 + i * 12 + k * 2, 95 + j * 2, 2, 2)
    for x, y in [(320, 204), (512, 216), (567, 240), (604, 251), (69, 299), (279, 213)]:
        s = 8 + (y - 194) // 4
        a.oval(ink, x, y, s, 4)
        a.box("9d432e", x - s * 0.62, y - s, s * 1.24, s)
        a.box("f08e49", x - s * 0.48, y - s, s * 0.37, s)
        a.box("612333", x - s * 0.75, y - s - 4, s * 1.5, 6)
        for j in range(8):
            u = x + r(-s, s)
            v = y - s - r(4, s + 7)
            a.bush(u, v, s // 2, leaf)
            for _ in range(8):
                a.box(pick(rose), u + r(-6, 5), v + r(-5, 4), 3, 3)
    # The furniture is packed separately so the table can occlude the
    # actors' knees while leaving their hands above the rim.
    furniture = Art(160, 80)
    for u in [44, 116]:
        chair(furniture, u, 39)
    desk = Art(80, 80)
    table(desk, 40, 30)
    # Basket bicycle, cast iron lamp and vines framing the view
    street = a
    a = Art()
    a.oval("533647", 512, 277, 53, 4)
    for x in [485, 539]:
        for j in range(12):
            a.path(
                "836367", (x, 257), (x + 19 * cos(j * 0.524), 257 + 19 * sin(j * 0.524))
            )
        a.d.ellipse((x - 20, 237, x + 20, 277), outline="#261b2c", width=3)
    a.path(
        "153348",
        (485, 257),
        (500, 230),
        (531, 232),
        (510, 257),
        (485, 257),
        (531, 232),
        (539, 257),
        w=3,
    )
    a.path("3ab3a5", (485, 256), (500, 230), (531, 232), (510, 256), (485, 256))
    a.path(ink, (510, 257), (496, 224), (488, 224), (504, 224), w=3)
    a.path(ink, (531, 232), (526, 219), (536, 217), w=2)
    for j in range(5):
        a.box("dc8552", 472, 217 + j * 3, 20, 2)
    a.bush(482, 213, 10, leaf)
    a.oval("663948", 509, 256, 6, 6)
    a.path(
        "352437", (485, 255), (509, 250), (514, 257), (510, 262), (485, 259), (485, 255)
    )
    a.path("ce865d", (485, 254), (508, 249))
    a.path("ffe19a", (502, 247), (516, 265), (524, 265), w=2)
    a.box(ink, 495, 245, 9, 3)
    a.path(ink, (519, 256), (515, 277), w=2)
    for j in range(12):
        a.box(pick(rose), r(470, 492), r(205, 215), 3, 2)
    bike = a.im.crop((457, 196, 567, 283)).resize((94, 74), 0)
    a = street
    a.im.alpha_composite(bike, (465, 209))
    a.box(ink, 458, 123, 4, 83)
    a.box(ink, 455, 190, 10, 18)
    a.box(ink, 453, 106, 14, 20)
    a.box("fcd17c", 455, 109, 10, 13)
    a.poly(ink, (449, 107), (460, 94), (471, 107))
    # Replay the right-hand branches above the crop without changing the landscape seed.
    crown = Art(48, 48)
    for j in range(90):
        x = r(0, 640)
        if 240 < x < 441:
            continue
        y = r(-28, 24) + max(0, x - 545) * 0.68
        if 441 <= x < 480:
            state = rng.getstate()
            crown.bush(x - 404, y + 48, 22, leaf)
            rng.setstate(state)
        a.bush(x, y, 22, leaf)
        if j % 2:
            a.vine(x, y + 14, r(15, 49), leaf, ["814684", "f5b6e4", "bb75cf"])
    sky.im.paste(exposure(crown.im, "morning"), (272, 552))
    sky.save("morning-sky")
    for j in range(48):
        x = pick([r(0, 85), r(560, 640)])
        y = r(322, 372)
        a.bush(x, y, 21, leaf)
        for _ in range(6):
            a.box(pick(rose), x + r(-7, 7), y - r(6, 16), 4, 3)
    atlas = Art(640, 600)
    atlas.im.alpha_composite(a.im)
    atlas.im.alpha_composite(furniture.im, (320, 520))
    atlas.im.alpha_composite(desk.im, (480, 520))
    for frame in range(8):
        baker(atlas, frame)
    # Tiny foreground actors have their own scale and silhouette.
    for i in range(8):
        x = 325 + 36 * i
        lift = [0, 0, 1, 3, 5, 4, 1, 0][i]
        atlas.oval("714456", x + 15, 381, 12, 1)
        for dx in [13, 17]:
            atlas.box("b44132", x + dx, 378, 1, 5)
        atlas.poly("32304b", (x + 2, 370), (x + 20, 374), (x + 14, 379))
        atlas.oval("444264", x + 16, 374, 9, 6)
        atlas.oval("9298b4", x + 13, 373, 7, 4)
        atlas.path("50415f", (x + 8, 370), (x + 12, 375), w=2)
        atlas.oval("345567", x + 22, 371 + lift, 4, 6)
        atlas.oval("393951", x + 23 + lift, 367 + lift * 2, 4, 4)
        atlas.box("ffbd64", x + 26 + lift, 368 + lift * 2, 4, 2)
        atlas.box("fff4ce", x + 24 + lift, 366 + lift * 2)
        # Ginger tabby with a curling tail, breathing and blinking.
        x = 326 + 38 * i
        atlas.oval("693442", x + 19, 418, 17, 3)
        atlas.path("923b2f", (x + 20, 413), (x + 6, 416), (x + 4, 412 - lift), w=4)
        atlas.oval("cc5027", x + 18, 412, 12, 7)
        atlas.oval("f88a39", x + 19, 410, 11, 5)
        for j in [11, 15, 19]:
            atlas.box("ae3b28", x + j, 406, 2, 4)
        atlas.poly(
            "d05029",
            (x + 22, 412),
            (x + 22, 399),
            (x + 28, 404),
            (x + 34, 399),
            (x + 35, 412),
        )
        atlas.oval("ff963c", x + 28, 409, 7, 6)
        atlas.oval("fff3bd", x + 28, 412, 5, 3)
        for j in [24, 30]:
            atlas.box("602038", x + j, 408, 3, 2 if i == 4 else 1)
            atlas.oval("ffe194", x + j, 417, 3, 2)
        atlas.box("813040", x + 27, 411, 3, 2)
    people(
        atlas,
        [
            "coffee",
            "paper",
            "waiter",
            "traveler:downhill",
            "friend",
            "guest",
            "waiter:back",
            "traveler:uphill",
            "traveler:quay",
        ],
    ).save("morning")


if __name__ == "__main__":
    bakery()
