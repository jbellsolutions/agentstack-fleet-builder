#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if ! command -v python3 >/dev/null 2>&1; then
  echo "python3 is required"
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ffmpeg is required but not installed."
  echo "macOS: brew install ffmpeg"
  echo "Ubuntu/Debian: sudo apt-get install ffmpeg"
  exit 1
fi

python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt

echo "Bootstrap complete."
echo "Run dashboard: source .venv/bin/activate && uvicorn app.main:app --reload --port 8080"
