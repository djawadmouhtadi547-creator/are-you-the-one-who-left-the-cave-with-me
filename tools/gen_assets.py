#!/usr/bin/env python3
"""Generates every texture used by the "Are You the One Who Left the Cave With Me?"
add-on: pack icons, item icons and the pure-black shadow entity skin.

No external art is used: everything is drawn with Pillow (PIL) so the textures
can be regenerated at any time with:

    python3 tools/gen_assets.py
"""

import math
import os

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BP = os.path.join(ROOT, "CaveCamera_BP")
RP = os.path.join(ROOT, "CaveCamera_RP")


def ensure(path):
    os.makedirs(path, exist_ok=True)


# --------------------------------------------------------------------------
# pack_icon.png (256x256) — a cave mouth with two faint white eyes inside
# --------------------------------------------------------------------------
def make_pack_icon(size=256):
    img = Image.new("RGBA", (size, size), (5, 7, 10, 255))
    px = img.load()

    # vertical gradient background
    for y in range(size):
        t = y / (size - 1)
        r = int(5 + 8 * t)
        g = int(7 + 11 * t)
        b = int(10 + 16 * t)
        for x in range(size):
            px[x, y] = (r, g, b, 255)

    draw = ImageDraw.Draw(img)

    # rock wall texture: a few darker cracks
    for i in range(26):
        x0 = (i * 53) % size
        y0 = (i * 37) % size
        draw.line(
            [(x0, y0), (x0 + 14 - i % 7, y0 + 22 + (i % 5) * 6)],
            fill=(2, 3, 5, 255),
            width=2,
        )

    # cave mouth: tall arch, near black inside
    arch = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ad = ImageDraw.Draw(arch)
    ad.ellipse((54, 30, 202, 268), fill=(0, 0, 0, 255))
    ad.rectangle((54, 140, 202, 268), fill=(0, 0, 0, 255))
    img.alpha_composite(arch)

    # inner rim light on the arch edges
    rim = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rim)
    rd.arc((54, 30, 202, 268), 180, 360, fill=(58, 70, 86, 235), width=7)
    rd.line([(54, 149), (54, 230)], fill=(58, 70, 86, 215), width=6)
    rd.line([(202, 149), (202, 230)], fill=(58, 70, 86, 215), width=6)
    rim = rim.filter(ImageFilter.GaussianBlur(1.2))
    img.alpha_composite(rim)

    # the shadow figure standing in the arch: black silhouette with faint eyes
    fig = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fig)
    fd.ellipse((104, 128, 152, 178), fill=(0, 0, 0, 255))          # head
    fd.rounded_rectangle((96, 172, 160, 284), 16, fill=(0, 0, 0, 255))  # body
    fd.rounded_rectangle((74, 182, 100, 268), 12, fill=(0, 0, 0, 255))  # arm L
    fd.rounded_rectangle((156, 182, 182, 268), 12, fill=(0, 0, 0, 255))  # arm R
    img.alpha_composite(fig)

    # faint white eyes with a soft glow
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.rounded_rectangle((116, 150, 126, 157), 3, fill=(235, 240, 245, 255))
    gd.rounded_rectangle((132, 150, 142, 157), 3, fill=(235, 240, 245, 255))
    glow = glow.filter(ImageFilter.GaussianBlur(3.2))
    img.alpha_composite(glow)
    eyes = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ed = ImageDraw.Draw(eyes)
    ed.rounded_rectangle((117, 151, 125, 156), 2, fill=(238, 242, 246, 255))
    ed.rounded_rectangle((133, 151, 141, 156), 2, fill=(238, 242, 246, 255))
    img.alpha_composite(eyes)

    # thin dark border so the icon reads on light backgrounds
    border = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    bd = ImageDraw.Draw(border)
    bd.rectangle((0, 0, size - 1, size - 1), outline=(24, 30, 38, 255), width=6)
    img.alpha_composite(border)

    return img.convert("RGBA")


