"""Two views of the same bay: the promenade and the headland above it."""

from itertools import pairwise
from math import cos, pi, sin

from art import Art, ink, mix, pick, r, rng
from light import exposure
from people import people


def coast(night):
    rng.seed(12 if night else 37)
    name = "night" if night else "evening"
    sky = Art()
    sky.sky(
        name,
        ["080d33", "273679", "60bade", "36468a", "1c2864"]
        if night
        else ["553074", "e85774", "ffbc51", "944777", "ffaf70"],
        night,
    ).save(name + "-sky")
    a = Art()
    y = 175
    a.water(
        y,
        *(["3c7fba", "09122e", "96dcf3"] if night else [None, "251d50", "fff4cb"]),
    )
    for x in range(640):
        height = max(0, abs(x - 335) * 0.34 - 62 + 5 * sin(x / 14) + 3 * cos(x / 5))
        if height:
            a.box("293671" if night else "ac4366", x, y - height, 1, height + 1)
    if night:
        cliff(a)
    else:
        beach(a)
        # The shore furniture masks moving water in both lighting states.
        props = Art()
        promenade(props)
        a.im.alpha_composite(props.im)
        atlas = Art(640, 360 + 2 * 144)
        atlas.im.paste(a.im)
        lit = exposure(props.im, name)
        for i in range(2):
            atlas.im.paste(
                lit.crop((0, 175 + i * 360, 640, 319 + i * 360)),
                (0, 360 + i * 144),
            )
        a = atlas
    people(a, ["traveler" if not night else "commuter:keeper"]).save(name)


