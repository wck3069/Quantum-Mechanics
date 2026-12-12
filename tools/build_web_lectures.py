#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成全部网页版讲义：
  1. 完整讲义全书连读版（lectures/book.html）：将第 1–8 章全部 24 讲（68 节）、
     薛定谔方程专题习题讲义与阶段测试图版索引连为一个完整整体。
  2. 24 讲单讲网页版（lectures/web/2026-08-31.html .. 2026-11-30.html）
  3. 1 份薛定谔方程专题习题讲义（lectures/web/exercises-schrodinger.html）
  4. 3 份阶段测试原版解答图版网页阅览页（lectures/web/test-1.html .. test-3.html）
"""
import html
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(SCRIPT_DIR)
LECTURES_DIR = os.path.join(BASE, "lectures")
OUT_DIR = os.path.join(LECTURES_DIR, "web")
sys.path.insert(0, SCRIPT_DIR)

from web_lectures_data_1 import LECTURES_PART_1
from web_lectures_data_2 import LECTURES_PART_2, EXERCISE_SCHRODINGER, STAGE_TESTS

CHAPTER_INFO = {
    1: ("01-birth", "量子力学的诞生", "诞生", "#ffd27a", "P1–P105",
        "全书从十九世纪末经典物理学的三大实验危机出发：黑体辐射迫使普朗克提出能量子，光电效应与康普顿散射确立光量子，玻尔与索末菲将量子化推进原子内部，德布罗意则把波粒二象性推广到一切实物粒子——旧量子论一步步逼出了全新的力学框架。",
        [("第 1 章交互页", "../chapters/01-birth/index.html"),
         ("黑体辐射实验", "../chapters/01-birth/index.html#lab-blackbody"),
         ("光电效应与康普顿散射", "../chapters/01-birth/index.html#lab-photoelectric")]),
    2: ("02-wavefunction", "波函数与波动方程", "波函数", "#7fe0ff", "P106–P164",
        "承接德布罗意物质波与单电子双缝实验，本章确立量子力学的核心描述对象——复波函数 ψ(r,t) 及其玻恩统计诠释与态叠加原理；随后沿哈密顿–雅可比类比建立含时与定态薛定谔方程，并由几率流守恒给出波函数连续性条件与多粒子推广。",
        [("第 2 章交互页", "../chapters/02-wavefunction/index.html"),
         ("单电子双缝与路径探测", "../chapters/02-wavefunction/index.html#lab-doubleslit"),
         ("高斯波包扩散", "../modules/wavepacket/index.html")]),
    3: ("03-1d", "一维定态问题", "一维定态", "#b79bff", "P165–P204",
        "有了定态薛定谔方程与边界连续性条件，本章通过方势阱、方势垒、δ 势与线性谐振子四个经典可解模型，将束缚态能级分立、散射态隧道贯穿与零点能的物理图像完整呈现，同时为算符与本征值理论积累具体范例。",
        [("第 3 章交互页", "../chapters/03-1d/index.html"),
         ("无限深方势阱", "../modules/well/index.html"),
         ("方势垒隧穿", "../modules/tunneling/index.html"),
         ("线性谐振子", "../modules/harmonic/index.html")]),
    4: ("04-operators", "力学量与算符", "力学量", "#ff9fc4", "P194–P219",
        "从具体势场抽离出一般结构：本章把一切可观测量上升为线性厄米算符，确立基本对易关系 [x̂, p̂ₓ] = iℏ 与角动量代数，证明厄米算符本征值实数性与正交完备性，并系统导出不确定度关系、守恒量判据、位力定理、F–H 定理与狄拉克符号。",
        [("第 4 章交互页", "../chapters/04-operators/index.html"),
         ("公式与术语速查", "../theory.html")]),
    5: ("05-central", "三维定态与中心力场", "中心力场", "#7ff0cf", "P220–P303",
        "将算符理论与分离变量法投入真实三维空间：中心力场把问题拆为球谐函数角向解与含离心势垒的径向方程，精确求得氢原子能级与波函数、径向概率与节点结构、轨道电流与磁矩，并在电磁场最小耦合下导出正常塞曼效应。",
        [("第 5 章交互页", "../chapters/05-central/index.html"),
         ("3D 氢原子电子云", "../orbitals.html"),
         ("径向波函数与自检", "../radial.html"),
         ("氢原子能级光谱", "../levels.html")]),
    6: ("06-representation", "表象理论", "表象", "#9fd8ff", "P191–P202",
        "同一个量子态既可以写成坐标波函数，也可以写成动量分布或任意力学量完全集下的列向量与矩阵。本章用狄拉克符号统一坐标、动量与能量表象，证明表象变换即酉变换（课堂中紧接第 4 章讲授，全书按教材逻辑置此承接三维与微扰矩阵计算）。",
        [("第 6 章交互页", "../chapters/06-representation/index.html"),
         ("狄拉克符号速查", "../theory.html#dirac")]),
    7: ("07-perturbation", "定态问题的常用近似方法", "近似", "#ffb56b", "P364–P435",
        "严格可解的模型屈指可数，真实原子分子问题必须借助近似方法。本章建立非简并定态微扰的一级、二级修正公式及极化率应用，再针对简并能级导出久期方程，并以氢原子 n = 2 线性 Stark 效应完整示范选择定则与能级分裂。",
        [("第 7 章交互页", "../chapters/07-perturbation/index.html"),
         ("两能级能级排斥实验", "../modules/perturbation/index.html")]),
    8: ("08-spin", "电子自旋与角动量耦合", "自旋", "#e6c98c", "P304–P389",
        "斯特恩–盖拉赫实验与碱金属双线揭示了没有经典对应的内禀自由度——电子自旋。全书收束于二分量旋量、泡利矩阵、g = 2 内禀磁矩、Clebsch–Gordan 角动量耦合、自旋–轨道相互作用与反常塞曼效应，构成非相对论量子力学的完整图景。",
        [("第 8 章交互页", "../chapters/08-spin/index.html"),
         ("自旋测量与 Bloch 球", "../modules/spin/index.html")]),
}


def make_topbar(ch_slug: str, ch_num: int, depth: int = 2) -> str:
    root = "../../" if depth == 2 else "../"
    lec_idx = "../index.html" if depth == 2 else "index.html"
    book_href = "../book.html" if depth == 2 else "book.html"
    book_cls = ' class="hot"' if depth == 2 else ' class="hot"'
    return f"""<header class="topbar">
  <a class="monogram" href="{root}index.html" aria-label="返回首页">
    <svg viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r="15.2" fill="none" stroke="rgba(122,228,255,0.22)" stroke-width="0.8" stroke-dasharray="2 3"/>
      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(122,228,255,0.62)" stroke-width="1"/>
      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(185,158,255,0.52)" stroke-width="1" transform="rotate(60 17 17)"/>
      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(255,212,126,0.46)" stroke-width="1" transform="rotate(120 17 17)"/>
      <circle cx="17" cy="13.4" r="2.0" fill="#ff7585"/>
      <circle cx="20.1" cy="18.8" r="2.0" fill="#68eb9c"/>
      <circle cx="13.9" cy="18.8" r="2.0" fill="#6eb5ff"/>
    </svg>
    <span><span class="brand-title">量子力学 · 交互讲义</span></span>
  </a>
  <div class="top-actions">
    <a class="hot" href="{root}manuscript/index.html">书稿门户</a>
    <a href="{root}chapters/{ch_slug}/manuscripts/book.html">第 {ch_num} 章书稿</a>
    <a href="{book_href}">全书连读</a>
    <a href="{lec_idx}">按讲目录</a>
    <a href="{root}theory.html">公式表</a>
  </div>
