#!/usr/bin/env python3
"""全站本地链接与锚点断链检查，支持 --root <dir> 检查 dist/ 导出产物。"""
import argparse
import re
import sys
import urllib.parse
from pathlib import Path

SKIP = {"node_modules", ".git", "dist", "vendor", ".omo", "qa"}
LINK_RE = re.compile(r'(?:href|src)="([^"]+)"')
SCRIPT_STYLE_RE = re.compile(r"<(?:script|style)\b[^>]*>[\s\S]*?</(?:script|style)>", re.IGNORECASE)


def pages(root: Path, skip_dist: bool):
    skip = SKIP if skip_dist else (SKIP - {"dist"})
    for p in sorted(root.rglob("*.html")):
        if any(part in skip for part in p.relative_to(root).parts):
            continue
        yield p


def ids(html: str) -> set[str]:
    return set(re.findall(r'\bid="([^"]+)"', html))


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=None, help="目标站点根目录（默认仓库根）")
    args = ap.parse_args(argv)
    default_root = Path(__file__).resolve().parents[1]
    root = Path(args.root).resolve() if args.root else default_root
    skip_dist = args.root is None

    broken = []
    cache = {}
    all_pages = list(pages(root, skip_dist))
    for page in all_pages:
        raw_html = page.read_text(encoding="utf-8")
        cleaned = SCRIPT_STYLE_RE.sub("", raw_html)
        for raw in LINK_RE.findall(cleaned):
            if raw.startswith(("http://", "https://", "mailto:", "data:", "javascript:", "blob:")):
                continue
            if "${" in raw:
                continue
            path_part, _, frag = raw.partition("#")
            path_part = urllib.parse.unquote(path_part.split("?")[0])
            if not path_part:
                if frag and frag not in ids(raw_html):
                    broken.append((page, raw, "missing anchor"))
                continue
            target = (page.parent / path_part).resolve()
            if not target.exists():
                broken.append((page, raw, "missing file"))
                continue
            if frag and target.suffix == ".html":
                body = cache.setdefault(target, target.read_text(encoding="utf-8"))
                # Allow dynamic hash-redirect compatibility anchors in ch01/ch02
                if frag not in ids(body) and f"'{frag}'" not in body and f'"{frag}"' not in body and f"#{frag}" not in body:
                    broken.append((page, raw, "missing anchor"))

    for page, raw, why in broken:
        print(f"{page.relative_to(root)} -> {raw} ({why})")
    print(f"checked {len(all_pages)} pages, broken {len(broken)}")
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
