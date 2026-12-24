"""Optional asset regeneration: Pillow and the Noto Sans CJK JP variable font (OFL).
Run from the repository root with the font path as the sole argument.
Only the raster artwork ships; the browser never needs a Japanese font.
"""

import sys

from PIL import Image, ImageDraw, ImageFont

atlas = Image.new("L", (1024, 512), 15)
draw = ImageDraw.Draw(atlas)


def font(size):
    face = ImageFont.truetype(sys.argv[1], size, index=0)
    face.set_variation_by_axes([780])
    return face


for index, (brand, text) in enumerate(
    [
        ("NOVA", "MEMORY BANK"),
        ("SYNC", "生体認証"),
        ("07  ›", "NIGHT LINE"),
        ("AXIS", "電子部品"),
        ("24H", "CLINIC"),
        ("09", "地下通路"),
        ("SYS", "REPAIR"),
        ("24H", "深夜営業"),
    ]
):
    x, y = (index // 4) * 512, (index % 4) * 128
    if index >= 4:
        # Right hand cells occupy the bottom half only.
        x, y = 512 + (index % 2) * 256, 256 + (index // 2 - 2) * 128
        draw.rectangle((x + 4, y + 4, x + 251, y + 123), outline=150, width=3)
        draw.text((x + 128, y + 49), text, font=font(54), anchor="mm", fill=255)
        draw.text((x + 128, y + 99), brand, font=font(28), anchor="mm", fill=180)
        continue
    draw.rectangle((6, y + 6, 506, y + 122), outline=166, width=3)
    draw.text((159, y + 41), brand, font=font(78), anchor="lm", fill=255)
    draw.text((162, y + 99), text, font=font(31), anchor="lm", fill=229)
    for i in range(3):
        if index == 0:
            draw.ellipse(
                (24 + i * 13, y + 15 + i * 13, 122 - i * 13, y + 113 - i * 13),
                outline=255,
                width=7,
            )
        elif index == 1:
            top = y + 32 + i * 31
            draw.line(
                [(22, top + 8), (58, top - 8), (94, top + 8), (130, top - 8)],
                fill=255,
                width=8,
            )
        elif index == 2:
            a = 25 + i * 34
            draw.line([(a, y + 24), (a + 29, y + 64), (a, y + 104)], fill=255, width=8)
        else:
            draw.polygon(
                [
                    (18 + i * 35, y + 104),
                    (52 + i * 35, y + 24),
                    (72 + i * 35, y + 24),
                    (38 + i * 35, y + 104),
                ],
                fill=245,
            )

for i, phrase in enumerate(
    ["電脳市場", "夜間診療", "深夜営業", "DATA", "電子部品", "TECH", "地下通路", "OPEN"]
):
    x = i * 64 + 512
    draw.rectangle((x + 2, 2, x + 61, 253), outline=160, width=2)
    for j, glyph in enumerate(phrase):
        draw.text((x + 32, 32 + 62 * j), glyph, font=font(51), anchor="mm", fill=255)

atlas.save("public/assets/images/night-signs.png", optimize=True)
