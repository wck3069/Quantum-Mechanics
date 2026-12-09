#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
PY=/home/wck/.venv-tm/bin/python
[ -x "$PY" ] || PY=python3
echo "== links =="
python3 tools/check_links.py
echo "== js syntax =="
node --check server.js
node --check assets/qm.js
node --check assets/qm-bg.js
node --check assets/quantum.js
echo "== selftest =="
python3 tools/verify_selftest.py
echo "== layout =="
python3 tools/layout_qa.py --viewport 1440x900 --viewport 390x844 \
  index.html chapters/03-1d/index.html modules/tunneling/index.html \
  orbitals.html radial.html levels.html theory.html lectures/index.html
