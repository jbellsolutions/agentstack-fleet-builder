#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE_DIR="$ROOT_DIR/skills"
TARGET_DIR="${CODEX_HOME:-$HOME/.codex}/skills"
FORCE=0

if [[ "${1:-}" == "--force" ]]; then
  FORCE=1
  shift
fi

if [[ $# -gt 0 ]]; then
  TARGET_DIR="$1"
fi

mkdir -p "$TARGET_DIR"

for skill_dir in "$SOURCE_DIR"/*; do
  skill_name="$(basename "$skill_dir")"
  destination="$TARGET_DIR/$skill_name"

  if [[ -e "$destination" && $FORCE -eq 0 ]]; then
    echo "[SKIP] $skill_name already exists at $destination"
    continue
  fi

  if [[ -e "$destination" ]]; then
    rm -rf "$destination"
  fi

  cp -R "$skill_dir" "$destination"
  echo "[OK] Installed $skill_name -> $destination"
done
