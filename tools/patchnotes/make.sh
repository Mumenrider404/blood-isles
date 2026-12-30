#!/bin/bash
# Regenerate "Blood Isles Patch 3.2.pdf" from the live core.js: ./tools/patchnotes/make.sh [games per version, default 200]
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$DIR/../.." && pwd)"
J=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
GAMES="${1:-200}"; JOBS=4; PER=$(( (GAMES + JOBS - 1) / JOBS ))
B="${BUILD:-$(mktemp -d "${TMPDIR:-/tmp}/bi-patchnotes.XXXX")}"; mkdir -p "$B"; echo "build dir: $B"
git -C "$ROOT" show main:core.js > "$B/core31.js"          # 3.1 baseline (main = Patch 3.1 release)
cp "$ROOT/core.js" "$B/core32.js"                           # live 3.2
cd "$B"
$J -e "load('core32.js'); load('$DIR/nums.js')" > nums32.json
$J -e "load('core31.js'); load('$DIR/nums.js')" > nums31.json
$J "$DIR/th.js" -- "$ROOT/lang-th.js" > th.json
if [ "${SKIP_SIMS:-0}" != 1 ]; then
  rm -f sim3*.json
  for i in $(seq 1 $JOBS); do
    $J -e "load('core31.js'); load('$DIR/sim.js')" -- $PER > sim31-$i.json &
    $J -e "load('core32.js'); load('$DIR/sim.js')" -- $PER > sim32-$i.json &
  done; wait
fi
python3 "$DIR/gen.py" "$B" "$B/deck.html"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --run-all-compositor-stages-before-draw --virtual-time-budget=8000 \
  --allow-file-access-from-files --user-data-dir="$B/chrome" --print-to-pdf="$ROOT/Blood Isles Patch 3.2.pdf" "file://$B/deck.html" 2>/dev/null
echo "wrote $ROOT/Blood Isles Patch 3.2.pdf"