</header>"""


def render_article_page(item: dict, prev_item: dict | None, next_item: dict | None, is_exercise: bool = False) -> str:
    ch_num = item["ch"]
    ch_slug, ch_name, _, ch_color, _, _, _ = CHAPTER_INFO[ch_num]
    pdf_file = item.get("pdf_file", f"{item['id']}.pdf")
    title = item["title"]
    date = item["date"]
    pages = item["pages"]
    page_range = item["page_range"]
    lead = item["lead"]
    sections = item["sections"]
    labs = item.get("labs", [])

    desc = html.escape(lead[:110], quote=True)
    esc_title = html.escape(title)
    page_title = f"{date} · {esc_title} · 网页版课件"
    book_anchor = "ch-ex" if is_exercise else f"lec-{item['id']}"

    action_links = [
        f'<a class="btn" href="../book.html#{book_anchor}">在完整讲义全书中连读</a>',
        f'<a class="btn ghost" href="../../chapters/{ch_slug}/index.html">返回第 {ch_num} 章</a>',
    ]
    for lab_label, lab_href in labs:
        action_links.append(f'<a class="btn ghost" href="{lab_href}">{html.escape(lab_label)}</a>')
    action_links.append(
        f'<a class="doc-dl" href="../pdfs/{pdf_file}" download>下载原版 PDF（{pages} 页）</a>'
    )

    toc_items = []
    for idx, sec in enumerate(sections):
        active_cls = ' class="active"' if idx == 0 else ''
        toc_items.append(
            f'<li><a href="#{sec["id"]}"{active_cls}>'
            f'<span class="pg">{html.escape(sec["page"])}</span>'
            f'<span>{html.escape(sec["title"])}</span></a></li>'
        )

    sec_blocks = []
    for sec in sections:
        sec_blocks.append(
            f'<section class="doc-sec" id="{sec["id"]}">\n'
            f'  <div class="doc-sec-head">\n'
            f'    <h2>{html.escape(sec["title"])}</h2>\n'
            f'    <span class="doc-pg">{html.escape(sec["page"])}</span>\n'
            f'  </div>\n'
            f'  {sec["body"].strip()}\n'
            f'</section>'
        )

    if prev_item:
        prev_html = (
            f'<a href="{prev_item["id"]}.html">'
            f'<span class="k">← 上一讲 · {html.escape(prev_item["date"])}</span>'
            f'<span>{html.escape(prev_item["title"])}</span></a>'
        )
    else:
        prev_html = (
            f'<a href="../../chapters/{ch_slug}/index.html">'
            f'<span class="k">← 返回章节</span>'
            f'<span>第 {ch_num} 章 · {html.escape(ch_name)}</span></a>'
        )

    mid_html = f'<a class="mid" href="../book.html#{book_anchor}"><span class="k">UNIFIED BOOK</span><span>切换到完整讲义全书</span></a>'

    if next_item:
        next_label = "下一份" if is_exercise else f"下一讲 · {next_item['date']}"
        next_title = next_item.get("short", next_item["title"])
        next_html = (
            f'<a class="next" href="{next_item["id"]}.html">'
            f'<span class="k">{html.escape(next_label)} →</span>'
            f'<span>{html.escape(next_title)}</span></a>'
        )
    else:
        next_html = (
            f'<a class="next" href="exercises-schrodinger.html">'
            f'<span class="k">习题专题 →</span>'
            f'<span>薛定谔方程专题习题讲义</span></a>'
        )

    meta_lead = (
        f'<b>习题专题讲义</b><span>·</span><span>对应第 {ch_num} 章</span>'
        if is_exercise
        else f'<b>第 {ch_num} 章 · {html.escape(ch_name)}</b><span>·</span><span>{html.escape(date)}</span>'
    )

    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{page_title} · 量子力学交互讲义</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{page_title}">
<meta property="og:description" content="{desc}">
<link rel="stylesheet" href="../../assets/qm.css?v=20261213">
</head>
<body>
<canvas id="qmBg" aria-hidden="true"></canvas>
{make_topbar(ch_slug, ch_num, depth=2)}

<main class="doc-shell" style="--cacc:{ch_color}">
  <section class="doc-head">
    <div class="doc-meta">
      {meta_lead}
      <span>·</span>
      <span>{html.escape(page_range)}（{pages} 页）</span>
      <span>·</span>
      <span>单讲网页版</span>
    </div>
    <h1>{esc_title}</h1>
    <p class="doc-lead">{html.escape(lead)}</p>
    <div class="doc-actions">
      {''.join(action_links)}
    </div>
  </section>

  <div class="doc-grid">
    <aside class="doc-aside" aria-label="本讲目录与工具">
      <div class="doc-box">
        <div class="doc-box-title"><span>课内检索</span><span>{len(sections)} 节</span></div>
        <input class="doc-search" id="docSearch" type="search" placeholder="筛选本讲关键词…" aria-label="筛选本讲内容">
        <div class="doc-search-stat" id="docSearchStat"></div>
        <div class="doc-box-title" style="margin-top:12px"><span>字号调节</span></div>
        <div class="doc-size-bar" role="group" aria-label="正文字号">
          <button type="button" class="active" data-doc-size="md" aria-pressed="true">标准</button>
          <button type="button" data-doc-size="lg" aria-pressed="false">大号</button>
        </div>
      </div>

      <div class="doc-box">
        <div class="doc-box-title"><span>本讲目录</span><span>{html.escape(page_range)}</span></div>
        <ul class="doc-toc">
          {''.join(toc_items)}
        </ul>
      </div>
    </aside>

    <article class="doc-article" id="docArticle">
      {chr(10).join(sec_blocks)}

      <nav class="doc-pager" aria-label="讲次导航">
        {prev_html}
        {mid_html}
        {next_html}
      </nav>
    </article>
  </div>
</main>

<footer class="site-footer">
  <div class="inner">
    <span>量子力学 · 交互讲义 · 2026 秋季 · 授课 王健</span>
    <span><a href="../book.html#{book_anchor}">完整讲义全书</a> · <a href="../index.html">按讲目录</a> · <a href="../../chapters/{ch_slug}/index.html">第 {ch_num} 章</a> · <a href="../../index.html">粒子图</a></span>
  </div>
</footer>

<script>window.MathJax={{tex:{{inlineMath:[['$','$'],['\\\\(','\\\\)']],displayMath:[['$$','$$'],['\\\\[','\\\\]']],tags:'none'}},svg:{{fontCache:'local'}}}};</script>
<script defer src="../../assets/mathjax/tex-svg.js"></script>
<script src="../../assets/qm-bg.js?v=20261212" defer></script>
<script src="../../assets/lecture-reader.js" defer></script>
</body>
</html>
"""


