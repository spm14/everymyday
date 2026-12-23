"""Letterpress share card for Сутки — 1200×630 JPEG, exact wordmark."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT_W, OUT_H = 1200, 630
SCALE = 2
W, H = OUT_W * SCALE, OUT_H * SCALE

PAPER = np.array([0xF3, 0xEE, 0xE6], dtype=np.float32)
INK = (0x1C, 0x19, 0x16)
CLAY = (0x9D, 0x4A, 0x2C)
CREAM = np.array([0xFF, 0xF8, 0xF4], dtype=np.float32)
SOFT = np.array([0xF4, 0xE3, 0xD8], dtype=np.float32)
WARM_EDGE = np.array([0xE4, 0xD5, 0xC4], dtype=np.float32)

SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
SERIF_ITALIC = "/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf"


def paper_field() -> Image.Image:
    rng = np.random.default_rng(23)
    yy, xx = np.mgrid[0:H, 0:W]
    nx = (xx / (W - 1)) * 2 - 1
    ny = (yy / (H - 1)) * 2 - 1
    # Gentle vignette toward a warmer deckle, stronger in the corners.
    r = np.sqrt(nx * nx * 0.72 + ny * ny)
    r = np.clip((r - 0.15) / 0.95, 0, 1) ** 1.35
    field = PAPER * (1 - r[..., None]) + WARM_EDGE * r[..., None]

    # Soft clay wash behind the lockup, not a hard band.
    band = np.exp(-((ny * 1.15) ** 2) / 0.22) * np.exp(-(nx ** 2) / 1.6)
    field = field * (1 - 0.55 * band[..., None]) + SOFT * (0.55 * band[..., None])

    # A cream bloom in the middle of the page.
    bloom = np.exp(-(nx ** 2) / 0.55 - (ny ** 2) / 0.35)
    field = field * (1 - 0.28 * bloom[..., None]) + CREAM * (0.28 * bloom[..., None])

    # Fiber: fine grain plus a few broad cloudy patches.
    grain = rng.normal(0, 3.2, (H, W, 1))
    clouds = rng.random((H // 48, W // 48)).astype(np.float32)
    cloud_img = Image.fromarray((clouds * 255).astype(np.uint8), mode="L")
    cloud_img = cloud_img.resize((W, H), Image.Resampling.BICUBIC).filter(
        ImageFilter.GaussianBlur(radius=18)
    )
    cloud = (np.asarray(cloud_img).astype(np.float32) / 255.0 - 0.5) * 10.0
    field = field + grain + cloud[..., None]
    field = np.clip(field, 0, 255).astype(np.uint8)
    return Image.fromarray(field, mode="RGB")


def draw_tracked(draw, text, font, y, fill, tracking, cx):
    advances = []
    bearings = []
    for ch in text:
        bbox = font.getbbox(ch)
        bearings.append(bbox[0])
        advances.append(bbox[2] - bbox[0])
    total = sum(advances) + tracking * (len(text) - 1)
    x = cx - total / 2
    for ch, adv, bear in zip(text, advances, bearings):
        draw.text((x - bear, y), ch, font=font, fill=fill)
        x += adv + tracking
    return total


def ink_bbox(text, font, tracking):
    """Union of glyph boxes as drawn by draw_tracked at y=0, x starting so left ink is known."""
    x = 0
    left = top = 10**9
    right = bottom = -10**9
    for i, ch in enumerate(text):
        bbox = font.getbbox(ch)
        gx0 = x
        left = min(left, gx0)
        right = max(right, gx0 + (bbox[2] - bbox[0]))
        top = min(top, bbox[1])
        bottom = max(bottom, bbox[3])
        x += (bbox[2] - bbox[0]) + (tracking if i < len(text) - 1 else 0)
    return left, top, right, bottom


def stamp_mark(base, cx, cy, diameter):
    """Day / night disc: clay left, ink right, matching the favicon."""
    d = int(diameter)
    mark = Image.new("RGBA", (d, d), (0, 0, 0, 0))
    md = ImageDraw.Draw(mark)
    md.ellipse((0, 0, d - 1, d - 1), fill=INK + (255,))
    md.pieslice((0, 0, d - 1, d - 1), start=90, end=270, fill=CLAY + (255,))
    # Letterpress: a soft clay offset under the disc.
    shadow = Image.new("RGBA", (d, d), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.ellipse((0, 0, d - 1, d - 1), fill=(0x6E, 0x32, 0x1C, 70))
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=max(1, d // 28)))
    ox, oy = d // 18, d // 14
    base.paste(shadow, (int(cx - d / 2) + ox, int(cy - d / 2) + oy), shadow)
    base.paste(mark, (int(cx - d / 2), int(cy - d / 2)), mark)


def main():
    img = paper_field()
    draw = ImageDraw.Draw(img)
    cx, cy = W / 2, H / 2

    # Quiet double rule, like a bound title page. Inset keeps the crop safe.
    outer = 56 * SCALE
    inner = 72 * SCALE
    draw.rounded_rectangle(
        (outer, outer, W - outer, H - outer),
        radius=10 * SCALE,
        outline=CLAY,
        width=max(2, SCALE),
    )
    draw.rounded_rectangle(
        (inner, inner, W - inner, H - inner),
        radius=6 * SCALE,
        outline=INK,
        width=max(1, SCALE // 2) or 1,
    )

    title = "СУТКИ"
    tag = "день и ночь"
    title_font = ImageFont.truetype(SERIF, 168 * SCALE)
    tag_font = ImageFont.truetype(SERIF_ITALIC, 28 * SCALE)
    title_track = int(10 * SCALE)
    tag_track = int(3 * SCALE)

    _, t_top, t_right, t_bot = ink_bbox(title, title_font, title_track)
    title_h = t_bot - t_top
    _, g_top, _, g_bot = ink_bbox(tag, tag_font, tag_track)
    tag_h = g_bot - g_top

    mark_d = 54 * SCALE
    gap_mark = 26 * SCALE
    gap_rule = 22 * SCALE
    rule_w = 168 * SCALE
    rule_h = max(3, 2 * SCALE)
    gap_tag = 18 * SCALE

    block_h = mark_d + gap_mark + title_h + gap_rule + rule_h + gap_tag + tag_h
    # Optical center: caps sit slightly high, so drop the block a touch.
    top = cy - block_h / 2 + 6 * SCALE

    stamp_mark(img, cx, top + mark_d / 2, mark_d)
    # paste invalidates nothing; ImageDraw on img still works.
    draw = ImageDraw.Draw(img)

    title_y = top + mark_d + gap_mark - t_top
    # Impression: clay ghost slightly down-right, then ink.
    draw_tracked(
        draw, title, title_font, title_y + 3 * SCALE, (0x9D, 0x4A, 0x2C, 255) if False else (0x7A, 0x3A, 0x22),
        title_track, cx + 2 * SCALE,
    )
    # The ghost is too heavy if fully opaque clay. Redraw paper? We painted solid.
    # Soften by covering with a second, lighter pass is wrong. Instead the ghost
    # color is a dark clay and the ink covers almost all of it — only the offset shows.
    width = draw_tracked(draw, title, title_font, title_y, INK, title_track, cx)

    rule_y = title_y + t_bot + gap_rule
    draw.rectangle(
        (cx - rule_w / 2, rule_y, cx + rule_w / 2, rule_y + rule_h),
        fill=CLAY,
    )

    tag_y = rule_y + rule_h + gap_tag - g_top
    draw_tracked(draw, tag, tag_font, tag_y, CLAY, tag_track, cx)

    # Safety: lockup must live in the middle of the frame.
    ink_top = top
    ink_bot = tag_y + g_bot
    print(f"title_width_px_at_1x={width / SCALE:.1f}")
    print(f"title_span_ratio={width / W:.3f}")
    print(f"block_top_ratio={ink_top / H:.3f} block_bot_ratio={ink_bot / H:.3f}")

    preview = img.resize((OUT_W, OUT_H), Image.Resampling.LANCZOS)
    png = Path("/workspace/.grok/og-preview.png")
    preview.save(png, "PNG")
    print("wrote", png)


if __name__ == "__main__":
    main()
