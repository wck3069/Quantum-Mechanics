#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Unified generator for Quantum Mechanics Interactive Lab:
  1. data/knowledge.json        — Full structured knowledge base (chapters, modules, manuscript sections, theory & glossary)
  2. assets/qm-offline-kb.js    — Compact offline browser knowledge base (window.QM_OFFLINE_KB)
  3. neural/data.js             — Cross-chapter Knowledge Nebula graph data (window.QM_NEURAL_DATA)
  4. sitemap.xml                — Canonical XML sitemap (home, 8 chapters, 8 books, 27 modules, portals, neural, theory)
  5. robots.txt                 — Search crawler policy with sitemap link

Usage:
  python3 tools/build_kb_and_neural.py
"""
from __future__ import annotations

import html as html_mod
import json
import os
import re
from datetime import date
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
SITE_URL = os.environ.get("QM_SITE_URL", "https://wck3069.github.io/Quantum-Mechanics").rstrip("/")

# Exact manuscript section -> module milestone(s) mapping across all 8 chapters
SECTION_TO_MODULES: dict[str, list[str]] = {
    # Ch1: 量子力学的诞生
    "sec-1-1": ["M1"],
    "sec-1-2": ["M1"],
    "sec-1-3": ["M1", "M2", "M4"],
    "sec-1-4": ["M1"],
    "sec-1-5": ["M2"],
    "sec-1-6": ["M2"],
    "sec-1-7": ["M3"],
    "sec-1-8": ["M4"],
    "sec-1-9": ["M4"],
    "sec-1-10": ["M4"],
    "sec-1-11": ["M4"],
    # Ch2: 波函数与薛定谔方程
    "sec-2-1": ["M5"],
    "sec-2-2": ["M5"],
    "sec-2-3": ["M5"],
    "sec-2-4": ["M6"],
    "sec-2-5": ["M7"],
    "sec-2-6": ["M7"],
    "sec-2-7": ["M7"],
    "sec-2-8": ["M7"],
    "sec-2-9": ["M6"],
    "sec-2-10": ["M7"],
    # Ch3: 一维定态问题
    "sec-3-1": ["M8"],
    "sec-3-2": ["M8"],
    "sec-3-3": ["M9"],
    "sec-3-4": ["M9"],
    "sec-3-5": ["M9"],
    "sec-3-6": ["M10"],
    "sec-3-7": ["M11"],
    "sec-3-8": ["M11"],
    # Ch4: 力学量与算符
    "sec-4-1": ["M12"],
    "sec-4-2": ["M12"],
    "sec-4-3": ["M12"],
    "sec-4-4": ["M12"],
    "sec-4-5": ["M13"],
    "sec-4-6": ["M12", "M13"],
    "sec-4-7": ["M14"],
    "sec-4-8": ["M14"],
    "sec-4-9": ["M12", "M19"],
    # Ch5: 三维定态与中心力场
    "sec-5-1": ["M15"],
    "sec-5-2": ["M15"],
    "sec-5-3": ["M17"],
    "sec-5-4": ["M17"],
    "sec-5-5": ["M16", "M18"],
    "sec-5-6": ["M17"],
    "sec-5-7": ["M16"],
    "sec-5-8": ["M18"],
    "sec-5-9": ["M18"],
    "sec-5-10": ["M18"],
    "sec-5-11": ["M18"],
    # Ch6: 表象理论
    "sec-6-1": ["M19"],
    "sec-6-2": ["M19"],
    "sec-6-3": ["M20"],
    "sec-6-4": ["M21"],
    # Ch7: 定态微扰论
    "sec-7-1": ["M22", "M23"],
    "sec-7-2": ["M22", "M23"],
    "sec-7-3": ["M23"],
    "sec-7-4": ["M22", "M24"],
    "sec-7-5": ["M24"],
    # Ch8: 电子自旋与角动量耦合
    "sec-8-1": ["M25"],
    "sec-8-2": ["M25"],
    "sec-8-3": ["M26"],
    "sec-8-4": ["M26"],
    "sec-8-5": ["M26"],
    "sec-8-6": ["M27"],
    "sec-8-7": ["M26"],
    "sec-8-8": ["M26"],
    "sec-8-9": ["M26"],
    "sec-8-10": ["M27"],
}

# Primary manuscript anchor section for each module M1..M27
MODULE_PRIMARY_SECTION: dict[str, str] = {
    "M1": "sec-1-4",
    "M2": "sec-1-6",
    "M3": "sec-1-7",
    "M4": "sec-1-11",
    "M5": "sec-2-1",
    "M6": "sec-2-4",
    "M7": "sec-2-6",
    "M8": "sec-3-2",
    "M9": "sec-3-5",
    "M10": "sec-3-6",
    "M11": "sec-3-8",
    "M12": "sec-4-4",
    "M13": "sec-4-5",
    "M14": "sec-4-7",
    "M15": "sec-5-2",
    "M16": "sec-5-5",
    "M17": "sec-5-6",
    "M18": "sec-5-11",
    "M19": "sec-6-2",
    "M20": "sec-6-3",
    "M21": "sec-6-4",
    "M22": "sec-7-1",
    "M23": "sec-7-3",
    "M24": "sec-7-5",
    "M25": "sec-8-2",
    "M26": "sec-8-3",
    "M27": "sec-8-10",
}

# Curated 3-4 core manuscript concepts per chapter (28 concepts total) for neural/data.js
CURATED_CONCEPTS: list[dict[str, Any]] = [
    # C1 (4)
    {"id": "K1-1", "chapter": "01-birth", "module": "M1", "sec": "sec-1-4", "title": "普朗克能量子与黑体辐射公式", "tags": ["普朗克公式", "能量子", "紫外灾难", "黑体辐射"]},
    {"id": "K1-2", "chapter": "01-birth", "module": "M2", "sec": "sec-1-6", "title": "爱因斯坦光量子与遏止电势方程", "tags": ["光量子", "光电效应", "逸出功", "遏止电势"]},
    {"id": "K1-3", "chapter": "01-birth", "module": "M3", "sec": "sec-1-7", "title": "康普顿散射与光子动量守恒", "tags": ["康普顿散射", "光子动量", "康普顿波长"]},
    {"id": "K1-4", "chapter": "01-birth", "module": "M4", "sec": "sec-1-11", "title": "玻尔角动量量子化与德布罗意驻波", "tags": ["玻尔模型", "德布罗意波", "圆周驻波", "物质波"]},
    # C2 (3)
    {"id": "K2-1", "chapter": "02-wavefunction", "module": "M5", "sec": "sec-2-1", "title": "玻恩统计解释与波函数归一化", "tags": ["玻恩解释", "概率密度", "归一化", "双缝干涉"]},
    {"id": "K2-2", "chapter": "02-wavefunction", "module": "M6", "sec": "sec-2-4", "title": "态叠加原理与希尔伯特空间", "tags": ["态叠加", "希尔伯特空间", "相对相位", "干涉项"]},
    {"id": "K2-3", "chapter": "02-wavefunction", "module": "M7", "sec": "sec-2-8", "title": "含时薛定谔方程与几率流守恒", "tags": ["薛定谔方程", "几率流密度", "连续性方程", "波包"]},
    # C3 (4)
    {"id": "K3-1", "chapter": "03-1d", "module": "M8", "sec": "sec-3-2", "title": "一维方势阱宇称分类与超越方程", "tags": ["无限深势阱", "有限深势阱", "宇称", "不简并定理"]},
    {"id": "K3-2", "chapter": "03-1d", "module": "M9", "sec": "sec-3-5", "title": "量子隧道效应与共振透射", "tags": ["隧道效应", "势垒贯穿", "透射系数", "共振透射"]},
    {"id": "K3-3", "chapter": "03-1d", "module": "M10", "sec": "sec-3-6", "title": "一维 δ 势一阶导数跃变条件", "tags": ["δ 势", "导数跃变", "唯一束缚态", "散射"]},
    {"id": "K3-4", "chapter": "03-1d", "module": "M11", "sec": "sec-3-8", "title": "线性谐振子零点能与 Hermite 态", "tags": ["谐振子", "零点能", "厄米多项式", "相干态"]},
    # C4 (3)
    {"id": "K4-1", "chapter": "04-operators", "module": "M12", "sec": "sec-4-4", "title": "厄米算符实本征值与正交完备性", "tags": ["厄米算符", "实本征值", "正交性", "对易子"]},
    {"id": "K4-2", "chapter": "04-operators", "module": "M13", "sec": "sec-4-5", "title": "一般 Robertson 不确定度关系", "tags": ["不确定度", "对易关系", "最小波包", "压缩态"]},
    {"id": "K4-3", "chapter": "04-operators", "module": "M14", "sec": "sec-4-7", "title": "埃伦费斯特定理、守恒量与位力定理", "tags": ["埃伦费斯特", "守恒量", "海尔曼-费曼", "位力定理"]},
    # C5 (4)
    {"id": "K5-1", "chapter": "05-central", "module": "M15", "sec": "sec-5-2", "title": "轨道角动量代数与球谐函数 Y_l^m", "tags": ["角动量", "球谐函数", "空间量子化", "节面"]},
    {"id": "K5-2", "chapter": "05-central", "module": "M16", "sec": "sec-5-5", "title": "氢原子库仑精确解与 n² 动力学简并", "tags": ["氢原子", "能级简并", "拉盖尔多项式", "电子云"]},
    {"id": "K5-3", "chapter": "05-central", "module": "M17", "sec": "sec-5-6", "title": "有效离心势垒与径向最可几半径", "tags": ["离心势垒", "径向概率", "最可几半径", "球方势阱"]},
    {"id": "K5-4", "chapter": "05-central", "module": "M18", "sec": "sec-5-11", "title": "轨道磁矩、玻尔磁子与正常塞曼分裂", "tags": ["轨道磁矩", "玻尔磁子", "正常塞曼", "选择定则"]},
    # C6 (3)
    {"id": "K6-1", "chapter": "06-representation", "module": "M19", "sec": "sec-6-2", "title": "力学量完全集与幺正表象变换", "tags": ["狄拉克符号", "幺正变换", "完备性", "矩阵表示"]},
    {"id": "K6-2", "chapter": "06-representation", "module": "M20", "sec": "sec-6-3", "title": "坐标表象与动量表象傅里叶对偶", "tags": ["坐标表象", "动量表象", "傅里叶变换", "平面波核"]},
    {"id": "K6-3", "chapter": "06-representation", "module": "M21", "sec": "sec-6-4", "title": "薛定谔绘景与海森堡算符运动方程", "tags": ["薛定谔绘景", "海森堡绘景", "时间演化算符", "等价性"]},
    # C7 (3)
    {"id": "K7-1", "chapter": "07-perturbation", "module": "M22", "sec": "sec-7-2", "title": "非简并微扰各级修正与基态恒负性", "tags": ["非简并微扰", "二级修正", "避免交叉", "能级排斥"]},
    {"id": "K7-2", "chapter": "07-perturbation", "module": "M23", "sec": "sec-7-3", "title": "外电场谐振子极化率与二次斯塔克", "tags": ["极化率", "带电谐振子", "二次斯塔克", "精确对照"]},
    {"id": "K7-3", "chapter": "07-perturbation", "module": "M24", "sec": "sec-7-5", "title": "简并微扰久期方程与氢原子线性斯塔克", "tags": ["简并微扰", "久期方程", "线性斯塔克", "杂化轨道"]},
    # C8 (4)
    {"id": "K8-1", "chapter": "08-spin", "module": "M25", "sec": "sec-8-2", "title": "电子自旋、二分量旋量与泡利矩阵", "tags": ["电子自旋", "泡利矩阵", "斯特恩-盖拉赫", "Bloch球"]},
    {"id": "K8-2", "chapter": "08-spin", "module": "M26", "sec": "sec-8-3", "title": "角动量耦合与 Clebsch–Gordan 展开", "tags": ["角动量耦合", "CG系数", "非耦合基", "耦合基"]},
    {"id": "K8-3", "chapter": "08-spin", "module": "M26", "sec": "sec-8-9", "title": "自旋–轨道耦合与钠原子黄双线", "tags": ["旋轨耦合", "精细结构", "钠黄双线", "总角动量"]},
    {"id": "K8-4", "chapter": "08-spin", "module": "M27", "sec": "sec-8-10", "title": "g=2 自旋磁矩与反常塞曼朗德因子", "tags": ["反常塞曼", "朗德因子", "g=2", "帕邢-巴克"]},
]

# Theory.html section -> related module milestones
THEORY_SECTION_MODULES: dict[str, list[str]] = {
    "operators": ["M12", "M13", "M14"],
    "dirac": ["M19", "M20"],
    "01": ["M15", "M16", "M17"],
    "02": ["M17"],
    "03": ["M15", "M16"],
    "04": ["M16", "M18"],
    "05": ["M16", "M17"],
    "06": ["M5", "M16", "M17", "M18"],
}


def strip_html(fragment: str) -> str:
    """Convert HTML fragment to clean plain text preserving LaTeX $...$ and $$...$$."""
    s = re.sub(r"<script[\s\S]*?</script>", " ", fragment, flags=re.I)
    s = re.sub(r"<style[\s\S]*?</style>", " ", s, flags=re.I)
    s = re.sub(r"</?(p|div|li|tr|h[1-6]|br|dt|dd)\b[^>]*>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", "", s)
    s = html_mod.unescape(s)
    lines = [re.sub(r"[ \t\f\v]+", " ", ln).strip() for ln in s.splitlines()]
    lines = [ln for ln in lines if ln]
    return "\n".join(lines)


def clean_tex(raw: str) -> str:
    """Strip $$...$$ or $...$ wrappers and normalize whitespace."""
    t = html_mod.unescape(re.sub(r"<[^>]+>", "", raw)).strip()
    if t.startswith("$$") and t.endswith("$$") and len(t) > 4:
        t = t[2:-2].strip()
    elif t.startswith("$") and t.endswith("$") and len(t) > 2:
        t = t[1:-1].strip()
    elif t.startswith(r"\[") and t.endswith(r"\]") and len(t) > 4:
        t = t[2:-2].strip()
    t = re.sub(r"\s*\n\s*", " ", t)
    t = re.sub(r"[ \t]{2,}", " ", t)
    return t.strip()


def extract_display_formulas(fragment: str) -> list[str]:
    """Extract display equations from .doc-eq blocks or $$...$$ spans."""
    out: list[str] = []
    seen: set[str] = set()
    for m in re.finditer(r'\$\$([\s\S]+?)\$\$', fragment):
        tex = clean_tex(m.group(1))
        if tex and tex not in seen:
            seen.add(tex)
            out.append(tex)
    return out


def extract_module_eqpop(sim_rel: str) -> list[str]:
    """Extract concise LaTeX equations from module's .eq-pop block (read-only)."""
    p = ROOT / sim_rel
    if not p.exists():
        return []
    text = p.read_text(encoding="utf-8")
    m = re.search(r'<div[^>]*class="[^"]*eq-pop[^"]*"[^>]*>([\s\S]*?)</div>\s*</header>', text)
    if not m:
        m = re.search(r'id="eqPop"[^>]*>([\s\S]*?)</div>\s*</header>', text)
    if not m:
        return []
    block = m.group(1)
    formulas: list[str] = []
    seen: set[str] = set()
    for dm in re.finditer(r'\$([^$\n]{3,220})\$', block):
        tex = clean_tex(dm.group(1))
        if tex and tex not in seen:
            seen.add(tex)
            formulas.append(tex)
    return formulas[:5]


