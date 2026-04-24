#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VALIDATOR="/Users/home/.codex/skills/.system/skill-creator/scripts/quick_validate.py"

status=0

for skill_dir in "$ROOT_DIR"/skills/*; do
  echo "==> $(basename "$skill_dir")"
  if ! python3 "$VALIDATOR" "$skill_dir"; then
    status=1
  fi
done

exit "$status"
