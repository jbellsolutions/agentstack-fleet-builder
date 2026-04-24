# How To Use Claude In 15 Minutes

Static lead magnet page built around a tightened highlight edit of the supplied recording, with a branded intro/outro, downloadable PDF companion, captions, transcript, and a CTA to the full Claude Code Ecosystem Level One Certification.

## Included

- `index.html`, `styles.css`
  - Static landing page at repo root
- `edited_video/how-to-use-claude-in-15-minutes.mp4`
  - Highlight edit with intro/outro and normalized audio
- `deliverables/claude-in-15-minutes-companion-guide.pdf`
  - Downloadable companion PDF
- `transcripts/how-to-use-claude-in-15-minutes.vtt`
  - Captions for the edited video
- `transcripts/how-to-use-claude-in-15-minutes.txt`
  - Cleaned transcript text
- `site/assets`
  - Hero art, social card, intro slate, outro slate, and poster frame
- `scripts/prepare_content.py`
  - Builds the cleaned transcript and edited captions from the source VTT and chosen cut list
- `scripts/render_brand_assets.py`
  - Builds the branded still assets
- `scripts/render_video.py`
  - Renders the final highlight video from the source recording
- `scripts/render_pdf.py`
  - Generates the companion PDF

## Preview locally

```bash
python3 -m http.server 8000
```

Then open `http://127.0.0.1:8000`.

## Rebuild

If the original source files are still present in `/Users/home/Downloads`:

```bash
python3 scripts/prepare_content.py
python3 scripts/render_brand_assets.py
python3 scripts/render_video.py
python3 scripts/render_pdf.py
```
