#!/bin/sh
# Regenerate the Blood Isles character handbook 4.0 PDF from the live core.js / lang-th.js.
# usage: sh tools/handbook/build.sh   (run from anywhere; REPO defaults to the repo holding this folder)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="${REPO:-$(cd "$HERE/../.." 2>/dev/null && pwd)}"
[ -f "$REPO/core.js" ] || REPO=/Users/admin/Project/blood-isles
OUT="${OUT:-${TMPDIR:-/tmp}/blood-isles-handbook40}"; mkdir -p "$OUT"
J=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
cd "$REPO"
# core.js, dump.js (no print), every ult/<rc>.js (race agents add ult numbers), then print.js
# a broken ult/<rc>.js is reported loudly (stderr + a red box in the book) but does not block the other races; STRICT=1 makes it fatal
LOADS="var NOPRINT = 1, ULT_ERR = []; load('core.js'); load('$HERE/dump.js');"
for u in "$HERE"/ult/*.js; do [ -f "$u" ] && LOADS="$LOADS try { load('$u') } catch (e) { ULT_ERR.push('$(basename "$u"): ' + e) }"; done
LOADS="$LOADS load('$HERE/print.js')"
if ! $J -e "$LOADS" > "$OUT/nums.json.tmp"; then
  echo "build.sh: dump.js or an ult/*.js failed against core.js (a pattern moved?). Old PDF left untouched:" >&2
  cat "$OUT/nums.json.tmp" >&2; exit 1
fi
mv "$OUT/nums.json.tmp" "$OUT/nums.json"
$J "$HERE/th.js" > "$OUT/th.json"
rm -rf "$OUT/icons"; cp -R "$HERE/icons" "$OUT/icons"
PYTHONDONTWRITEBYTECODE=1 python3 "$HERE/gen.py" "$OUT"
[ -n "$NOPDF" ] && { echo "NOPDF set: html only at $OUT/book.html"; exit 0; }
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
pdf() { "$CH" --headless=new --disable-gpu --no-pdf-header-footer --user-data-dir="$OUT/chrome" --virtual-time-budget=15000 --print-to-pdf="$OUT/book.pdf" "file://$OUT/book.html" 2>/dev/null; }
# pass 1 finds the page of every section marker, pass 2 prints the TOC with those page numbers
rm -f "$OUT/pages.json"; pdf; python3 "$HERE/pagemap.py" "$OUT"
PYTHONDONTWRITEBYTECODE=1 python3 "$HERE/gen.py" "$OUT" 2>/dev/null; pdf
cp "$OUT/book.pdf" "$REPO/Blood Isles คู่มือตัวละคร 4.0.pdf"
echo "pages: $(pdfinfo "$OUT/book.pdf" | awk '/Pages/{print $2}')"
