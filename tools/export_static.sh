#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RAW_OUT="${1:-$ROOT/dist}"
OUT="$(python3 -c 'import os,sys; print(os.path.realpath(sys.argv[1]))' "$RAW_OUT")"
REAL_ROOT="$(python3 -c 'import os,sys; print(os.path.realpath(sys.argv[1]))' "$ROOT")"
REAL_HOME="$(python3 -c 'import os,sys; print(os.path.realpath(os.path.expanduser("~")))')"

# Strict safety guard: never wipe /, $HOME, $ROOT, ancestors of $ROOT, or arbitrary non-empty dirs outside $ROOT/dist*
if [ -z "$OUT" ] || [ "$OUT" = "/" ] || [ "$OUT" = "$REAL_ROOT" ] || [ "$OUT" = "$REAL_HOME" ]; then
  echo "ERROR: Refusing unsafe export target: $OUT" >&2
  exit 1
fi
case "$REAL_ROOT/" in
  "$OUT/"*)
    echo "ERROR: Export target cannot be an ancestor of workspace root: $OUT" >&2
    exit 1
    ;;
esac
case "$OUT" in
  "$REAL_ROOT"/dist|"$REAL_ROOT"/dist-*|"$REAL_ROOT"/dist/*|/tmp/qm-dist*) ;;
  *)
    if [ -e "$OUT" ] && [ -n "$(ls -A "$OUT" 2>/dev/null || true)" ]; then
      echo "ERROR: Refusing to rm -rf non-empty directory outside $REAL_ROOT/dist*: $OUT" >&2
      exit 1
    fi
    ;;
esac

rm -rf "$OUT"
mkdir -p "$OUT"

# 1. Root pages & metadata
for f in index.html catalog.html theory.html orbitals.html radial.html levels.html favicon.ico sitemap.xml robots.txt; do
  if [ -f "$ROOT/$f" ]; then
    cp "$ROOT/$f" "$OUT/$f"
  else
    echo "ERROR: Missing required root file: $f" >&2
    exit 1
  fi
done

# 2. Core site directories
for d in chapters modules manuscript lectures neural data assets; do
  if [ -d "$ROOT/$d" ]; then
    cp -r "$ROOT/$d" "$OUT/$d"
  else
    echo "ERROR: Missing required directory: $d" >&2
    exit 1
  fi
done

# 3. Three.js vendor bundle (prefer pre-vendored vendor/three, fallback to node_modules/three)
if [ -d "$ROOT/vendor/three" ]; then
  mkdir -p "$OUT/vendor"
  cp -r "$ROOT/vendor/three" "$OUT/vendor/three"
elif [ -d "$ROOT/node_modules/three/build" ]; then
  mkdir -p "$OUT/vendor/three/build" "$OUT/vendor/three/examples"
  cp -r "$ROOT/node_modules/three/build/." "$OUT/vendor/three/build/"
  if [ -d "$ROOT/node_modules/three/examples/jsm" ]; then
    cp -r "$ROOT/node_modules/three/examples/jsm" "$OUT/vendor/three/examples/jsm"
  fi
else
  echo "WARNING: Neither vendor/three nor node_modules/three found; run 'npm install' before final deployment." >&2
fi

# 4. Strip development, test, markdown, and build-auxiliary files
find "$OUT" -type d \( -name "tests" -o -name "qa" -o -name ".omo" -o -name ".git" -o -name "__pycache__" \) -prune -exec rm -rf {} + 2>/dev/null || true
find "$OUT" -type f \( \
  -name "*.md" -o \
  -name "*.test.js" -o \
  -name "*.test.mjs" -o \
  -name "*.aux" -o \
  -name "*.log" -o \
  -name "*.out" -o \
  -name "*.toc" -o \
  -name "*.fls" -o \
  -name "*.fdb_latexmk" -o \
  -name "*.xdv" -o \
  -name "*.synctex.gz" -o \
  -name ".DS_Store" -o \
  -name ".cache-*.svg" \
\) -delete 2>/dev/null || true

# 5. Disable GitHub Pages Jekyll processing
: > "$OUT/.nojekyll"

# 6. Strict check: zero hardcoded localhost / 127.0.0.1 leaks in exported HTML or JS
LEAKS="$(grep -rIl --include="*.html" --include="*.js" -e "127\.0\.0\.1" -e "localhost" "$OUT" || true)"
if [ -n "$LEAKS" ]; then
  echo "ERROR: Hardcoded localhost/127.0.0.1 reference found in exported files:" >&2
  echo "$LEAKS" >&2
  exit 1
fi

echo "Exported static site to: $OUT"
echo "Zero localhost/127.0.0.1 leaks verified."
echo "Upload this folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, nginx)."
du -sh "$OUT"
