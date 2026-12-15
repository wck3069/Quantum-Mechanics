#!/usr/bin/env python3
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

DECKS = [
    ("2026-08-31", 1, "第 1 章开篇：量子力学的地位与经典物理的困难", 29, "绪论 · 黑体辐射"),
    ("2026-09-02", 1, "普朗克能量子、光电效应与康普顿散射", 12, "能量子 · 光电效应"),
    ("2026-09-07", 1, "原子结构的玻尔理论", 5, "玻尔模型 · 定态跃迁"),
    ("2026-09-09", 1, "玻尔–索末菲模型、对应原理及其局限", 23, "旧量子论 · 局限"),
    ("2026-09-14", 2, "波函数性质、态叠加与玻恩统计解释", 12, "波函数 · 归一化"),
    ("2026-09-16", 2, "波动方程的意义与薛定谔方程的建立", 16, "薛定谔方程 · 哈密顿–雅可比"),
    ("2026-09-21", 2, "多粒子体系的薛定谔方程", 16, "多粒子 · 势能"),
    ("2026-09-23", 3, "一维散射问题：方势垒贯穿", 10, "散射态 · 透射系数"),
    ("2026-09-28", 3, "δ 势与一维谐振子的引出", 14, "δ 势 · Hermite"),
    ("2026-09-30", 3, "Hermite 函数；第 4 章算符表示开篇", 16, "谐振子 · 算符"),
    ("2026-10-12", 4, "算符函数、对易关系、厄米算符与不确定度", 16, "对易子 · 厄米性"),
    ("2026-10-14", 4, "共同本征函数、守恒量、位力与 F-H 定理、狄拉克符号", 13, "守恒量 · Dirac"),
    ("2026-10-19", 6, "表象理论：力学量完全集、矩阵表示与表象变换", 12, "Dirac · 表象"),
    ("2026-10-21", 5, "三维中心力场与角动量算符", 15, "角动量 · 球谐"),
    ("2026-10-26", 5, "径向方程、球方势阱与氢原子", 33, "径向方程 · 氢原子"),
    ("2026-10-28", 5, "径向概率分布、角分布与波函数可视化", 14, "径向概率 · 角分布"),
    ("2026-11-02", 5, "电流分布、轨道磁矩与电磁场中的粒子", 11, "电流 · 磁矩"),
    ("2026-11-04", 5, "电磁场中的薛定谔方程与塞曼效应", 11, "塞曼 · 拉莫尔"),
    ("2026-11-11", 8, "电子自旋、旋量波函数与泡利矩阵", 25, "自旋 · Pauli"),
    ("2026-11-16", 8, "两个角动量的耦合与 Clebsch–Gordan 系数", 16, "角动量耦合 · CG"),
    ("2026-11-18", 8, "Pauli 矩阵、内禀磁矩与总角动量", 20, "g=2 · 旋–轨"),
    ("2026-11-23", 8, "旋–轨耦合态、钠黄双线与反常 Zeeman 效应", 25, "双线 · Zeeman"),
    ("2026-11-25", 7, "非简并微扰论：公式、极化率与平面转子", 37, "微扰 · 二级修正"),
    ("2026-11-30", 7, "简并微扰论与氢原子 Stark 效应", 34, "简并 · Stark"),
]

CH_TITLE = {
    1: "诞生", 2: "波函数", 3: "一维定态", 4: "力学量",
    5: "中心力场", 6: "表象", 7: "近似", 8: "自旋",
}

rows = []
for date, ch, title, pages, tag in DECKS:
    rows.append(
        f'<a class="lecture-row" href="book.html#lec-{date}" data-ch="{ch}" data-text="{title} {tag}">'
        f'<span class="d">{date}</span>'
        f'<span class="c">{title}</span>'
        f'<span class="tagline">{tag}</span>'
        f'<span class="p">{pages} 页</span>'
        f'<span class="open">在全书中阅读 →</span></a>'
    )

filters = '<button type="button" class="active" data-ch="all">全部 24 讲</button>'
for ch in range(1, 9):
    filters += f'<button type="button" data-ch="{ch}">第 {ch} 章 · {CH_TITLE[ch]}</button>'

html = f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>课件库 · 量子力学交互讲义</title>
<meta name="description" content="2026 秋季量子力学全部课堂课件网页版：24 讲、435 页完整讲义，附 3 份阶段测试答案与薛定谔方程习题讲义。">
<link rel="icon" type="image/svg+xml" href="../assets/favicon.svg">
<link rel="alternate icon" href="../favicon.ico">
<link rel="stylesheet" href="../assets/qm.css?v=20261212">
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
    <a href="../index.html">✦ 星图</a>
    <a href="../neural/index.html">知识星云</a>
    <a class="hot" href="../manuscript/index.html">书稿门户</a>
    <a href="book.html">全书连读</a>
    <a href="../chapters/01-birth/index.html">第 1 章</a>
    <a href="../theory.html">公式表</a>
  </div>
</header>