# --------------------------------------------------------------------------
# directors_camera.png (32x32) — movie camera with a red REC dot
# --------------------------------------------------------------------------
def make_camera_icon():
    s = 32
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    line = (226, 237, 243, 255)
    body = (27, 32, 41, 255)
    lens = (120, 175, 255, 255)
    dark = (8, 11, 16, 255)

    # film reels on top
    d.ellipse((6, 3, 16, 13), fill=body, outline=line, width=1)
    d.ellipse((17, 4, 26, 13), fill=body, outline=line, width=1)
    d.ellipse((9, 6, 13, 10), fill=line)
    d.ellipse((20, 7, 23, 10), fill=line)

    # camera body
    d.rounded_rectangle((4, 12, 26, 26), 3, fill=body, outline=line, width=1)

    # lens
    d.ellipse((8, 15, 18, 25), fill=dark, outline=line, width=1)
    d.ellipse((11, 18, 15, 22), fill=lens)

    # viewfinder
    d.rectangle((20, 15, 25, 18), fill=dark, outline=line, width=1)

    # REC dot (blinking red light)
    d.ellipse((22, 4, 29, 11), fill=(255, 59, 48, 255), outline=(90, 12, 10, 255), width=1)
    d.ellipse((24, 6, 26, 8), fill=(255, 190, 185, 255))

    return img


# --------------------------------------------------------------------------
# shadow_mask.png (32x32) — pale mask with dark eye holes and a crack
# --------------------------------------------------------------------------
def make_mask_icon():
    s = 32
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pale = (236, 239, 241, 255)
    shade = (176, 190, 197, 255)
    dark = (18, 22, 28, 255)

    # face oval
    d.ellipse((6, 3, 26, 29), fill=pale, outline=dark, width=1)
    # soft lower shading
    d.ellipse((9, 17, 23, 28), fill=shade)
    d.ellipse((8, 4, 24, 24), fill=pale)

    # eye holes (angled slits)
    d.polygon([(10, 12), (15, 13), (15, 16), (10, 15)], fill=dark)
    d.polygon([(22, 12), (17, 13), (17, 16), (22, 15)], fill=dark)
    # tiny faint glow inside the eye holes
    d.point((12, 14), fill=(220, 230, 235, 255))
    d.point((20, 14), fill=(220, 230, 235, 255))

    # nose crack and mouth
    d.line([(16, 17), (15, 21), (17, 23)], fill=shade, width=1)
    d.line([(13, 25), (19, 25)], fill=dark, width=1)
    d.line([(17, 6), (19, 10)], fill=shade, width=1)

    return img


# --------------------------------------------------------------------------
# shadow.png (64x64) — pure black humanoid skin, faint white slit eyes
# --------------------------------------------------------------------------
def make_shadow_skin():
    img = Image.new("RGBA", (64, 64), (0, 0, 0, 255))
    px = img.load()
    # faint white slit eyes on the front face of the head cube.
    # Box-UV of an 8x8x8 head placed at (0,0) maps the front face to (8..15, 8..15).
    eye = (214, 218, 222, 255)
    for (x, y) in [(9, 12), (10, 12), (13, 12), (14, 12)]:
        px[x, y] = eye
    # a single dimmer pixel under each eye so the glow looks soft, not stern
    dim = (96, 100, 106, 255)
    for (x, y) in [(9, 13), (14, 13)]:
        px[x, y] = dim
    return img


def main():
    ensure(BP)
    ensure(RP)
    ensure(os.path.join(RP, "textures", "items"))
    ensure(os.path.join(RP, "textures", "entity"))

    icon = make_pack_icon(256)
    icon.save(os.path.join(BP, "pack_icon.png"))
    icon.save(os.path.join(RP, "pack_icon.png"))

    make_camera_icon().resize((64, 64), Image.NEAREST).save(
        os.path.join(RP, "textures", "items", "directors_camera.png")
    )
    make_mask_icon().resize((64, 64), Image.NEAREST).save(
        os.path.join(RP, "textures", "items", "shadow_mask.png")
    )
    make_shadow_skin().save(os.path.join(RP, "textures", "entity", "shadow.png"))

    print("textures written:")
    for rel in [
        "CaveCamera_BP/pack_icon.png",
        "CaveCamera_RP/pack_icon.png",
        "CaveCamera_RP/textures/items/directors_camera.png",
        "CaveCamera_RP/textures/items/shadow_mask.png",
        "CaveCamera_RP/textures/entity/shadow.png",
    ]:
        p = os.path.join(ROOT, rel)
        print("  %-55s %6d bytes" % (rel, os.path.getsize(p)))


if __name__ == "__main__":
    main()