def render_test_page(test: dict, prev_link: tuple[str, str, str], next_link: tuple[str, str, str] | None) -> str:
    ch_num = test["ch"]
    ch_slug, _, _, _, _, _, _ = CHAPTER_INFO[ch_num]
    color = test["color"]
    pages = test["pages"]
    short = test["short"]
    title = test["title"]
    lead = test["lead"]
    pdf_file = test["pdf_file"]
    scan_dir = test["scan_dir"]
    topics = test["topics"]

    desc = html.escape(lead[:110], quote=True)
    esc_title = html.escape(title)
    esc_short = html.escape(short)

    topic_li = "".join(f"<li>{html.escape(t)}</li>" for t in topics)
    jump_btns = "".join(
        ('<button type="button" data-scan-page="{0}" class="active">{0}</button>' if p == 1
         else '<button type="button" data-scan-page="{0}">{0}</button>').format(p)
        for p in range(1, pages + 1)
    )
    sheets = []
    for p in range(1, pages + 1):
        loading = "eager" if p <= 2 else "lazy"
        sheets.append(
            f'<figure class="scan-sheet" id="page-{p}">'
            f'<figcaption class="scan-sheet-head"><span>{esc_short}</span><span>第 {p} / {pages} 页</span></figcaption>'
            f'<img src="{scan_dir}/p{p:02d}.jpg" loading="{loading}" alt="{esc_short} 第 {p} 页">'
            f'</figure>'
        )

    prev_href, prev_k, prev_t = prev_link
    prev_html = f'<a href="{prev_href}"><span class="k">← {html.escape(prev_k)}</span><span>{html.escape(prev_t)}</span></a>'
    mid_html = '<a class="mid" href="../book.html#ch-tests"><span class="k">UNIFIED BOOK</span><span>返回完整讲义全书</span></a>'
    if next_link:
        next_href, next_k, next_t = next_link
        next_html = f'<a class="next" href="{next_href}"><span class="k">{html.escape(next_k)} →</span><span>{html.escape(next_t)}</span></a>'
    else:
        next_html = '<a class="next" href="../../index.html"><span class="k">返回首页 →</span><span>量子力学粒子图</span></a>'

    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{esc_short} · 网页阅览版 · 量子力学交互讲义</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{esc_title}">
