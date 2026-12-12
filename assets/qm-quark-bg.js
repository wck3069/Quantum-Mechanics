/* qm-quark-bg.js — High-Energy Quark-Gluon & Bubble-Chamber Vacuum Canvas
   Tailored for the Quantum Manuscript Hub (body.ms-hub) and 8 Chapter Textbook pages (body.ms-reader).
   Combines peripheral confined baryon triplets (u-u-d / u-d-d with helical gluon coils),
   Lorentz magnetic bubble-chamber spirals, and calm wave-packet contours so mathematical prose stays crisp.
   100% offline; honors prefers-reduced-motion. */
(function () {
  "use strict";
  var canvas = document.getElementById("qmQuarkBg");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var isHub = document.body.classList.contains("ms-hub");
  var intensity = isHub ? 0.54 : 0.28;

  var W = 0, H = 0, DPR = 1;
  var TAU = Math.PI * 2;
  var t0 = performance.now();
  var scrollY = 0;
  var rafId = 0;

  var GLYPHS = ["γ", "e⁻", "q", "g", "u", "d", "ν", "ψ", "ℏ", "W±"];
  var PALETTE = ["#6fe3ff", "#b79bff", "#ffd27a", "#6ff3cb", "#ff9fc4", "#9fd8ff"];
  var QUARK_COLORS = ["#ff7585", "#68eb9c", "#6eb5ff"]; /* R, G, B QCD color charge */
  var particles = [], triplets = [], spirals = [], ripples = [];

  function rand(a, b) { return a + Math.random() * (b - a); }
  function hexA(hex, a) {
    var alpha = Number.isFinite(a) ? Math.max(0, Math.min(1, a)) : 0;
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha.toFixed(3) + ")";
  }

  function makeSpiral(init) {
    var x = isHub
      ? rand(W * 0.08, W * 0.92)
      : (Math.random() < 0.5 ? rand(W * 0.03, W * 0.16) : rand(W * 0.86, W * 0.97));
    return {
      x: x,
      y: rand(H * 0.10, H * 0.90),
      ang: rand(0, TAU),
      r0: rand(22, 50),
      turns: rand(1.5, 2.5),
      life: init ? rand(0.15, 0.85) : 0,
      sp: rand(0.0016, 0.0030)
    };
  }

  function seed() {
    if (W < 2 || H < 2) return;
    particles = [];
    var n = Math.max(26, Math.min(64, Math.round((W * H) / 34000)));
    for (var i = 0; i < n; i++) {
      particles.push({
        x: rand(0, W),
        y: rand(0, H),
        r: rand(0.7, 1.8),
        vx: rand(-0.05, 0.05),
        vy: rand(-0.04, 0.04),
        a: rand(0.09, 0.32) * intensity,
        c: PALETTE[i % PALETTE.length],
        g: Math.random() < 0.20 ? GLYPHS[Math.floor(rand(0, GLYPHS.length))] : "",
        ph: rand(0, TAU)
      });
    }

    triplets = [
      { rx: 0.90, ry: 0.19, rad: 34, omega: 0.22, ph: 0.4, labels: ["u", "u", "d"] },
      { rx: 0.07, ry: 0.78, rad: 27, omega: -0.18, ph: 2.1, labels: ["u", "d", "d"] },
      { rx: 0.93, ry: 0.73, rad: 24, omega: 0.15, ph: 4.0, labels: ["u", "u", "d"] }
    ];

    spirals = [];
    var nSp = isHub ? 5 : 3;
    for (var j = 0; j < nSp; j++) spirals.push(makeSpiral(true));

    ripples = [];
    for (var k = 0; k < 3; k++) {
      ripples.push({
        x: rand(W * 0.12, W * 0.88),
        y: rand(H * 0.12, H * 0.88),
        r: rand(10, 140),
        maxR: rand(190, 310),
        sp: rand(0.11, 0.25)
      });
    }
  }

  function drawHelicalGluon(p1, p2, cx, cy, time, idx) {
    var segs = 24;
    var mx = (p1.x + p2.x) * 0.5;
    var my = (p1.y + p2.y) * 0.5;
    var qx = mx + (cx - mx) * 0.26;
    var qy = my + (cy - my) * 0.26;
    var dx = p2.x - p1.x;
    var dy = p2.y - p1.y;
    var len = Math.max(1, Math.hypot(dx, dy));
    var nx = -dy / len;
    var ny = dx / len;

    ctx.beginPath();
    for (var s = 0; s <= segs; s++) {
      var u = s / segs;
      var bx = (1 - u) * (1 - u) * p1.x + 2 * (1 - u) * u * qx + u * u * p2.x;
      var by = (1 - u) * (1 - u) * p1.y + 2 * (1 - u) * u * qy + u * u * p2.y;
      var coil = Math.sin(u * 20 - time * 2.1 + idx * 2) * 2.4 * Math.sin(u * Math.PI);
      var x = bx + nx * coil;
      var y = by + ny * coil;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = hexA("#6ff3cb", 0.16 * intensity);
    ctx.lineWidth = 1.0;
    ctx.stroke();
  }

  function drawQuarkTriplet(tr, time) {
    var cx = tr.rx * W;
    var cy = tr.ry * H - (scrollY * 0.08) % Math.max(1, H * 0.35);
    if (!Number.isFinite(cx) || !Number.isFinite(cy)) return;
    var R = tr.rad;
    var pts = [];

    /* Detector confinement ring + subtle tick marks */
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.44, 0, TAU);
    ctx.strokeStyle = hexA("#8eb8ff", 0.09 * intensity);
    ctx.setLineDash([3, 5]);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    for (var i = 0; i < 3; i++) {
      var a = tr.ph + time * tr.omega + (i * TAU) / 3;
      pts.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R });
    }

    for (var e = 0; e < 3; e++) {
      drawHelicalGluon(pts[e], pts[(e + 1) % 3], cx, cy, time, e);
    }

    for (var q = 0; q < 3; q++) {
      var p = pts[q];
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
      var col = QUARK_COLORS[q];
      var g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, 12);
      g.addColorStop(0, hexA(col, 0.48 * intensity));
      g.addColorStop(0.5, hexA(col, 0.14 * intensity));
      g.addColorStop(1, hexA(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 12, 0, TAU);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.7, 0, TAU);
      ctx.fillStyle = hexA(col, 0.76 * intensity);
      ctx.fill();

      ctx.font = "600 8.5px 'JetBrains Mono', monospace";
      ctx.fillStyle = hexA(col, 0.52 * intensity);
      ctx.fillText(tr.labels[q], p.x + 5, p.y - 4);
    }
  }

  function drawBubbleSpirals() {
    for (var j = 0; j < spirals.length; j++) {
      var sp = spirals[j];
      if (!reduce) {
        sp.life += sp.sp;
        if (sp.life >= 1) { spirals[j] = makeSpiral(false); continue; }
      }
      if (!Number.isFinite(sp.x) || !Number.isFinite(sp.y)) continue;
      var fade = Math.sin(sp.life * Math.PI) * intensity;
      var prog = Math.min(1, sp.life * 1.45);
      var steps = 34;

      for (var chg = -1; chg <= 1; chg += 2) {
        var col = chg < 0 ? "#6fe3ff" : "#b79bff";
        var perp = sp.ang + chg * (Math.PI * 0.5);
        var cx = sp.x + Math.cos(perp) * sp.r0 * 0.5;
        var cy = sp.y + Math.sin(perp) * sp.r0 * 0.5;
        ctx.beginPath();
        var maxS = Math.max(4, Math.floor(steps * prog));
        for (var s = 0; s <= maxS; s++) {
          var u = s / steps;
          var r = sp.r0 * 0.5 * (1 - 0.80 * u);
          var th = perp + Math.PI + chg * u * sp.turns * TAU;
          var x = cx + Math.cos(th) * r;
          var y = cy + Math.sin(th) * r;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hexA(col, 0.17 * fade);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  var timerId = 0;
  function scheduleNext() {
    if (reduce || rafId || timerId) return;
    timerId = setTimeout(function () {
      timerId = 0;
      if (document.hidden) {
        scheduleNext();
        return;
      }
      rafId = requestAnimationFrame(draw);
    }, 140);
  }

  function draw(now) {
    rafId = 0;
    if (W < 2 || H < 2) {
      scheduleNext();
      return;
    }
    var time = reduce ? 0 : (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);

    for (var k = 0; k < ripples.length; k++) {
      var rg = ripples[k];
      if (!reduce) rg.r += rg.sp * 1.8;
      if (rg.r > rg.maxR) {
        rg.r = 0;
        rg.x = rand(W * 0.12, W * 0.88);
        rg.y = rand(H * 0.12, H * 0.88);
      }
      var alpha = 0.048 * (1 - rg.r / Math.max(1, rg.maxR)) * intensity;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, TAU);
      ctx.strokeStyle = "rgba(111, 227, 255, " + alpha.toFixed(3) + ")";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    if (W >= 820) {
      for (var t = 0; t < triplets.length; t++) drawQuarkTriplet(triplets[t], time);
    }

    drawBubbleSpirals();

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      if (!reduce) {
        p.x += p.vx * 1.8;
        p.y += p.vy * 1.8;
        if (p.x < -12) p.x = W + 12;
        if (p.x > W + 12) p.x = -12;
        if (p.y < -12) p.y = H + 12;
        if (p.y > H + 12) p.y = -12;
      }
      var tw = reduce ? 1 : 0.72 + 0.28 * Math.sin(time * 0.85 + p.ph);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, TAU);
      ctx.fillStyle = hexA(p.c, p.a * tw);
      ctx.fill();
      if (p.g) {
        ctx.font = "500 9px 'JetBrains Mono', monospace";
        ctx.fillStyle = hexA(p.c, p.a * 0.85);
        ctx.fillText(p.g, p.x + 5, p.y - 3);
      }
    }

    scheduleNext();
  }

  function resize() {
    var nw = Math.max(0, window.innerWidth || document.documentElement.clientWidth || 0);
    var nh = Math.max(0, window.innerHeight || document.documentElement.clientHeight || 0);
    if (nw < 2 || nh < 2) {
      W = nw;
      H = nh;
      return;
    }
    W = nw;
    H = nh;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    seed();
    if (reduce) draw(performance.now());
  }

  window.addEventListener("scroll", function () {
    scrollY = window.scrollY || window.pageYOffset || 0;
  }, { passive: true });

  var rt = null;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(resize, 150);
  });
  resize();
  if (!reduce && !rafId) rafId = requestAnimationFrame(draw);

  /* ---------- 书稿页共享全站平滑导航过渡、章节上下文记忆与全局快捷速跳 (/) ---------- */
  (function initGlobalNavigation() {
    if (window.__QM_NAV_BOOTED) return;
    if (!document.createElement || !document.body || !document.body.appendChild) return;
    window.__QM_NAV_BOOTED = true;

    var docEl = document.documentElement;
    function setSession(k, v) {
      try { if (window.sessionStorage) window.sessionStorage.setItem(k, v); } catch (_e) {}
    }

    var pathStr = (window.location && window.location.pathname) || "";
    var curCh = pathStr.match(/chapters\/(\d{2})-/);
    if (curCh && curCh[1]) setSession("qm_last_chapter", curCh[1]);

    var prog = document.createElement("div");
    prog.className = "qm-nav-progress";
    prog.setAttribute("aria-hidden", "true");
    document.body.appendChild(prog);

    function clearLeaving() {
      if (docEl && docEl.classList) docEl.classList.remove("qm-leaving");
    }
    window.addEventListener("pageshow", clearLeaving);

    window.__qmNavigate = function (href) {
      if (!href) return;
      if (docEl && docEl.classList) docEl.classList.add("qm-leaving");
      window.location.href = href;
    };

    document.addEventListener("click", function (ev) {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
      if (!a) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download")) return;
      var raw = a.getAttribute("href") || "";
      if (!raw || raw.charAt(0) === "#" || /^(mailto:|tel:|javascript:|https?:\/\/)/i.test(raw)) return;
      var m = raw.match(/chapters\/(\d{2})-/);
      if (m && m[1]) setSession("qm_last_chapter", m[1]);
      if (docEl && docEl.classList) docEl.classList.add("qm-leaving");
    });

    function resolveRootPrefix() {
      if (!document.querySelectorAll) return "";
      var scripts = document.querySelectorAll("script[src]");
      for (var i = 0; i < scripts.length; i++) {
        var s = scripts[i].getAttribute("src") || "";
        var idx = s.indexOf("assets/qm-");
        if (idx !== -1) return s.slice(0, idx);
      }
      return "";
    }

    var ITEMS = [
      { k: "PORTAL", t: "三维跨尺度量子场首页", m: "粒子图主舞台", p: "index.html", kw: "home 首页 粒子图 电子云 夸克" },
      { k: "BOOK",   t: "量子力学统一书稿门户", m: "8 章 68 节教材", p: "manuscript/index.html", kw: "书稿 教材 讲义 book" },
      { k: "CH 01",  t: "第 1 章 · 量子力学的诞生（书稿）", m: "黑体 / 光电 / 康普顿", p: "chapters/01-birth/manuscripts/book.html", kw: "01 普朗克 玻尔 德布罗意 书稿" },
      { k: "CH 02",  t: "第 2 章 · 波函数与薛定谔方程（书稿）", m: "双缝 / 态叠加", p: "chapters/02-wavefunction/manuscripts/book.html", kw: "02 波函数 玻恩 薛定谔 书稿" },
      { k: "CH 03",  t: "第 3 章 · 一维定态问题（书稿）", m: "势阱 / 隧穿 / 谐振子", p: "chapters/03-1d/manuscripts/book.html", kw: "03 方势阱 势垒贯穿 谐振子 书稿" },
      { k: "CH 04",  t: "第 4 章 · 力学量与算符（书稿）", m: "厄米算符 / 不确定度", p: "chapters/04-operators/manuscripts/book.html", kw: "04 算符 对易 本征值 书稿" },
      { k: "CH 05",  t: "第 5 章 · 三维定态与中心力场（书稿）", m: "球谐函数 / 氢原子", p: "chapters/05-central/manuscripts/book.html", kw: "05 中心力场 氢原子 球谐 书稿" },
      { k: "CH 06",  t: "第 6 章 · 表象理论（书稿）", m: "狄拉克符号 / 矩阵", p: "chapters/06-representation/manuscripts/book.html", kw: "06 表象 狄拉克 基矢 书稿" },
      { k: "CH 07",  t: "第 7 章 · 定态近似方法（书稿）", m: "非简并与简并微扰", p: "chapters/07-perturbation/manuscripts/book.html", kw: "07 微扰 简并 能级分裂 书稿" },
      { k: "CH 08",  t: "第 8 章 · 电子自旋与角动量耦合（书稿）", m: "泡利矩阵 / CG 系数", p: "chapters/08-spin/manuscripts/book.html", kw: "08 自旋 斯特恩 泡利 书稿" },
      { k: "LAB 3D", t: "氢原子三维电子云实验台", m: "轨道叠加与节面", p: "orbitals.html", kw: "lab 电子云 3d 轨道 nlm" },
      { k: "LAB",    t: "高斯波包自由扩散实验", m: "Δx·Δp 不确定度演化", p: "modules/wavepacket/index.html", kw: "lab 波包 扩散 动量" },
      { k: "LAB",    t: "方势垒贯穿与共振透射", m: "隧道效应指数抑制", p: "modules/tunneling/index.html", kw: "lab 隧穿 势垒 透射 共振" },
      { k: "LAB",    t: "线性谐振子与相干态振荡", m: "厄米多项式本征态", p: "modules/harmonic/index.html", kw: "lab 谐振子 相干态" },
      { k: "LAB",    t: "斯特恩–盖拉赫自旋序列测量", m: "量子态制备与坍缩", p: "modules/spin/index.html", kw: "lab 自旋 测量 坍缩" },
      { k: "REF",    t: "考前核心公式与术语速查表", m: "对易关系 / 径向函数", p: "theory.html", kw: "公式 速查 术语" }
    ];

    var dlg = null, inp = null, listBox = null, activeIdx = 0, filtered = [];

    function ensureDialog() {
      if (dlg) return dlg;
      dlg = document.createElement("dialog");
      dlg.id = "qmQuickJump";
      dlg.className = "qm-qjump";
      dlg.setAttribute("aria-label", "全站章节与交互实验速跳");
      dlg.innerHTML =
        '<div class="qm-qj-head">' +
          '<input id="qmQjInput" type="search" autocomplete="off" placeholder="搜索全站书稿章节或物理实验（如：双缝、隧穿、球谐、自旋）…" aria-label="搜索全站章节与交互实验">' +
          '<button type="button" class="qm-qj-close" id="qmQjClose">Esc</button>' +
        '</div>' +
        '<div class="qm-qj-list" id="qmQjList" role="listbox"></div>' +
        '<div class="qm-qj-foot"><span>↑↓ 选择 · Enter 直达</span><span>按 / 或 ⌘K 随时唤出</span></div>';
      document.body.appendChild(dlg);

      inp = document.getElementById("qmQjInput");
      listBox = document.getElementById("qmQjList");
      var closeBtn = document.getElementById("qmQjClose");
      if (closeBtn) closeBtn.addEventListener("click", function () { dlg.close(); });
      dlg.addEventListener("click", function (ev) {
        if (ev.target === dlg) dlg.close();
      });
      inp.addEventListener("input", function () {
        activeIdx = 0;
        renderList();
      });
      inp.addEventListener("keydown", function (ev) {
        if (ev.key === "ArrowDown") {
          ev.preventDefault();
          if (filtered.length) { activeIdx = (activeIdx + 1) % filtered.length; syncActive(); }
        } else if (ev.key === "ArrowUp") {
          ev.preventDefault();
          if (filtered.length) { activeIdx = (activeIdx - 1 + filtered.length) % filtered.length; syncActive(); }
        } else if (ev.key === "Enter") {
          if (filtered[activeIdx]) {
            ev.preventDefault();
            var targetHref = resolveRootPrefix() + filtered[activeIdx].p;
            dlg.close();
            window.__qmNavigate(targetHref);
          }
        }
      });
      return dlg;
    }

    function syncActive() {
      if (!listBox) return;
      var rows = listBox.querySelectorAll(".qm-qj-item");
      Array.prototype.forEach.call(rows, function (r, i) {
        var on = i === activeIdx;
        r.classList.toggle("is-active", on);
        if (on && r.scrollIntoView) {
          try { r.scrollIntoView({ block: "nearest" }); } catch (_e) {}
        }
      });
    }

    function renderList() {
      if (!listBox) return;
      var q = (inp && inp.value ? inp.value.trim().toLowerCase() : "");
      var prefix = resolveRootPrefix();
      filtered = ITEMS.filter(function (it) {
        if (!q) return true;
        return (it.k + " " + it.t + " " + it.m + " " + it.kw).toLowerCase().indexOf(q) !== -1;
      });
      if (!filtered.length) {
        listBox.innerHTML = '<div class="qm-qj-empty">未找到匹配的章节或物理实验</div>';
        return;
      }
      listBox.innerHTML = filtered.map(function (it, idx) {
        return '<a class="qm-qj-item' + (idx === activeIdx ? ' is-active' : '') + '" role="option" href="' + prefix + it.p + '">' +
          '<span class="qk">' + it.k + '</span>' +
          '<span class="qt">' + it.t + '</span>' +
          '<span class="qm">' + it.m + '</span></a>';
      }).join("");
    }

    function openQuickJump() {
      var d = ensureDialog();
      if (!d || typeof d.showModal !== "function") return;
      if (!d.open) {
        activeIdx = 0;
        if (inp) inp.value = "";
        renderList();
        d.showModal();
      }
      if (inp) inp.focus();
    }
    window.__qmOpenQuickJump = openQuickJump;

    window.addEventListener("keydown", function (ev) {
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
      var editable = tag === "input" || tag === "textarea" || tag === "select" || (ev.target && ev.target.isContentEditable);
      if ((ev.metaKey || ev.ctrlKey) && (ev.key === "k" || ev.key === "K")) {
        ev.preventDefault();
        openQuickJump();
        return;
      }
      if (!editable && !ev.metaKey && !ev.ctrlKey && !ev.altKey && ev.key === "/") {
        ev.preventDefault();
        openQuickJump();
      }
    });
  })();
})();
