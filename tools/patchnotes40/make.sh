#!/bin/bash
# Regenerate "Blood Isles Patch 4.0 Beta.pdf" from the live core.js + lang-th.js: ./tools/patchnotes40/make.sh
# env: BUILD (work dir, default a temp dir), SIM40 (sim21.js outputs f*.out / o*.out), VFXA / VFXB (VFX rigs, each with shots/)
# Fonts and the base deck.css come from tools/patchnotes (3.2 notes).
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$DIR/../.." && pwd)"
J=/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
SIM40="${SIM40:-/private/tmp/claude-501/s/563406897893/scratchpad/sim40}"
OUTPDF="$ROOT/Blood Isles Patch 4.0 Beta.pdf"
B="${BUILD:-$(mktemp -d "${TMPDIR:-/tmp}/bi-patchnotes40.XXXX")}"; mkdir -p "$B"; echo "build dir: $B"
cd "$ROOT"
# Ascendancy data: English straight from core.js, Thai with lang.js + lang-th.js applied (as research/ascendancy-poc-tests/th2.js runs)
$J -e "load('core.js'); load('$DIR/dump.js')" > "$B/en.json"
$J -e "var window=this,document={documentElement:{},write(){}},localStorage={getItem(){return 'th'},setItem(){}},navigator={language:'th'};" \
  lang.js core.js lang-th.js "$DIR/dump.js" > "$B/th.json"
python3 -c "import json,sys; json.dump(list(json.load(open(sys.argv[1]))['CLS']), open(sys.argv[2], 'w'))" "$B/en.json" "$B/paths.json"
python3 "$DIR/img.py" "$B/img" "$B/paths.json"
if pgrep -f sim21.js >/dev/null; then echo "warning: sim21.js still running, sim slide uses partial data" >&2; fi
python3 "$DIR/gen.py" "$B" "$B/deck.html" "$SIM40"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --run-all-compositor-stages-before-draw --virtual-time-budget=8000 \
  --allow-file-access-from-files --user-data-dir="$B/chrome" --print-to-pdf="$OUTPDF" "file://$B/deck.html" 2>/dev/null
echo "wrote $OUTPDF"
