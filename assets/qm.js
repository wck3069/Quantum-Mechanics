(function () {
  "use strict";

  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(id) { return doc.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- 原子图 ---------- */
  function initAtomMap() {
    var canvas = $("orbitCanvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var chapters = window.QM_CHAPTERS || [];
    var fallback = ["γ", "ψ", "E₁", "[Â,B̂]", "Yₗᵐ", "|k⟩", "ΔE", "↑↓"];
    var nodes = [];
    var w = 0, h = 0, dpr = 1;
    var hover = null;
    var t0 = performance.now();
    var paused = reduceMotion;

    function resize() {
      var box = canvas.parentElement.getBoundingClientRect();
      w = Math.max(320, box.width);
      h = Math.max(380, box.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout();
    }

    function layout() {
      var cx = w * (w > 900 ? 0.52 : 0.5);
      var cy = h * (w > 900 ? 0.52 : 0.5);
      var maxR = w > 900 ? Math.min(w * 0.29, h * 0.34) : Math.min(w * 0.36, h * 0.36);
      nodes = chapters.map(function (c, i) {
        var ring = i < 4 ? 0 : 1;
        var k = i % 4;
        var angle = -Math.PI / 2 + k * (Math.PI / 2) + (ring ? Math.PI / 4 : 0);
        var rad = maxR * (ring ? 0.98 : 0.62);
        return {
          c: c, i: i, x: cx + Math.cos(angle) * rad, y: cy + Math.sin(angle) * rad * 0.78,
          cx: cx, cy: cy, glyph: c.glyph || fallback[i] || "•"
        };
      });
    }

    function drawNucleus(cx, cy, time) {
      var pts = [[0,0],[-13,-7],[13,-7],[-16,8],[0,13],[16,8],[0,-15]];
      var colors = ["#ff9d6b", "#7ff0cf", "#ff9d6b", "#7ff0cf", "#ff9d6b", "#7ff0cf", "#ffd27a"];
      pts.forEach(function (p, i) {
        var jx = Math.sin(time * 1.7 + i * 2.1) * 1.2;
        var jy = Math.cos(time * 1.4 + i * 1.7) * 1.2;
        var x = cx + p[0] * 1.35 + jx, y = cy + p[1] * 1.35 + jy;
        var g = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, 11);
        g.addColorStop(0, "#fff6e8");
        g.addColorStop(0.35, colors[i]);
        g.addColorStop(1, hexA(colors[i], 0.05));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
      });
      ctx.font = "600 8px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(255,246,232,.75)";
      ctx.fillText("p", cx - 26, cy - 12);
      ctx.fillText("n", cx + 20, cy + 18);
      var qx = cx + 26, qy = cy - 26;
      var qc = ["#ff8a8a", "#7fe3a0", "#7fb8ff"];
      for (var q = 0; q < 3; q++) {
        var a = time * 0.8 + q * Math.PI * 2 / 3;
        var x = qx + Math.cos(a) * 8, y = qy + Math.sin(a) * 8;
        ctx.beginPath(); ctx.arc(qx, qy, 11, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = qc[q]; ctx.fill();
      }
      ctx.font = "500 8px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(255,255,255,.55)";
      ctx.fillText("u u d", qx - 12, qy + 24);
    }

    function drawCloud(cx, cy, maxR, time) {
      var g1 = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.55);
      g1.addColorStop(0, "rgba(255,210,122,.16)");
      g1.addColorStop(0.5, "rgba(255,180,94,.07)");
      g1.addColorStop(1, "rgba(255,180,94,0)");
      ctx.fillStyle = g1;
      ctx.beginPath(); ctx.arc(cx, cy, maxR * 0.55, 0, Math.PI * 2); ctx.fill();

      for (var lobe = -1; lobe <= 1; lobe += 2) {
        var lx = cx + lobe * maxR * 0.30;
        var g2 = ctx.createRadialGradient(lx, cy, 2, lx, cy, maxR * 0.34);
        g2.addColorStop(0, "rgba(127,224,255,.20)");
        g2.addColorStop(0.55, "rgba(127,224,255,.06)");
        g2.addColorStop(1, "rgba(127,224,255,0)");
        ctx.save();
        ctx.translate(lx, cy);
        ctx.rotate(lobe * 0.16 + Math.sin(time * 0.25) * 0.04);
        ctx.fillStyle = g2;
        ctx.beginPath(); ctx.ellipse(0, 0, maxR * 0.30, maxR * 0.22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    function draw(now) {
      var time = paused ? 0 : (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      if (!nodes.length) return;
      var cx = nodes[0].cx, cy = nodes[0].cy;
      var maxR = Math.min(w * 0.40, h * 0.40);

      drawCloud(cx, cy, maxR, time);

      for (var o = 0; o < 3; o++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(o * Math.PI / 3 + (paused ? 0 : time * 0.05));
        ctx.beginPath();
        ctx.ellipse(0, 0, maxR * 0.88, maxR * 0.42, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(146,182,255," + (0.13 + o * 0.02) + ")";
        ctx.lineWidth = 1;
        ctx.stroke();
        var ea = time * (0.55 + o * 0.15) + o * 2.1;
        var ex = Math.cos(ea) * maxR * 0.88, ey = Math.sin(ea) * maxR * 0.42;
        var eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 14);
        eg.addColorStop(0, "rgba(255,255,255,.95)");
        eg.addColorStop(0.35, "rgba(127,224,255,.75)");
        eg.addColorStop(1, "rgba(127,224,255,0)");
        ctx.fillStyle = eg;
        ctx.beginPath(); ctx.arc(ex, ey, 14, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "#eaffff"; ctx.fill();
        ctx.restore();
      }

      drawNucleus(cx, cy, time);

      nodes.forEach(function (n) {
        var col = n.c.color || "#7fe0ff";
        var active = hover === n;
        var rad = active ? 19 : 15;

        ctx.save();
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(n.x, n.y);
        ctx.strokeStyle = hexA(col, active ? 0.55 : 0.15);
        ctx.lineWidth = active ? 1.3 : 0.8;
        ctx.stroke();
        ctx.restore();

        var halo = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, rad * 2.3);
        halo.addColorStop(0, hexA(col, 0.42));
        halo.addColorStop(1, hexA(col, 0));
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(n.x, n.y, rad * 2.3, 0, Math.PI * 2); ctx.fill();

        ctx.beginPath();
        ctx.arc(n.x, n.y, rad, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(8,13,28,.92)";
        ctx.fill();
        ctx.strokeStyle = hexA(col, active ? 0.95 : 0.7);
        ctx.lineWidth = active ? 2 : 1.2;
        ctx.stroke();

        ctx.font = "600 " + (n.glyph.length > 3 ? 9 : 13) + "px 'Noto Sans CJK SC','PingFang SC',sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = col;
        ctx.fillText(n.glyph, n.x, n.y + 4.5);

        ctx.font = "600 10px 'JetBrains Mono', ui-monospace, monospace";
        ctx.fillStyle = hexA(col, active ? 0.98 : 0.72);
        ctx.textAlign = "left";
        ctx.fillText(n.c.num, n.x + rad + 5, n.y + 2);

        if (active || w > 1100) {
          ctx.font = "500 12px 'Plus Jakarta Sans','PingFang SC',sans-serif";
          ctx.fillStyle = active ? "#f4f7ff" : "rgba(232,238,255,0.55)";
          ctx.fillText(n.c.short, n.x + rad + 27, n.y + 2);
        }
      });

      if (!paused) requestAnimationFrame(draw);
    }

    function hexA(hex, a) {
      var n = parseInt(hex.slice(1), 16);
      return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
    }

    function findNode(mx, my) {
      var best = null, bd = 30 * 30;
      nodes.forEach(function (n) {
        var d = (n.x - mx) * (n.x - mx) + (n.y - my) * (n.y - my);
        if (d < bd) { bd = d; best = n; }
      });
      return best;
    }

    canvas.addEventListener("pointermove", function (ev) {
      var b = canvas.getBoundingClientRect();
      hover = findNode(ev.clientX - b.left, ev.clientY - b.top);
      canvas.style.cursor = hover ? "pointer" : "default";
      if (paused) draw(performance.now());
    });
    canvas.addEventListener("pointerleave", function () {
      hover = null;
      if (paused) draw(performance.now());
    });
    canvas.addEventListener("click", function (ev) {
      var b = canvas.getBoundingClientRect();
      var n = findNode(ev.clientX - b.left, ev.clientY - b.top);
      if (n && n.c.href) window.location.href = n.c.href;
    });

    var rt = null;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(resize, 120);
    });
    resize();
    draw(performance.now());
  }

  /* ---------- 星表 ---------- */
  function initCatalog() {
    var list = $("catalogList");
    if (!list) return;
    var chapters = window.QM_CHAPTERS || [];
    var detail = $("detailView");
    var empty = $("catalogEmpty");
    var count = $("catalogCount");
    var query = "";

    function render() {
      var shown = chapters.filter(function (c) {
        if (!query) return true;
        var hay = (c.title + " " + c.short + " " + (c.tags || []).join(" ") + " " + (c.summary || "")).toLowerCase();
        return hay.indexOf(query.toLowerCase()) !== -1;
      });
      list.innerHTML = shown.map(function (c) {
        return '<button type="button" class="cat-item" data-num="' + esc(c.num) + '" style="--cacc:' + esc(c.color) + '">' +
          '<span class="n">' + esc(c.num) + '</span>' +
          '<span class="t">' + esc(c.title) + '<small>' + esc(c.short) + '</small></span>' +
          '<span class="c">' + c.lectures + ' 讲</span></button>';
      }).join("");
      if (empty) empty.style.display = shown.length ? "none" : "block";
      if (count) count.textContent = shown.length + " / " + chapters.length;

      Array.prototype.forEach.call(list.querySelectorAll(".cat-item"), function (btn) {
        btn.addEventListener("click", function () {
          var c = chapters.filter(function (x) { return x.num === btn.getAttribute("data-num"); })[0];
          if (!c) return;
          Array.prototype.forEach.call(list.querySelectorAll(".cat-item"), function (b) { b.classList.remove("sel"); });
          btn.classList.add("sel");
          showDetail(c);
        });
      });
    }

    function showDetail(c) {
      if (!detail) return;
      detail.classList.add("show");
      detail.style.setProperty("--cacc", c.color);
      var mods = (c.modules || []).slice(0, 4).map(function (m) {
        return '<a href="' + esc(m.href) + '">' + esc(m.title) + '</a>';
      }).join("");
      detail.innerHTML = '<h3>' + esc(c.num) + " · " + esc(c.title) + '</h3>' +
        '<p>' + esc(c.summary) + '</p>' +
        '<div class="actions"><a class="pri" href="' + esc(c.href) + '">进入本章</a>' + mods + '</div>';
    }

    var search = $("catSearch");
    if (search) {
      search.addEventListener("input", function () {
        query = search.value.trim();
        if (!query) { detail && detail.classList.remove("show"); }
        render();
      });
      search.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          var first = list.querySelector(".cat-item");
          if (first) first.click();
        }
      });
    }
    render();
  }

  /* ---------- 入场显现 ---------- */
  function initReveal() {
    var items = doc.querySelectorAll(".qm-reveal");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || reduceMotion) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  /* ---------- 返回顶部 / 当前章节高亮 ---------- */
  function initNav() {
    var path = window.location.pathname;
    Array.prototype.forEach.call(doc.querySelectorAll(".chapter-nav a"), function (a) {
      var href = a.getAttribute("href") || "";
      if (href && path.indexOf(href.replace(/^\.\.\//, "").split("/")[0]) !== -1) {
        a.classList.add("active");
      }
    });
  }

  function boot() {
    initAtomMap();
    initCatalog();
    initReveal();
    initNav();
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
