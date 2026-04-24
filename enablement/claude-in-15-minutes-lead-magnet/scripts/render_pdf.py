#!/usr/bin/env python3
from __future__ import annotations

import json
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, ListFlowable, ListItem


ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "site" / "data" / "lead-magnet.json"
OUTPUT_PATH = ROOT / "deliverables" / "claude-in-15-minutes-companion-guide.pdf"


def main() -> None:
    data = json.loads(DATA_PATH.read_text())
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)

    doc = SimpleDocTemplate(
        str(OUTPUT_PATH),
        pagesize=letter,
        leftMargin=0.8 * inch,
        rightMargin=0.8 * inch,
        topMargin=0.75 * inch,
        bottomMargin=0.75 * inch,
        title=data["pdfTitle"],
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "LeadTitle",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=24,
        leading=28,
        textColor=HexColor("#153540"),
        spaceAfter=12,
    )
    subtitle_style = ParagraphStyle(
        "LeadSubtitle",
        parent=styles["BodyText"],
        fontName="Helvetica-Bold",
        fontSize=13,
        leading=18,
        textColor=HexColor("#ea7f3a"),
        spaceAfter=12,
    )
    body_style = ParagraphStyle(
        "LeadBody",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=11,
        leading=16,
        textColor=HexColor("#4f6267"),
        spaceAfter=10,
    )
    section_style = ParagraphStyle(
        "LeadSection",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=14,
        leading=18,
        textColor=HexColor("#153540"),
        spaceBefore=12,
        spaceAfter=8,
    )

    story = [
        Paragraph(data["pdfTitle"], title_style),
        Paragraph(data["headline"], subtitle_style),
        Paragraph(data["lead"], body_style),
        Spacer(1, 0.1 * inch),
        Paragraph("What This Video Covers", section_style),
        Paragraph(
            "This walkthrough shows how to move from a raw meeting transcript to a cleaner prompt, a structured plan inside Claude Cowork, and a build-ready handoff into Claude Code.",
            body_style,
        ),
        Paragraph("Checklist Of What They Learned", section_style),
    ]

    checklist = ListFlowable(
        [ListItem(Paragraph(item, body_style)) for item in data["checklist"]],
        bulletType="bullet",
        leftIndent=16,
    )
    story.append(checklist)
    story.extend(
        [
            Spacer(1, 0.18 * inch),
            Paragraph("Next Step", section_style),
            Paragraph(
                f"Take the full Claude Code Ecosystem Level One Certification free here:<br/><a href='{data['ctaUrl']}'>{data['ctaUrl']}</a>",
                body_style,
            ),
        ]
    )

    doc.build(story)
    print(f"Rendered {OUTPUT_PATH.name}")


if __name__ == "__main__":
    main()
