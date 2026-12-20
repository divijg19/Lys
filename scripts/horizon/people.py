"""44×66 cells. Foot pivot (19,63); twelve walking or eight seated poses."""

from art import Art, ink


def platform_actor(kind, frame, stairs=False):
    """The carriage is upstage left. Draw the two walks in screen space."""
    a = Art(40, 64)
    skin = "ffa473"
    seated = kind in ("paper", "coffee")
    coat = kind in ("paper", "commuter")
    away = kind != "traveler"
    shirt, shade, light = (
        ("38657a", "222842", "80b6ba") if coat else ("bf4140", "732540", "ff905d")
    )

    def limb(points, c):
        a.path(ink, *points, w=6)
        a.path(c, *points, w=4)

    reach = [9, 6, 3, 0, -3, -6, -9, -10, -8, -3, 3, 7]
    walking = not seated and frame < 12 and not stairs
    y = 13 if seated else 7 - int(walking and frame % 6 in (3, 4))
    direction = -1 if away else 1
    if seated:
        # Knees project away from the viewer, beyond the far slat.
        for u, v in [(21, 57), (31, 58)]:
            limb([(16, 40), (u, 38), (u + 1, v)], "353653")
            a.box(ink, u - 1, v, 8, 4)
            a.box("a26450", u, v, 6, 2)
            a.box("df9f63", u + 2, v, 4)
    else:
        for side in [-1, 1]:
            i = (frame + (6 if side < 0 else 0)) % 12
            d = reach[i] if walking else 0
            lift = [0, 0, 0, 0, 0, 0, 0, 3, 6, 5, 3, 1][i] if walking else 0
            u = 16 + side * 4 + direction * round(0.55 * d)
            v = 54 + direction * round(0.44 * d) - lift
            knee = (
                16 + side * 3 + direction * (round(0.32 * d) + lift // 2),
                45 - lift // 2,
            )
            if stairs:
                # Author both directions at the same tread heights. Keep the
                # planted shoe on its tread while the pelvis changes level.
                step, beat = divmod(frame, 4)
                leading = side == (1 if step % 2 == 0 else -1)
                rise = min(30, round(frame * 2.5))
                foot = step * 10 if not leading else max(0, step - 1) * 10
                if leading:
                    foot += round((min(30, step * 10 + 10) - foot) * beat / 4)
                    foot -= (0, 3, 4, 2)[beat]
                if frame == 13 and leading:
                    foot = 25
                v = 54 + foot - rise
                u = 16 + side * 4 + round((foot - rise) * 0.35)
                knee = (16 + side * 3 + (rise - foot) // 3, 45 + (foot - rise) // 2)
            limb(
                [(16 + side * 3, 36), knee, (u, v)], "353653" if side > 0 else "292039"
            )
            a.box(ink, u - 4, v, 9, 4)
            a.box("a86549", u - 3, v, 7, 2)
        # The far wrist passes behind the torso; neither arm crosses the face.
        # The left arm follows the right foot, with a relaxed elbow.
        swing = -round(reach[frame] * 0.43) if walking else 0
        if stairs:
            swing = [0, -1, -2, -1, 0, 1, 2, 1, 0, -1, -2, -1, 0, 0][frame]
        limb(
            [
                (21, y + 18),
                (24, y + 25),
                (25 + direction * swing, y + 31 - abs(swing) // 2),
            ],
            shade,
        )
        a.box(skin, 24 + direction * swing, y + 31 - abs(swing) // 2, 3, 3)
    a.poly(ink, (9, y + 15), (22, y + 13), (26, y + 33), (8, y + 33))
    a.poly(shade, (10, y + 16), (21, y + 14), (24, y + 31), (9, y + 31))
    a.poly(shirt, (12, y + 16), (21, y + 15), (23, y + 29), (13, y + 29))
    a.path(light, (11, y + 16), (20, y + 15), (22, y + 18), w=2)
    a.oval(ink, 17, y + 8, 8, 8)
    a.oval("523047", 17, y + 8, 7, 7)
    if kind == "traveler":
        a.box(skin, 13, y + 6, 12, 8)
        a.box("ffd09a", 22, y + 9, 4, 2)
        for u in [16, 22]:
            a.box(ink, u, y + 8, 2, 2)
        a.box("a1483e", 20, y + 12, 3)
        a.oval("5e263a", 10, y + 12, 3, 7)
        a.oval("c77b32", 17, y + 2, 9, 5)
        a.box("963734", 9, y + 1, 17, 2)
        a.box("ffdc79", 4, y + 3, 29, 3)
        a.path("693142", (22, y + 15), (10, y + 28), w=2)
        a.box("713041", 5, y + 26, 10, 10)
        a.box("cf7345", 6, y + 27, 8, 5)
    elif kind == "commuter":
        a.box(skin, 9, y + 7, 3, 6)
        a.box(ink, 8, y, 19, 5)
        a.box("387073", 9, y + 1, 17, 3)
        a.box(ink, 5, y + 4, 22, 2)
        a.path("cb7849", (10, y + 15), (23, y + 26), w=2)
        a.box(ink, 18, y + 25, 14, 11)
        a.box("a0523b", 19, y + 26, 12, 6)
        a.box("fbb556", 24, y + 30, 2, 3)
        a.box("e88141", 10, y + 14, 13, 3)
    else:
        a.box(skin, 22, y + 7, 3, 6)
        a.box("ffca8e", 25, y + 9, 2, 2)
        a.box(ink, 24, y + 8, 2, 1)
        if coat:
            a.oval("91808a", 16, y + 6, 7, 7)
            a.oval("dfcbb6", 16, y + 4, 6, 4)
            a.box("273048", 21, y + 7, 6, 2)
            fold = [0, 1, 3, 6, 8, 5, 2, 0][frame]
            a.poly("ffedbc", (25, 22 + fold), (38, 19), (36, 36), (27, 36))
            for j in range(3):
                a.path("a88578", (28, 25 + fold // 2 + j * 3), (36, 23 + j * 3))
            a.path("cf9e7e", (32, 21), (31, 35))
            wrist = (30, 32)
        else:
            a.oval("502238", 12, y + 8, 6, 7)
            a.oval("602238", 9, y + 5, 5, 5)
            a.box("f6ad52", 10, y + 5, 3, 4)
            lift = [0, 2, 6, 10, 11, 10, 5, 1][frame]
            wrist = (30 - lift // 3, 34 - lift)
            u, v = wrist
            a.box(ink, u - 2, v - 5, 9, 7)
            a.box("fff6d9", u - 1, v - 4, 7, 5)
            a.box("ca6540", u - 1, v - 4, 7)
        limb([(21, 30), (24, 36), wrist], shirt)
        a.box(skin, wrist[0] - 1, wrist[1], 4, 3)
        return a
    wrist = (8 - direction * swing, y + 32 - abs(swing) // 2)
    limb([(11, y + 18), (8 - direction * swing // 2, y + 25), wrist], shirt)
    a.box(light, 10, y + 17, 3, 3)
    a.box(skin, wrist[0] - 1, wrist[1], 4, 4)
    return a


def street_walker(frame, rear):
    """Foreshorten the stride along the lane, with the satchel against the hip."""
    a = Art(40, 64)
    phase = frame % 12
    sway = [0, 1, 1, 1, 1, 0, 0, -1, -1, -1, -1, 0][phase]
    x = 18 + sway
    y = 6 - int(phase % 6 in (2, 3, 4))
    reach = [5, 4, 2, 0, -2, -4, -5, -4, -2, 0, 2, 4]
    sign = -1 if rear else 1
    for side in [-1, 1]:
        i = (phase + (6 if side < 0 else 0)) % 12
        lift = [0, 0, 0, 0, 0, 0, 0, 2, 5, 5, 3, 1][i]
        u = 18 + side * 4 + sign * round(reach[i] / 4)
        v = 54 + sign * round(reach[i] * 0.6) - lift
        a.path(ink, (x + side * 3, 37), (u, 46 - lift // 2), (u, v), w=6)
        a.path("ca7053", (x + side * 3, 37), (u, 46 - lift // 2), (u, v), w=4)
        a.box(ink, u - 3, v, 7, 5)
        a.box("bb4d35", u - 2, v + 1, 5, 2)
        swing = -side * sign * reach[phase]
        shoulder = x + side * 7
        wrist = shoulder + side * 4 + round(swing * 0.55)
        hand = y + 32 - abs(swing) // 2 + round(swing * 0.55)
        arm = [(shoulder, y + 17), (shoulder + side * 3, y + 25), (wrist, hand)]
        a.path(ink, *arm, w=6)
        a.path("f79a67", *arm, w=4)
        a.path("fff2bb", *arm[:2], w=5)
        a.oval("ffbb7c", wrist, hand, 2, 2)
    a.poly(
        ink,
        (x - 8, y + 14),
        (x + 8, y + 14),
        (x + 7, y + 26),
        (28 - sway, 44),
        (7 - sway, 44),
        (x - 6, y + 26),
    )
    a.poly(
        "ab343d",
        (x - 7, y + 15),
        (x + 7, y + 15),
        (x + 6, y + 26),
        (26 - sway, 43),
        (9 - sway, 43),
        (x - 5, y + 26),
    )
    a.poly(
        "f16b39",
        (x - 5, y + 15),
        (x + 5, y + 15),
        (x + 4, y + 26),
        (21 - sway, 42),
        (12 - sway, 42),
        (x - 4, y + 26),
    )
    a.box("ffc45c", x - 6, y + 25, 13, 2)
    hip = x - sign * 6
    a.path("5c2c39", (x + sign * 6, y + 15), (hip, y + 28), w=2)
    a.box(ink, hip - 4, y + 27, 10, 9)
    a.box("b26038", hip - 3, y + 28, 8, 4)
    a.box("ffd565", hip, y + 31, 2, 2)
    a.oval("572135", x, y + 9, 8, 9)
    a.oval("742738", x - 5 - sway, y + 14, 4, 7)
    if frame == 12:
        if not rear:
            a.box("ffb474", x + 1, y + 6, 7, 8)
            a.box(ink, x + 5, y + 8, 2, 2)
        a.box("ffb474", x + sign * 8, y + 9, 2, 3)
    elif not rear:
        a.box("ffb474", x - 4, y + 6, 11, 8)
        for u in [-2, 4]:
            a.box(ink, x + u, y + 8, 2, 2)
        a.box("b34838", x + 1, y + 12, 3)
    a.oval("df8b38", x, y + 2, 9, 5)
    a.box("a12f39", x - 8, y + 1, 17, 3)
    a.oval("ffde80", x, y + 4, 14, 2)
    a.box("fff5b1", x - 10, y + 4, 20)
    return a


def actor(kind, frame, view):
    if view in ("downhill", "uphill"):
        return street_walker(frame, view == "uphill")
    if view in ("platform", "steps"):
        return platform_actor(kind, frame, view == "steps")
    a = Art(40, 64)
    seated = kind in ("coffee", "paper", "friend", "guest")
    girl = kind in ("coffee", "traveler", "guest")
    shirt, shade, light = {
        "coffee": ("c4403d", "852b43", "ff8c58"),
        "paper": ("416a7b", "283454", "87b9b7"),
        "waiter": ("fff0c6", "bf8476", "fffbe3"),
        "traveler": ("de733c", "a53f35", "ffcf61"),
        "commuter": ("356176", "23283f", "6198a1"),
        "friend": ("38695b", "273748", "78b675"),
        "guest": ("93548a", "58284c", "ef96a5"),
    }[kind]
    skin = "ffa473"
    glint = "ffda9b"
    idle = frame >= 12
    profile = view in ("side", "quay") and frame != 13
    if view == "quay":
        shirt, shade, light = "f16b39", "ab343d", "fff2bb"
    rear = view == "back" or (frame == 13 and girl)
    stride = [9, 6, 3, 0, -3, -6, -9, -10, -8, -3, 3, 7]
    step = 0 if idle or seated else stride[frame]
    bob = (not idle and frame % 6 in (3, 4)) if not seated else (frame in (3, 4))
    y = 7 - bob + (6 if seated else 0)

    def limb(points, col, w):
        a.path(ink, *points, w=w + 2)
        a.path(col, *points, w=w)

    for side in [-1, 1]:
        if seated:
            # Keep the thigh on the seat while the upper body shifts.
            u = 26 + 5 * side
            v = 58 if side == 1 else 56
            knee = (26 + 3 * side, 41 if side == 1 else 39)
        else:
            phase = (frame + (6 if side < 0 else 0)) % 12
            reach = 0 if idle else stride[phase]
            lift = 0 if idle else [0, 0, 0, 0, 0, 0, 0, 4, 7, 6, 4, 2][phase]
            u = 16 + (reach if profile and not idle else side * 3 + round(reach * 0.22))
            v = 58 - lift
            knee = (
                16 + round(reach * 0.5) + lift
                if profile
                else 16 + side * 3 + lift // 2,
                46 - lift // 2,
            )
        limb(
            [(16 + side * 2, 39 if seated else 36), knee, (u, v)],
            "39405a" if side == 1 else "26203b",
            5,
        )
        a.oval("39405a" if side == 1 else "26203b", *knee, 2, 2)
        a.box(ink, u - 3, v, 10 if profile else 7, 4)
        a.box("ad5b3f", u - 2, v, 7 if profile else 5, 2)
    if seated:
        limb([(20, y + 18), (23, 33), (26, 36)], shade, 4)
        a.box(skin, 25, 34, 4, 3)
    else:
        limb([(18, y + 18), (20, y + 26), (21 + step, y + 31)], shade, 3)
    inset = 2 if profile and not seated else 0
    a.box(ink, 9 + inset, y + 14, 15 - inset, 20)
    a.box(shade, 10 + inset, y + 15, 13 - inset, 18)
    a.box(shirt, 13, y + 16, 10, 15)
    a.box(light, 16, y + 15, 7, 3)
    a.box("ffe2ac", 16, y + 13, 5, 4)
    if girl:
        hem = round(step * 0.23)
        a.poly(shade, (11, y + 26), (22, y + 26), (26 + hem, 43), (7 + hem, 43))
        a.box(shirt, 11 + hem, 40, 13, 3)
    if kind == "waiter":
        a.box("322537", 11, y + 27, 13, 8)
        a.box("e9c99d", 12, y + 27, 11, 2)
        a.box("edd4b4", 18, y + 29, 5, 6)
        a.box("952736", 19, y + 16, 4, 3)
    a.oval(ink, 17, y + 8, 8, 8)
    a.box(skin, 14, y + 5, 10, 9)
    a.box(glint, 21, y + 6, 3, 6)
    if profile and not rear:
        a.box(skin, 23, y + 10, 3, 2)
    a.box(ink, 21, y + 8, 2, 1 if frame == 6 else 2)
    a.box("d3634d", 19, y + 11, 3, 1)
    a.oval("572838", 14, y + 5, 6, 6)
    a.box("813d36", 10, y + 2, 12, 3)
    a.box("db6946", 14, y + 2, 7)
    a.box(skin, 14, y + 9, 3, 3)
    if girl:
        a.oval("4b2137", 9, y + 13, 4, 8)
        a.box("f05746", 7, y + 6, 5, 4)
        if kind == "traveler":
            a.oval("c77b32", 16, y + 2, 9, 5)
            a.box("ffdc79", 3, y + 3, 29, 3)
            a.box("963734", 8, y + 1, 17, 2)
            if view == "quay":
                a.path("5c2c39", (21, 22), (12, 34), w=2)
                a.box(ink, 7, 33, 10, 9)
                a.box("b26038", 8, 34, 8, 4)
            else:
                a.box("633642", 4, 24, 9, 13)
    elif kind == "friend":
        a.box("402437", 10, y + 1, 16, 4)
        a.box("63303b", 15, y + 11, 10, 4)
        a.box("281f33", 18, y + 7, 8, 2)
    elif seated:
        a.oval("877c85", 13, y + 5, 6, 7)
        a.oval("e7d6bb", 13, y + 3, 6, 4)
        a.box("fff0cd", 11, y, 7, 2)
        a.box("d4b39d", 11, y + 8, 3, 5)
        a.box("283149", 11, y + 7, 14, 1)
        a.box("ecf5cd", 20, y + 8, 4, 2)
        a.box("423044", 20, y + 12, 5, 2)
    elif view == "keeper":
        a.box(ink, 8, y, 20, 6)
        a.box("bc6240", 10, y, 16, 4)
        a.box("e59650", 10, y + 15, 14, 15)
        a.path(ink, (23, 28), (28, 39), (32, 36), w=4)
        a.box(ink, 28, 36, 9, 14)
        a.box("ffdd75", 30, 39, 5, 8)
    elif kind == "commuter":
        a.box(ink, 9, y - 1, 16, 6)
        a.box("417079", 10, y, 14, 3)
        a.box(ink, 8, y + 3, 21, 2)
        a.box("dc9248", 9, y + 14, 16, 4)
        a.path("ad593d", (19, y + 17), (5, y + 22), (2, y + 29), w=4)
        a.box("251935", 3, 30, 15, 12)
        a.box("9a513a", 4, 31, 13, 7)
        a.box("e6b650", 10, 36, 2, 3)
    elif kind == "waiter":
        a.box("332132", 9, y, 14, 4)
        a.box("342033", 21, y + 11, 6, 2)
        a.path("993747", (10, y + 13), (15, y + 17), (21, y + 14), w=2)
    if rear:
        a.oval("482336", 17, y + 9, 8, 7)
        a.box("79343c", 11, y + 9, 10, 3)
        a.box(shade, 12, y + 17, 11, 14)
        a.path(light, (12, y + 18), (21, y + 28), w=2)
    elif not profile and not seated:
        a.box(skin, 12, y + 6, 12, 7)
        for eye in [14, 21]:
            a.box(ink, eye, y + 8, 2, 2)
        a.box("b85449", 17, y + 12, 3)
    if kind in ("friend", "guest"):
        reach = [0, 1, 4, 10, 12, 9, 4, 0][frame]
        u, v = 31 - reach // 3, 33 - reach
        if kind == "guest":
            a.oval("592538", 9, y, 6, 6)
            a.box("ffd76a", 11, y + 9, 3, 4)
            a.oval("e49248", u, v - 2, 5, 3)
    elif kind == "coffee":
        height = [0, 1, 6, 10, 11, 10, 5, 1][frame]
        u, v = 31 - height * 0.45, 34 - height
        a.box(ink, u - 1, v - 3, 8, 7)
        a.box("fff6d9", u, v - 3, 6, 5)
        a.box("e38854", u, v - 3, 6)
    elif kind == "paper":
        u, v = 28, 35
        flip = [0, 1, 3, 6, 9, 4, 2, 0][frame]
        a.poly("fff5c7", (25, 21 + flip), (38, 17), (35, 37), (26, 38))
        for j in range(4):
            a.path("ad9488", (27, 25 + flip * 0.6 + j * 3), (35, 22 + j * 3))
        a.box("816b64", 31, 22, 1, 14)
    elif kind == "waiter":
        u, v = (17 if frame == 13 else 28), 30
        a.box(ink, u - 9, v - 2, 19, 2)
        a.box("ffa366", u - 9, v - 3, 19)
    else:
        u, v = (17 - step if profile else 9 - step // 3), y + 32 - abs(step) // 3
    limb([(15, y + 19), (14 - step // 3, y + 27), (u, v)], shirt, 4)
    a.box(light, 13, y + 18, 4, 4)
    a.box(skin, u - 1, v - 2, 4, 4)
    return a


def people(a, kinds):
    atlas = Art(640, a.im.height + 66 * len(kinds))
    atlas.im.alpha_composite(a.im)
    for row, role in enumerate(kinds):
        kind, _, view = role.partition(":")
        poses = 14 if kind in ("waiter", "commuter", "traveler") else 8
        for i in range(poses):
            sprite = actor(kind, i, view or "side").im
            left, top, right, bottom = sprite.getbbox()
            assert left > 0 and top > 0 and right < 40 and bottom <= 62, (
                role,
                i,
                sprite.getbbox(),
            )
            atlas.im.alpha_composite(
                sprite, (i * 44 + 3, atlas.im.height - (row + 1) * 66 + 1)
            )
    return atlas
