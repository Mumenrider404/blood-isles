#!/bin/sh
# Regenerate the Blood Isles handbook PDF from the live core.js / lang-th.js.
# usage: sh build.sh   (run from anywhere; REPO defaults to the blood-isles repo)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="${REPO:-$(cd "$HERE/../.." 2>/dev/null && pwd)}"
[ -f "$REPO/core.js" ] || REPO=/Users/admin/Project/blood-isles
OUT="${OUT:-${TMPDIR:-/tmp}/blood-isles-handbook}"; mkdir -p "$OUT"
J=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
cd "$REPO"
if ! $J -e "load('core.js'); load('$HERE/dump.js')" > "$OUT/nums.json.tmp"; then
  echo "build.sh: dump.js failed against core.js (a pattern moved?). Old PDF left untouched:" >&2
  cat "$OUT/nums.json.tmp" >&2; exit 1
fi
mv "$OUT/nums.json.tmp" "$OUT/nums.json"
$J "$HERE/th.js" > "$OUT/th.json"
PYTHONDONTWRITEBYTECODE=1 python3 "$HERE/gen.py" "$OUT"
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CH" --headless=new --disable-gpu --no-pdf-header-footer --user-data-dir="$OUT/chrome" --virtual-time-budget=8000 --print-to-pdf="$OUT/book.pdf" "file://$OUT/book.html" 2>/dev/null
cp "$OUT/book.pdf" "$REPO/Blood Isles คู่มือตัวละคร 3.2.pdf"
echo "pages: $(pdfinfo "$OUT/book.pdf" | awk '/Pages/{print $2}')"