def make_summary(text: str, max_len: int = 190) -> str:
    """Create a concise readable Chinese physical summary without breaking math."""
    # Remove display $$...$$ from summary text
    s = re.sub(r"\$\$[\s\S]*?\$\$", " ", text)
    s = re.sub(r"\s+", " ", s).strip()
    if len(s) <= max_len:
        return s
    cut = s[:max_len]
    # Avoid cutting inside $...$
    if cut.count("$") % 2 == 1:
        last_d = cut.rfind("$")
        if last_d > 40:
            cut = cut[:last_d].rstrip()
    # Prefer cutting at sentence punctuation
    for sep in ("。", "；", "！", "？"):
        idx = cut.rfind(sep)
        if idx >= 70:
            return cut[: idx + 1]
    return cut.rstrip(" ，,、;；:") + "…"


def extract_keywords(title: str, tags: list[str], text: str, formulas: list[str]) -> list[str]:
    """Extract compact search keywords (Chinese terms, Latin physics identifiers, symbol names)."""
    kws: list[str] = []
    seen: set[str] = set()

    def add(item: str) -> None:
        item = item.strip()
        if not item or len(item) < 2:
            return
        low = item.lower()
        if low not in seen:
            seen.add(low)
            kws.append(item)

    for tg in tags:
        add(tg)
    # Split title by punctuation
    for part in re.split(r"[：:、，,（()）·\s—–\-/]+", title):
        if 2 <= len(part) <= 14:
            add(part)
    # Extract bold terms in plain text or physics English identifiers
    for word in re.findall(r"[A-Za-z][A-Za-z0-9_-]{2,18}", title + " " + text[:600]):
        if word.lower() not in {"the", "and", "for", "with", "from", "frac", "mathrm", "text", "left", "right", "quad", "qquad", "aligned", "begin", "end", "cdot", "times"}:
            add(word)
    # Extract key LaTeX commands from formulas
    for f in formulas[:3]:
        for sym in re.findall(r"\\(hbar|psi|phi|sigma|lambda|omega|Delta|nabla|partial|langle|rangle|hat|mu_B|varepsilon)", f):
            add(sym)
    return kws[:20]


