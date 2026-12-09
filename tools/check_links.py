#!/usr/bin/env python3
import re
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKIP = {"node_modules", ".git", "dist"}
LINK_RE = re.compile(r'(?:href|src)="([^"]+)"')


def pages():
    for p in ROOT.rglob("*.html"):
        if any(part in SKIP for part in p.parts):
            continue
        yield p


def ids(html):
    return set(re.findall(r'\bid="([^"]+)"', html))


def main():
    broken = []
    cache = {}
    for page in pages():
        html = page.read_text(encoding="utf-8")
        for raw in LINK_RE.findall(html):
            if raw.startswith(("http://", "https://", "mailto:", "data:", "javascript:")):
                continue
            path, _, frag = raw.partition("#")
            path = urllib.parse.unquote(path.split("?")[0])
            if not path:
                if frag and frag not in ids(html):
                    broken.append((page, raw, "missing anchor"))
                continue
            target = (page.parent / path).resolve()
            if not target.exists():
                broken.append((page, raw, "missing file"))
                continue
            if frag and target.suffix == ".html":
                body = cache.setdefault(target, target.read_text(encoding="utf-8"))
                if frag not in ids(body):
                    broken.append((page, raw, "missing anchor"))

    for page, raw, why in broken:
        print(f"{page.relative_to(ROOT)} -> {raw} ({why})")
    print(f"checked {sum(1 for _ in pages())} pages, broken {len(broken)}")
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
