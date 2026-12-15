#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""layout_qa.py —— 无头 Chrome 确定性布局检查（桌面 1440×900 & 移动 390×844）。

用法：
  python3 tools/layout_qa.py [--viewport 1440x900] [--viewport 390x844] [页面 ...]

检查项：横向溢出、关键浮层越界、关键浮层互相遮挡、canvas 尺寸为 0、运行时 #errbox 异常。
页面在临时目录中符号链接静态资产后注入只读检查脚本，不改动仓库文件。
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHROME = os.environ.get("CHROME_BIN") or shutil.which("google-chrome") or "/usr/bin/google-chrome"

QA_JS = """
<script>
window.addEventListener('load', function(){
  setTimeout(function(){
    function rect(e){var b=e.getBoundingClientRect();return {l:Math.round(b.left),t:Math.round(b.top),r:Math.round(b.right),b:Math.round(b.bottom),w:Math.round(b.width),h:Math.round(b.height)};}
    function visible(e){var s=getComputedStyle(e);return !e.hidden&&s.display!=='none'&&s.visibility!=='hidden'&&s.opacity!=='0'&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;}
    function area(a,b){var w=Math.min(a.r,b.r)-Math.max(a.l,b.l);var h=Math.min(a.b,b.b)-Math.max(a.t,b.t);return w>4&&h>4?w*h:0;}
    var isLab=!!document.querySelector('canvas#gl');
    var sels=isLab?['.brand','.stage-tools','.hud','.dock-shell','.qm-orbit-nav']:['.topbar','.hero','.qmai-launcher'];
    var boxes={};
    var out={vw:innerWidth,vh:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,page:isLab?'lab':'page',elements:[],overlaps:[],offscreen:[],canvases:[],errbox:''};
    out.overflowX=out.sw>out.vw+2;
    sels.forEach(function(s){var e=document.querySelector(s);if(e&&visible(e)){var r=rect(e);boxes[s]=r;out.elements.push({s:s,r:r});}});
    var keys=Object.keys(boxes);
    for(var i=0;i<keys.length;i++)for(var j=i+1;j<keys.length;j++){
      var a=boxes[keys[i]],b=boxes[keys[j]];var ar=area(a,b);
      if(ar>0) out.overlaps.push({a:keys[i],b:keys[j],area:ar});
    }
    if(isLab){
      keys.forEach(function(k){var r=boxes[k];
        if(r.l<-3||r.t<-3||r.r>out.vw+3||r.b>out.vh+3) out.offscreen.push({s:k,r:r});
      });
    }
    var cs=document.querySelectorAll('canvas');
    for(var c=0;c<cs.length;c++){
      var cv=cs[c];
      if(!visible(cv)) continue;
      out.canvases.push({id:cv.id||String(cv.className||''),w:cv.width,h:cv.height,cw:cv.clientWidth,ch:cv.clientHeight});
    }
    var eb=document.getElementById('errbox');
    if(eb&&eb.textContent.trim()) out.errbox=eb.textContent.trim().slice(0,180);
    var pre=document.createElement('pre');pre.id='qm-qa';pre.textContent='QARESULT'+JSON.stringify(out);document.body.appendChild(pre);
  }, 600);
});
</script>
"""


def build_page(src: Path, dst: Path) -> None:
    text = src.read_text(encoding="utf-8")
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(text.replace("</body>", QA_JS + "</body>"), encoding="utf-8")


def run_chrome(url: str, size: str, profile: Path) -> str:
    proc = subprocess.run(
        [CHROME, "--headless=new", "--no-sandbox", "--disable-dev-shm-usage",
         "--allow-file-access-from-files", "--enable-unsafe-swiftshader",
         "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl",
         "--ignore-gpu-blocklist", "--user-data-dir=" + str(profile),
         "--hide-scrollbars", "--virtual-time-budget=3500",
         "--window-size=" + size.replace("x", ","), "--dump-dom", url],
        capture_output=True, text=True, timeout=60)
    return proc.stdout


def parse(dom: str) -> dict | None:
    m = re.search(r"QARESULT(\{.*?\})</pre>", dom, re.DOTALL)
    if not m:
        return None
    return json.loads(m.group(1))


def summarize(tag: str, data: dict) -> bool:
    problems = []
    tag = tag + " [%dx%d]" % (data["vw"], data["vh"])
    if data.get("errbox"):
        problems.append("运行时异常: " + data["errbox"][:80])
    if data["overflowX"]:
        problems.append("横向溢出 %d>%d" % (data["sw"], data["vw"]))
    for o in data["offscreen"]:
        r = o["r"]
        if r["r"] > 2 and r["b"] > 2:
            problems.append("越界 %s %s" % (o["s"], r))
    for o in data["overlaps"]:
        problems.append("遮挡 %s×%s %dpx²" % (o["a"], o["b"], o["area"]))
    for c in data["canvases"]:
        if c["w"] == 0 or c["h"] == 0:
            problems.append("画布为零 %s" % c["id"])
    ok = not problems
    print("%s  %-48s  %s" % ("PASS" if ok else "FAIL", tag,
                             "ok" if ok else " | ".join(problems[:4])))
    return ok


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--viewport", action="append", default=[])
    ap.add_argument("pages", nargs="*")
    args = ap.parse_args(argv)
    sizes = args.viewport or ["1440x900", "390x844"]
    pages = args.pages or [
        "index.html",
        "chapters/01-birth/index.html",
        "chapters/05-central/index.html",
        "modules/01-blackbody-radiation/index.html",
        "modules/09-barrier-tunneling/index.html",
        "modules/16-hydrogen-orbitals-3d/index.html",
        "modules/25-stern-gerlach-bloch/index.html",
        "neural/index.html",
    ]
    tmp = Path(tempfile.mkdtemp(prefix="qmqa-"))
    for name in ("assets", "vendor", "data", "lectures", "manuscript"):
        src_dir = ROOT / name
        if src_dir.exists():
            os.symlink(src_dir, tmp / name)
    if (ROOT / "neural").is_dir():
        (tmp / "neural").mkdir(exist_ok=True)
        for item in (ROOT / "neural").iterdir():
            if item.name != "index.html":
                os.symlink(item, tmp / "neural" / item.name)
    bad = 0
    try:
        for page in pages:
            src = (ROOT / page).resolve()
            rel = src.relative_to(ROOT)
            dst = tmp / rel
            build_page(src, dst)
            for size in sizes:
                data = parse(run_chrome(dst.as_uri(), size, tmp / ("prof-" + str(abs(hash((page, size)))))))
                if data is None:
                    print("FAIL  %-48s  无 QARESULT" % (str(rel) + " @" + size))
                    bad += 1
                    continue
                if not summarize(str(rel) + " @" + size, data):
                    bad += 1
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print("-- %d/%d 检查通过" % (len(pages) * len(sizes) - bad, len(pages) * len(sizes)))
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