def parse_manuscripts(
    chapters_by_slug: dict[str, dict[str, Any]],
    modules_by_id: dict[str, dict[str, Any]],
) -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]]]:
    """Parse all 8 chapter book.html files into structured manuscript chunks."""
    chunks: list[dict[str, Any]] = []
    sec_index: dict[str, dict[str, Any]] = {}

    for slug, ch in chapters_by_slug.items():
        book_rel = ch["book"]
        book_path = ROOT / book_rel
        if not book_path.exists():
            raise FileNotFoundError(f"Missing manuscript file: {book_rel}")
        raw_html = book_path.read_text(encoding="utf-8")

        for m in re.finditer(r'<section class="ms-sec" id="([^"]+)">([\s\S]*?)</section>', raw_html):
            sec_id = m.group(1).strip()
            body = m.group(2)
            if sec_id in ("guide", "questions"):
                continue

            # Extract section number & title
            h2_m = re.search(r"<h2[^>]*>([\s\S]*?)</h2>", body)
            secno = ""
            title = sec_id
            if h2_m:
                h2_inner = h2_m.group(1)
                no_m = re.search(r'<span class="ms-secno">([^<]+)</span>', h2_inner)
                if no_m:
                    secno = no_m.group(1).strip()
                title = strip_html(re.sub(r'<span class="ms-secno">[^<]+</span>', "", h2_inner)).strip()

            pg_m = re.search(r'<span class="ms-pg-ref">([^<]+)</span>', body)
            pages = pg_m.group(1).strip() if pg_m else ch.get("pages", "")

            # Remove heading bar before extracting text
            content_html = re.sub(r'<div class="ms-sec-head">[\s\S]*?</div>', "", body, count=1)

            # Extract display formulas
            formulas = extract_display_formulas(content_html)

            # Extract definition / physical insight / key result boxes
            highlights: list[str] = []
            for box_m in re.finditer(r'<div class="(doc-result|doc-think)">([\s\S]*?)</div>', content_html):
                box_txt = strip_html(box_m.group(2)).replace("\n", " ").strip()
                if box_txt:
                    highlights.append(box_txt[:360])

            plain_text = strip_html(content_html)
            summary = make_summary(highlights[0] if highlights else plain_text, max_len=200)

            mapped_mods = SECTION_TO_MODULES.get(sec_id, list(ch["modules"][:1]))
            primary_mod = mapped_mods[0] if mapped_mods else ch["modules"][0]
            sim_href = modules_by_id[primary_mod]["sim"] if primary_mod in modules_by_id else ch["sim"]

            tags = list(dict.fromkeys(ch.get("tags", [])[:3] + [
                t for mid in mapped_mods for t in modules_by_id.get(mid, {}).get("tags", [])[:3]
            ]))[:8]

            chunk = {
                "id": sec_id,
                "kind": "manuscript",
                "chapter": slug,
                "chapter_id": ch["milestone"],
                "modules": mapped_mods,
                "secno": secno,
                "title": title,
                "pages": pages,
                "href": f"{book_rel}#{sec_id}",
                "sim": sim_href,
                "summary": summary,
                "text": plain_text[:1400],
                "formulas": formulas[:5],
                "highlights": highlights[:3],
                "tags": tags,
                "keywords": extract_keywords(title, tags, plain_text, formulas),
            }
            chunks.append(chunk)
            sec_index[sec_id] = chunk

    return chunks, sec_index


