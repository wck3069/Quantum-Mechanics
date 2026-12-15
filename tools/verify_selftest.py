#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""verify_selftest.py —— 用无头 Chrome (SwiftShader WebGL2) 跑全部 27 个 3D 实验室的 ?selftest=1 数学自检。

用法：
  python3 tools/verify_selftest.py                # 检验 data/modules.json 中全部 27 模块
  python3 tools/verify_selftest.py modules/01-... # 检验指定模块路径

检查项：
  1. 真实浏览器加载 Three.js ES module（file:// + --allow-file-access-from-files）并渲染 WebGL <canvas id="gl">
  2. 无运行时 #errbox 异常
  3. #selftestPanel 至少包含 1 条 PASS 且 0 条 FAIL
"""
from __future__ import annotations

import concurrent.futures
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHROME = os.environ.get("CHROME_BIN") or shutil.which("google-chrome") or shutil.which("chromium") or "/usr/bin/google-chrome"
PANEL_RE = re.compile(
    r'<(?:pre|div)[^>]*\bid="selftestPanel"[^>]*>(.*?)</(?:pre|div)>',
    re.IGNORECASE | re.DOTALL,
)
ERRBOX_RE = re.compile(
    r'<(?:pre|div)[^>]*\bid="errbox"[^>]*>(.*?)</(?:pre|div)>',
    re.IGNORECASE | re.DOTALL,
)
CANVAS_RE = re.compile(r'<canvas[^>]*\bid="gl"[^>]*>', re.IGNORECASE)
TAG_RE = re.compile(r"<[^>]+>")


def extract_text(dom: str, pattern: re.Pattern[str]) -> str:
    m = pattern.search(dom)
    if not m:
        return ""
    return TAG_RE.sub("\n", m.group(1)).strip()


def run_one(rel: str) -> tuple[str, int, int, str]:
    path = (ROOT / rel).resolve()
    url = path.as_uri() + "?selftest=1"
    with tempfile.TemporaryDirectory(prefix="qm-selftest-") as profile:
        cmd = [
            CHROME,
            "--headless=new",
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--allow-file-access-from-files",
            "--enable-unsafe-swiftshader",
            "--use-gl=angle",
            "--use-angle=swiftshader",
            "--enable-webgl",
            "--ignore-gpu-blocklist",
            "--user-data-dir=" + profile,
            "--hide-scrollbars",
            "--window-size=1280,800",
            "--virtual-time-budget=3500",
            "--dump-dom",
            url,
        ]
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=45)
        except subprocess.TimeoutExpired:
            return rel, 0, 1, "TIMEOUT"
    dom = proc.stdout or ""
    errbox = extract_text(dom, ERRBOX_RE)
    if errbox:
        return rel, 0, 1, "RUNTIME_ERR: " + " ".join(errbox.split())[:140]
    text = extract_text(dom, PANEL_RE)
    passed = len(re.findall(r"\[PASS\]|\bPASS\b", text))
    failed = len(re.findall(r"\[FAIL\]|\bFAIL\b", text))
    has_gl = bool(CANVAS_RE.search(dom)) and ("three.js" in dom)
    if not text:
        err_snip = " ".join((proc.stderr or "").split())[-140:]
        return rel, 0, 1, f"empty selftestPanel (rc={proc.returncode}) {err_snip}"
    if not has_gl:
        return rel, passed, max(1, failed), "WebGL canvas not initialized"
    return rel, passed, failed, " ".join(text.split())[:140]


def main(argv: list[str]) -> int:
    if argv:
        targets = []
        for a in argv:
            p = Path(a).resolve()
            if p.is_dir():
                p = p / "index.html"
            targets.append(p.relative_to(ROOT).as_posix())
    else:
        mod_json = ROOT / "data" / "modules.json"
        if mod_json.exists():
            data = json.loads(mod_json.read_text(encoding="utf-8"))
            targets = [m["sim"] for m in data.get("modules", [])]
        else:
            targets = ["radial.html"]

    if not targets:
        print("没有找到待检模块")
        return 2

    bad = 0
    total_checks = 0
    workers = min(4, len(targets))
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
        results = list(ex.map(run_one, targets))

    for rel, passed, failed, note in results:
        ok = failed == 0 and passed > 0
        total_checks += passed
        if not ok:
            bad += 1
        print(f"{'PASS' if ok else 'FAIL'}  {rel:<48s}  pass={passed:2d} fail={failed}  {note}")

    print(f"-- {len(targets) - bad}/{len(targets)} 模块通过（共 {total_checks} 条浏览器实时物理自检断言通过）")
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