def cliff(a):
    shadow = "0a1231"
    for x in range(640):
        h = 124 + x * 0.29 + 9 * sin(x / 32) + 4 * sin(x / 9)
        if x < 346:
            a.box("11214a", x, h - 17, 1, 237 - h + 17)
            a.box("26457a", x, h - 17, 1, r(1, 6))
        if x > 475:
            v = min(204, 205 + (475 - x) * 0.34 + 6 * sin(x / 11))
            a.box("132755", x, v, 1, 206 - v)
    a.houses(165, 524, 640, ["091535", "30365f", "17204d", "ffcd72"], 7)
    for x in range(484, 640, 9):
        a.box("172147", x, 198, 4, 10)
        a.box("f8ba66", x, 198, 2, 2)
    a.path("121630", (476, 202), (640, 202), w=3)
    for x in [512, 558, 609]:
        a.path("101637", (x, 205), (x + 5, 210), (x + 23, 210), (x + 29, 205), w=3)
        a.path("523857", (x + 11, 207), (x + 11, 179))
        a.path("a28485", (x + 2, 204), (x + 11, 184), (x + 21, 204))
        a.box("ffda77", x + 11, 180, 2, 2)
    for j in range(48):
        x = r(0, 348)
        y = 201 + x * 0.12 + r(-5, 10)
        a.poly(
            shadow,
            (x - 10, y),
            (x - 3, y - 13),
            (x + 15, y - 17),
            (x + 26, y),
            (x + 9, y + 7),
        )
        a.path("437ab1", (x - 10, y), (x - 3, y - 13), (x + 15, y - 17))
        a.box("bdeeff", x - 7, y + 6, r(7, 30))
    # Broken basalt shelves. Silhouettes overlap; only the sea-facing
    # bevels pick up the blue of the moon.
    for x in range(318):
        h = int(153 + max(0, x - 238) * 0.85 + 7 * sin(x / 27))
        a.box(shadow, x, h, 1, 226 - h)
        for _ in range(3):
            a.box(
                pick(["203167", "344775", "131b42"]), x, h + r(1, 13), r(1, 5), r(3, 13)
            )
        a.box("49859a", x, h, 2, r(2, 7))
    for j in range(74):
        x = r(103, 310)
        y = int(170 + max(0, x - 238) * 0.63 + r(0, 38))
        w = r(9, 29)
        a.poly(
            "10193b",
            (x - w, y + 3),
            (x, y - 6),
            (x + 8, y),
            (x - 1, y + 22),
            (x - w, y + 17),
        )
        a.poly("1e3159", (x - w, y + 3), (x, y - 6), (x + 8, y), (x - 10, y + 4))
        a.path("385782", (x - w, y + 3), (x, y - 6), (x + 8, y))
        a.path("24385d", (x + 6, y + 1), (x + 2, y + 8), (x - 3, y + 9))
    for i in range(25):
        x = r(275, 351)
        a.box("83bfdf", x, r(239, 247), r(4, 16))
    # Lantern room and brick tower
    for j in range(100):
        w = round(11 + j * 0.072)
        for k in range(-w, w):
            bright = (k / w + 1) * 0.5
            c = (
                mix("263064", "c5f3ff", bright)
                if j // 22 % 2 == 0
                else mix("341845", "ce5063", bright)
            )
            if (j + round(2 * (k / w) ** 2)) % 6 == 0 or (k + j // 6 * 4) % 11 == 0:
                c = mix(c, ink, 0.24)
            a.box(c, 242 + k, 68 + j)
    for v in [81, 117, 149]:
        a.box(shadow, 244, v, 6, 11)
        a.box("ffba65", 245, v + 1, 4, 7)
    a.oval(shadow, 242, 66, 23, 5)
    a.oval("79d4f2", 242, 64, 23, 4)
    a.oval("193053", 242, 63, 22, 3)
    a.box("fda452", 229, 43, 26, 19)
    a.box("fff9b6", 231, 45, 22, 14)
    for x in [228, 235, 248, 255]:
        a.box(shadow, x, 41, 2, 22)
    a.poly(shadow, (220, 43), (241, 30), (263, 43))
    a.path("89d5f9", (242, 19), (242, 30), (263, 43))
    a.path("bccbec", (234, 24), (253, 24), (249, 21))
    a.poly("e46160", (234, 20), (239, 24), (234, 28))
    for u in [225, 235, 246, 255]:
        a.path("131833", (u, 67), (242, 79), w=2)
    for x in range(220, 265):
        d = round(4 * (1 - ((x - 242) / 22) ** 2) ** 0.5)
        a.box(shadow, x, 54 + d, 1, 10 if x % 5 == 0 else 2)
        a.box("9ad2ed", x, 54 + d)
    a.d.arc((224, 34, 259, 44), 0, 180, fill="#64a1c5", width=2)
    a.box(shadow, 237, 146, 10, 19)
    a.box("914154", 239, 149, 6, 15)
    a.box("414579", 156, 124, 73, 40)
    a.poly("241634", (144, 127), (162, 105), (209, 105), (235, 127))
    a.path("ab9aae", (145, 126), (162, 105), (209, 105), (235, 127))
    for j in range(5):
        for u in range(164 - j * 3, 206 + j * 4, 7):
            a.box(pick(["342849", "513254", "252341"]), u, 107 + j * 4, 6, 3)
    a.box("242344", 168, 93, 8, 19)
    a.box("4f4a71", 174, 93, 2, 19)
    a.box("7092ac", 166, 92, 12, 2)
    a.box(shadow, 155, 126, 76, 4)
    a.box(shadow, 188, 135, 11, 28)
    a.box("883e43", 190, 137, 7, 24)
    a.box("ffd771", 190, 138, 7, 9)
    a.box("ffad66", 189, 154, 2, 2)
    for x in [160, 179, 202, 214]:
        a.box(shadow, x, 132, 10, 14)
        a.box("ffab47", x + 2, 134, 6, 10)
        a.box("fff095", x + 3, 134, 2, 7)
        a.box("562845", x, 138, 10)
        a.box("7293ad", x - 1, 146, 12)
    for x in range(118, 254):
        y = 163 + round(4 * sin(x / 22))
        a.box("111b41", x, y, 1, 10)
        a.box("466891", x, y, 1, r(1, 3))
    a.fence(143, 158, 186, 163, 14, shadow, "7099ba", bays=4, far=12)
    a.fence(201, 165, 263, 171, 12, shadow, "7099ba", bays=5, far=9)
    for x in range(640):
        v = 257 + 25 * sin(x / 136) + 31 * sin(x / 230) - max(0, 155 - x) * 0.9
        a.box("101939", x, v, 1, 360 - v)
        if x % 3 == 0:
            a.bush(x, v, 10, ["0a1230", "17294a", "254169", "468599"])
    headland_walk(a)
    a.oval(shadow, 410, 319, 66, 7)
    for x in [364, 446]:
        y = 294 - (x - 364) // 8
        a.path(shadow, (x, y - 29), (x + 3, y), (x, y + 24), w=5)
        a.path("526894", (x, y - 29), (x + 3, y), (x, y + 24))
        a.path(shadow, (x + 3, y), (x + 14, y + 6), (x + 16, y + 30), w=4)
    for j in range(3):
        y = 298 + 3 * j
        a.path(shadow, (355 + 4 * j, y), (457 + 4 * j, y - 13), w=4)
        a.path("587ba9", (355 + 4 * j, y - 1), (457 + 4 * j, y - 14))
    for y in [270, 281, 292]:
        a.path(shadow, (350, y), (459, y - 14), w=9)
        a.path("7895b1", (350, y - 4), (459, y - 18))
        a.path("273461", (350, y + 1), (459, y - 13), w=2)
    # Inset plaque follows the middle slat, with a moonlit bevel and two pins.
    for x in range(394, 412):
        y = 281 - round((x - 350) * 14 / 109)
        a.box("090f26", x, y - 3, 1, 7)
        if 394 < x < 411:
            a.box("726476", x, y - 2, 1, 4)
            a.box("a7adc1", x, y - 2)
            a.box("453952", x, y + 2)
        if x in (396, 409):
            a.box("e1cda4", x, y)
        if 398 < x < 407:
            a.box("443849", x, y)
    for j in range(128):
        x = r(0, 640)
        if 106 < x < 298:
            continue
        h = r(326, 371) - max(0, x - 450) * 0.48
        a.bush(x, h, 15, ["050f26", "102344", "263966", "4e77a8"])
        for _ in range(12):
            u = x + r(-18, 16)
            v = h - r(4, 33)
            a.path(pick(["182750", "3b6080"]), (x, h), (u, v))
            if r(0, 3) == 0:
                a.box(pick(["ffda81", "c49bfc", "7aa9ed"]), u, v, 2, 2)


def headland_walk(a):
    # Follow the contours down to a raised stone causeway, then widen
    # into the near meadow. The outside wall carries the path across water.
    bends = [
        (161, 194, 5),
        (178, 184, 7),
        (211, 153, 10),
        (230, 181, 14),
        (266, 249, 23),
        (313, 156, 44),
        (360, 216, 97),
    ]
    last = None
    for (y0, x0, w0), (y1, x1, w1) in pairwise(bends):
        for y in range(y0, y1):
            t = (y - y0) / (y1 - y0)
            x = round(x0 + (x1 - x0) * (0.5 - 0.5 * cos(pi * t)))
            w = round(w0 + (w1 - w0) * t)
            left, right = x - w, x + w
            if y < 295:
                h = min(23, 5 + int((y - 161) * 0.16), 295 - y)
                a.box("091533", left - 3, y, 2 * w + 7, h)
                for k in range(3, h, 4):
                    a.box("26355a", left - 2, y + k, 2 * w + 5, 3)
                    for joint in range(left + (k % 8), right, 8):
                        a.box("111a3a", joint, y + k, 1, 3)
            a.box("323454", left, y, 2 * w + 1)
            stairs = y < 211
            if not stairs or y % 4 < 2:
                a.box("60658b" if stairs else "474c71", left + 1, y, 2 * w - 1)
                if stairs and y % 4 == 0:
                    a.box("9aa8c1", left + 2, y, 2 * w - 4)
                for _ in range(w // 6):
                    a.box(
                        pick(["343d63", "6d7395", "52597f"]),
                        r(left + 1, right - 3),
                        y,
                        r(1, 3),
                    )
            for edge in (left, right):
                if y < 284:
                    a.box("1b2448", edge - 2, y, 5)
                    if y % 5:
                        a.box("8192b0", edge - 1, y, 3)
                if (y < 226 or y >= 280) and y % 3 == 0:
                    a.bush(
                        edge + r(-3, 3),
                        y,
                        max(3, w // 7),
                        ["091630", "162845", "295169", "558093"],
                    )
            if 224 <= y <= 280 and y % 8 == 0:
                top = (right, y - 12 - (y - 224) // 6)
                a.path("0b1534", top, (right, y), w=3)
                a.path("869dc0", top, (right, y))
                if last:
                    a.path("101734", last, top, w=3)
                    a.path("91adce", last, top)
                last = top


def beach(a):
    for x in range(640):
        h = round(274 + sin(x / 99) * 19 - (x - 300) * 0.13)
        a.box("ee8156", x, h, 1, 360 - h)
        a.box("ffcd82", x, h, 2, 3)
        for _ in range(6):
            a.box(pick(["f99a62", "c35951", "ae4849"]), x, r(h, 359), r(1, 6))
        if x > 484:
            y = 182 - (x - 484) * 0.25 + 5 * sin(x / 19)
            a.box("612855", x, y, 1, 191 - y)
    a.poly("5a284c", (534, 172), (538, 125), (545, 125), (550, 172))
    a.poly("ffbd85", (540, 131), (544, 131), (547, 160), (538, 160))
    for y in [136, 149]:
        a.box("ad3441", 538, y, 9, 5)
    a.box("ffe09b", 537, 126, 9, 4)
    a.poly("602149", (534, 125), (541, 119), (549, 125))
    a.poly(
        "652244", (481, 188), (511, 169), (544, 157), (594, 155), (640, 178), (640, 191)
    )
    a.box("58224c", 550, 147, 21, 16)
    a.poly("412042", (546, 148), (552, 140), (566, 140), (575, 148))
    for u in [553, 560, 565]:
        a.box("ffae61", u, 150, 3, 6)
    a.box("632244", 0, 127, 151, 131)
    for x in range(0, 151, 27):
        a.box("fb7544", x, 138, 23, 67)
        a.box("ffca58", x + 1, 140, 21, 29)
        for j in range(4):
            a.box("9c3039", x + r(0, 18), r(175, 190), 4, 15)
        a.box(ink, x, 164, 24, 3)
        a.box(ink, x + 10, 136, 2, 67)
    for j in range(11):
        a.box("ad4035", 0, 210 + j * 4, 146, 3)
    a.poly("341936", (0, 48), (113, 70), (187, 132), (0, 138))
    for i in range(13):
        x = 14 * i
        a.path("9c3444", (x * 0.62, 52 + x * 0.1), (x, 134), w=2)
    a.path("f98c42", (0, 47), (113, 69), (187, 131), w=3)
    a.box(ink, 0, 132, 183, 6)
    for j in range(144):
        x = 112 + j
        v = round(90 + j * 0.30 + 25 * sin(j / 144 * 3.14))
        a.box(ink, x, v, 2, 2)
        if j % 16 == 0:
            a.box(ink, x, v, 1, 7)
            a.oval("ffcf62", x, v + 7, 3, 4)
    a.path(ink, (256, 133), (256, 245), w=3)
    a.path("fc9654", (258, 134), (258, 245))
    for x in range(8, 146, 26):
        a.box("792b38", x, 166, 21, 37)
        for i in range(3):
            a.box("ffa644", x + 3 + i * 6, 178 + i, 4, 9)
            a.box("ffdf80", x + 4 + i * 6, 174 + i, 2, 6)
        a.box("311833", x, 188, 23, 4)
        a.box("ffb956", x, 188, 22)
    # Open serving hatch: pendant lights, shelves, stemware and a tiled bar.
    a.box("481c34", 7, 138, 130, 64)
    for y in [159, 181]:
        a.box("ad4a36", 9, y, 124, 4)
        a.box("ff9954", 9, y, 124)
        for i in range(16):
            u = 11 + i * 8
            if i % 7 == 0:
                continue
            h = r(6, 12)
            a.box(pick(["d86337", "8e3733", "478278", "f79d4d"]), u, y - h, 5, h)
            a.box("ffa154", u + 1, y - h - 3, 2, 6)
            a.box("ffd07e", u + 1, y - 5, 4, 2)
    for u in (26, 73, 116):
        a.box(ink, u, 138, 2, 16)
        a.oval("ffae50", u, 154, 5, 7)
        a.poly("b33e34", (u - 11, 154), (u, 146), (u + 11, 154))
        a.box("fff6b6", u - 3, 154, 6, 4)
    a.box("36172e", 0, 197, 161, 11)
    a.box("ffb453", 0, 197, 161, 3)
    for x in range(5, 150, 13):
        a.box("c25439", x, 210, 11, 28)
        a.box("eb8046", x, 210, 2, 26)
    for x in (18, 58, 105):
        a.box("f6a847", x, 186, 2, 10)
        a.box("ffe298", x - 3, 184, 9, 6)
        a.box("ffd375", x - 3, 195, 9)


def promenade(a):
    for x, y, s in [(615, 254, 0.73), (522, 275, 1.09)]:
        for u in range(x - round(44 * s), x + round(44 * s)):
            assert y + 8 * s > 274 + 19 * sin(u / 99) - (u - 300) * 0.13 + 25
        a.oval("ad4947", x + 13, y + 9, int(55 * s), int(7 * s))
        a.path("9c424c", (x, y + 8), (x + 48, y + 23), w=3)
        a.box(ink, x, y - 62 * s, 3, 71 * s)
        a.oval("682240", x, y - 42 * s, 55 * s, 8 * s)
        a.oval("ffc374", x, y - 66 * s, 3, 3)
        for j in range(6):
            u = x - 55 * s + j * 18 * s
            v = y - (42 - 7 * sin(j * pi / 6)) * s
            end = y - (42 - 7 * sin((j + 1) * pi / 6)) * s
            a.poly(
                "b53541" if j % 2 == 0 else "ff9456",
                (x, y - 66 * s),
                (u, v),
                (u + 19 * s, end),
            )
            a.path("ffb361", (x, y - 66 * s), (u, v))
            a.oval(
                "91243c" if j % 2 == 0 else "df593a",
                u + 9 * s,
                (v + end) / 2,
                int(9 * s),
                5,
            )
        for u in [x - 43 * s, x + 7 * s]:

            def pt(dx, dy, u=u, s=s, y=y):
                return u + s * dx, y + s * dy

            a.poly("bc4635", pt(0, -19), pt(11, -21), pt(21, -7), pt(9, -4))
            a.poly("e67746", pt(9, -4), pt(21, -7), pt(42, -7), pt(32, -4))
            for offset in [8, 0]:
                a.path(
                    ink,
                    pt(offset, -19),
                    pt(offset + 9, -3),
                    pt(offset + 32, -3),
                    pt(offset + 36, 8),
                    w=2,
                )
                a.path(ink, pt(offset + 5, 8), pt(offset + 14, -3), w=2)
            a.path("f7b662", pt(0, -20), pt(9, -5), pt(32, -5))
    a.poly("883449", (466, 317), (497, 296), (558, 306), (534, 327))
    for i in range(5):
        a.path(
            "ffb156", (471 + i * 11, 315 + i * 1.8), (499 + i * 11, 298 + i * 1.8), w=3
        )
    a.box("43203a", 510, 303, 13, 8)
    a.box("fff2bd", 511, 302, 11, 6)
    a.box("ba5041", 516, 302, 2, 6)

    # Deck, stringer and post sockets share the same receding edge.
    def edge(y):
        return round(278 - 1.55 * (y - 235))

    for y in (241, 257, 270, 294, 326):
        u = edge(y) - 4
        base = max(y + 16, round(278 + 19 * sin(u / 99) - (u - 300) * 0.13))
        a.oval("642442", u, base, 13, 3)
        a.box("35152f", u - 5, y, 10, base - y)
        a.box("9a4541", u + 2, y, 3, base - y)
        a.path("4b1d33", (u, base - 5), (u - 32, y + 18), w=4)
        a.box("ed9157", u - 7, base, 16)
    a.poly("401b35", (0, 235), (278, 235), (278, 247), (edge(360) + 20, 360), (0, 360))
    for i in range(13):
        y = round(235 + i**2 * 0.84)
        bottom = round(235 + (i + 1) ** 2 * 0.84) - 1
        a.poly(
            pick(["87333b", "702941", "4e2240"]),
            (0, y),
            (edge(y), y),
            (edge(bottom), bottom),
            (0, bottom),
        )
        a.box("d8784d", 0, y, edge(y))
        for x in range(16, edge(bottom) - 6, 49):
            if bottom - y > 2:
                a.box("442033", x, y + 2, 2, 2)
    a.path("ec9653", (278, 235), (edge(360), 360), w=3)
    a.path("6c293a", (278, 243), (edge(360) + 12, 360), w=3)

    # A short landing bridges the fascia. Tread noses run parallel to the
    # deck edge, with their near ends carried by a recessed stringer.
    def stair(x, y):
        return edge(275) + x, 275 + y

    a.oval("783343", 218, 316, 41, 4)
    for x, y in [(-12, 24), (6, 32)]:
        a.box("371932", *stair(x, y), 5, 42 - y)
        a.box("83403d", *stair(x + 4, y), 1, 42 - y)
        a.path("532037", stair(x, 41), stair(x + 11, y), w=3)
    a.path("361633", stair(-29, 22), stair(24, 43), w=6)
    a.path("81333c", stair(-29, 23), stair(24, 44), w=2)
    for i in range(6):
        x, y = (0, 0) if i == 0 else (18 + (i - 1) * 7, i * 4)
        width = 18 if i == 0 else 7
        nose = x + width
        a.poly(
            "a1493e",
            stair(x, y),
            stair(nose, y),
            stair(nose - 31, y + 20),
            stair(x - 31, y + 20),
        )
        a.poly(
            "562139",
            stair(nose, y),
            stair(nose, y + 4),
            stair(nose - 31, y + 24),
            stair(nose - 31, y + 20),
        )
        a.box("361633", *stair(x - 31, y + 20), width + 1, 5)
        a.path("ffb261", stair(nose, y), stair(nose - 31, y + 20))
        a.box("d8784d", *stair(x - 31, y + 20), width)
    for x in (6, 12):
        a.path("67303a", stair(x, 0), stair(x - 31, 20))
    a.poly("4c1c32", stair(70, 24), stair(70, 27), stair(36, 49), stair(36, 46))
    a.poly("a1493e", stair(53, 24), stair(70, 24), stair(36, 46), stair(19, 46))
    for x in (53, 61, 69):
        a.path("ec9653", stair(x, 24), stair(x - 34, 46))
    a.box("4c1c32", *stair(19, 46), 18, 3)
    a.box(ink, 254, 231, 5, 14)
    for x in [54, 97, 136]:
        a.oval("492036", x, 251, 18, 4)
        for dx in [-1, 1]:
            a.path(ink, (x + dx * 7, 221), (x + dx * 12, 251), w=4)
        a.box("371932", x - 9, 239, 19, 3)
        a.oval("341931", x, 223, 16, 6)
        a.oval("c05536", x, 220, 16, 5)
        a.box("ffab56", x - 10, 217, 21, 2)
    for start, end, bays in [(235, 271, 4), (309, 362, 5)]:
        a.fence(
            edge(end) - 3,
            end,
            edge(start) - 3,
            start,
            (end - 175) / 4,
            "331932",
            "ef8b54",
            bays=bays,
            far=(start - 175) / 4,
        )
    for j in range(55):
        x = r(0, 640)
        if 82 < x < 460:
            continue
        a.bush(x, r(330, 375), 21, ["2f1438", "501a3a", "8e3044", "ec7047"])
    for x, h in [(33, 48), (602, 75), (571, 113)]:
        a.path("381633", (x, 278), (x - 9, h + 68), (x, h), w=8)
        for y in range(h + 9, 276, 8):
            u = x - 9 * min((y - h) / 68, (278 - y) / (210 - h))
            a.path("853247", (u - 4, y), (u + 2, y + 2), w=2)
        for sign in [-1, 1]:
            for j, span in enumerate([26, 51, 73, 83, 56, 38]):
                for k in range(span):
                    u = x + k * sign
                    v = h - (1.9 - j * 0.36) * k + 1.12 * k * k / span
                    a.box("441a39", u, v, 2, 3)
                    if k % 3 == 0:
                        reach = int((1 - k / span) * r(10, 29))
                        a.path(
                            pick(["371a3a", "461635", "672040"]),
                            (u, v),
                            (u + sign * reach * 0.5, v + reach),
                            w=2,
                        )
                    if k < span * 0.7:
                        a.box("aa3d46", u, v - 1, 1)


if __name__ == "__main__":
    coast(False)
    coast(True)
