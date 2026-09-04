#!/usr/bin/env bash
set -euo pipefail

# Packages the app into a zip, ready to upload from the platform UI.
#
#   ./scripts/utils/zip.sh          # <app-name>.zip, next to the app folder
#   ./scripts/utils/zip.sh myzip    # myzip.zip
#
# Exclusions come from .zipignore and from nowhere else: the very file the store
# packaging reads, with the same matching rules. One list, no drift — an archive
# built here and an archive built by the store exclude exactly the same paths.

# Walk up to the app root, so this file stays identical whether it sits in
# scripts/ or in scripts/utils/
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
while [[ "$PROJECT_DIR" != "/" && ! -f "$PROJECT_DIR/package.json" ]]; do
  PROJECT_DIR="$(dirname "$PROJECT_DIR")"
done
[[ -f "$PROJECT_DIR/package.json" ]] || {
  echo "❌ app root not found: no package.json above $(dirname "$0")"
  exit 1
}

# Without it every exclusion is lost and the archive carries node_modules, build
# output and local overrides. Refuse rather than ship that.
ZIPIGNORE="$PROJECT_DIR/.zipignore"
[[ -f "$ZIPIGNORE" ]] || {
  echo "❌ .zipignore not found in $PROJECT_DIR"
  exit 1
}

command -v zip >/dev/null || { echo "❌ zip is not installed"; exit 1; }

EXCLUDES=()
while IFS= read -r line || [[ -n "$line" ]]; do
  [[ -z "$line" || "$line" =~ ^# ]] && continue
  # Two patterns per line: `.git` alone matches neither `.git/` nor what it
  # holds, so a bare directory name would be a no-op without the companion
  EXCLUDES+=("-x" "*${line}" "-x" "*${line}/*")
done < "$ZIPIGNORE"

# An empty .zipignore is a truncated file, not a request to ship everything
[[ ${#EXCLUDES[@]} -gt 0 ]] || { echo "❌ $ZIPIGNORE holds no pattern"; exit 1; }

# Written outside the app, so the archive cannot end up inside itself
OUT="$(cd "$PROJECT_DIR/.." && pwd)/${1:-$(basename "$PROJECT_DIR")}.zip"
rm -f "$OUT"
(cd "$PROJECT_DIR" && zip -rq "$OUT" . "${EXCLUDES[@]}")

echo "✅ $OUT"
echo "   $(unzip -l "$OUT" | tail -1 | awk '{print $(NF-1)}') files, $(du -h "$OUT" | cut -f1)"