def parse_theory() -> list[dict[str, Any]]:
    """Parse theory.html formula sections and glossary terms."""
    p = ROOT / "theory.html"
    if not p.exists():
        return []
    raw_html = p.read_text(encoding="utf-8")
    chunks: list[dict[str, Any]] = []

    for m in re.finditer(r'<section class="section"(?:\s+id="([^"]+)")?>([\s\S]*?)</section>', raw_html):
        sec_attr_id = (m.group(1) or "").strip()
        body = m.group(2)
        h2_m = re.search(r"<h2[^>]*>([\s\S]*?)</h2>", body)
        if not h2_m:
            continue
        h2_inner = h2_m.group(1)
        num_m = re.search(r'<span class="num">([^<]+)</span>', h2_inner)
        num = num_m.group(1).strip() if num_m else ""
        if num.upper() == "NEXT":
            continue
        title = strip_html(re.sub(r'<span class="num">[^<]+</span>', "", h2_inner)).strip()
        key = sec_attr_id or num or f"sec-{len(chunks)+1}"
        mods = THEORY_SECTION_MODULES.get(key, ["M16"])

        # Glossary section (<dl class="kv">)
        if '<dl class="kv">' in body:
            for idx, dm in enumerate(re.finditer(r"<div>\s*<dt>([\s\S]*?)</dt>\s*<dd>([\s\S]*?)</dd>\s*</div>", body), start=1):
                term = strip_html(dm.group(1)).strip()
                defn = strip_html(dm.group(2)).strip()
                inline_eqs = [clean_tex(x) for x in re.findall(r"\$([^$\n]+)\$", term + " " + defn)]
                chunks.append({
                    "id": f"glossary-{idx:02d}",
                    "kind": "glossary",
                    "chapter": "theory",
                    "chapter_id": "THEORY",
                    "modules": mods,
                    "secno": f"术语 {idx:02d}",
                    "title": f"术语：{term}",
                    "pages": "公式与术语速查",
                    "href": "theory.html",
                    "sim": "modules/16-hydrogen-orbitals-3d/index.html",
                    "summary": defn,
                    "text": f"{term}：{defn}",
                    "formulas": inline_eqs[:3],
                    "highlights": [],
                    "tags": ["术语", term.split()[0]],
                    "keywords": extract_keywords(term, ["术语"], defn, inline_eqs),
                })
            continue

        content_html = re.sub(r"<h2[^>]*>[\s\S]*?</h2>", "", body, count=1)
        formulas = extract_display_formulas(content_html)
        plain_text = strip_html(content_html)
        anchor = f"#{sec_attr_id}" if sec_attr_id else ""
        chunks.append({
            "id": f"theory-{key}",
            "kind": "theory",
            "chapter": "theory",
            "chapter_id": "THEORY",
            "modules": mods,
            "secno": f"公式 {num}",
            "title": title,
            "pages": "公式与术语速查",
            "href": f"theory.html{anchor}",
            "sim": f"modules/{'12-hermitian-commutator' if key == 'operators' else '19-dirac-matrix-basis' if key == 'dirac' else '16-hydrogen-orbitals-3d'}/index.html",
            "summary": make_summary(plain_text, max_len=200),
            "text": plain_text[:1000],
            "formulas": formulas[:5],
            "highlights": [],
            "tags": ["公式表", title[:8]],
            "keywords": extract_keywords(title, ["公式表"], plain_text, formulas),
        })

    return chunks


