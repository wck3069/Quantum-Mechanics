#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成量子力学粒子与夸克风「统一书稿系统」：
  1. 书稿门户页：/manuscript/index.html
  2. 八章独立精装书稿页：/chapters/{slug}/manuscripts/book.html
复刻理论力学站双栏教材结构（本章导读、定义/定理框、物理图像框、例题推导框、思考题、
左侧语义目录滚动联动与章内搜索、无缝跨章翻页），100% 离线静态，零外部链接。
"""
import html
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(SCRIPT_DIR)
sys.path.insert(0, SCRIPT_DIR)

from web_lectures_data_1 import LECTURES_PART_1
from web_lectures_data_2 import LECTURES_PART_2, EXERCISE_SCHRODINGER, STAGE_TESTS
from manuscript_enrich import CHAPTER_META, SECTION_CHAPTER_REASSIGN, SECTION_BLOCKS, SECTION_DEMOS


BRAND_SVG = """<svg viewBox="0 0 34 34" aria-hidden="true">
  <circle cx="17" cy="17" r="15.2" fill="none" stroke="rgba(122,228,255,0.22)" stroke-width="0.8" stroke-dasharray="2 3"/>
  <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(122,228,255,0.62)" stroke-width="1"/>
  <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(185,158,255,0.52)" stroke-width="1" transform="rotate(60 17 17)"/>
  <ellipse cx="17" cy="17" rx="13.8" ry="5.2" fill="none" stroke="rgba(255,212,126,0.46)" stroke-width="1" transform="rotate(120 17 17)"/>
  <circle cx="17" cy="13.4" r="2.0" fill="#ff7585"/>
  <circle cx="20.1" cy="18.8" r="2.0" fill="#68eb9c"/>
  <circle cx="13.9" cy="18.8" r="2.0" fill="#6eb5ff"/>
