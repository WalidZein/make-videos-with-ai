#!/bin/bash
# Screenshot a storyboard page for checking: at rest, then frozen early and late in every loop, per cut.
# usage: bash shoot.sh <storyboard dir> <output dir> [width]
set -euo pipefail
dir=$(cd "$1" && pwd); out=$2; width=${3:-820}
mkdir -p "$out"
chrome=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
[ -x "$chrome" ] || chrome=$(command -v google-chrome || command -v chromium || true)
[ -n "$chrome" ] || { echo "No Chrome found. Set CHROME to its path." >&2; exit 1; }

cuts=$(cd "$dir" && node -e "global.window={};require('./data.js');console.log(window.STORYBOARD.cuts.map(c=>c.id).join(' '))")
panels=$(cd "$dir" && node -e "global.window={};require('./data.js');console.log(window.STORYBOARD.panels.length)")
height=$((700 + panels * 420))

(cd "$dir" && node -e "global.window={};require('./data.js');const p=require('./storyboard.js').problems(window.STORYBOARD);console.log(p.length?'PROBLEMS:\n- '+p.join('\n- '):'data: no problems')")

for cut in $cuts; do
  for mode in "still=1" "t=0.1" "t=0.9"; do
    name="$out/cut-$cut-${mode//=/-}.png"
    "$chrome" --headless=new --disable-gpu --hide-scrollbars --window-size="$width,$height" \
      --screenshot="$name" "file://$dir/index.html?cut=$cut&$mode" 2>/dev/null
    echo "$name"
  done
done
