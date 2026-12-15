/* qm-bg.js — High-Energy Particle Collider & Bubble-Chamber Parallax Canvas
   Renders 3 spatial depth planes:
   1. Far plane: de Broglie wave-packet phase interference contours & Cherenkov rings
   2. Mid plane: Lorentz magnetic bubble-chamber spiral pair-creation tracks (e+ / e-)
   3. Near plane: Multi-jet quark-gluon collision vertices & drifting elementary quanta
   Automatically lowers field intensity on long-form reading pages; honors prefers-reduced-motion. */
(function () {
  "use strict";
  var canvas = document.getElementById("qmBg");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  var body = document.body;
  var isHome = body.classList.contains("home-page");
  var isSim = body.classList.contains("sim-page");
  var isReader = !!(document.querySelector(".book-shell") || document.querySelector(".doc-shell"));
  var hasPrimaryStage = !!(isHome && document.getElementById && document.getElementById("orbitCanvas"));
  var staticBackdrop = !!(reduceMotion || hasPrimaryStage);
  var intensity = isHome ? 0.48 : (isSim ? 0.36 : (isReader ? 0.24 : 0.41));

  var W = 0, H = 0, DPR = 1;
  var TAU = Math.PI * 2;
  var glyphs = ["e⁻", "e⁺", "γ", "ν", "u", "d", "g", "μ⁻", "W±", "Z⁰", "H"];
  var palette = ["#6fe3ff", "#ffd27a", "#b79bff", "#6ff3cb", "#ff7585", "#6eb5ff"];
  var quarkRGB = ["#ff7585", "#68eb9c", "#6eb5ff"];

  var dust = [];
  var spirals = [];
  var vertices = [];
  var rings = [];
  var scrollY = 0;
  var t0 = performance.now();
  var rafId = 0;
  var lastDrawTs = 0;

  function safeLocalGet(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (_e) {
      return null;
    }
  }

  function resolveBgPerf() {
    var shared = window.__QM_PERF_STATE;
    var perf = window.QM_HOME_PERF;
    var rawDpr = window.devicePixelRatio || 1;
    if (shared && shared.tier && shared.preset) {
      var dprFromShared = perf && typeof perf.computeCanvasDpr === "function"
        ? perf.computeCanvasDpr(rawDpr, shared.tier).bgDpr
        : Math.min(rawDpr, shared.preset.bgDprCap || (isHome ? 1.25 : 2));
      return {
        tier: shared.tier,
        preset: shared.preset,
        bgDpr: dprFromShared
      };
    }
    if (perf && typeof perf.getPreset === "function") {
      var stored = safeLocalGet(perf.STORAGE_KEY || "qm-home-perf");
      var mode = typeof perf.normalizeMode === "function" ? perf.normalizeMode(stored) : "auto";
      var nav = typeof navigator !== "undefined" ? navigator : {};
      var autoTier = typeof perf.detectInitialTier === "function"
        ? perf.detectInitialTier({
          reducedMotion: reduceMotion,
          hardwareConcurrency: nav.hardwareConcurrency,
          deviceMemory: nav.deviceMemory,
          devicePixelRatio: rawDpr,
          innerWidth: window.innerWidth || 1440,
          innerHeight: window.innerHeight || 900
        })
        : "balanced";
      var tier = typeof perf.resolveTier === "function" ? perf.resolveTier(mode, autoTier) : autoTier;
      var preset = perf.getPreset(tier);
      var dprInfo = typeof perf.computeCanvasDpr === "function"
        ? perf.computeCanvasDpr(rawDpr, tier)
        : { bgDpr: Math.min(rawDpr, preset.bgDprCap || 1.0) };
      return {
        tier: tier,
        preset: preset,
        bgDpr: dprInfo.bgDpr
      };
    }
    return {
      tier: reduceMotion ? "eco" : "balanced",
      preset: {
        tier: reduceMotion ? "eco" : "balanced",
        bgDprCap: isHome ? 1.25 : 2,
        minFrameMs: 16,
        bgIntervalMs: isHome ? 42 : 64,
        fieldParticlesDesktop: 76,
        fieldParticlesMobile: 42,
        glowLayers: 2
      },
      bgDpr: Math.min(rawDpr, isHome ? 1.25 : 2)
    };
  }

  var bgPerf = resolveBgPerf();

  function rand(a, b) { return a + Math.random() * (b - a); }
  var RGB_CACHE = Object.create(null);
  function hexA(hex, a) {
    var alpha = Number.isFinite(a) ? Math.max(0, Math.min(1, a)) : 0;
    var prefix = RGB_CACHE[hex];
    if (prefix === undefined) {
      var n = parseInt(hex.slice(1), 16);
      prefix = "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + ",";
      RGB_CACHE[hex] = prefix;
    }
    return prefix + alpha.toFixed(3) + ")";
  }

  var canUseSprites = typeof document.createElement === "function" && typeof ctx.drawImage === "function";
  var vertexFlashSprite = null;
  if (canUseSprites) {
    var vOff = document.createElement("canvas");
    vOff.width = 48;
    vOff.height = 48;
    var vg = vOff.getContext("2d");
    if (vg) {
      var vGrd = vg.createRadialGradient(24, 24, 0, 24, 24, 24);
      vGrd.addColorStop(0, "rgba(255,210,122,0.30)");
      vGrd.addColorStop(0.5, "rgba(111,227,255,0.10)");
      vGrd.addColorStop(1, "rgba(0,0,0,0)");
      vg.fillStyle = vGrd;
      vg.beginPath();
      vg.arc(24, 24, 24, 0, TAU);
      vg.fill();
      vertexFlashSprite = vOff;
    }
  }

  function makeSpiral(init) {
    var margin = 0.10;
    return {
      x: rand(W * margin, W * (1 - margin)),
      y: rand(H * margin, H * (1 - margin)),
      ang: rand(0, TAU),
      r0: rand(26, 64),
      turns: rand(1.6, 2.8),
      life: init ? rand(0.15, 0.85) : 0,
      speed: rand(0.0018, 0.0036),
      c1: "#6fe3ff",
      c2: "#ff9fc4",
      depth: rand(0.35, 0.65)
    };
  }

  function makeVertex(init) {
    var vx = isReader
      ? (Math.random() < 0.5 ? rand(W * 0.04, W * 0.18) : rand(W * 0.84, W * 0.96))
      : rand(W * 0.12, W * 0.88);
    var vy = rand(H * 0.12, H * 0.88);
    var jetCount = Math.floor(rand(3, 6));
    var baseAng = rand(0, TAU);
    var jets = [];
    for (var i = 0; i < jetCount; i++) {
      jets.push({
        ang: baseAng + (i * TAU) / jetCount + rand(-0.35, 0.35),
        len: rand(48, 125),
        curv: rand(-0.48, 0.48),
        col: i < 3 ? quarkRGB[i] : palette[Math.floor(rand(0, palette.length))],
        gluon: i === 0
      });
    }
    return {
      x: vx,
      y: vy,
      life: init ? rand(0.2, 0.88) : 0,
      speed: rand(0.0016, 0.0030),
      jets: jets,
      depth: rand(0.7, 1.0)
    };
  }

  function seed() {
    if (W < 2 || H < 2) return;
    var preset = bgPerf.preset || {};
    var isCompact = W <= 860;
    var targetDust = isCompact
      ? (preset.fieldParticlesMobile || 40)
      : (preset.fieldParticlesDesktop || 76);
    var areaDust = Math.round((W * H) / 26000);
    var n = Math.max(24, Math.min(targetDust, Math.max(30, areaDust)));
    dust = [];
    for (var i = 0; i < n; i++) {
      var depth = rand(0.25, 1.0);
      dust.push({
        x: rand(0, W),
        y: rand(0, H),
        r: rand(0.6, 1.9) * (0.65 + depth * 0.5),
        vx: rand(-0.06, 0.06) * depth,
        vy: rand(-0.05, 0.05) * depth,
        a: rand(0.10, 0.40) * intensity,
        c: palette[i % palette.length],
        g: Math.random() < 0.16 ? glyphs[Math.floor(rand(0, glyphs.length))] : "",
        ph: rand(0, TAU),
        depth: depth
      });
    }

    var isEco = bgPerf.tier === "eco";
    spirals = [];
    var nSpirals = isReader ? 2 : (isEco ? 3 : (bgPerf.tier === "high" ? 5 : 4));
    for (var s = 0; s < nSpirals; s++) spirals.push(makeSpiral(true));

    vertices = [];
    var nVerts = isReader ? 2 : (isEco ? 2 : (bgPerf.tier === "high" ? 4 : 3));
    for (var v = 0; v < nVerts; v++) vertices.push(makeVertex(true));

    rings = [];
    var nRings = isEco ? 2 : 3;
    for (var k = 0; k < nRings; k++) {
      rings.push({
        x: rand(W * 0.1, W * 0.9),
        y: rand(H * 0.1, H * 0.9),
        r: rand(12, 160),
        maxR: rand(210, 340),
        sp: rand(0.14, 0.32)
      });
    }
  }

  /* Far plane: subtle wave-packet phase interference field lines */
  function drawWaveField(time) {
    var spanH = Math.max(1, H);
    var lines = isReader ? 2 : 3;
    for (var l = 0; l < lines; l++) {
      var baseY = H * (0.24 + l * 0.28) - (scrollY * 0.05) % spanH;
      if (baseY < -80) baseY += H + 120;
      ctx.beginPath();
      var step = 28;
      for (var x = 0; x <= W + step; x += step) {
        var env = Math.sin((x / Math.max(W, 1)) * Math.PI);
        var y = baseY
          + Math.sin(x * 0.0075 + time * 0.35 + l * 1.9) * 22 * env
          + Math.cos(x * 0.019 - time * 0.22 + l) * 9 * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = hexA(l % 2 === 0 ? "#6fe3ff" : "#b79bff", 0.042 * intensity);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  /* Mid plane: Lorentz bubble-chamber pair-production double spirals */
  var DASH_GAMMA = [2, 4];
  var DASH_NONE = [];
  function drawBubbleSpirals() {
    var spanH = Math.max(1, H * 0.6);
    var active = [];
    for (var idx = 0; idx < spirals.length; idx++) {
      var sp = spirals[idx];
      if (!reduceMotion) {
        sp.life += sp.speed;
        if (sp.life >= 1) { spirals[idx] = makeSpiral(false); continue; }
      }
      var py = sp.y - (scrollY * 0.12 * sp.depth) % spanH;
      if (!Number.isFinite(sp.x) || !Number.isFinite(py)) continue;
      active.push({ sp: sp, py: py, fade: Math.sin(sp.life * Math.PI) * intensity });
    }
    if (!active.length) return;

    /* Batch all incoming virtual gamma photon dashed tracks in one setLineDash cycle */
    ctx.setLineDash(DASH_GAMMA);
    ctx.lineWidth = 0.9;
    for (var gIdx = 0; gIdx < active.length; gIdx++) {
      var ag = active[gIdx];
      var spg = ag.sp;
      var gx = spg.x - Math.cos(spg.ang) * 28;
      var gy = ag.py - Math.sin(spg.ang) * 28;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(spg.x, ag.py);
      ctx.strokeStyle = hexA("#ffd27a", 0.16 * ag.fade);
      ctx.stroke();
    }
    ctx.setLineDash(DASH_NONE);

    var steps = 32;
    for (var aIdx = 0; aIdx < active.length; aIdx++) {
      var item = active[aIdx];
      var sp2 = item.sp;
      var py2 = item.py;
      var fade = item.fade;
      var progress = Math.min(1, sp2.life * 1.45);
      var cosAng = Math.cos(sp2.ang), sinAng = Math.sin(sp2.ang);

      /* Opposite-charge e- and e+ inward Lorentz spirals */
      for (var charge = -1; charge <= 1; charge += 2) {
        var col = charge < 0 ? sp2.c1 : sp2.c2;
        var perp = sp2.ang + charge * (Math.PI * 0.5);
        var cx = sp2.x + Math.cos(perp) * sp2.r0 * 0.52;
        var cy = py2 + Math.sin(perp) * sp2.r0 * 0.52;
        ctx.beginPath();
        var startAng = perp + Math.PI;
        var maxStep = Math.max(4, Math.floor(steps * progress));
        var tipX = sp2.x, tipY = py2;
        for (var s = 0; s <= maxStep; s++) {
          var u = s / steps;
          var r = sp2.r0 * 0.52 * (1 - 0.82 * u);
          var th = startAng + charge * u * sp2.turns * TAU;
          var x = cx + Math.cos(th) * r + cosAng * u * 16;
          var y = cy + Math.sin(th) * r + sinAng * u * 16;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          tipX = x;
          tipY = y;
        }
        ctx.strokeStyle = hexA(col, 0.19 * fade);
        ctx.lineWidth = 1.05;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(tipX, tipY, 1.6, 0, TAU);
        ctx.fillStyle = hexA(col, 0.48 * fade);
        ctx.fill();
      }
    }
  }

  /* Near plane: High-energy quark-gluon multi-jet collision vertices */
  function drawColliderVertices(time) {
    var spanH = Math.max(1, H * 0.5);
    for (var v = 0; v < vertices.length; v++) {
      var vt = vertices[v];
      if (!reduceMotion) {
        vt.life += vt.speed;
        if (vt.life >= 1) { vertices[v] = makeVertex(false); continue; }
      }
      var vy = vt.y - (scrollY * 0.20 * vt.depth) % spanH;
      if (!Number.isFinite(vt.x) || !Number.isFinite(vy)) continue;
      var fade = Math.sin(vt.life * Math.PI) * intensity;
      var reach = Math.min(1, vt.life * 1.6);

      /* Vertex flash halo (pre-baked sprite in browser; radial gradient fallback in mock tests) */
      if (vertexFlashSprite) {
        ctx.globalAlpha = Math.max(0, Math.min(1, fade));
        ctx.drawImage(vertexFlashSprite, vt.x - 16, vy - 16, 32, 32);
        ctx.globalAlpha = 1;
      } else {
        var g = ctx.createRadialGradient(vt.x, vy, 0, vt.x, vy, 16);
        g.addColorStop(0, hexA("#ffd27a", 0.30 * fade));
        g.addColorStop(0.5, hexA("#6fe3ff", 0.10 * fade));
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(vt.x, vy, 16, 0, TAU);
        ctx.fill();
      }

      for (var j = 0; j < vt.jets.length; j++) {
        var jet = vt.jets[j];
        var L = jet.len * reach;
        var ex = vt.x + Math.cos(jet.ang) * L;
        var ey = vy + Math.sin(jet.ang) * L;
        var ctrlAng = jet.ang + jet.curv;
        var qx = vt.x + Math.cos(ctrlAng) * L * 0.56;
        var qy = vy + Math.sin(ctrlAng) * L * 0.56;

        if (jet.gluon) {
          /* Helical gluon radiation coil */
          ctx.beginPath();
          var segs = 20;
          var nx = -Math.sin(jet.ang);
          var ny = Math.cos(jet.ang);
          for (var s = 0; s <= segs; s++) {
            var u = s / segs;
            var um = 1 - u;
            var bx = um * um * vt.x + 2 * um * u * qx + u * u * ex;
            var by = um * um * vy + 2 * um * u * qy + u * u * ey;
            var osc = Math.sin(u * 24 - time * 3.0) * 3.2 * Math.sin(u * Math.PI);
            var px = bx + nx * osc;
            var py2 = by + ny * osc;
            if (s === 0) ctx.moveTo(px, py2);
            else ctx.lineTo(px, py2);
          }
          ctx.strokeStyle = hexA("#6ff3cb", 0.22 * fade);
          ctx.lineWidth = 1.0;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(vt.x, vy);
          ctx.quadraticCurveTo(qx, qy, ex, ey);
          ctx.strokeStyle = hexA(jet.col, 0.22 * fade);
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(ex, ey, 1.8, 0, TAU);
        ctx.fillStyle = hexA(jet.col, 0.55 * fade);
        ctx.fill();
      }
    }
  }

  var isHeadless = !!(typeof navigator !== "undefined" && navigator.webdriver);
  var timerId = 0;
  function getBgFrameIntervalMs() {
    var preset = bgPerf.preset || {};
    var base = Math.max(Number(preset.minFrameMs) || 16, Number(preset.bgIntervalMs) || 42);
    if (isHeadless) return Math.max(420, base);
    /* Align ambient background to clean vsync multiples (30fps balanced/high, ~15-20fps eco/reader) */
    if (bgPerf.tier === "eco" || isReader) return 60;
    return isHome ? 30 : 44;
  }

  function scheduleNext() {
    if (staticBackdrop || document.hidden || rafId || timerId) return;
    if (isHeadless) {
      var waitMs = getBgFrameIntervalMs();
      timerId = setTimeout(function () {
        timerId = 0;
        if (document.hidden || staticBackdrop) return;
        rafId = requestAnimationFrame(draw);
      }, waitMs);
      return;
    }
    rafId = requestAnimationFrame(draw);
  }

  function draw(now) {
    rafId = 0;
    if (document.hidden) return;
    if (W < 2 || H < 2) {
      scheduleNext();
      return;
    }
    var minGap = isHeadless ? 16 : getBgFrameIntervalMs();
    if (!staticBackdrop && lastDrawTs > 0 && Number.isFinite(now) && (now - lastDrawTs) < (minGap - 2.0)) {
      scheduleNext();
      return;
    }
    if (Number.isFinite(now)) lastDrawTs = now;
    var time = staticBackdrop ? 0 : (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);

    drawWaveField(time);

    /* Cherenkov detector wavefront rings */
    for (var k = 0; k < rings.length; k++) {
      var rg = rings[k];
      if (!reduceMotion) rg.r += rg.sp * 1.4;
      if (rg.r > rg.maxR) {
        rg.r = 0;
        rg.x = rand(W * 0.1, W * 0.9);
        rg.y = rand(H * 0.1, H * 0.9);
      }
      var alpha = 0.052 * (1 - rg.r / Math.max(1, rg.maxR)) * intensity;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, TAU);
      ctx.strokeStyle = "rgba(111,227,255," + alpha.toFixed(3) + ")";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    drawBubbleSpirals();
    drawColliderVertices(time);

    /* Drifting subatomic quanta — batch dots by palette color (6 fills instead of ~75) */
    var byCol = [];
    for (var c0 = 0; c0 < palette.length; c0++) byCol.push([]);
    var glyphList = null;
    for (var i = 0; i < dust.length; i++) {
      var p = dust[i];
      if (!reduceMotion) {
        p.x += p.vx * 1.4;
        p.y += p.vy * 1.4;
        if (p.x < -12) p.x = W + 12;
        if (p.x > W + 12) p.x = -12;
        if (p.y < -12) p.y = H + 12;
        if (p.y > H + 12) p.y = -12;
      }
      byCol[i % palette.length].push(p);
      if (p.g) {
        if (!glyphList) glyphList = [];
        glyphList.push(p);
      }
    }
    var twGlobal = reduceMotion ? 1 : (0.76 + 0.24 * Math.sin(time * 0.9));
    for (var ci = 0; ci < palette.length; ci++) {
      var grp = byCol[ci];
      if (!grp.length) continue;
      ctx.beginPath();
      for (var gi = 0; gi < grp.length; gi++) {
        var dp = grp[gi];
        ctx.moveTo(dp.x + dp.r, dp.y);
        ctx.arc(dp.x, dp.y, dp.r, 0, TAU);
      }
      ctx.fillStyle = hexA(palette[ci], 0.24 * intensity * twGlobal);
      ctx.fill();
    }
    if (glyphList) {
      ctx.font = "500 9px 'JetBrains Mono', monospace";
      for (var ti = 0; ti < glyphList.length; ti++) {
        var gp = glyphList[ti];
        ctx.fillStyle = hexA(gp.c, gp.a * 0.85);
        ctx.fillText(gp.g, gp.x + 5, gp.y - 4);
      }
    }

    scheduleNext();
  }

  function resize() {
    bgPerf = resolveBgPerf();
    var nw = Math.max(0, window.innerWidth || document.documentElement.clientWidth || 0);
    var nh = Math.max(0, window.innerHeight || document.documentElement.clientHeight || 0);
    if (nw < 2 || nh < 2) {
      W = nw;
      H = nh;
      return;
    }
    W = nw;
    H = nh;
    DPR = bgPerf.bgDpr;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    seed();
    if (staticBackdrop) {
      draw(performance.now());
      if (hasPrimaryStage && typeof canvas.toDataURL === "function" && document.querySelector) {
        var homeShell = document.querySelector(".home-shell");
        if (homeShell && homeShell.style) {
          try {
            var baked = canvas.toDataURL("image/png");
            if (baked) {
              homeShell.style.backgroundImage = 'url("' + baked + '")';
              homeShell.style.backgroundSize = "cover";
              homeShell.style.backgroundPosition = "center";
              homeShell.style.backgroundRepeat = "no-repeat";
              canvas.style.display = "none";
              canvas.width = 1;
              canvas.height = 1;
            }
          } catch (_e) {}
        }
      }
    }
  }

  window.addEventListener("scroll", function () {
    scrollY = window.scrollY || window.pageYOffset || 0;
  }, { passive: true });

  var rt = null;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(resize, 120);
  });

  if (document.addEventListener) {
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (timerId) { clearTimeout(timerId); timerId = 0; }
        if (rafId) {
          if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!staticBackdrop && !rafId && !timerId) {
        lastDrawTs = 0;
        rafId = requestAnimationFrame(draw);
      }
    });
  }

  window.addEventListener("qm:perf-change", function () {
    bgPerf = resolveBgPerf();
    if (W >= 2 && H >= 2) resize();
    if (!document.hidden && !staticBackdrop && !rafId && !timerId) {
      rafId = requestAnimationFrame(draw);
    }
  });

  resize();
  if (!staticBackdrop && !document.hidden && !rafId) rafId = requestAnimationFrame(draw);

  /* ---------- 全站统一跨页过渡、章节上下文记忆与全局快捷速跳 (/) ---------- */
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

    /* 顶部光子细线过渡进度指示 */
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

    /* 解析相对站点根目录前缀，兼容任意层级子页面与反向代理路径 */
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
      { k: "NEURAL", t: "量子力学知识星云", m: "8 章 · 27 模块图谱", p: "neural/index.html", kw: "星云 neural 知识图谱 关系" },
      { k: "BOOK",   t: "量子力学统一书稿门户", m: "8 章 68 节教材", p: "manuscript/index.html", kw: "书稿 教材 讲义 book" },
      { k: "READ",   t: "单页全书连读版（24 讲合集）", m: "435 页完整归档", p: "lectures/book.html", kw: "全书 连读 24讲 课件" },
      { k: "REF",    t: "考前核心公式与术语速查表", m: "对易关系 / 径向函数", p: "theory.html", kw: "公式 速查 术语 狄拉克" },
      { k: "CH 01",  t: "第 1 章 · 量子力学的诞生", m: "M1–M4 · 旧量子论", p: "chapters/01-birth/index.html", kw: "01 普朗克 黑体 光电 康普顿 玻尔 德布罗意" },
      { k: "CH 02",  t: "第 2 章 · 波函数与薛定谔方程", m: "M5–M7 · 统计与演化", p: "chapters/02-wavefunction/index.html", kw: "02 波函数 玻恩 薛定谔 双缝 态叠加 波包" },
      { k: "CH 03",  t: "第 3 章 · 一维定态问题", m: "M8–M11 · 势阱与隧穿", p: "chapters/03-1d/index.html", kw: "03 方势阱 势垒贯穿 隧道 δ势 谐振子" },
      { k: "CH 04",  t: "第 4 章 · 力学量与算符", m: "M12–M14 · 算符代数", p: "chapters/04-operators/index.html", kw: "04 厄米 算符 对易 不确定度 埃伦费斯特" },
      { k: "CH 05",  t: "第 5 章 · 三维定态与中心力场", m: "M15–M18 · 氢原子", p: "chapters/05-central/index.html", kw: "05 中心力场 氢原子 角动量 球谐 电子云 塞曼" },
      { k: "CH 06",  t: "第 6 章 · 表象理论", m: "M19–M21 · 狄拉克与绘景", p: "chapters/06-representation/index.html", kw: "06 表象 狄拉克 幺正 动量 海森堡绘景" },
      { k: "CH 07",  t: "第 7 章 · 定态问题的常用近似方法", m: "M22–M24 · 微扰与斯塔克", p: "chapters/07-perturbation/index.html", kw: "07 微扰 避免交叉 极化率 简并 斯塔克" },
      { k: "CH 08",  t: "第 8 章 · 电子自旋与角动量耦合", m: "M25–M27 · 自旋与耦合", p: "chapters/08-spin/index.html", kw: "08 自旋 斯特恩 泡利 CG 精细结构 反常塞曼" },
      { k: "M1",  t: "黑体辐射与紫外灾难", m: "3D · optics", p: "modules/01-blackbody-radiation/index.html", kw: "m1 黑体 普朗克 维恩 紫外灾难" },
      { k: "M2",  t: "光电效应与密立根遏止电势", m: "3D · optics", p: "modules/02-photoelectric-effect/index.html", kw: "m2 光电效应 光量子 逸出功 遏止电势" },
      { k: "M3",  t: "康普顿散射与光子动量", m: "3D · optics", p: "modules/03-compton-scattering/index.html", kw: "m3 康普顿 光子动量 散射" },
      { k: "M4",  t: "玻尔定态与德布罗意驻波", m: "3D · atomic", p: "modules/04-bohr-debroglie/index.html", kw: "m4 玻尔 德布罗意 驻波 物质波" },
      { k: "M5",  t: "单电子双缝与路径探测", m: "3D · optics", p: "modules/05-double-slit-whichway/index.html", kw: "m5 双缝 玻恩 路径探测 互补" },
      { k: "M6",  t: "希尔伯特空间与态叠加", m: "3D · hilbert", p: "modules/06-hilbert-superposition/index.html", kw: "m6 希尔伯特 态叠加 相对相位" },
      { k: "M7",  t: "自由高斯波包与色散扩散", m: "3D · well", p: "modules/07-wavepacket-spreading/index.html", kw: "m7 高斯波包 色散 扩散 群速度" },
      { k: "M8",  t: "无限深与有限深对称方势阱", m: "3D · well", p: "modules/08-infinite-finite-well/index.html", kw: "m8 方势阱 无限深 有限深 宇称" },
      { k: "M9",  t: "方势垒贯穿与共振透射", m: "3D · well", p: "modules/09-barrier-tunneling/index.html", kw: "m9 势垒 隧穿 隧道 共振透射" },
      { k: "M10", t: "一维 δ 势与导数跃变", m: "3D · well", p: "modules/10-delta-potential/index.html", kw: "m10 delta δ势 导数跃变 束缚态" },
      { k: "M11", t: "线性谐振子与相干态", m: "3D · well", p: "modules/11-harmonic-oscillator/index.html", kw: "m11 谐振子 相干态 零点能 厄米" },
      { k: "M12", t: "厄米算符与对易关系", m: "3D · hilbert", p: "modules/12-hermitian-commutator/index.html", kw: "m12 厄米 对易子 共同本征态" },
      { k: "M13", t: "一般不确定度关系与压缩态", m: "3D · hilbert", p: "modules/13-uncertainty-relation/index.html", kw: "m13 不确定度 压缩态 维格纳" },
      { k: "M14", t: "埃伦费斯特定理与守恒量", m: "3D · well", p: "modules/14-ehrenfest-conservation/index.html", kw: "m14 埃伦费斯特 守恒量 期望值" },
      { k: "M15", t: "角动量量子化与球谐函数", m: "3D · atomic", p: "modules/15-spherical-harmonics/index.html", kw: "m15 球谐函数 角动量 节面" },
      { k: "M16", t: "氢原子 3D 电子云与轨道切片", m: "3D · atomic", p: "modules/16-hydrogen-orbitals-3d/index.html", kw: "m16 氢原子 电子云 3d 轨道切片" },
      { k: "M17", t: "有效离心势、径向概率与球方势阱", m: "3D · atomic", p: "modules/17-hydrogen-radial-well/index.html", kw: "m17 径向波函数 离心势 球方势阱" },
      { k: "M18", t: "氢原子光谱与正常塞曼效应", m: "3D · spectrum", p: "modules/18-hydrogen-spectrum-zeeman/index.html", kw: "m18 氢光谱 巴尔末 正常塞曼" },
      { k: "M19", t: "狄拉克符号与幺正表象变换", m: "3D · hilbert", p: "modules/19-dirac-matrix-basis/index.html", kw: "m19 狄拉克 幺正变换 矩阵表示" },
      { k: "M20", t: "坐标表象与动量表象对偶", m: "3D · hilbert", p: "modules/20-position-momentum-rep/index.html", kw: "m20 坐标表象 动量表象 傅里叶" },
      { k: "M21", t: "薛定谔绘景与海森堡绘景", m: "3D · hilbert", p: "modules/21-schrodinger-heisenberg/index.html", kw: "m21 薛定谔绘景 海森堡绘景 时间演化" },
      { k: "M22", t: "两能级微扰与避免交叉", m: "3D · spectrum", p: "modules/22-two-level-avoided/index.html", kw: "m22 两能级 避免交叉 微扰 杂化" },
      { k: "M23", t: "外电场谐振子与基态二级修正", m: "3D · well", p: "modules/23-nondegenerate-stark-osc/index.html", kw: "m23 非简并微扰 极化率 谐振子" },
      { k: "M24", t: "简并微扰与氢原子斯塔克效应", m: "3D · atomic", p: "modules/24-hydrogen-stark-degenerate/index.html", kw: "m24 简并微扰 久期方程 斯塔克" },
      { k: "M25", t: "斯特恩–盖拉赫与 Bloch 球", m: "3D · magnetic", p: "modules/25-stern-gerlach-bloch/index.html", kw: "m25 斯特恩 盖拉赫 bloch 泡利 坍缩" },
      { k: "M26", t: "角动量耦合与 Clebsch–Gordan 系数", m: "3D · magnetic", p: "modules/26-spin-orbit-cg/index.html", kw: "m26 角动量耦合 cg 旋轨 精细结构" },
      { k: "M27", t: "电子自旋磁矩与反常塞曼效应", m: "3D · magnetic", p: "modules/27-anomalous-zeeman/index.html", kw: "m27 朗德因子 g=2 反常塞曼 帕邢巴克" }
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
          '<input id="qmQjInput" type="search" autocomplete="off" placeholder="搜索全站章节、书稿或实验（如：双缝、隧穿、球谐、自旋）…" aria-label="搜索全站章节与交互实验">' +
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
