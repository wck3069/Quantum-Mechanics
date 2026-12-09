#!/usr/bin/env bash
# Run every local gate for the Quantum-Mechanics site.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
PY=/home/wck/.venv-tm/bin/python
[ -x "$PY" ] || PY=python3
echo "== check_html =="
"$PY" tools/check_html.py index.html chapter1.html chapter2.html orbitals.html radial.html levels.html theory.html
echo "== selftest =="
python3 tools/verify_selftest.py
echo "== layout =="
python3 tools/layout_qa.py --viewport 1440x900 --viewport 390x844 \
  index.html chapter1.html chapter2.html orbitals.html radial.html levels.html theory.html

