"""Harbor Line: oblique elevation, 8 pixels along for one down."""

from math import cos, hypot, pi, sin

from art import Art, ink, leaf, pick, r, rng
from people import people
from PIL import ImageDraw, ImageOps


def train(a, night):
    dark = "101326"
    red = "ae2739" if night else "ee4730"
    cream = "fda25a" if night else "ffebaf"
    # Side elevation, cab face and sliding door leaves, tucked below the actors.
    for x in [14, 44, 206, 236]:
        a.oval(dark, x, 534, 11, 11)
        a.oval("403749", x, 534, 8, 8)
        a.oval("897067", x, 534, 2, 2)
    a.box(dark, 0, 439, 256, 91)
    a.box(red, 3, 449, 250, 74)
    a.box("772639", 4, 518, 248, 5)
    a.box(cream, 3, 453, 250, 41)
    a.box(cream, 3, 510, 250, 4)
    a.box("5b3d53", 4, 438, 248, 8)
    a.box("b1887a", 9, 437, 238, 3)
    for x in [32, 174]:
        a.box(dark, x, 429, 48, 8)
        for j in range(11):
            a.box("a68878", x + j * 4, 431, 2, 4)
    for x in [7, 73, 101, 129, 157, 223]:
        a.box("6c3545", x, 457, 26, 34)
        a.box(dark, x + 1, 458, 24, 32)
        a.box("ffa951" if night else "32647e", x + 3, 460, 20, 27)
        a.box("fffcad" if night else "a7e5e9", x + 3, 460, 20, 3)
        a.box(dark, x + 2, 468, 22, 2)
        if x in (7, 101, 157, 223):
            h = x % 5
            a.oval("38243b", x + 14, 473 + h, 4, 5)
            a.oval("342843", x + 13, 486 + h, 8, 7)
            a.box("df9863", x + 10, 474 + h, 2, 4)
        else:
            a.box(cream, x + 12, 463, 1, 6)
            a.d.ellipse((x + 10, 469, x + 14, 473), outline="#ffdb91")
        a.path("fce696" if night else "68acbf", (x + 4, 476), (x + 9, 470), w=2)
        a.box("95203a", x, 499, 24, 2)
    for x in [36, 186]:
        a.box(dark, x, 455, 34, 68)
        a.box("754041" if night else "3e3044", x + 2, 458, 30, 59)
        a.box("e58246" if night else "876663", x + 4, 464, 26, 29)
        a.box(dark, x + 6, 465, 20, 22)
        a.box("934841" if night else "457998", x + 8, 467, 16, 17)
        a.box("ae4535", x + 5, 495, 25, 10)
        a.box("e99543", x + 5, 495, 25, 2)
        a.box(dark, x + 4, 505, 26, 5)
        for dx in [6, 23]:
            a.box("f3c98c", x + dx, 460, 1, 51)
            a.box("efe3b4", x + dx + 3, 459, 1, 7)
            a.d.ellipse((x + dx, 465, x + dx + 6, 471), outline="#ffdb91")
        a.box("ffc86c", x + 2, 458, 30, 2)
        a.box("d68348", x + 2, 516, 30, 3)
    for j in range(2):
        x = 360 + j * 16
        a.box(red, x, 455, 16, 66)
        a.box("6e243b", x, 455, 1, 66)
        a.box(dark, x + 2, 459, 12, 32)
        a.box("ffad5a" if night else "326583", x + 3, 461, 10, 28)
        a.box(cream, x, 510, 16, 4)
    a.d.rounded_rectangle((256, 439, 351, 530), 10, fill="#111328")
    a.d.rounded_rectangle((259, 442, 348, 520), 8, fill="#" + red)
    a.box(cream, 258, 457, 92, 44)
    a.box(dark, 260, 458, 88, 39)
    for x in [263, 306]:
        a.box("25203b" if night else "265376", x, 461, 38, 31)
        a.poly(
            "4c3650" if night else "5389a6",
            (x, 489),
            (x + 24, 461),
            (x + 35, 461),
            (x + 7, 492),
        )
        a.path(dark, (x + 6, 495), (x + 27, 475), w=2)
        a.box(dark, x + 8, 502, 23, 8)
        a.box("fff5ae", x + 10, 503, 19, 5)
    a.box(dark, 284, 446, 39, 10)
    a.oval(dark, 329, 478, 6, 7)
    a.box(dark, 322, 471, 16, 4)
    a.oval(dark, 329, 490, 10, 6)
    a.box("db985f", 323, 476, 2, 5)
    for x in (266, 333):
        a.box("782637", x, 448, 9, 6)
        a.box("ff8f52", x + 1, 449, 7, 3)
    for u in range(5):
        for j in range(3):
            a.box("ffb248", 287 + u * 7, 448 + j * 2, r(2, 6))
    a.box(cream, 259, 513, 89, 3)
    a.box(dark, 292, 517, 25, 17)
    a.box("635267", 298, 523, 14, 5)
    a.box("242237", 258, 521, 92, 12)
    for x in [264, 325]:
        a.box("110f21", x, 523, 17, 6)
        for j in range(3):
            a.box("615462", x + 2 + j * 5, 523, 2, 5)
    a.box("433547", 289, 518, 31, 12)
    a.box("100e20", 294, 520, 21, 10)
    a.box("967962", 297, 521, 15, 2)
    a.box("655562", 297, 524, 15, 6)
    a.box(cream, 294, 501, 19, 5)
    for x in [269, 311]:
        a.box("b89b7c" if night else "c9e6d6", x, 462, 25, 1)
    # Individual door rails, marker lights and louvres on the carriage sides.
    for x in [36, 186]:
        for u in [x, x + 33]:
            a.box("ffda84", u, 458, 1, 56)
        a.box("f5be74", x, 520, 33, 2)
    for x in range(4, 252, 6):
        a.box("cba07e", x, 443, 3, 1)
    for x in [14, 44, 206, 236]:
        a.box("302638", x - 7, 528, 15, 6)
        a.oval("1b182a", x, 534, 5, 5)
        a.oval("897067", x, 534, 3, 3)
        a.box("cda686", x - 2, 532, 4)
    for x in [65, 127]:
        a.box("302938", x, 530, 55, 10)
        for k in range(9):
            a.box("615363", x + 3 + k * 5, 532, 2, 5)
    for x in [282, 325]:
        a.d.rounded_rectangle((x - 12, 501, x + 12, 511), 5, fill="#501c32")
        for dx in [-5, 5]:
            a.oval("eb9250", x + dx, 506, 5, 4)
            a.oval("ffffc5", x + dx, 506, 3, 3)
    a.path("ff9561", (261, 455), (263, 447), (270, 444), (340, 444), (345, 448), w=2)
    a.box("a99585", 302, 459, 3, 37)


