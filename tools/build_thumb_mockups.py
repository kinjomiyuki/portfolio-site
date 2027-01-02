#!/usr/bin/env python3
"""
各アプリのスマホスクショを端末モックに収め、WORKS用サムネ（1600×1200）へ
横一列に並べて生成する（build_thumb_cbt_mockups.py の汎用版）。
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent / "public" / "images"
SHOTS = Path(__file__).resolve().parent / "_shots"

CANVAS_W, CANVAS_H = 1600, 1200
GAP = 28
SIDE = 48
BG = (233, 236, 241)

BODY_FILL = (26, 28, 40, 255)
NOTCH_FILL = (8, 9, 12, 240)
HOME_BAR = (230, 230, 238, 200)
SCREEN_BG = (244, 247, 250)

JOBS = [
    {
        "out": ROOT / "thumb-uiux-visual-learning.jpg",
        "sources": [
            SHOTS / "uiux-new-01.png",
            SHOTS / "uiux-new-02.png",
            SHOTS / "uiux-new-03.png",
            SHOTS / "uiux-new-04.png",
        ],
    },
    {
        "out": ROOT / "thumb-recovery-tracker.jpg",
        "sources": [
            SHOTS / "recovery-crop-test.png",
            SHOTS / "recovery-01-login.png",
            SHOTS / "recovery-02-signup.png",
        ],
    },
    {
        "out": ROOT / "thumb-cbt-mindful-path.jpg",
        "sources": [
            SHOTS / "cbt-01-home.png",
            SHOTS / "cbt-02-chat.png",
            SHOTS / "cbt-03-memory.png",
            SHOTS / "cbt-04-progress.png",
            SHOTS / "cbt-05-settings.png",
        ],
    },
    {
        "out": ROOT / "thumb-marketing-learn.jpg",
        "bg": (232, 237, 229),
        "sources": [
            SHOTS / "marketing-01-home.png",
            SHOTS / "marketing-02-intro.png",
            SHOTS / "marketing-03-predict.png",
            SHOTS / "marketing-04-read.png",
        ],
    },
    {
        "out": ROOT / "thumb-onestep.jpg",
        "sources": [
            SHOTS / "onestep-01-home.png",
            SHOTS / "onestep-02-quiz.png",
            SHOTS / "onestep-03-assistant.png",
        ],
    },
    {
        "out": ROOT / "thumb-tsubonavi.jpg",
        "sources": [
            SHOTS / "tsubonavi-01-home.jpg",
            SHOTS / "tsubonavi-02-animation.jpg",
            SHOTS / "tsubonavi-03-body.jpg",
            SHOTS / "tsubonavi-04-quiz.jpg",
        ],
    },
    {
        "out": ROOT / "thumb-valance.jpg",
        "sources": [
            SHOTS / "valance-01-mood.png",
            SHOTS / "valance-02-detail.png",
            SHOTS / "valance-03-sleep.png",
            SHOTS / "valance-06-history.png",
        ],
    },
]


def draw_rounded_mask(size: tuple[int, int], radius: int) -> Image.Image:
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, size[0] - 1, size[1] - 1), radius=radius, fill=255
    )
    return mask


def resize_cover_top(im: Image.Image, tw: int, th: int) -> Image.Image:
    """画面領域いっぱいに覆う。上端基準でクロップ（UIヘッダーが切れにくい）。"""
    rgb = im.convert("RGB")
    w, h = rgb.size
    scale = max(tw / w, th / h)
    nw = max(1, int(round(w * scale)))
    nh = max(1, int(round(h * scale)))
    resized = rgb.resize((nw, nh), Image.Resampling.LANCZOS)
    left = max(0, (nw - tw) // 2)
    top = 0
    return resized.crop((left, top, left + tw, top + th))


def phone_mock(screen: Image.Image, pw: int, ph: int) -> Image.Image:
    """外寸 pw×ph の端末フレーム。画面はベゼル内に上寄せでフィット。"""
    bezel = max(8, pw // 28)
    notch_h = max(12, ph // 72)
    top_band = bezel + notch_h + max(8, ph // 150)
    bottom_band = bezel + max(14, ph // 56)

    sx0, sy0 = bezel, top_band
    sw = pw - bezel * 2
    sh = ph - top_band - bottom_band
    screen_r = max(14, pw // 14)
    outer_r = max(24, min(pw, ph) // 10)

    out = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))

    body_mask = draw_rounded_mask((pw, ph), outer_r)
    body = Image.new("RGBA", (pw, ph), BODY_FILL)
    body.putalpha(body_mask)
    out.alpha_composite(body)

    nw = int(pw * 0.36)
    nx = (pw - nw) // 2
    ny = max(2, bezel // 2)
    notch = Image.new("RGBA", (nw, notch_h), (0, 0, 0, 0))
    ImageDraw.Draw(notch).rounded_rectangle(
        (0, 0, nw - 1, notch_h - 1), radius=notch_h // 2, fill=NOTCH_FILL
    )
    out.alpha_composite(notch, (nx, ny))

    content = resize_cover_top(screen, sw, sh)
    screen_layer = Image.new("RGBA", (sw, sh), SCREEN_BG + (255,))
    screen_layer.paste(content, (0, 0))
    r_scr = min(screen_r, sw // 4, sh // 12)
    screen_layer.putalpha(draw_rounded_mask((sw, sh), r_scr))
    out.alpha_composite(screen_layer, (sx0, sy0))

    bw = max(28, pw // 3)
    bh = max(4, ph // 150)
    bx = (pw - bw) // 2
    by = ph - bottom_band // 2 - bh // 2
    home = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    ImageDraw.Draw(home).rounded_rectangle(
        (0, 0, bw - 1, bh - 1), radius=bh // 2, fill=HOME_BAR
    )
    out.alpha_composite(home, (bx, by))

    return out


def drop_shadow(im: Image.Image, blur: int = 14, offset: tuple[int, int] = (0, 8)) -> Image.Image:
    w, h = im.size
    pad = blur * 2 + max(offset) + 8
    canvas = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    # 影は端末の輪郭（角丸）で作り、ぼかしが切れないようパディング付きの画像上で行う
    alpha = Image.new("L", canvas.size, 0)
    alpha.paste(im.getchannel("A").point(lambda a: a * 80 // 255), (pad + offset[0], pad + offset[1]))
    alpha = alpha.filter(ImageFilter.GaussianBlur(radius=blur))
    shadow = Image.new("RGBA", canvas.size, (40, 48, 62, 0))
    shadow.putalpha(alpha)
    canvas.alpha_composite(shadow)
    canvas.alpha_composite(im, (pad, pad))
    return canvas


def build(sources: list[Path], out: Path, bg: tuple[int, int, int] = BG) -> None:
    for p in sources:
        if not p.is_file():
            raise FileNotFoundError(p)

    screens = [Image.open(p).convert("RGB") for p in sources]

    content_w = CANVAS_W - SIDE * 2
    content_h = CANVAS_H - SIDE * 2
    cols = len(screens)
    total_gap = (cols - 1) * GAP

    ar_phone = 2.08
    pw = min(
        (content_w - total_gap) // cols,
        int(content_h / ar_phone),
    )
    ph = int(pw * ar_phone)
    if ph > content_h:
        ph = content_h
        pw = int(ph / ar_phone)

    handsets = [phone_mock(s, pw, ph) for s in screens]
    row_w = cols * pw + total_gap

    base = Image.new("RGBA", (CANVAS_W, CANVAS_H), bg + (255,))
    start_x = SIDE + (content_w - row_w) // 2
    start_y = SIDE + (content_h - ph) // 2

    x = start_x
    for handset in handsets:
        framed = drop_shadow(handset)
        pad = (framed.size[0] - pw) // 2
        base.alpha_composite(framed, (x - pad, start_y - pad))
        x += pw + GAP

    base.convert("RGB").save(out, format="JPEG", quality=92, optimize=True)
    print(f"Wrote {out} (mock {pw}x{ph}, row {row_w}px, {cols} screens)")


def main() -> None:
    for job in JOBS:
        build(job["sources"], job["out"], job.get("bg", BG))


if __name__ == "__main__":
    main()