<meta property="og:description" content="{desc}">
<link rel="stylesheet" href="../../assets/qm.css?v=20261213">
</head>
<body>
<canvas id="qmBg" aria-hidden="true"></canvas>
{make_topbar(ch_slug, ch_num, depth=2)}

<main class="doc-shell" style="--cacc:{color}">
  <section class="doc-head">
    <div class="doc-meta">
      <b>阶段测试答案</b>
      <span>·</span>
      <span>共 {pages} 页原版解答图版</span>
      <span>·</span>
      <span>网页阅览版</span>
    </div>
    <h1>{esc_title}</h1>
    <p class="doc-lead">{html.escape(lead)}</p>
    <div class="doc-actions">
      <a class="btn" href="../book.html#ch-tests">← 返回完整讲义全书</a>
      <a class="btn ghost" href="../../chapters/{ch_slug}/index.html">对应章节：第 {ch_num} 章</a>
      <a class="doc-dl" href="../pdfs/{pdf_file}" download>下载原版 PDF（{pages} 页）</a>
    </div>
  </section>

  <div class="doc-box" style="margin-bottom:20px">
    <div class="doc-box-title"><span>本卷涵盖要点</span><span>方向键 ← / → 可翻页</span></div>
    <ul style="margin:0 0 0 18px;padding:0;color:var(--qm-text-2);font-size:13.5px;line-height:1.8">
      {topic_li}
    </ul>
  </div>

  <div class="scan-toolbar" role="toolbar" aria-label="图版阅览控制">
    <span class="scan-info" id="scanInfo">共 {pages} 页</span>
    <button type="button" class="nav-btn" id="scanPrev">← 上一页</button>
    <button type="button" class="nav-btn" id="scanNext">下一页 →</button>
    <div class="seg-inline" role="group" aria-label="阅览模式">
      <button type="button" class="active" data-scan-view="all">连续阅览</button>
      <button type="button" data-scan-view="single">逐页翻阅</button>
    </div>
    <div class="seg-inline" role="group" aria-label="纸张色调">
      <button type="button" class="active" data-scan-tone="orig">原色</button>
      <button type="button" data-scan-tone="soft">柔光</button>
      <button type="button" data-scan-tone="dark">夜间反色</button>
    </div>
    <button type="button" class="nav-btn" id="scanZoom">放大阅览</button>
  </div>

  <div class="scan-jump" role="navigation" aria-label="页码跳转">
    {jump_btns}
  </div>

  <div class="scan-stage" id="scanStage">
    {chr(10).join(sheets)}
  </div>

  <nav class="doc-pager" aria-label="阶段测试切换">
    {prev_html}
    {mid_html}
    {next_html}
  </nav>
</main>

<footer class="site-footer">
  <div class="inner">
    <span>量子力学 · 交互讲义 · 2026 秋季 · 授课 王健</span>
    <span><a href="../book.html">完整讲义全书</a> · <a href="../index.html">按讲目录</a> · <a href="../../chapters/{ch_slug}/index.html">第 {ch_num} 章</a></span>
  </div>