def railway(night):
    rng.seed(11 if night else 119)
    name = "late-night" if night else "afternoon"
    sky = Art()
    sky.sky(
        name,
        ["100d30", "362b60", "ea6554", "4a4377", "614380"]
        if night
        else ["085fba", "2eb8ee", "fff9c2", "9cdaf3", "fffee5"],
        night,
    ).save(name + "-sky")
    a = Art(640, 904)
    rng.seed(119)
    shadow = "131229" if night else "25334a"
    for i in range(2):
        a.ridge(
            135 + 18 * i,
            22,
            ["493775", "231d4a"][i] if night else ["80bcd9", "4c9ca9"][i],
            i * 1.6,
        )
    a.water(
        161, "b35b81" if night else "65ecd9", "1d1e52" if night else "1477c7", "ddfff9"
    )
    a.houses(
        159,
        0,
        207,
        ["28204d", "71374a", "382343", "ffb362"]
        if night
        else ["824051", "ffcc8d", "bb5035", "fffba3"],
        7,
    )
    for x in range(0, 235, 6):
        a.bush(
            x,
            182 + 4 * sin(x / 17),
            10,
            ["181836", "242148", "39326b", "92586b"] if night else leaf,
        )
    # Breakwater, harbor sailboats and the coastal road below the tracks.
    for x in range(640):
        y = 191 + x / 8
        a.box(shadow, x, y, 1, 360 - y)
        a.box("443454" if night else "91776b", x, y + 3, 1, 42)
        for _ in range(10):
            a.box(pick(["3b2e46", "5b4652", "736070"]), x, y + r(3, 42), 2)
    # Cape, the same white lantern and terracotta keeper's house as the bay.
    for x in range(481, 640):
        y = round(142 + (635 - x) * 0.23 + 4 * sin(x / 15))
        a.box("181a42" if night else "357489", x, y, 1, 182 - y)
        if x % 3 == 0:
            a.box("ec9960" if night else "a4f5ef", x, 184 + x % 5, 4)
    a.poly(shadow, (548, 166), (553, 126), (561, 126), (567, 166))
    a.poly(
        "9f8896" if night else "fff5ca", (555, 161), (556, 126), (560, 126), (564, 161)
    )
    for v in (138, 151):
        a.box("b33a47", 553, v, 10, 4)
    a.box(shadow, 549, 121, 16, 7)
    a.box("ffdc79", 552, 122, 10, 4)
    a.poly(shadow, (547, 120), (557, 114), (567, 120))
    a.box("635069" if night else "eac177", 567, 143, 21, 14)
    a.poly(
        "502a44" if night else "ab4845", (564, 144), (569, 137), (584, 137), (591, 144)
    )
    for x in [569, 575, 581]:
        a.box("ffd781" if night else shadow, x, 147, 3, 6)
    for x in [269, 375, 456]:
        y = r(170, 197)
        a.path(shadow, (x, y), (x + 18, y), w=2)
        a.poly(
            "ffc46e" if night else "fff7d3",
            (x + 10, y - 2),
            (x, y - 2),
            (x + 10, y - 14),
        )
        a.box("ffcd72" if night else "d4fffc", x + 5, y + 4, 12)

    # Cab spans (64,-10); rail centres span half that vector. Sleepers
    # extend a quarter gauge beyond each rail. Steel sits above the ties.
    for x in range(-80, 680, 14):
        y = 228 + (x + 4) // 8
        for h, col in [
            (4, ink),
            (1, "523849"),
            (0, "775350" if not night else "43304a"),
        ]:
            a.path(col, (x - 8, y + 1 + h), (x + 40, y - 6 + h), w=4)
        for u, v in [(x, y), (x + 32, y - 5)]:
            a.box(ink, u - 4, v - 2, 9, 5)
            for bolt in (-3, 3):
                a.box("c38363", u + bolt, v - 2, 2, 2)
    for x in range(640):
        y = 224 + (x + 4) // 8
        for rail in (y - 9, y):
            a.box(ink, x, rail, 1, 4)
            a.box("85484b", x, rail + 1, 1, 2)
            a.box("dd9891" if night else "fff4cd", x, rail, 1, 1)
        a.box(ink, x, y + 10, 1, 9)
        a.box("403357" if night else "c4966c", x, y + 14, 1, 360 - y)
        a.box("94717a" if night else "ffdc9a", x, y + 11, 1, 4)
        a.box("ffac52" if night else "ffe36c", x, y + 18, 1, 6)
        a.box(shadow, x, y + 24, 1, 2)
        if x % 7 < 2:
            a.box("b87044", x, y + 20, 2, 2)
    for k in range(5):
        a.path("332c4a" if night else "92624f", (0, 256 + 27 * k), (640, 336 + 27 * k))
    for x in range(0, 1100, 76):
        y = 251 + round(x / 8)
        a.path("272541" if night else "86584d", (x, y), (x - 704, y + 110))
        a.path("674567" if night else "f1bf83", (x + 2, y), (x - 702, y + 110))
    for _ in range(700):
        x = r(0, 639)
        a.box(
            pick(["342b53", "5c4166"] if night else ["e7af79", "ab795d"]),
            x,
            r(251 + x // 8, 359),
            r(1, 5),
        )
    if not night:
        a.wash("26244765", [(0, 179), (151, 213), (375, 360), (0, 360)])
    masts = [10, 170, 330, 490, 650]
    for x in masts:
        h = 42 + x / 8
        a.box(shadow, x, h, 5, 191 + x / 8 - h)
        a.box("714452" if night else "edb673", x, h, 1, 191 + x / 8 - h)
        a.box(shadow, x - 12, h + 7, 49, 4)
        a.path(shadow, (x, h + 34), (x + 29, h + 9), w=2)
        for j in range(4):
            a.box(shadow, x + 8 * j, h - 1, 3, 9)
            a.box("d59883", x + 8 * j, h + 3, 3)
        a.box(shadow, x - 4, 185 + x / 8, 13, 7)
        for u in range(x + 24, x + 184):
            y = 74 + u / 8
            gap = 26 - 12 * sin((u - x - 24) * pi / 160)
            a.box(shadow, u, y - gap, 1, gap + 1 if (u - x - 24) % 40 == 0 else 1)
    if night:
        for _ in range(490):
            x = r(0, 595)
            y = r(247, 359)
            if y > 251 + x / 8:
                a.box(pick(["bd6274", "665683", "433e73", "906373"]), x, y, r(1, 18))
    a.poly(shadow, (0, 0), (346, 0), (144, 87), (0, 105))
    for x in range(65, 346, 70):
        y = 143 - x * 0.43
        a.path("47384b", (x, y), (x - 121, 0), w=4)
        a.box("fff2b3" if night else "847385", x - 30, y - 12, 43, 3)
    a.box(shadow, 278, 0, 6, 65)
    a.box("a08168", 279, 29, 2, 12)
    a.oval(shadow, 285, 65, 30, 30)
    a.oval("997153", 280, 65, 29, 29)
    a.oval("231c34", 280, 65, 27, 27)
    a.oval("ffe1a0" if night else "fff5d4", 280, 65, 24, 24)
    for j in range(60):
        u, v = cos(j * pi / 30), sin(j * pi / 30)
        d = 18 if j % 15 == 0 else 20 if j % 5 == 0 else 22
        a.path(
            "493141",
            (280 + d * u, 65 + d * v),
            (280 + 23 * u, 65 + 23 * v),
            w=2 if j % 5 == 0 else 1,
        )
    # Long paving joints extend past the viewport. Keep them out of the
    # transparent furniture and door cells below the scenery.
    a.im.paste((0, 0, 0, 0), (0, 360, 640, 904))
    # Bake the shear once. Every coach, axle and roof fitting then moves
    # by the same integer translation. Leave the door leaves independent.
    model = Art(400, 550)
    train(model, night)
    a.poly("574454", (0, 762), (64, 752), (320, 784), (256, 794))
    for j in range(5):
        a.path("84616a", (12 * j, 762 - 2 * j), (256 + 12 * j, 794 - 2 * j))
    for u in [37, 176]:
        y = 758 + round(u / 8)
        a.poly("342e40", (u, y), (u + 32, y - 5), (u + 80, y + 1), (u + 48, y + 6))
        for k in range(10):
            a.path(
                "ae8580", (u + 4 * k + 5, y + k / 2), (u + 4 * k + 31, y - 4 + k / 2)
            )
    # Preserve the projecting roof end before the leading cab covers it.
    a.im.alpha_composite(a.im.crop((256, 750, 352, 797)), (436, 724))
    # Coupling origin (-8, -133) relative to the next coach.
    a.poly("191627", (436, 806), (500, 796), (508, 806), (444, 816))
    a.box("191627", 436, 806, 10, 96)
    a.box("191627", 436, 894, 12, 9)
    for x in (437, 440, 443):
        a.box("3c3040", x, 813, 1, 76)
        a.box("80605b", x, 813, 1, 3)
    a.box("4e3944", 436, 895, 9, 3)
    a.path("18152b", (122, 774), (146, 754), (122, 733), w=3)
    a.path("18152b", (107, 731), (137, 735), w=2)
    a.path("cb9573", (125, 771), (146, 754), (125, 736))
    for x in range(256):
        y = 752 + (x + 4) // 8
        a.box("18112490", x, y + 109, 1, 11)
        a.box("17152b", x, y + 95, 1, 14)
        a.im.alpha_composite(model.im.crop((x, 429, x + 1, 546)), (x, y))
    # Recessed corner post behind the rounded cab, tucked under the eave.
    a.poly("21182f", (256, 793), (263, 792), (263, 806), (256, 806))
    for x in range(64):
        y = 794 - round(10 * x / 64)
        u = 256 + round(95 * x / 63)
        a.box("17152b", 256 + x, y + 81, 1, 19)
        a.im.alpha_composite(model.im.crop((u, 439, u + 1, 535)), (256 + x, y))
    a.im.alpha_composite(model.im.crop((360, 455, 392, 521)), (360, 455))
    # Closed leaves share the body's shear. The moving leaves only need
    # individual column offsets during the two short door movements.
    for i, start in enumerate([36, 186]):
        for j in range(32):
            offset = (start + j + 4) // 8 - (start + 4) // 8
            a.im.alpha_composite(
                model.im.crop((360 + j, 455, 361 + j, 521)),
                (368 + i * 34 + j, 724 + offset),
            )
    # Replace only the passenger glass in the rear cab. Project the details
    # in the same coordinates as the first bay, retaining its roof and bogie.
    a.im.paste(a.im.crop((0, 720, 36, 904)), (550, 720))
    model.box("101326", 8, 458, 24, 32)
    model.box("453148" if night else "285572", 10, 460, 20, 27)
    model.box("af706b" if night else "91cfdb", 10, 460, 20, 3)
    model.path("895168" if night else "518eaa", (11, 481), (24, 464), w=3)
    model.path("cf8b76" if night else "a2e0e6", (13, 473), (20, 465))
    model.box("101326", 10, 468, 20, 2)
    # The seated silhouette also overlaps the sill and the belt below it.
    model.box("6c3545", 7, 490, 26)
    model.box("fda25a" if night else "ffebaf", 7, 491, 26, 3)
    model.box("ae2739" if night else "ee4730", 7, 494, 26, 5)
    model.box("521c30", 4, 497, 11, 10)
    model.oval("a71436", 9, 501, 4, 4)
    model.oval("ff4942", 9, 501, 3, 3)
    model.box("ffdfac", 8, 500, 3, 2)
    for x in range(36):
        a.im.paste(model.im.crop((x, 457, x + 1, 508)), (550 + x, 780 + (x + 4) // 8))
    if night:
        # Include the spill past the end post. Baking avoids screen-space
        # gradient dithering shifting against the lamp as the train moves.
        halo = Art(28, 28)
        for u in range(28):
            for v in range(28):
                alpha = round(133 * max(0, 1 - hypot(u - 13.5, v - 13.5) / 14))
                halo.box((255, 67, 49, alpha), u, v)
        a.im.alpha_composite(halo.im, (545, 811))
    # Flood the padded exterior: any transparent pixel left is a hole in the cab.
    alpha = ImageOps.expand(a.im.crop((0, 720, 320, 904)).getchannel("A"), 1)
    ImageDraw.floodfill(alpha, (0, 0), 128)
    assert alpha.histogram()[0] == 0
    # Platform furniture is overlaid after the train to retain parallax.
    f = Art(210, 360)
    f.box(shadow, 41, 92, 10, 250)
    f.path(shadow, (44, 148), (89, 82), w=6)
    f.poly(shadow, (0, 101), (175, 0), (209, 0), (8, 118))
    f.poly(shadow, (0, 0), (181, 0), (0, 105))
    for j in range(7):
        f.path("423047", (j * 28, 0), (j * 21, 98 - j * 12), w=3)
    f.path("ca7053", (0, 100), (174, 0), w=3)
    # Suspended stop marker with an enamel line roundel.
    for u in [84, 148]:
        f.box(shadow, u, 97 - u * 0.53, 3, 72 - (97 - u * 0.53))
    f.box(shadow, 76, 70, 85, 32)
    f.box("f7b658" if night else "ffe197", 79, 73, 79, 26)
    f.oval("a83234", 93, 86, 10, 10)
    f.oval("ffcf7c", 93, 86, 6, 6)
    f.box("1e2842", 82, 84, 23, 4)
    f.path("23233a", (111, 84), (149, 84), (143, 79), w=3)
    f.path("23233a", (149, 84), (143, 89), w=3)
    for j in range(6):
        f.box(shadow, 110 + j * 6, 92, 3, 3)
    rng.seed(76)
    f.oval("261d39", 44, 320, 51, 7)
    f.poly("562034", (67, 182), (88, 177), (88, 310), (67, 321))
    f.poly("ca6142", (0, 183), (20, 176), (88, 176), (68, 185))
    f.path("e88a56", (70, 187), (85, 182), (85, 303))
    for j in range(8):
        f.path(ink, (73, 281 + j * 3), (83, 277 + j * 3))
    f.d.rounded_rectangle((-3, 182, 70, 318), 5, fill="#241733")
    f.d.rounded_rectangle((-2, 185, 67, 314), 4, fill="#a33043" if night else "#eb462d")
    f.box("ff9262", 1, 186, 63, 2)
    f.box(ink, 0, 190, 65, 76)
    f.box("ffdb88" if night else "a3dbdf", 2, 192, 61, 72)
    for j in range(3):
        for i in range(6):
            u = i * 10 + 4
            v = j * 23 + 197
            hue = pick(["244887", "eb3b21", "43916f", "551c43"])
            f.box("fffcca", u - 1, v - 4, 10, 2)
            f.box(hue, u, v + (i + j) % 2 * 3, 7, 13 - (i + j) % 2 * 3)
            f.box(hue, u + 2, v - 1, 3, 5)
            f.box("fff0ba", u + 1, v - 1, 5)
            f.box("fffddb", u + 1, v + 4, 4, 3)
            f.box("ffffff84", u + 1, v + 3, 1, 9)
            f.box(ink, u, v + 14, 7, 3)
            f.box("ff6944" if i == j else "88e6de", u + 1, v + 15, 5)
        f.box(shadow, 1, v + 17, 63, 2)
    f.wash("ffffff39", [(3, 239), (34, 192), (46, 192), (3, 254)])
    f.box(shadow, 16, 295, 38, 12)
    f.box("0c3036", 46, 267, 18, 21)
    f.box("c6ed67", 49, 269, 12, 4)
    f.box("ffb668", 3, 267, 38, 19)
    for j in range(5):
        f.box("933849", 6, 270 + j * 3, 26 - j * 2)
    f.box("912d41", 53, 277, 6, 7)
    f.box("fb9957", 54, 277, 3, 2)
    f.box("853045", 0, 312, 68, 6)
    f.box("251938", 19, 296, 32, 5)
    f.box("dc7650", 17, 307, 36, 2)
    f.box("ffca76", 63, 274, 2, 8)
    f.oval("302339", 131, 318, 52, 6)
    f.oval("322039", 128, 312, 19, 4)
    for u in [95, 145]:
        y = 293 + (u - 120) // 8
        f.path(ink, (u - 3, y + 24), (u, y), (u + 15, y - 3), (u + 17, y + 19), w=4)
        f.path("be8564", (u, y + 4), (u + 8, y + 10), (u + 2, y + 15))
    for i in range(4):
        u, y = 104 - i * 5, 284 + i * 2
        f.path(ink, (u, y), (u + 66, y + 8), w=4)
        f.path("e49752", (u, y - 1), (u + 66, y + 7), w=2)
    # The rear boards are closer to us than the reader, who faces the bay.
    back = Art(72, 62)
    for x in [6, 59]:
        y = 32 + x // 8
        back.path(shadow, (x - 3, y - 18), (x, y), (x - 3, y + 23), w=5)
        back.path("986554", (x - 4, y - 18), (x - 1, y), (x - 4, y + 23))
    for y in (16, 23, 30):
        back.path("421e32", (0, y), (67, y + 8), w=6)
        back.path("903f37", (0, y - 1), (67, y + 7), w=4)
        back.path("f19c5c", (0, y - 3), (67, y + 5))
        for x in [6, 59]:
            back.box("ffbe76", x, y + x // 8, 2, 2)
    a.im.alpha_composite(back.im, (0, 360))
    f.oval("251c37", 183, 320, 17, 3)
    f.path("211835", (178, 292), (178, 287), (187, 287), (187, 292), w=3)
    f.box("ba7147", 179, 287, 8)
    f.box("241937", 169, 291, 27, 30)
    f.box("79323b", 171, 293, 23, 25)
    f.box("e07c42", 171, 293, 23, 4)
    f.box("492036", 191, 294, 3, 24)
    for u in [174, 186]:
        f.box("371e31", u, 293, 3, 25)
        f.box("ffc578", u, 299, 3, 3)
    for j in range(57):
        x = r(0, 186)
        f.bush(
            x,
            345 + sin(x / 29) * 11 + max(0, x - 163),
            16,
            ["101735", "211c44", "483475", "834696"] if night else leaf,
        )
        f.box("151d32" if night else "254537", x, 352, 9, 8)
        for k in range(6):
            f.box(
                pick(["635bc2", "b499ef", "e5d4ff"]),
                x + r(-8, 8),
                r(321, 333) + round(11 * sin(x / 29)),
                3,
                3,
            )
    f.poly(shadow, (0, 349), (163, 351), (192, 360), (0, 360))
    a.im.alpha_composite(f.im, (430, 360))
    people(
        a,
        [
            "traveler:platform",
            "commuter:platform",
            "paper:platform" if night else "coffee:platform",
            "traveler:steps",
            "commuter:steps",
        ],
    ).save(name)


if __name__ == "__main__":
    railway(False)
    railway(True)
