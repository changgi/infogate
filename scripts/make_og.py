#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Postline 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
SERIF = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjo.ttf"]
MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (241, 241, 246)
CARD = (250, 250, 253)
INK = (22, 23, 28)
DEEP = (44, 53, 102)
DEEP2 = (74, 84, 136)
MUT = (74, 75, 85)
FAINT = (91, 92, 102)
RULE = (211, 212, 224)
SIGNAL = (160, 58, 74)
SIGNAL_SOFT = (246, 227, 230)

NAME = "Infogate"
SUB = "행정정보 공동이용 대장"
HEAD_1 = "꺼내 본 이유가,"
HEAD_2 = "남아 있는가"
CHIPS = [("14", "표본 이용기록"), ("8", "판정 신호"), ("22", "대장 항목"), ("0", "전송")]


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(SANS, size)


def serif(size):
    return _font(SERIF, size)


def mono(size):
    return _font(MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Infogate">\n'
    '<rect width="64" height="64" rx="13" fill="#2c3566"/>\n'
    '<rect x="16" y="18" width="32" height="30" rx="3" fill="#dfe2f0"/>\n'
    '<path d="M24 28h16M24 34h16M24 40h10" stroke="#2c3566" stroke-width="2.2" stroke-linecap="round"/>\n'
    '<circle cx="44" cy="20" r="7" fill="#a03a4a"/>\n'
    '<path d="M44 17v6M41 20h6" stroke="#f6e3e6" stroke-width="1.6"/>\n'
    '</svg>\n'
)


def main() -> int:
    ASSETS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(0, H, 4):
        d.line([(0, y), (W, y)], fill=(239, 236, 228))
    d.ellipse([-260, -260, 520, 300], fill=(237, 235, 228))
    d.ellipse([840, -180, 1480, 320], fill=(244, 233, 226))

    d.rounded_rectangle([72, 62, 130, 120], radius=13, fill=DEEP)
    d.text((83, 77), "IG", font=sans(24), fill=(220, 228, 236))
    d.text((148, 66), NAME, font=serif(38), fill=DEEP)
    d.text((148, 112), SUB, font=sans(19), fill=FAINT)
    d.text((W - 76, 74), "consent, basis, record", font=mono(17), fill=FAINT, anchor="ra")

    d.text((74, 178), HEAD_1, font=serif(64), fill=INK)
    d.text((74, 262), HEAD_2, font=serif(72), fill=DEEP)

    body = "승인번호 · 근거 조문 · 사전동의 · 기록 4항목 · 보존 5년"
    d.text((78, 406), body, font=sans(21), fill=DEEP2)

    d.rounded_rectangle([74, 440, W - 74, 548], radius=14, fill=CARD, outline=RULE, width=1)
    x = 100
    for num, label in CHIPS:
        d.text((x, 456), num, font=serif(38), fill=DEEP)
        d.text((x, 506), label, font=sans(17), fill=FAINT)
        x += 185

    d.rounded_rectangle([W - 330, 452, W - 100, 536], radius=12, fill=SIGNAL_SOFT, outline=(216, 180, 168), width=1)
    d.text((W - 300, 462), "표본 84.0 · B", font=sans(24), fill=SIGNAL)
    d.text((W - 300, 500), "지적 15건 · 전송 0", font=sans(18), fill=MUT)

    d.text((76, 578), "changgi.github.io/infogate", font=mono(17), fill=FAINT)
    d.text((W - 76, 578), "MIT · KO/EN · 0 bytes sent", font=mono(17), fill=FAINT, anchor="ra")

    img.save(ROOT / "og.png", optimize=True)

    def icon(size: int, path: pathlib.Path):
        icon_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        di = ImageDraw.Draw(icon_img)
        r = max(2, size // 5)
        di.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=DEEP + (255,))
        di.rounded_rectangle([size * 0.20, size * 0.31, size * 0.80, size * 0.70], radius=max(1, size // 22),
                             fill=(220, 228, 236, 255))
        di.line([(size * 0.20, size * 0.34), (size * 0.50, size * 0.56), (size * 0.80, size * 0.34)],
                fill=DEEP + (255,), width=max(2, size // 26))
        di.rounded_rectangle([size * 0.64, size * 0.20, size * 0.82, size * 0.42], radius=max(1, size // 40),
                             fill=SIGNAL + (255,))
        for k in range(3):
            yy = size * (0.24 + 0.05 * k)
            di.line([(size * 0.68, yy), (size * 0.78, yy)], fill=(245, 226, 220, 255), width=max(1, size // 90))
        icon_img.save(path)

    icon(512, ASSETS / "icon-512.png")
    icon(192, ASSETS / "icon-192.png")
    icon(180, ASSETS / "apple-touch-icon.png")
    icon(32, ASSETS / "favicon-32.png")
    print("wrote og.png, favicon.svg, icons")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