</footer>

<script src="../../assets/qm-bg.js?v=20261212" defer></script>
<script src="../../assets/lecture-reader.js" defer></script>
</body>
</html>
"""


def render_unified_book(lectures: list[dict]) -> str:
    """将全部 8 章（24 讲、68 节）、薛定谔方程习题专题与阶段测试索引编排为一部完整连续的网页版全书。"""
    # Map chronological lecture index (1..24) so dates & lecture numbers stay transparent
    lec_order = {lec["id"]: idx + 1 for idx, lec in enumerate(lectures)}

    # Group lectures strictly by chapter 1..8 in textbook order
    by_chapter: dict[int, list[dict]] = {c: [] for c in range(1, 9)}
    for lec in lectures:
        by_chapter[lec["ch"]].append(lec)

    total_secs = sum(len(l["sections"]) for l in lectures) + len(EXERCISE_SCHRODINGER["sections"])

    # Scope buttons (Full book vs single chapter focus)
    scope_btns = ['<button type="button" class="active" data-book-scope="all" aria-pressed="true">全书连读（全部）</button>']
    for ch_num in range(1, 9):
        _, _, ch_short, _, _, _, _ = CHAPTER_INFO[ch_num]
        scope_btns.append(
            f'<button type="button" data-book-scope="{ch_num}" aria-pressed="false">{ch_num:02d} {html.escape(ch_short)}</button>'
        )
    scope_btns.append('<button type="button" data-book-scope="ex" aria-pressed="false">附录A 习题专题</button>')
    scope_btns.append('<button type="button" data-book-scope="tests" aria-pressed="false">附录B 阶段测试</button>')

    tree_parts = []
    body_parts = []

    CN_NUM = {1: "一", 2: "二", 3: "三", 4: "四", 5: "五", 6: "六", 7: "七", 8: "八"}

    for ch_num in range(1, 9):
        ch_slug, ch_name, ch_short, ch_color, ch_pages, ch_bridge, ch_links = CHAPTER_INFO[ch_num]
        ch_lecs = by_chapter[ch_num]
        ch_sec_count = sum(len(l["sections"]) for l in ch_lecs)
        ch_total_pages = sum(l["pages"] for l in ch_lecs)
        date_span = f"{ch_lecs[0]['date']} 至 {ch_lecs[-1]['date']}" if len(ch_lecs) > 1 else ch_lecs[0]["date"]

        # Sidebar tree node
        toc_links_html = []
        for lec in ch_lecs:
            for sec in lec["sections"]:
                uid = f"{lec['id']}-{sec['id']}"
                toc_links_html.append(
                    f'<li><a href="#{uid}"><span class="pg">{html.escape(sec["page"])}</span>'
                    f'<span class="t">{html.escape(sec["title"])}</span></a></li>'
                )
        open_attr = " open" if ch_num == 1 else ""
        active_ch_cls = " active-ch" if ch_num == 1 else ""
        tree_parts.append(
            f'<details class="book-ch-node{active_ch_cls}" data-chapter="{ch_num}" style="--cacc:{ch_color}"{open_attr}>'
            f'<summary class="book-ch-summary">'
            f'<span class="book-ch-num">{ch_num:02d}</span>'
            f'<span class="book-ch-label">{html.escape(ch_name)}</span>'
            f'<span class="book-ch-cnt">{ch_sec_count} 节</span>'
            f'</summary>'
            f'<ul class="book-ch-list">{"".join(toc_links_html)}</ul>'
            f'</details>'
        )

        # Chapter body
        links_html = "".join(
            f'<a href="{href}">{html.escape(lbl)}</a>' for lbl, href in ch_links
        )
        lec_blocks = []
        for lec in ch_lecs:
            ord_no = lec_order[lec["id"]]
            sec_blocks = []
            for sec in lec["sections"]:
                uid = f"{lec['id']}-{sec['id']}"
                sec_blocks.append(
                    f'<section class="doc-sec" id="{uid}">\n'
                    f'  <div class="doc-sec-head">\n'
                    f'    <h2>{html.escape(sec["title"])}</h2>\n'
                    f'    <span class="doc-pg">{html.escape(sec["page"])}</span>\n'
                    f'  </div>\n'
                    f'  {sec["body"].strip()}\n'
                    f'</section>'
                )
            lec_blocks.append(
                f'<div class="book-lec" id="lec-{lec["id"]}">\n'
                f'  <div class="book-lec-bar">\n'
                f'    <span class="lec-id">第 {ord_no} 讲 · {html.escape(lec["date"])} · {html.escape(lec["page_range"])}</span>\n'
                f'    <span class="lec-title">{html.escape(lec["title"])}</span>\n'
                f'    <span class="lec-links">'
                f'<a href="web/{lec["id"]}.html">单讲页</a>'
                f'<a href="pdfs/{lec["id"]}.pdf" download>原版 PDF（{lec["pages"]} 页）</a>'
                f'</span>\n'
                f'  </div>\n'
                f'  {chr(10).join(sec_blocks)}\n'
                f'</div>'
            )

        body_parts.append(
            f'<section class="book-chapter" id="ch-{ch_num}" data-chapter="{ch_num}" data-title="第 {ch_num} 章 · {html.escape(ch_short)}" style="--cacc:{ch_color}">\n'
            f'  <header class="book-ch-head">\n'
            f'    <div class="book-ch-kicker">\n'
            f'      <b>第 {ch_num:02d} 章</b><span>·</span>'
            f'<span>{len(ch_lecs)} 讲（{ch_total_pages} 页）</span><span>·</span>'
            f'<span>{html.escape(ch_pages)}</span><span>·</span>'
            f'<span>{html.escape(date_span)}</span>\n'
            f'    </div>\n'
            f'    <h2>第{CN_NUM[ch_num]}章 {html.escape(ch_name)}</h2>\n'
            f'    <p class="book-ch-bridge">{html.escape(ch_bridge)}</p>\n'
            f'    <div class="book-ch-links">{links_html}</div>\n'
            f'  </header>\n'
            f'  {chr(10).join(lec_blocks)}\n'
            f'</section>'
        )

    # Appendix A: Schrödinger equation exercises
    ex = EXERCISE_SCHRODINGER
    ex_toc = []
    ex_secs = []
    for sec in ex["sections"]:
        uid = f"ex-{sec['id']}"
        ex_toc.append(
            f'<li><a href="#{uid}"><span class="pg">{html.escape(sec["page"])}</span>'
            f'<span class="t">{html.escape(sec["title"])}</span></a></li>'
        )
        ex_secs.append(
            f'<section class="doc-sec" id="{uid}">\n'
            f'  <div class="doc-sec-head">\n'
            f'    <h2>{html.escape(sec["title"])}</h2>\n'
            f'    <span class="doc-pg">{html.escape(sec["page"])}</span>\n'
            f'  </div>\n'
            f'  {sec["body"].strip()}\n'
            f'</section>'
        )

    tree_parts.append(
        f'<details class="book-ch-node" data-chapter="ex" style="--cacc:#7ff0cf">'
        f'<summary class="book-ch-summary">'
        f'<span class="book-ch-num">附A</span>'
        f'<span class="book-ch-label">薛定谔方程专题习题</span>'
        f'<span class="book-ch-cnt">{len(ex["sections"])} 题</span>'
        f'</summary>'
        f'<ul class="book-ch-list">{"".join(ex_toc)}</ul>'
        f'</details>'
    )

    body_parts.append(
        f'<section class="book-chapter" id="ch-ex" data-chapter="ex" data-title="附录 A · 习题专题" style="--cacc:#7ff0cf">\n'
        f'  <header class="book-ch-head">\n'
        f'    <div class="book-ch-kicker">\n'
        f'      <b>附录 A</b><span>·</span><span>专题习题讲义（{ex["pages"]} 页）</span><span>·</span><span>完整解答与点评</span>\n'
        f'    </div>\n'
        f'    <h2>{html.escape(ex["title"])}</h2>\n'
        f'    <p class="book-ch-bridge">{html.escape(ex["lead"])}</p>\n'
        f'    <div class="book-ch-links">'
        f'<a href="../modules/well/index.html">无限深方势阱实验</a>'
        f'<a href="web/exercises-schrodinger.html">单页阅读</a>'
        f'<a href="pdfs/{ex["pdf_file"]}" download>下载原版 PDF</a>'
        f'</div>\n'
        f'  </header>\n'
        f'  <div class="book-lec" id="lec-exercises-schrodinger">\n'
        f'    {chr(10).join(ex_secs)}\n'
        f'  </div>\n'
        f'</section>'
    )

    # Appendix B: Stage tests 1-3
    test_toc = []
    test_cards = []
    for idx, t in enumerate(STAGE_TESTS, 1):
        test_toc.append(
            f'<li><a href="#ch-tests"><span class="pg">{t["pages"]}页</span>'
            f'<span class="t">{html.escape(t["short"])}</span></a></li>'
        )
        t_li = "".join(f"<li>{html.escape(x)}</li>" for x in t["topics"])
        test_cards.append(
            f'<article class="book-test-card" style="--cacc:{t["color"]}">'
            f'<div class="k">阶段测试 0{idx} · {t["pages"]} 页手写批注图版</div>'
            f'<h3>{html.escape(t["short"])}</h3>'
            f'<p>{html.escape(t["lead"])}</p>'
            f'<ul>{t_li}</ul>'
            f'<div class="actions">'
            f'<a class="btn" href="web/{t["id"]}.html">打开图版阅览</a>'
            f'<a class="btn ghost" href="pdfs/{t["pdf_file"]}" download>PDF</a>'
            f'</div>'
            f'</article>'
        )

    tree_parts.append(
        f'<details class="book-ch-node" data-chapter="tests" style="--cacc:#ffd27a">'
        f'<summary class="book-ch-summary">'
        f'<span class="book-ch-num">附B</span>'
        f'<span class="book-ch-label">三份阶段测试解答</span>'
        f'<span class="book-ch-cnt">3 卷</span>'
        f'</summary>'
        f'<ul class="book-ch-list">{"".join(test_toc)}</ul>'
        f'</details>'
    )

    body_parts.append(
        f'<section class="book-chapter" id="ch-tests" data-chapter="tests" data-title="附录 B · 阶段测试" style="--cacc:#ffd27a">\n'
        f'  <header class="book-ch-head">\n'
        f'    <div class="book-ch-kicker">\n'
        f'      <b>附录 B</b><span>·</span><span>3 份阶段测试原版解答</span><span>·</span><span>共 50 页手写批注图版</span>\n'
        f'    </div>\n'
        f'    <h2>阶段测试解答图版汇编</h2>\n'
        f'    <p class="book-ch-bridge">三份阶段测试覆盖全课程第 1 至第 8 章，保留完整手写推导与红色批改要点，点击即可在网页图版阅览器中逐页或连续查阅。</p>\n'
        f'  </header>\n'
        f'  <div class="book-tests-grid">{"".join(test_cards)}</div>\n'
        f'</section>'
    )

    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>量子力学 · 完整讲义全书（第 1–8 章）</title>
<meta name="description" content="山东大学 2026 秋季学期量子力学完整讲义全书：第 1–8 章全部 24 讲、68 节原文推导与公式、薛定谔方程专题习题与阶段测试，一站式连贯阅读。">
<meta property="og:title" content="量子力学 · 完整讲义全书（第 1–8 章）">
<meta property="og:description" content="全课程 8 章 24 讲 435 页讲义连为完整整体，支持全书检索、章节目次联动、阅读进度记忆与整本打印导出。">
<link rel="stylesheet" href="../assets/qm.css?v=20261213">
</head>
<body>
<canvas id="qmBg" aria-hidden="true"></canvas>
<header class="topbar">
  <a class="monogram" href="../index.html" aria-label="返回首页">
    <svg viewBox="0 0 34 34" aria-hidden="true">
      <circle cx="17" cy="17" r="15.2" fill="none" stroke="rgba(122,228,255,0.22)" stroke-width="0.8" stroke-dasharray="2 3"/>
      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(122,228,255,0.62)" stroke-width="1"/>
      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(185,158,255,0.52)" stroke-width="1" transform="rotate(60 17 17)"/>
      <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(255,212,126,0.46)" stroke-width="1" transform="rotate(120 17 17)"/>
      <circle cx="17" cy="13.4" r="2.0" fill="#ff7585"/>
      <circle cx="20.1" cy="18.8" r="2.0" fill="#68eb9c"/>
      <circle cx="13.9" cy="18.8" r="2.0" fill="#6eb5ff"/>
    </svg>
    <span><span class="brand-title">量子力学 · 交互讲义</span></span>
  </a>
  <div class="top-actions">
    <a class="hot" href="../manuscript/index.html">书稿门户</a>
    <a href="book.html">全书连读</a>
    <a href="index.html">按讲目录</a>
    <a href="../index.html">粒子图</a>
    <a href="../theory.html">公式表</a>
  </div>
</header>

<div class="book-progress" aria-hidden="true"><div class="book-progress-bar" id="bookProgressBar"></div></div>

<main class="book-shell">
  <div class="book-mobile-bar">
    <span id="bookMobileLabel">第一章 · 量子力学的诞生</span>
    <button type="button" id="bookMobileToggle" aria-expanded="false">全书目录 / 搜索</button>
  </div>

  <div class="book-grid">
    <aside class="book-aside" id="bookAside" aria-label="全书目录与阅读工具">
      <button type="button" class="book-resume" id="bookResume">
        <span class="k">继续上次阅读位置 →</span>
        <span id="bookResumeTitle"></span>
      </button>

      <div class="doc-box">
        <div class="doc-box-title"><span>全书检索</span><span>{total_secs} 节</span></div>
        <input class="doc-search" id="bookSearch" type="search" placeholder="搜索全书 8 章、公式名或概念…" aria-label="检索全书内容">
        <div class="doc-search-stat" id="bookSearchStat"></div>
        <div class="book-search-nav" id="bookSearchNav">
          <button type="button" id="bookHitPrev">上一处</button>
          <button type="button" id="bookHitNext">下一处</button>
          <span class="hit-idx" id="bookHitIdx">0 / 0</span>
        </div>

        <div class="doc-box-title" style="margin-top:12px"><span>字号与导出</span></div>
        <div class="doc-size-bar" role="group" aria-label="正文字号">
          <button type="button" class="active" data-doc-size="md" aria-pressed="true">标准</button>
          <button type="button" data-doc-size="lg" aria-pressed="false">大号</button>
        </div>
        <div class="book-aside-tools">
          <button type="button" id="bookToggleTree">展开全部目录</button>
          <button type="button" id="bookPrintBtn">打印 / PDF</button>
        </div>
      </div>

      <div class="doc-box">
        <div class="doc-box-title"><span>全书章节目次</span><span>第 1–8 章 + 附录</span></div>
        <nav class="book-tree" aria-label="全书章节目次">
          {''.join(tree_parts)}
        </nav>
      </div>
    </aside>

    <article class="book-article" id="bookArticle">
      <section class="book-cover">
        <div class="doc-meta">
          <b>完整讲义全书</b>
          <span>·</span>
          <span>2026 秋季学期 · 授课 王健</span>
          <span>·</span>
          <span>第 1–8 章（24 讲 · 435 页）+ 习题专题 + 3 份阶段测试</span>
        </div>
        <h1>量子力学 <span class="accent">完整讲义全书</span></h1>
        <p class="doc-lead">将整个学期的 24 讲课堂课件按教材逻辑主线编排为一部连贯的网页全书：从黑体辐射与旧量子论危机出发，贯通波函数与薛定谔方程、一维定态模型、力学量算符与不确定度、中心力场与氢原子、表象理论、定态微扰近似，直至电子自旋与角动量耦合，文末附薛定谔方程专题习题完整解答与三份阶段测试图版。</p>
        <div class="book-scope-bar" role="group" aria-label="阅读范围切换">
          {''.join(scope_btns)}
        </div>
      </section>

      {chr(10).join(body_parts)}
    </article>
  </div>
</main>

<footer class="site-footer">
  <div class="inner">
    <span>量子力学 · 完整讲义全书 · 2026 秋季 · 授课 王健</span>
    <span><a href="../manuscript/index.html">书稿门户</a> · <a href="index.html">按讲目录</a> · <a href="../index.html">粒子图首页</a> · <a href="../theory.html">公式速查</a></span>
  </div>
</footer>

<script>window.MathJax={{startup:{{typeset:false}},tex:{{inlineMath:[['$','$'],['\\\\(','\\\\)']],displayMath:[['$$','$$'],['\\\\[','\\\\]']],tags:'none'}},svg:{{fontCache:'local'}}}};</script>
<script defer src="../assets/mathjax/tex-svg.js"></script>
<script src="../assets/qm-bg.js?v=20261212" defer></script>
<script src="../assets/book-reader.js" defer></script>
</body>
</html>
"""


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    lectures = LECTURES_PART_1 + LECTURES_PART_2
    assert len(lectures) == 24, f"Expected 24 lectures, got {len(lectures)}"

    # 1. Generate unified full-book lecture page
    book_out = os.path.join(LECTURES_DIR, "book.html")
    book_html = render_unified_book(lectures)
    with open(book_out, "w", encoding="utf-8") as f:
        f.write(book_html)
    print(f"Generated unified full-book lecture: {book_out} ({len(book_html)} bytes)")

    # 2. Generate 24 standalone web lecture pages (linked to unified book)
    for i, lec in enumerate(lectures):
        prev_item = lectures[i - 1] if i > 0 else None
        next_item = lectures[i + 1] if i < len(lectures) - 1 else None
        out_path = os.path.join(OUT_DIR, f"{lec['id']}.html")
        content = render_article_page(lec, prev_item, next_item, is_exercise=False)
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(content)
    print(f"Generated {len(lectures)} standalone web lecture pages in {OUT_DIR}")

    # 3. Exercise handout standalone page
    ex_out = os.path.join(OUT_DIR, f"{EXERCISE_SCHRODINGER['id']}.html")
    ex_html = render_article_page(
        EXERCISE_SCHRODINGER,
        prev_item=lectures[-1],
        next_item=STAGE_TESTS[0],
        is_exercise=True,
    )
    with open(ex_out, "w", encoding="utf-8") as f:
        f.write(ex_html)
    print(f"Generated exercise handout: {ex_out}")

    # 4. Stage tests 1-3 scan viewer pages
    test_prevs = [
        ("exercises-schrodinger.html", "习题专题", "薛定谔方程专题习题讲义"),
        ("test-1.html", "上一份测试", "阶段测试一 · 答案"),
        ("test-2.html", "上一份测试", "阶段测试二 · 答案"),
    ]
    test_nexts = [
        ("test-2.html", "下一份测试", "阶段测试二 · 答案"),
        ("test-3.html", "下一份测试", "阶段测试三 · 答案"),
        None,
    ]
    for idx, test in enumerate(STAGE_TESTS):
        out_path = os.path.join(OUT_DIR, f"{test['id']}.html")
        content = render_test_page(test, test_prevs[idx], test_nexts[idx])
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(content)
    print(f"Generated {len(STAGE_TESTS)} stage test web pages in {OUT_DIR}")


if __name__ == "__main__":
    main()