def build_all() -> dict[str, Any]:
    chapters_data = json.loads((ROOT / "data/chapters.json").read_text(encoding="utf-8"))
    modules_data = json.loads((ROOT / "data/modules.json").read_text(encoding="utf-8"))
    links_data = json.loads((ROOT / "data/links.json").read_text(encoding="utf-8"))

    built_at = chapters_data.get("built_at") or date.today().isoformat()
    chapters = chapters_data["chapters"]
    modules = modules_data["modules"]
    links = links_data["links"]

    chapters_by_slug = {c["slug"]: c for c in chapters}
    chapters_by_id = {c["milestone"]: c for c in chapters}
    modules_by_id = {m["milestone"]: m for m in modules}

    # 1. Parse manuscripts and theory.html
    ms_chunks, sec_index = parse_manuscripts(chapters_by_slug, modules_by_id)
    theory_chunks = parse_theory()

    # 2. Enrich module records + create dedicated module chunks
    enriched_modules: list[dict[str, Any]] = []
    module_chunks: list[dict[str, Any]] = []

    for m in modules:
        mid = m["milestone"]
        ch = chapters_by_slug[m["chapter"]]
        matched_secs = [c for c in ms_chunks if mid in c["modules"]]
        eqpop_formulas = extract_module_eqpop(m["sim"])
        sec_formulas: list[str] = []
        for sc in matched_secs:
            for f in sc["formulas"]:
                if f not in sec_formulas:
                    sec_formulas.append(f)
        # Prefer concise module eq-pop formulas first, then manuscript formulas
        merged_formulas: list[str] = []
        for f in eqpop_formulas + sec_formulas:
            if f not in merged_formulas:
                merged_formulas.append(f)
        merged_formulas = merged_formulas[:6]

        primary_sec = MODULE_PRIMARY_SECTION.get(mid)
        if primary_sec not in sec_index and matched_secs:
            primary_sec = matched_secs[0]["id"]
        book_anchor = f"{m['book']}#{primary_sec}" if primary_sec else m["book"]

        mod_chunk_id = f"mod-{mid}"
        chunk_ids = [mod_chunk_id] + [sc["id"] for sc in matched_secs]

        enriched = {
            "id": mid,
            "milestone": mid,
            "slug": m["slug"],
            "chapter": m["chapter"],
            "chapter_id": ch["milestone"],
            "title": m["title"],
            "src": m["src"],
            "theme": m["theme"],
            "color": m["color"],
            "tags": m["tags"],
            "summary": m["summary"],
            "sim": m["sim"],
            "book": m["book"],
            "book_anchor": book_anchor,
            "formulas": merged_formulas,
            "sections": [sc["id"] for sc in matched_secs],
            "chunk_ids": chunk_ids,
        }
        enriched_modules.append(enriched)

        module_chunks.append({
            "id": mod_chunk_id,
            "kind": "module",
            "chapter": m["chapter"],
            "chapter_id": ch["milestone"],
            "modules": [mid],
            "secno": mid,
            "title": f"{mid} {m['title']}",
            "pages": m["src"],
            "href": book_anchor,
            "sim": m["sim"],
            "summary": m["summary"],
            "text": f"{m['title']}（{m['src']}）。{m['summary']}",
            "formulas": merged_formulas[:4],
            "highlights": [],
            "tags": m["tags"],
            "keywords": extract_keywords(m["title"], m["tags"], m["summary"], merged_formulas),
        })

    all_chunks = module_chunks + ms_chunks + theory_chunks

    # 3. Write data/knowledge.json
    knowledge_json = {
        "version": 2,
        "built_at": built_at,
        "stats": {
            "chapters": len(chapters),
            "modules": len(enriched_modules),
            "links": len(links),
            "chunks": len(all_chunks),
            "manuscript_sections": len(ms_chunks),
            "theory_entries": len(theory_chunks),
        },
        "chapters": chapters,
        "modules": enriched_modules,
        "chunks": all_chunks,
    }
    (ROOT / "data/knowledge.json").write_text(
        json.dumps(knowledge_json, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # 4. Write compact assets/qm-offline-kb.js (window.QM_OFFLINE_KB)
    compact_chapters = [
        {
            "id": c["milestone"],
            "milestone": c["milestone"],
            "n": c["n"],
            "num": c["num"],
            "slug": c["slug"],
            "glyph": c["glyph"],
            "short": c["short"],
            "title": c["title"],
            "pages": c["pages"],
            "color": c["color"],
            "summary": c["summary"],
            "tags": c["tags"],
            "sim": c["sim"],
            "book": c["book"],
            "modules": c["modules"],
        }
        for c in chapters
    ]
    compact_modules = [
        {
            "id": em["id"],
            "milestone": em["milestone"],
            "slug": em["slug"],
            "chapter": em["chapter"],
            "chapter_id": em["chapter_id"],
            "title": em["title"],
            "src": em["src"],
            "color": em["color"],
            "tags": em["tags"],
            "summary": em["summary"],
            "sim": em["sim"],
            "book": em["book"],
            "book_anchor": em["book_anchor"],
            "formulas": em["formulas"][:4],
            "sections": em["sections"],
        }
        for em in enriched_modules
    ]
    compact_chunks = [
        {
            "id": c["id"],
            "kind": c["kind"],
            "chapter": c["chapter"],
            "chapter_id": c["chapter_id"],
            "modules": c["modules"],
            "secno": c["secno"],
            "title": c["title"],
            "href": c["href"],
            "sim": c["sim"],
            "summary": c["summary"],
            "text": c["text"][:680],
            "formulas": c["formulas"][:3],
            "tags": c["tags"][:6],
            "keywords": c["keywords"][:14],
        }
        for c in all_chunks
    ]
    offline_kb_obj = {
        "built_at": built_at,
        "chapters": compact_chapters,
        "modules": compact_modules,
        "chunks": compact_chunks,
    }
    offline_kb_js = (
        "/* Auto-generated by tools/build_kb_and_neural.py — DO NOT EDIT MANUALLY. */\n"
        "(function (root) {\n"
        "  'use strict';\n"
        "  root.QM_OFFLINE_KB = "
        + json.dumps(offline_kb_obj, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
        "})(typeof window !== 'undefined' ? window : globalThis);\n"
    )
    (ROOT / "assets/qm-offline-kb.js").write_text(offline_kb_js, encoding="utf-8")

    # 5. Write neural/data.js (window.QM_NEURAL_DATA)
    neural_dir = ROOT / "neural"
    neural_dir.mkdir(parents=True, exist_ok=True)

    neural_chapters = [
        {
            "id": c["milestone"],
            "kind": "chapter",
            "n": c["n"],
            "num": c["num"],
            "slug": c["slug"],
            "glyph": c["glyph"],
            "short": c["short"],
            "title": c["title"],
            "kicker": c["kicker"],
            "pages": c["pages"],
            "lectures": c["lectures"],
            "color": c["color"],
            "summary": c["summary"],
            "tags": c["tags"],
            "sim": c["sim"],
            "book": c["book"],
            "modules": c["modules"],
        }
        for c in chapters
    ]

    neural_modules = []
    for em in enriched_modules:
        sec_items = []
        for sid in em["sections"][:5]:
            sc = sec_index.get(sid)
            if not sc:
                continue
            sec_items.append({
                "id": sc["id"],
                "secno": sc["secno"],
                "title": sc["title"],
                "pages": sc["pages"],
                "href": sc["href"],
                "summary": sc["summary"],
                "text": sc["text"][:760],
                "formulas": sc["formulas"][:3],
            })
        neural_modules.append({
            "id": em["id"],
            "milestone": em["milestone"],
            "kind": "module",
            "slug": em["slug"],
            "chapter": em["chapter"],
            "chapter_id": em["chapter_id"],
            "title": em["title"],
            "src": em["src"],
            "theme": em["theme"],
            "color": em["color"],
            "tags": em["tags"],
            "summary": em["summary"],
            "sim": em["sim"],
            "book": em["book"],
            "book_anchor": em["book_anchor"],
            "formulas": em["formulas"][:4],
            "sections": sec_items,
        })

    neural_concepts = []
    for spec in CURATED_CONCEPTS:
        ch = chapters_by_slug[spec["chapter"]]
        mod = modules_by_id[spec["module"]]
        sc = sec_index.get(spec["sec"])
        if not sc:
            raise KeyError(f"Curated concept {spec['id']} references missing section {spec['sec']}")
        neural_concepts.append({
            "id": spec["id"],
            "kind": "concept",
            "chapter": spec["chapter"],
            "chapter_id": ch["milestone"],
            "module": spec["module"],
            "color": ch["color"],
            "sec": spec["sec"],
            "secno": sc["secno"],
            "title": spec["title"],
            "summary": sc["summary"],
            "text": sc["text"][:800],
            "formulas": sc["formulas"][:3],
            "highlights": sc["highlights"][:2],
            "book": sc["href"],
            "sim": mod["sim"],
            "tags": spec["tags"],
        })

    edges: list[dict[str, Any]] = []
    # Chapter -> Module membership edges (27)
    for em in enriched_modules:
        edges.append({
            "id": f"B-{em['chapter_id']}-{em['id']}",
            "source": em["chapter_id"],
            "target": em["id"],
            "from": em["chapter_id"],
            "to": em["id"],
            "kind": "belongs",
            "cross": False,
            "label": f"{chapters_by_id[em['chapter_id']]['short']} · 隶属实验",
        })
    # Module -> Concept manuscript edges (28)
    for cp in neural_concepts:
        edges.append({
            "id": f"K-{cp['module']}-{cp['id']}",
            "source": cp["module"],
            "target": cp["id"],
            "from": cp["module"],
            "to": cp["id"],
            "kind": "concept",
            "cross": False,
            "label": f"§{cp['secno']} 核心概念",
        })
    # Cross-chapter / cross-module conceptual links from data/links.json (47)
    for idx, lk in enumerate(links, start=1):
        src_id = lk["from"]
        dst_id = lk["to"]
        if src_id not in modules_by_id or dst_id not in modules_by_id:
            raise ValueError(f"Invalid link endpoint: {lk}")
        if src_id == dst_id:
            raise ValueError(f"Self-loop link: {lk}")
        is_cross = modules_by_id[src_id]["chapter"] != modules_by_id[dst_id]["chapter"]
        edges.append({
            "id": f"L{idx}",
            "source": src_id,
            "target": dst_id,
            "from": src_id,
            "to": dst_id,
            "kind": "link",
            "cross": is_cross,
            "label": lk["label"],
        })

    neural_data_obj = {
        "built_at": built_at,
        "chapters": neural_chapters,
        "modules": neural_modules,
        "concepts": neural_concepts,
        "edges": edges,
    }
    neural_data_js = (
        "/* Auto-generated by tools/build_kb_and_neural.py — DO NOT EDIT MANUALLY. */\n"
        "(function (root) {\n"
        "  'use strict';\n"
        "  root.QM_NEURAL_DATA = "
        + json.dumps(neural_data_obj, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
        "})(typeof window !== 'undefined' ? window : globalThis);\n"
    )
    (neural_dir / "data.js").write_text(neural_data_js, encoding="utf-8")

    # 6. Write sitemap.xml & robots.txt
    urls: list[tuple[str, str, str]] = [
        ("index.html", "1.0", "weekly"),
        ("neural/index.html", "0.9", "weekly"),
        ("manuscript/index.html", "0.85", "monthly"),
        ("lectures/index.html", "0.8", "monthly"),
        ("lectures/book.html", "0.8", "monthly"),
        ("theory.html", "0.8", "monthly"),
    ]
    for c in chapters:
        urls.append((c["sim"], "0.9", "monthly"))
        urls.append((c["book"], "0.85", "monthly"))
    for em in enriched_modules:
        urls.append((em["sim"], "0.85", "monthly"))

    # Deduplicate preserving order
    seen_u: set[str] = set()
    xml_lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for rel, prio, freq in urls:
        if rel in seen_u:
            continue
        seen_u.add(rel)
        loc = f"{SITE_URL}/" if rel == "index.html" else f"{SITE_URL}/{rel}"
        xml_lines.append("  <url>")
        xml_lines.append(f"    <loc>{loc}</loc>")
        xml_lines.append(f"    <lastmod>{built_at}</lastmod>")
        xml_lines.append(f"    <changefreq>{freq}</changefreq>")
        xml_lines.append(f"    <priority>{prio}</priority>")
        xml_lines.append("  </url>")
    xml_lines.append("</urlset>")
    (ROOT / "sitemap.xml").write_text("\n".join(xml_lines) + "\n", encoding="utf-8")

    robots_txt = (
        "User-agent: *\n"
        "Allow: /\n"
        "\n"
        f"Sitemap: {SITE_URL}/sitemap.xml\n"
    )
    (ROOT / "robots.txt").write_text(robots_txt, encoding="utf-8")

    return {
        "chapters": len(chapters),
        "modules": len(enriched_modules),
        "concepts": len(neural_concepts),
        "edges_total": len(edges),
        "edges_links": len(links),
        "chunks": len(all_chunks),
        "sitemap_urls": len(seen_u),
        "kb_js_bytes": len(offline_kb_js.encode("utf-8")),
        "neural_js_bytes": len(neural_data_js.encode("utf-8")),
    }


if __name__ == "__main__":
    summary = build_all()
    print(
        f"[build_kb_and_neural] OK: {summary['chapters']} chapters, "
        f"{summary['modules']} modules, {summary['concepts']} concepts, "
        f"{summary['edges_total']} edges ({summary['edges_links']} links), "
        f"{summary['chunks']} KB chunks, {summary['sitemap_urls']} sitemap URLs | "
        f"qm-offline-kb.js={summary['kb_js_bytes']/1024:.1f}KB, "
        f"neural/data.js={summary['neural_js_bytes']/1024:.1f}KB"
    )