</svg>"""


HUB_EMBLEM_SVG = """<svg viewBox="0 0 220 220" aria-hidden="true">
  <defs>
    <radialGradient id="qCoreGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgba(111,227,255,0.24)"/>
      <stop offset="55%" stop-color="rgba(183,155,255,0.09)"/>
      <stop offset="100%" stop-color="rgba(4,8,20,0)"/>
    </radialGradient>
    <radialGradient id="qRed" cx="38%" cy="35%">
      <stop offset="0%" stop-color="#ffd8de"/>
      <stop offset="65%" stop-color="#ff7585"/>
      <stop offset="100%" stop-color="#c93e52"/>
    </radialGradient>
    <radialGradient id="qGreen" cx="38%" cy="35%">
      <stop offset="0%" stop-color="#d8ffe9"/>
      <stop offset="65%" stop-color="#68eb9c"/>
      <stop offset="100%" stop-color="#229659"/>
    </radialGradient>
    <radialGradient id="qBlue" cx="38%" cy="35%">
      <stop offset="0%" stop-color="#dceeff"/>
      <stop offset="65%" stop-color="#6eb5ff"/>
      <stop offset="100%" stop-color="#2e63c4"/>
    </radialGradient>
  </defs>
  <circle cx="110" cy="110" r="98" fill="url(#qCoreGlow)"/>
  <!-- 对撞机量能器方位角刻度环与束流准星 -->
  <circle cx="110" cy="110" r="96" fill="none" stroke="rgba(111,227,255,0.22)" stroke-width="0.9" stroke-dasharray="2 6"/>
  <circle cx="110" cy="110" r="88" fill="none" stroke="rgba(142,184,255,0.14)" stroke-width="0.8"/>
  <line x1="10" y1="110" x2="210" y2="110" stroke="rgba(130,178,255,0.13)" stroke-width="0.8" stroke-dasharray="3 5"/>
  <line x1="110" y1="10" x2="110" y2="210" stroke="rgba(130,178,255,0.13)" stroke-width="0.8" stroke-dasharray="3 5"/>
  <!-- 外层高能概率波轨道与洛伦兹偏转喷注 -->
  <ellipse cx="110" cy="110" rx="90" ry="33" fill="none" stroke="rgba(111,227,255,0.40)" stroke-width="1.15"/>
  <ellipse cx="110" cy="110" rx="90" ry="33" fill="none" stroke="rgba(183,155,255,0.34)" stroke-width="1.15" transform="rotate(60 110 110)"/>
  <ellipse cx="110" cy="110" rx="90" ry="33" fill="none" stroke="rgba(255,210,122,0.30)" stroke-width="1.15" transform="rotate(120 110 110)"/>
  <path d="M110 110 Q154 78 192 96" fill="none" stroke="rgba(111,227,255,0.35)" stroke-width="1" stroke-dasharray="3 3"/>
  <path d="M110 110 Q74 68 58 40" fill="none" stroke="rgba(255,210,122,0.35)" stroke-width="1" stroke-dasharray="3 3"/>
  <path d="M110 110 Q146 146 164 182" fill="none" stroke="rgba(183,155,255,0.35)" stroke-width="1" stroke-dasharray="3 3"/>
  <!-- QCD 核子禁闭边界 -->
  <circle cx="110" cy="110" r="45" fill="rgba(4,9,22,0.76)" stroke="rgba(255,210,122,0.36)" stroke-width="1.05" stroke-dasharray="4 3"/>
  <!-- 螺旋胶子色流弹簧 -->
  <path d="M110 82 C122 86, 128 96, 134 124" fill="none" stroke="rgba(255,210,122,0.76)" stroke-width="1.55" stroke-dasharray="3 2"/>
  <path d="M134 124 C120 136, 100 136, 86 124" fill="none" stroke="rgba(111,243,203,0.76)" stroke-width="1.55" stroke-dasharray="3 2"/>
  <path d="M86 124 C92 96, 98 86, 110 82" fill="none" stroke="rgba(183,155,255,0.76)" stroke-width="1.55" stroke-dasharray="3 2"/>
  <!-- 三色价夸克（u, u, d） -->
  <circle cx="110" cy="82" r="11.5" fill="url(#qRed)"/>
  <text x="110" y="86" text-anchor="middle" fill="#18080c" font-size="11.5" font-weight="700" font-family="JetBrains Mono, monospace">u</text>
  <circle cx="134" cy="124" r="11.5" fill="url(#qGreen)"/>
  <text x="134" y="128" text-anchor="middle" fill="#071a10" font-size="11.5" font-weight="700" font-family="JetBrains Mono, monospace">u</text>
  <circle cx="86" cy="124" r="11.5" fill="url(#qBlue)"/>
  <text x="86" y="128" text-anchor="middle" fill="#071226" font-size="11.5" font-weight="700" font-family="JetBrains Mono, monospace">d</text>
  <!-- 探测器出射粒子节点 -->
  <circle cx="192" cy="96" r="4.2" fill="#6fe3ff"/>
  <circle cx="58" cy="40" r="3.6" fill="#ffd27a"/>
  <circle cx="164" cy="182" r="3.4" fill="#b79bff"/>
