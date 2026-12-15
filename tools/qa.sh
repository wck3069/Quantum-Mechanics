#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

NODE_BIN="${NODE_BIN:-$(command -v node || find /home/wck/.orca-remote /usr/local/bin /usr/bin -maxdepth 4 -name node -type f 2>/dev/null | head -n 1)}"
echo "== js lint & unit tests ($NODE_BIN) =="
"$NODE_BIN" --check server.js
"$NODE_BIN" --check assets/home-perf.js
"$NODE_BIN" --check assets/qm-seq.js
"$NODE_BIN" --check assets/qm-ai-panel.js
"$NODE_BIN" --check assets/qm-offline-kb.js
"$NODE_BIN" --check assets/qm.js
"$NODE_BIN" --check assets/qm-bg.js
for f in assets/ch*-physics.js; do "$NODE_BIN" --check "$f"; done
"$NODE_BIN" --test tests/*.test.mjs tests/*.test.js

echo "== links & zero-CDN check =="
python3 tools/check_links.py
CDN_HITS="$(grep -rnE '(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|esm\.sh)' index.html theory.html neural/ chapters/ modules/ assets/*.js assets/*.css || true)"
if [ -n "$CDN_HITS" ]; then
  echo "ERROR: External CDN reference detected:" >&2
  echo "$CDN_HITS" >&2
  exit 1
fi
echo "zero external CDN references verified."

echo "== static export & dist link check =="
bash tools/export_static.sh dist
python3 tools/check_links.py --root dist

echo "== 27x 3D lab ?selftest=1 (headless Chrome) =="
python3 tools/verify_selftest.py

echo "== layout QA (1440x900 & 390x844) =="
python3 tools/layout_qa.py --viewport 1440x900 --viewport 390x844 \
  index.html chapters/01-birth/index.html chapters/05-central/index.html \
  chapters/08-spin/index.html modules/01-blackbody-radiation/index.html \
  modules/09-barrier-tunneling/index.html modules/16-hydrogen-orbitals-3d/index.html \
  modules/25-stern-gerlach-bloch/index.html neural/index.html manuscript/index.html lectures/index.html
