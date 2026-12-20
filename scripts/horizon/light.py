"""Paint a second exposure for the solid surfaces, preserving lamp colors."""

from art import mix
from PIL import Image


def exposure(image, phase):
    # Amber and violet ramps split at the halftone. Restrict the palette
    # shift to the scenery: the passengers and door strips are separate.
    dark, mid, high = {
        "late-night": ("100c29", "53426a", "ffbb78"),
        "early-morning": ("100f2e", "453e78", "8998ca"),
        "morning": ("221838", "b05842", "ffcd65"),
        "afternoon": ("2b2446", "b26056", "ffd474"),
        "evening": ("111234", "4a3969", "c8808c"),
        "night": ("070c20", "1c3861", "a5e7fc"),
    }[phase]
    colors = [
        mix(dark, mid, i / 16) if i < 16 else mix(mid, high, (i - 16) / 15)
        for i in range(32)
    ]
    target = Image.new("RGBA", (640, image.height + 360))
    target.paste(image)
    plate = image.crop((0, 0, 640, 360))
    out = plate.load()
    for y in range(360):
        for x in range(640):
            red, green, blue, alpha = out[x, y]
            if not alpha:
                continue
            lit = red > 245 and 145 < green and blue < 170
            if lit and (
                phase in ("night", "late-night")
                or phase == "evening"
                and y < 205
                or phase == "early-morning"
                and (x > 510 or y < 140)
            ):
                continue
            level = (red * 2 + green * 5 + blue) // 64
            if phase == "early-morning" and y < 101:
                level = min(31, level + 3)
            if phase == "evening" and y > 220:
                level = max(0, level - 5)
            out[x, y] = (*colors[level], alpha)
    target.paste(plate, (0, image.height))
    return target