</svg>"""


MATHJAX_BLOCK = """<script>
window.MathJax = {
  tex: {
    inlineMath: [['$', '$'], ['\\\\(', '\\\\)']],
    displayMath: [['$$', '$$'], ['\\\\[', '\\\\]']],
    processEscapes: true
  },
  svg: { fontCache: 'none' },
  options: { skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'] }
};
</script>
<script src="../../../assets/mathjax/tex-svg.js"></script>"""


def collect_chapter_sections():
    """汇总全部 24 讲的 68 个小节，并按 SECTION_CHAPTER_REASSIGN 修正跨讲边界，
    确保每一章形成严谨、连续的教科书编号序列。"""
    lectures = LECTURES_PART_1 + LECTURES_PART_2
    chapters = {ch: [] for ch in range(1, 9)}
    orig_idx = 0

    for lec in lectures:
        lec_id = lec["id"]
        lec_ch = lec["ch"]
        for sec in lec["sections"]:
            orig_idx += 1
            key = (lec_id, sec["id"])
            if key in SECTION_CHAPTER_REASSIGN:
                target_ch, override_ord = SECTION_CHAPTER_REASSIGN[key]
                sort_key = (override_ord, orig_idx)
            else:
                target_ch = lec_ch
                sort_key = (0, orig_idx)
            chapters[target_ch].append({
                "sort_key": sort_key,
                "lec_id": lec_id,
                "lec_date": lec["date"],
                "sec_id": sec["id"],
                "title": sec["title"],
                "page": sec["page"],
                "body": sec["body"].strip(),
                "enrich": SECTION_BLOCKS.get(key, "").strip(),
            })

    for ch in chapters:
        chapters[ch].sort(key=lambda item: item["sort_key"])
    return chapters


def render_demo_cards(ch: int, idx: int) -> str:
    demos = SECTION_DEMOS.get((ch, idx), [])
    if isinstance(demos, dict):
        demos = [demos]
    cards = []
    for demo in demos:
        mx = html.escape(demo["mx"])
        slug = demo["slug"]
        title = html.escape(demo["title"])
        desc = html.escape(demo["desc"], quote=False)
        href = f"../../../modules/{slug}/index.html"
        cards.append(f"""<aside class="ms-demo" data-qm-demo="{mx}" aria-label="配套 3D 交互实验 {mx}：{title}">
    <div class="ms-demo-badge" aria-hidden="true">
      <span class="k">3D LAB</span>
      <span class="m">{mx}</span>
    </div>
    <div class="ms-demo-main">
      <div class="ms-demo-kicker">3D LAB · {mx} · 读完推导立即进入 3D 实验室</div>
      <div class="ms-demo-title">{title}</div>
      <p class="ms-demo-desc">{desc}</p>
    </div>
    <a class="ms-demo-btn" href="{href}"><span>启动 3D 实验</span><span class="arr" aria-hidden="true">→</span></a>
  </aside>""")
    return "\n  ".join(cards)


def render_chapter_book(ch: int, sections: list) -> str:
    meta = CHAPTER_META[ch]
    slug = meta["slug"]
    cn = meta["cn"]
    title = meta["title"]
    color = meta["color"]
    pages = meta["pages"]
    n_secs = len(sections)

    esc_title = html.escape(title)
    page_title = f"{cn} {esc_title} · 量子力学统一书稿"
    meta_desc = html.escape(meta["summary"], quote=True)

    # 顶栏右侧主 CTA：下一章书稿（第 8 章指向薛定谔方程专题习题）
    if ch < 8:
        nxt = CHAPTER_META[ch + 1]
        cta_href = f"../../{nxt['slug']}/manuscripts/book.html"
        cta_label = f"下一章 · {html.escape(nxt['short'])} →"
    else:
        cta_href = "../../../lectures/web/exercises-schrodinger.html"
        cta_label = "专题习题 →"

    # Hero 关联交互实验链接
    lab_links_html = "".join(
        f'<a href="{href}">{html.escape(label)}</a>'
        for label, href in meta["labs"]
    )

    # 左侧目录与右侧正文小节
    toc_items = [
        '<li><a class="active" href="#guide"><span class="no">导读</span><span>本章导读</span></a></li>'
    ]
    body_sections = []

    # 本章导读节
    guide_qs_html = "".join(f"<li>{html.escape(q)}</li>" for q in meta["guide_qs"])
    body_sections.append(f"""<section class="ms-sec" id="guide">
  <div class="ms-guide">
    <div class="ms-callout-title"><span>本章导读 · 知识演进脉络</span><span class="sub">CHAPTER GUIDE</span></div>
    <p>{html.escape(meta['guide_intro'])}</p>
    <div class="guide-flow">{meta['guide_flow']}</div>
    <p><strong>阅读本章前可先思考以下三个核心问题：</strong></p>
    <ol class="guide-qs">{guide_qs_html}</ol>
  </div>
</section>""")

    # 各编号正文小节
    for idx, sec in enumerate(sections, start=1):
        anchor = f"sec-{ch}-{idx}"
        secno = f"{ch}.{idx}"
        sec_title = html.escape(sec["title"])
        sec_page = html.escape(sec["page"])
        toc_items.append(
            f'<li><a href="#{anchor}"><span class="no">{secno}</span><span>{sec_title}</span></a></li>'
        )
        enrich_block = f"\n  {sec['enrich']}" if sec["enrich"] else ""
        demo_html = render_demo_cards(ch, idx)
        demo_block = f"\n  {demo_html}" if demo_html else ""
        body_sections.append(f"""<section class="ms-sec" id="{anchor}">
  <div class="ms-sec-head">
    <h2><span class="ms-secno">{secno}</span>{sec_title}</h2>
    <span class="ms-pg-ref">对应课件 {sec_page}</span>
  </div>
  {sec['body']}{enrich_block}{demo_block}
</section>""")

    # 本章思考题节
    toc_items.append(
        '<li><a href="#questions"><span class="no">习题</span><span>本章思考题</span></a></li>'
    )
    q_items_html = "".join(f"<li>{html.escape(q)}</li>" for q in meta["questions"])
    body_sections.append(f"""<section class="ms-sec" id="questions">
  <div class="ms-sec-head">
    <h2><span class="ms-secno">习题</span>本章思考题</h2>
    <span class="ms-pg-ref">共 {len(meta['questions'])} 题</span>
  </div>
  <ol>{q_items_html}</ol>
</section>""")

    # 底部跨章翻页导航
    if ch == 1:
        prev_html = (
            '<a href="../../../manuscript/index.html">'
            '<span class="k">← 书稿总目录</span>'
            '<span>返回量子力学书稿门户</span></a>'
        )
        mid_html = (
            '<a class="mid" href="../../../lectures/book.html">'
            '<span class="k">SINGLE-PAGE BOOK</span>'
            '<span>单页全书连读版</span></a>'
        )
    else:
        prv = CHAPTER_META[ch - 1]
        prev_html = (
            f'<a href="../../{prv["slug"]}/manuscripts/book.html">'
            f'<span class="k">← 上一章 · {html.escape(prv["cn"])}</span>'
            f'<span>{html.escape(prv["title"])}</span></a>'
        )
        mid_html = (
            '<a class="mid" href="../../../manuscript/index.html">'
            '<span class="k">MANUSCRIPT HUB</span>'
            '<span>返回书稿门户</span></a>'
        )

    if ch < 8:
        nxt = CHAPTER_META[ch + 1]
        next_html = (
            f'<a class="next" href="../../{nxt["slug"]}/manuscripts/book.html">'
            f'<span class="k">下一章 · {html.escape(nxt["cn"])} →</span>'
            f'<span>{html.escape(nxt["title"])}</span></a>'
        )
    else:
        next_html = (
            '<a class="next" href="../../../lectures/web/exercises-schrodinger.html">'
            '<span class="k">附录 · 专题习题 →</span>'
            '<span>薛定谔方程专题习题讲义</span></a>'
        )

    toc_html = "\n          ".join(toc_items)
    body_html = "\n\n".join(body_sections)

    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{page_title}</title>
<meta name="description" content="{meta_desc}">
<meta property="og:title" content="{page_title}">
<meta property="og:description" content="{meta_desc}">
<link rel="icon" type="image/svg+xml" href="../../../assets/favicon.svg">
<link rel="alternate icon" href="../../../favicon.ico">
<link rel="stylesheet" href="../../../assets/manuscript.css?v=20261215">
</head>
<body class="ms-reader" data-qm-chap="{slug}" style="--cacc:{color}">
<canvas id="qmQuarkBg" aria-hidden="true"></canvas>

<header class="ms-header">
  <div class="in">
    <a class="ms-brand" href="../../../manuscript/index.html" aria-label="返回量子力学书稿门户">
      {BRAND_SVG}
      <span>量子力学 · 书稿</span>
    </a>
    <nav class="ms-nav" aria-label="书稿导航">
      <a href="../index.html">章节门户</a>
      <a class="active" href="../../../manuscript/index.html">书稿门户</a>
      <a href="../../../neural/index.html">知识星云</a>
      <a href="../../../modules/16-hydrogen-orbitals-3d/index.html">3D 电子云</a>
      <a href="../../../lectures/book.html">全书连读</a>
      <a href="../../../index.html">粒子图</a>
      <a href="../../../theory.html">公式表</a>
    </nav>
    <a class="ms-cta" href="{cta_href}">{cta_label}</a>
  </div>
</header>

<div class="ms-progress" aria-hidden="true"><div class="ms-progress-bar" id="msProgressBar"></div></div>

<main class="ms-wrap">
  <section class="ms-hero" style="--cacc:{color}">
    <div class="ms-hero-grid">
      <div>
        <div class="ms-meta">
          <b>第 0{ch} 章 · {html.escape(cn)}</b>
          <span>·</span>
          <span>共 {n_secs} 节</span>
          <span>·</span>
          <span>对应课件 {html.escape(pages)}</span>
          <span>·</span>
          <span>量子力学统一书稿</span>
        </div>
        <h1>{esc_title}</h1>
        <p class="ms-lead">{html.escape(meta['summary'])}</p>
      </div>
      <div class="ms-glyph-crest" aria-hidden="true">
        <span class="g">{html.escape(meta['glyph'])}</span>
        <span class="sub">{html.escape(meta['glyph_sub'])}</span>
      </div>
    </div>
    <div class="ms-links">
      <span class="lbl">配套实验</span>
      {lab_links_html}
    </div>
  </section>

  <div class="ms-shell">
    <nav class="ms-toc" id="ms-toc" aria-label="本章目录">
      <div class="ms-toc-tools">
        <input type="search" class="ms-search" id="msSearch" placeholder="章内检索公式或关键词…" aria-label="章内检索关键词">
        <div class="ms-search-stat" id="msSearchStat" aria-live="polite"></div>
        <div class="ms-tool-row">
          <button type="button" class="active" data-ms-size="md" aria-pressed="true">标准字号</button>
          <button type="button" data-ms-size="lg" aria-pressed="false">大字号</button>
          <button type="button" id="msPrintBtn">打印</button>
        </div>
      </div>
      <details open>
        <summary>本章目录 · CHAPTER 0{ch}</summary>
        <ul>
          {toc_html}
        </ul>
      </details>
    </nav>

    <article class="ms-body" id="msBody">
{body_html}

      <nav class="ms-pager" aria-label="章节切换">
        {prev_html}
        {mid_html}
        {next_html}
      </nav>
    </article>
  </div>
</main>

<footer class="ms-footer">
  <div class="in">
    <span>量子力学统一书稿 · {html.escape(cn)} {esc_title} · 山东大学 2026 秋季</span>
    <span>
      <a href="../../../manuscript/index.html">书稿门户</a> ·
      <a href="../../../neural/index.html">知识星云</a> ·
      <a href="../index.html">第 {ch} 章交互门户</a> ·
      <a href="../../../lectures/book.html">全书连读版</a> ·
      <a href="../../../lectures/index.html">按讲课件库</a>
    </span>
  </div>
</footer>

{MATHJAX_BLOCK}
<script src="../../../assets/qm-quark-bg.js?v=20261212"></script>
<script src="../../../assets/manuscript-nav.js?v=20261213"></script>
<script defer src="../../../assets/qm-ai-panel.js"></script>
</body>
</html>
"""


def render_hub_page(chapters: dict) -> str:
    total_secs = sum(len(chapters[c]) for c in range(1, 9))
    ch_cards = []
    for ch in range(1, 9):
        meta = CHAPTER_META[ch]
        n_secs = len(chapters[ch])
        n_labs = sum(1 for _, h in meta["labs"] if "/modules/" in h)
        slug = meta["slug"]
        color = meta["color"]
        ch_cards.append(f"""    <article class="hub-ch" style="--cacc:{color}">
      <div class="hub-ch-top">
        <span class="hub-ch-no">CHAPTER 0{ch} · {html.escape(meta['cn'])}</span>
        <span class="hub-ch-glyph" aria-hidden="true">{html.escape(meta['glyph'])}</span>
      </div>
      <h3>{html.escape(meta['title'])}</h3>
      <p class="hub-ch-meta">共 {n_secs} 节 · {n_labs} 个 3D 实验 · 对应课件 {html.escape(meta['pages'])}</p>
      <p class="hub-ch-desc">{html.escape(meta['summary'])}</p>
      <div class="hub-ch-acts">
        <a class="hub-read-btn" href="../chapters/{slug}/manuscripts/book.html">阅读本章书稿 →</a>
        <a class="hub-sub-link" href="../chapters/{slug}/index.html">交互门户</a>
      </div>
    </article>""")

    ch_grid_html = "\n".join(ch_cards)

    # 附录卡片：1 份薛定谔方程专题习题 + 3 份阶段测试原版解答图版
    app_cards = [
        f"""    <article class="hub-app-card" style="--cacc:#7ff0cf">
      <div class="k">APPENDIX A · {EXERCISE_SCHRODINGER['pages']} 页专题</div>
      <h3>{html.escape(EXERCISE_SCHRODINGER['title'])}</h3>
      <p>覆盖定态薛定谔方程求解、边界连续性与一维/三维势阱经典综合习题的完整解析。</p>
      <div class="acts">
        <a class="hub-read-btn" href="../lectures/web/exercises-schrodinger.html">阅读专题习题 →</a>
        <a class="hub-sub-link" href="../lectures/book.html#ch-ex">全书锚点</a>
      </div>
    </article>"""
    ]
    test_colors = ["#ffd27a", "#7fe0ff", "#b79bff"]
    for idx, t in enumerate(STAGE_TESTS):
        t_id = t["id"]
        t_col = test_colors[idx % len(test_colors)]
        app_cards.append(f"""    <article class="hub-app-card" style="--cacc:{t_col}">
      <div class="k">STAGE TEST 0{idx + 1} · {t['pages']} 页图版</div>
      <h3>{html.escape(t['title'])}</h3>
      <p>{html.escape(t['lead'])}</p>
      <div class="acts">
        <a class="hub-read-btn" href="../lectures/web/{t_id}.html">查看原版解答 →</a>
        <a class="hub-sub-link" href="../lectures/pdfs/{html.escape(t['pdf_file'])}" download>下载 PDF</a>
      </div>
    </article>""")

    appendix_html = "\n".join(app_cards)

    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>量子力学统一书稿 · 书稿门户</title>
<meta name="description" content="山东大学 2026 秋季量子力学课程统一书稿：将 24 讲课件重构为 8 章 {total_secs} 节连贯教材体系，含本章导读、定义定理框、物理图像与例题推导。">
<meta property="og:title" content="量子力学统一书稿 · 书稿门户">
<meta property="og:description" content="8 章 {total_secs} 节量子力学完整统一书稿，复刻理论力学站教材门户与双栏精装阅读体验。">
<link rel="icon" type="image/svg+xml" href="../assets/favicon.svg">
<link rel="alternate icon" href="../favicon.ico">
<link rel="stylesheet" href="../assets/manuscript.css?v=20261215">
</head>
<body class="ms-hub" data-qm-chap="manuscript">
<canvas id="qmQuarkBg" aria-hidden="true"></canvas>

<header class="ms-header">
  <div class="in">
    <a class="ms-brand" href="index.html" aria-label="量子力学书稿门户">
      {BRAND_SVG}
      <span>量子力学 · 书稿</span>
    </a>
    <nav class="ms-nav" aria-label="主导航">
      <a href="../index.html">粒子图</a>
      <a href="../neural/index.html">知识星云</a>
      <a class="active" href="index.html">书稿门户</a>
      <a href="../lectures/book.html">全书连读</a>
      <a href="../lectures/index.html">按讲目录</a>
      <a href="../modules/16-hydrogen-orbitals-3d/index.html">3D 电子云</a>
      <a href="../theory.html">公式表</a>
    </nav>
    <a class="ms-cta" href="../chapters/01-birth/manuscripts/book.html">从第一章阅读 →</a>
  </div>
</header>

<main class="hub-page">
  <section class="hub-hero">
    <div>
      <div class="hub-meta">
        <b>山东大学 2026 秋季 · 授课 王健</b>
        <span>·</span>
        <span>8 章 {total_secs} 节</span>
        <span>·</span>
        <span>27 个 3D 实验室双向联动</span>
        <span>·</span>
        <span>100% 离线数学排版</span>
      </div>
      <h1>量子力学 <span class="accent">统一书稿</span></h1>
      <p class="hub-lead">将全部 24 讲课程讲义按严谨教材逻辑打通重组，消除按课次切分的碎片断裂，并系统补齐每章导读、定义与定理框、物理图像解析、例题推导与课后思考题。按章精读或单页连读，并与全站交互物理实验实时联动。</p>
      <div class="hub-actions">
        <a class="hub-btn-primary" href="../chapters/01-birth/manuscripts/book.html">从第一章开始阅读 →</a>
        <a class="hub-btn-ghost" href="../lectures/book.html">单页全书连读版</a>
        <a class="hub-btn-ghost" href="../lectures/index.html">按授课日期查阅</a>
      </div>
    </div>
    <div class="hub-emblem" aria-hidden="true">
      {HUB_EMBLEM_SVG}
      <div class="hub-emblem-cap">QUARKS · NUCLEUS · WAVEFUNCTION</div>
    </div>
  </section>

  <div class="hub-sec-head">
    <h2>八章 · 按章精读</h2>
    <p>每章独立成篇 · 含本章导读、定义定理、物理图像、例题推导与思考题</p>
  </div>
  <section class="hub-grid" aria-label="全书八章目录">
{ch_grid_html}
  </section>

  <div class="hub-sec-head">
    <h2>附录 · 习题讲义与阶段测试</h2>
    <p>薛定谔方程专题习题与三次阶段测试原版解答图版</p>
  </div>
  <section class="hub-appendix" aria-label="习题与阶段测试附录">
{appendix_html}
  </section>
</main>

<footer class="ms-footer">
  <div class="in">
    <span>量子力学统一书稿 · 山东大学 2026 秋季 · 离线矢量公式版</span>
    <span>
      <a href="../index.html">首页粒子图</a> ·
      <a href="../neural/index.html">知识星云</a> ·
      <a href="../modules/16-hydrogen-orbitals-3d/index.html">3D 电子云</a> ·
      <a href="../lectures/book.html">单页全书连读</a> ·
      <a href="../lectures/index.html">原始按讲目录</a> ·
      <a href="../theory.html">核心公式速查</a>
    </span>
  </div>
</footer>

<script src="../assets/qm-quark-bg.js?v=20261212"></script>
<script defer src="../assets/qm-ai-panel.js"></script>
</body>
</html>
"""


def main():
    chapters = collect_chapter_sections()
    total = 0

    # 1. 生成 8 章独立精装书稿页
    for ch in range(1, 9):
        slug = CHAPTER_META[ch]["slug"]
        out_dir = os.path.join(BASE, "chapters", slug, "manuscripts")
        os.makedirs(out_dir, exist_ok=True)
        out_path = os.path.join(out_dir, "book.html")
        content = render_chapter_book(ch, chapters[ch])
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(content)
        total += len(chapters[ch])
        print(f"[OK] chapters/{slug}/manuscripts/book.html ({len(chapters[ch])} sections)")

    # 2. 生成书稿门户页
    hub_dir = os.path.join(BASE, "manuscript")
    os.makedirs(hub_dir, exist_ok=True)
    hub_path = os.path.join(hub_dir, "index.html")
    with open(hub_path, "w", encoding="utf-8") as f:
        f.write(render_hub_page(chapters))
    print(f"[OK] manuscript/index.html (8 chapters, {total} sections)")


if __name__ == "__main__":
    main()