<main class="wrap">
  <section class="hero">
    <div class="eyebrow">LECTURE ARCHIVE · UNIFIED WEB BOOK · 24 LECTURES · 435 PAGES</div>
    <h1>课件库 <span class="accent">2026 秋季 · 网页全书</span></h1>
    <p class="lead">从 8 月 31 日的第一讲到 11 月 30 日的简并微扰，全部 8 章 24 讲已连为一部完整的网页讲义全书。点击下方按钮从头连读，或点击任意讲次直接定位至全书对应章节。</p>
    <div style="margin-top:18px;display:flex;flex-wrap:wrap;gap:10px">
      <a class="btn" href="../manuscript/index.html">进入量子力学统一书稿门户（8 章精装）→</a>
      <a class="btn ghost" href="book.html">单页全书连读版</a>
      <a class="btn ghost" href="book.html#ch-ex">直达薛定谔方程习题专题</a>
    </div>
    <div class="meta-line"><b>8 章 24 讲连读全书</b><span class="meta-sep">·</span><span>435 页完整内容</span><span class="meta-sep">·</span><span>支持全书检索与整本打印</span><span class="meta-sep">·</span><span>附 3 份阶段测试图版</span></div>
  </section>

  <section class="section" style="margin-top:26px">
    <h2><span class="num">FILTER BY CHAPTER</span>按章节筛选</h2>
    <div class="lecture-toolbar">
      <div class="seg" id="chFilter">{filters}</div>
      <input id="deckSearch" type="search" placeholder="搜索讲次 / 关键词…" aria-label="搜索课件">
    </div>
    <div class="lecture-table" id="deckList">
      {''.join(rows)}
    </div>
    <p class="pdf-note" id="deckCount">共 24 讲 · 点击任意一行直接定位至完整讲义全书对应讲次</p>
  </section>

  <section class="section">
    <h2><span class="num">PRACTICE &amp; TESTS</span>习题与阶段测试</h2>
    <div class="grid">
      <article class="card" style="--accent:#7ff0cf">
        <div class="k">EXERCISES · SCHRÖDINGER EQUATION · WEB</div>
        <h3>薛定谔方程专题习题讲义</h3>
        <p>按题型整理的习题课讲义网页版：归一化、正交完备性、一维与球坐标几率流密度及补充大题完整解答。</p>
        <div class="actions"><a class="btn" href="book.html#ch-ex">在全书中阅读</a><a class="btn ghost" href="web/exercises-schrodinger.html">单页版</a></div>
      </article>
      <article class="card" style="--accent:#ffd27a">
        <div class="k">TEST 01 · ANSWER KEY · WEB</div>
        <h3>阶段测试一 · 答案</h3>
        <p>覆盖量子力学诞生与波函数基础；20 页原版解答网页图版，支持逐页翻阅与护眼模式。</p>
        <div class="actions"><a class="btn" href="web/test-1.html">查看网页版</a></div>
      </article>
      <article class="card" style="--accent:#b79bff">
        <div class="k">TEST 02 · ANSWER KEY · WEB</div>
        <h3>阶段测试二 · 答案</h3>
        <p>一维定态与算符部分；16 页原版解答网页图版，重点检查边界条件、对易关系与不确定度。</p>
        <div class="actions"><a class="btn" href="web/test-2.html">查看网页版</a></div>
      </article>
      <article class="card" style="--accent:#ff9fc4">
        <div class="k">TEST 03 · ANSWER KEY · WEB</div>
        <h3>阶段测试三 · 答案</h3>
        <p>中心力场、自旋与微扰部分；14 页原版解答网页图版，含氢原子波函数、角动量耦合与 Stark 分裂。</p>
        <div class="actions"><a class="btn" href="web/test-3.html">查看网页版</a></div>
      </article>
    </div>
  </section>
</main>

<footer class="site-footer"><div class="inner"><span>量子力学 · 交互讲义 · 2026 秋季 · 授课 王健</span><span><a href="../manuscript/index.html">书稿门户</a> · <a href="../neural/index.html">知识星云</a> · <a href="../index.html">星图</a> · <a href="../chapters/05-central/index.html">中心力场</a></span></div></footer>

<script>
(function () {{
  var list = document.getElementById('deckList');
  var rows = Array.prototype.slice.call(list.querySelectorAll('.lecture-row'));
  var btns = document.querySelectorAll('#chFilter button');
  var search = document.getElementById('deckSearch');
  var count = document.getElementById('deckCount');
  var ch = 'all', q = '';

  function apply() {{
    var n = 0;
    rows.forEach(function (row) {{
      var okCh = ch === 'all' || row.getAttribute('data-ch') === ch;
      var okQ = !q || (row.textContent || '').toLowerCase().indexOf(q) !== -1;
      var show = okCh && okQ;
      row.style.display = show ? '' : 'none';
      if (show) n++;
    }});
    count.textContent = '显示 ' + n + ' / 24 讲 · 点击任意一行定位至完整讲义全书';
  }}

  Array.prototype.forEach.call(btns, function (b) {{
    b.addEventListener('click', function () {{
      ch = b.getAttribute('data-ch');
      Array.prototype.forEach.call(btns, function (x) {{ x.classList.remove('active'); }});
      b.classList.add('active');
      apply();
    }});
  }});
  search.addEventListener('input', function () {{
    q = search.value.trim().toLowerCase();
    apply();
  }});
}})();
</script>
<script src="../assets/qm-bg.js?v=20261212" defer></script>
<script defer src="../assets/qm-ai-panel.js"></script>
</body>
</html>
'''

out = os.path.join(BASE, "lectures", "index.html")
with open(out, "w", encoding="utf-8") as f:
    f.write(html)
print("wrote", out, len(html))
