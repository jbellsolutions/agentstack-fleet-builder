#!/usr/bin/env python3
from __future__ import annotations

import json
import math
import textwrap
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "site" / "data" / "lead-magnet.json"
ASSET_DIR = ROOT / "site" / "assets"

DISPLAY_FONT = "/System/Library/Fonts/NewYork.ttf"
DISPLAY_BOLD = "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"
SANS_FONT = "/System/Library/Fonts/Avenir Next.ttc"


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size=size)


def wrap(text: str, width: int) -> str:
    return "\n".join(textwrap.wrap(text, width=width, break_long_words=False))


def bg(width: int, height: int) -> Image.Image:
    img = Image.new("RGB", (width, height), "#f0e8dc")
    draw = ImageDraw.Draw(img)
    for y in range(height):
        blend = y / max(height - 1, 1)
        r = int(240 - (240 - 18) * blend)
        g = int(232 - (232 - 39) * blend)
        b = int(220 - (220 - 48) * blend)
        draw.line([(0, y), (width, y)], fill=(r, g, b))
    for box, fill in [
        ((-100, -120, width // 2, height // 2), (234, 127, 58)),
        ((width // 2, -80, width + 180, height // 2 + 120), (40, 83, 92)),
        ((width // 3, height // 2, width + 120, height + 120), (7, 27, 39)),
    ]:
        blob = Image.new("RGBA", (width, height), (0, 0, 0, 0))
        blob_draw = ImageDraw.Draw(blob)
        blob_draw.ellipse(box, fill=fill + (120,))
        blob = blob.filter(ImageFilter.GaussianBlur(70))
        img = Image.alpha_composite(img.convert("RGBA"), blob).convert("RGB")
    overlay = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    overlay_draw = ImageDraw.Draw(overlay)
    for step in range(-height, width, 58):
        overlay_draw.line([(step, 0), (step + height, height)], fill=(255, 255, 255, 24), width=2)
    overlay = overlay.filter(ImageFilter.GaussianBlur(1))
    return Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")


def badge(img: Image.Image, center: tuple[int, int], radius: int, top: str, bottom: str) -> None:
    draw = ImageDraw.Draw(img)
    cx, cy = center
    draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill="#f8efe1", outline="#153540", width=5)
    draw.ellipse((cx - radius + 16, cy - radius + 16, cx + radius - 16, cy + radius - 16), outline="#ea7f3a", width=4)
    for i in range(18):
        angle = math.radians((360 / 18) * i)
        x1 = cx + math.cos(angle) * (radius - 10)
        y1 = cy + math.sin(angle) * (radius - 10)
        x2 = cx + math.cos(angle) * (radius + 8)
        y2 = cy + math.sin(angle) * (radius + 8)
        draw.line((x1, y1, x2, y2), fill="#ea7f3a", width=3)
    draw.text((cx - 74, cy - 22), top, font=font(DISPLAY_BOLD, 26), fill="#153540")
    draw.text((cx - 42, cy + 8), bottom, font=font(SANS_FONT, 18), fill="#4f6267")


def render_intro_outro(data: dict) -> None:
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    for kind, title, body, output in [
        (
            "INTRO",
            data["title"],
            "A fast walkthrough of Claude Chat, Claude Cowork, and Claude Code using a live transcript-driven workflow.",
            ASSET_DIR / "intro-slate.png",
        ),
        (
            "OUTRO",
            "Keep Going",
            "Take the full Claude Code Ecosystem Level One Certification free and go deeper on setup, workflow, and execution.",
            ASSET_DIR / "outro-slate.png",
        ),
    ]:
        img = bg(1280, 720)
        draw = ImageDraw.Draw(img)
        draw.rounded_rectangle((78, 74, 1196, 646), radius=42, fill="#f8efe1", outline="#dbcbb6", width=2)
        draw.text((126, 136), kind, font=font(SANS_FONT, 24), fill="#ea7f3a")
        title_text = wrap(title, 18)
        draw.multiline_text((126, 184), title_text, font=font(DISPLAY_FONT, 56), fill="#102731", spacing=6)
        title_box = draw.multiline_textbbox((126, 184), title_text, font=font(DISPLAY_FONT, 56), spacing=6)
        body_y = title_box[3] + 26
        draw.multiline_text((126, body_y), wrap(body, 34), font=font(SANS_FONT, 26), fill="#4f6267", spacing=10)
        badge(img, (1040, 514), 88, "Claude", "15 Min")
        img.save(output, quality=95)


def render_hero(data: dict) -> None:
    img = bg(1500, 980)
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle((72, 76, 962, 892), radius=42, fill="#f8efe1", outline="#dbcbb6", width=2)
    draw.rounded_rectangle((1018, 112, 1416, 414), radius=34, fill="#16313a", outline="#ffffff22", width=2)
    draw.rounded_rectangle((1018, 448, 1416, 818), radius=34, fill="#f5ecdd", outline="#ffffff44", width=2)
    draw.text((124, 138), "LEAD MAGNET", font=font(SANS_FONT, 24), fill="#ea7f3a")
    title_text = wrap(data["title"], 16)
    draw.multiline_text((124, 184), title_text, font=font(DISPLAY_FONT, 78), fill="#102731", spacing=8)
    title_box = draw.multiline_textbbox((124, 184), title_text, font=font(DISPLAY_FONT, 78), spacing=8)
    headline_y = title_box[3] + 18
    draw.multiline_text((124, headline_y), wrap(data["headline"], 24), font=font(DISPLAY_BOLD, 34), fill="#153540", spacing=8)
    headline_box = draw.multiline_textbbox((124, headline_y), wrap(data["headline"], 24), font=font(DISPLAY_BOLD, 34), spacing=8)
    body_y = headline_box[3] + 20
    draw.multiline_text((124, body_y), wrap(data["subheadline"], 40), font=font(SANS_FONT, 28), fill="#4f6267", spacing=10)
    draw.text((1060, 152), "Inside This", font=font(DISPLAY_BOLD, 32), fill="#f6ecdd")
    for idx, row in enumerate([("Chat", "Clean prompts"), ("Cowork", "Organize the work"), ("Code", "Build from the spec")]):
        top = 208 + idx * 72
        draw.rounded_rectangle((1060, top, 1368, top + 52), radius=24, fill="#23424b", outline="#ffffff22")
        draw.text((1086, top + 11), row[0], font=font(DISPLAY_BOLD, 22), fill="#f8efe1")
        draw.text((1174, top + 13), row[1], font=font(SANS_FONT, 16), fill="#d8e3e0")
    draw.text((1060, 482), "What They Learn", font=font(DISPLAY_BOLD, 32), fill="#153540")
    for idx, item in enumerate(["Prompt cleanup", "Context-rich planning", "Spec handoff into Claude Code"]):
        top = 544 + idx * 74
        draw.rounded_rectangle((1060, top, 1368, top + 56), radius=24, fill="#fff9ef", outline="#dbcbb6")
        draw.ellipse((1080, top + 18, 1096, top + 34), fill="#ea7f3a")
        draw.text((1118, top + 14), item, font=font(SANS_FONT, 18), fill="#4f6267")
    badge(img, (1310, 884), 70, "Claude", "Guide")
    img.save(ASSET_DIR / "hero-art.png", quality=95)
    img.save(ASSET_DIR / "social-card.png", quality=95)


def main() -> None:
    data = json.loads(DATA_PATH.read_text())
    render_intro_outro(data)
    render_hero(data)
    print("Rendered brand assets")


if __name__ == "__main__":
    main()
