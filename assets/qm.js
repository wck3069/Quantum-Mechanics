(function () {
  "use strict";

  var doc = document;
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var TAU = Math.PI * 2;

  function $(id) { return doc.getElementById ? doc.getElementById(id) : null; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function hexA(hex, a) {
    var alpha = Number.isFinite(a) ? clamp(a, 0, 1) : 0;
    var clean = (hex && hex.charAt(0) === "#") ? hex.slice(1) : "6fe3ff";
    var n = parseInt(clean, 16);
    if (!Number.isFinite(n)) n = 0x6fe3ff;
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha.toFixed(3) + ")";
  }

  function safeSessionGet(key) {
    try {
      return window.sessionStorage ? window.sessionStorage.getItem(key) : null;
    } catch (_e) {
      return null;
    }
  }

  function safeSessionSet(key, val) {
    try {
      if (window.sessionStorage) {
        if (val == null) window.sessionStorage.removeItem(key);
        else window.sessionStorage.setItem(key, val);
      }
    } catch (_e) {}
  }

  function safeLocalGet(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (_e) {
      return null;
    }
  }

  function safeLocalSet(key, val) {
    try {
      if (window.localStorage) {
        if (val == null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, val);
      }
    } catch (_e) {}
  }

  /* 首页自适应画质调度回退内核（当 home-perf.js 未加载或独立沙箱测试时优雅回退） */
  function getHomePerfApi() {
    if (window.QM_HOME_PERF && typeof window.QM_HOME_PERF.getPreset === "function") {
      return window.QM_HOME_PERF;
    }
    var presets = {
      eco: {
        tier: "eco", bgDprCap: 1.0, stageDprCap: 1.0, targetFps: 40, minFrameMs: 24, bgIntervalMs: 64,
        cloudSamplesDesktop: 160, cloudSamplesMobile: 95, fieldParticlesDesktop: 48, fieldParticlesMobile: 26,
        quarkRings: 1, glowLayers: 1, allowHiOnZoom: false
      },
      balanced: {
        tier: "balanced", bgDprCap: 1.0, stageDprCap: 1.35, targetFps: 60, minFrameMs: 16, bgIntervalMs: 42,
        cloudSamplesDesktop: 280, cloudSamplesMobile: 160, fieldParticlesDesktop: 84, fieldParticlesMobile: 48,
        quarkRings: 2, glowLayers: 2, allowHiOnZoom: false
      },
      high: {
        tier: "high", bgDprCap: 1.25, stageDprCap: 1.75, targetFps: 60, minFrameMs: 15.5, bgIntervalMs: 28,
        cloudSamplesDesktop: 420, cloudSamplesMobile: 220, fieldParticlesDesktop: 120, fieldParticlesMobile: 68,
        quarkRings: 3, glowLayers: 3, allowHiOnZoom: true
      }
    };
    return {
      STORAGE_KEY: "qm-home-perf",
      TIER_PRESETS: presets,
      normalizeMode: function (m) { return (m === "auto" || m === "eco" || m === "high") ? m : "auto"; },
      nextMode: function (m) { return m === "auto" ? "eco" : (m === "eco" ? "high" : "auto"); },
      modeLabel: function (m, tier) {
        if (m === "eco") return "省电";
        if (m === "high") return "高画质";
        return tier === "eco" ? "自动·省电" : "自动·均衡";
      },
      detectInitialTier: function (env) {
        return (env && env.reducedMotion) ? "eco" : "balanced";
      },
      resolveTier: function (m, autoTier) {
        if (m === "eco") return "eco";
        if (m === "high") return "high";
        return autoTier === "eco" ? "eco" : "balanced";
      },
      getPreset: function (tier) { return presets[tier] || presets.balanced; },
      computeCanvasDpr: function (rawDpr, tier) {
        var r = Math.max(1, Number(rawDpr) || 1);
        var p = presets[tier] || presets.balanced;
        return { bgDpr: Math.min(r, p.bgDprCap), stageDpr: Math.min(r, p.stageDprCap) };
      },
      createWatchdog: function () {
        return { reset: function () {}, sample: function () { return false; }, stats: function () { return {}; } };
      }
    };
  }

  /* 跨页平滑过渡跳转（若全局过渡协调器已加载则优先调用，否则安全回退） */
  function navigateToHref(href, chapterNum) {
    if (!href) return;
    if (chapterNum) {
      safeSessionSet("qm_last_chapter", chapterNum);
    }
    if (typeof window.__qmNavigate === "function") {
      window.__qmNavigate(href);
    } else {
      window.location.href = href;
    }
  }

  /* 内联兜底物理投影与状态机（当独立沙箱测试未预加载 qm-physics3d.js 时确保 100% 稳健运行） */
  function getPhysicsKernel() {
    if (window.QMPhysics3D) return window.QMPhysics3D;
    return {
      TWO_THIRD_PI: (Math.PI * 2) / 3,
      SCALE_MODE_TARGETS: { atomic: 0.0, nuclear: 0.50, qcd: 0.96 },
      sampleOrbitalCloud: function (_n, _l, _m, count) {
        var pts = [], N = Math.max(24, count || 120);
        for (var i = 0; i < N; i++) {
          var u = (i + 0.5) / N;
          var ct = 1 - 2 * u;
          var st = Math.sqrt(Math.max(0, 1 - ct * ct));
          var ph = i * 2.399963;
          var r = 0.55;
          pts.push({
            x: r * st * Math.cos(ph),
            y: r * ct,
            z: r * st * Math.sin(ph),
            cosTheta: ct,
            sign: (3 * ct * ct - 1) >= 0 ? 1 : -1,
            weight: 0.75
          });
        }
        return pts;
      },
      computeSteinerPoint3D: function (p1, p2, p3) {
        return {
          x: (p1.x + p2.x + p3.x) / 3,
          y: (p1.y + p2.y + p3.y) / 3,
          z: (p1.z + p2.z + p3.z) / 3
        };
      },
      spinConeHalfAngle: function () { return Math.acos(1 / Math.sqrt(3)); },
      projectPoint3D: function (pt, yaw, pitch, f, cx, cy, R) {
        var cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
        var cp = Math.cos(pitch), sp = Math.sin(pitch);
        var wx = pt.x * R, wy = pt.y * R, wz = pt.z * R;
        var x1 = wx * cyaw + wz * syaw;
        var z1 = -wx * syaw + wz * cyaw;
        var y2 = wy * cp - z1 * sp;
        var zCam = wy * sp + z1 * cp;
        var scale = f / Math.max(f * 0.22, f + zCam);
        var fog = clamp(0.80 - 0.36 * (zCam / Math.max(1, R)), 0.25, 1.16);
        return { sx: cx + x1 * scale, sy: cy - y2 * scale, zCam: zCam, scale: scale, fog: fog };
      },
      normalizeAngle: function (rad) {
        var a = (rad || 0) % TAU;
        if (a > Math.PI) a -= TAU;
        if (a < -Math.PI) a += TAU;
        return a;
      },
      shortestAngleDelta: function (fromRad, toRad) {
        var a = ((toRad || 0) - (fromRad || 0)) % TAU;
        if (a > Math.PI) a -= TAU;
        if (a < -Math.PI) a += TAU;
        return a;
      },
      computeAnchorFrontPose: function (pos3D, bias) {
        var p = pos3D || { x: 0, y: 0, z: -1 };
        var rXZ = Math.hypot(p.x || 0, p.z || 0);
        return {
          yaw: rXZ > 1e-5 ? Math.atan2(p.x, -p.z) + (Number.isFinite(bias) ? bias : 0.18) : 0,
          pitch: clamp(-Math.atan2(p.y || 0, Math.max(0.25, rXZ)) * 0.42 + 0.10, -0.42, 0.46)
        };
      },
      computeProximityBrake: function (minDistPx, flags) {
        var fl = flags || {};
        if (fl.isDragging || fl.isLocked || fl.isHovered || fl.isCatalogHover) return 0;
        if (!Number.isFinite(minDistPx) || minDistPx >= 92) return 1;
        if (minDistPx <= 36) return 0;
        var u = (minDistPx - 36) / (92 - 36);
        return u * u * (3 - 2 * u);
      },
      createStageController: function () {
        var s = {
          scaleMode: "auto",
          hoveredChapter: null,
          lockedChapter: null,
          hoverSource: null,
          dragTravel: 0,
          isDragging: false,
          catalogExpanded: false
        };
        return {
          getState: function () {
            return {
              scaleMode: s.scaleMode,
              hoveredChapter: s.hoveredChapter,
              lockedChapter: s.lockedChapter,
              hoverSource: s.hoverSource,
              focusChapter: s.hoveredChapter || s.lockedChapter || null,
              isDragging: s.isDragging,
              dragTravel: s.dragTravel,
              catalogExpanded: s.catalogExpanded
            };
          },
          beginDrag: function () { s.isDragging = true; s.dragTravel = 0; },
          addDragDelta: function (dx, dy) { s.dragTravel += Math.hypot(dx || 0, dy || 0); return s.dragTravel; },
          endDrag: function () { var w = s.dragTravel >= 5; s.isDragging = false; return w; },
          wasRecentDrag: function () { return s.dragTravel >= 5; },
          clearDragTravel: function () { s.dragTravel = 0; },
          setHover: function (num, src) { s.hoveredChapter = num || null; s.hoverSource = num ? (src || "canvas") : null; return s.hoveredChapter; },
          selectChapter: function (num) {
            if (!num) return { action: "noop", chapter: null };
            if (s.dragTravel >= 5) return { action: "ignored-drag", chapter: s.lockedChapter };
            if (s.lockedChapter === num) return { action: "navigate", chapter: num };
            s.lockedChapter = num;
            return { action: "lock", chapter: num };
          },
          lockChapterDirect: function (num) { s.lockedChapter = num || null; return s.lockedChapter; },
          unlock: function () { var p = s.lockedChapter; s.lockedChapter = null; return p; },
          setScaleMode: function (m) { s.scaleMode = m; return m; },
          setCatalogExpanded: function (exp) { s.catalogExpanded = !!exp; return s.catalogExpanded; },
          toggleCatalogExpanded: function () { s.catalogExpanded = !s.catalogExpanded; return s.catalogExpanded; }
        };
      },
      CHAPTER_CONFIGS: {},
      scaleReadoutForPhase: function () {
        return "尺度 10⁻¹⁰ m · 氢原子 3d_z² 三维概率密度 |ψ|² 与波函数相位节面";
      },
      normalizeChapterFilterCode: function (raw) {
        if (raw == null) return "all";
        var s = String(raw).trim().toLowerCase();
        if (!s || s === "all" || s === "全部") return "all";
        var m = s.match(/^c?0?([1-8])$/);
        return m ? ("0" + m[1]) : s;
      },
      extractConceptTags: function (chapters) {
        var list = Array.isArray(chapters) ? chapters : [];
        var seen = Object.create(null);
        var out = [];
        for (var i = 0; i < list.length; i++) {
          var tags = (list[i] && list[i].tags) || [];
          for (var j = 0; j < tags.length; j++) {
            var t = String(tags[j] || "").trim();
            if (t && !seen[t]) {
              seen[t] = true;
              out.push(t);
            }
          }
        }
        return out;
      },
      filterChapters: function (chapters, criteria) {
        var list = Array.isArray(chapters) ? chapters : [];
        var cr = criteria || {};
        var chCode = this.normalizeChapterFilterCode(cr.chapterFilter);
        var tag = String(cr.tagFilter || "").trim().toLowerCase();
        var q = String(cr.query || "").trim().toLowerCase();
        return list.filter(function (c) {
          if (!c) return false;
          if (chCode !== "all" && String(c.num) !== chCode) return false;
          if (tag) {
            var tags = Array.isArray(c.tags) ? c.tags : [];
            var hasTag = false;
            for (var k = 0; k < tags.length; k++) {
              if (String(tags[k] || "").trim().toLowerCase() === tag) {
                hasTag = true;
                break;
              }
            }
            if (!hasTag) return false;
          }
          if (q) {
            var cIdx = parseInt(c.num, 10);
            var cShortCode = Number.isFinite(cIdx) ? ("c" + cIdx) : "";
            var hay = (
              cShortCode + " " +
              (c.num || "") + " " +
              (c.title || "") + " " +
              (c.short || "") + " " +
              (c.pages || "") + " " +
              (c.tags || []).join(" ") + " " +
              (c.summary || "")
            ).toLowerCase();
            if (hay.indexOf(q) === -1) return false;
          }
          return true;
        });
      }
    };
  }

  /* 全局主页交互总线：连接 #orbitCanvas 三维浑仪舞台、底部命令坞 (.cmdbar)、顶栏浮层抽屉与右侧章表 */
  var P3D = getPhysicsKernel();
  var stageCtrl = P3D.createStageController();
  var filterState = {
    chapterFilter: "all",
    tagFilter: "",
    query: "",
    matchedSet: null,
    isFiltered: false
  };
  var stageBridge = {
    wake: null,
    slewToChapter: null,
    resetCamera: null,
    syncCatalog: null,
    syncCatalogExpanded: null,
    relayout: null,
    syncHud: null,
    resetFilters: null,
    closeOverlays: null,
    isOverlayOpen: null
  };

  function setCatalogExpandedUnified(expanded, persist) {
    if (typeof stageCtrl.setCatalogExpanded !== "function") return false;
    var prev = !!stageCtrl.getState().catalogExpanded;
    var next = stageCtrl.setCatalogExpanded(!!expanded);
    if (persist !== false) {
      safeSessionSet("qm_cat_open", next ? "1" : "0");
    }
    if (prev !== next) {
      if (stageBridge.syncCatalogExpanded) stageBridge.syncCatalogExpanded();
      if (stageBridge.relayout) stageBridge.relayout(false);
      if (stageBridge.wake) stageBridge.wake();
    } else if (stageBridge.syncCatalogExpanded) {
      stageBridge.syncCatalogExpanded();
    }
    return next;
  }

  function findChapterByNum(num) {
    var list = window.QM_CHAPTERS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].num === num) return list[i];
    }
    return null;
  }

  function applyUnifiedChapterSelection(num, source) {
    var ch = findChapterByNum(num);
    if (!ch) return;
    if (source !== "canvas") stageCtrl.clearDragTravel();
    var res = stageCtrl.selectChapter(num);
    if (res.action === "navigate") {
      navigateToHref(ch.href, ch.num);
      return;
    }
    if (res.action === "lock") {
      if (stageBridge.slewToChapter) stageBridge.slewToChapter(num);
      if (stageBridge.syncCatalog) stageBridge.syncCatalog({ scrollIntoView: true });
      if (stageBridge.syncHud) stageBridge.syncHud();
      if (stageBridge.wake) stageBridge.wake();
    }
  }

  function unlockUnifiedChapter() {
    var prev = stageCtrl.unlock();
    if (prev) {
      if (stageBridge.syncCatalog) stageBridge.syncCatalog({ scrollIntoView: false });
      if (stageBridge.syncHud) stageBridge.syncHud();
      if (stageBridge.wake) stageBridge.wake();
    }
  }

  /* ---------- 首页跨尺度真三维量子物理场与空间透视锚点 (#orbitCanvas) ---------- */
  function initAtomMap() {
    var canvas = $("orbitCanvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var chapters = window.QM_CHAPTERS || [];
    var fallbackGlyphs = ["γ", "ψ", "E₁", "[Â,B̂]", "Yₗᵐ", "|k⟩", "ΔE", "↑↓"];
    var readoutEl = $("physicsScaleReadout");
    var lockHudEl = $("anchorLockHud");
    var scaleBarEl = $("scaleControlBar");
    var resetBtnEl = $("stageResetBtn");
    var playBtnEl = $("stagePlayBtn");
    var perfBtnEl = $("perfModeBtn");

    var perfApi = getHomePerfApi();
    var navInfo = typeof navigator !== "undefined" ? navigator : {};
    function detectHardwareAutoTier() {
      return perfApi.detectInitialTier({
        reducedMotion: reduceMotion,
        hardwareConcurrency: navInfo.hardwareConcurrency,
        deviceMemory: navInfo.deviceMemory,
        devicePixelRatio: window.devicePixelRatio || 1,
        innerWidth: window.innerWidth || 1440,
        innerHeight: window.innerHeight || 900
      });
    }
    var initPerfMode = perfApi.normalizeMode(safeLocalGet(perfApi.STORAGE_KEY));
    var initAutoTier = detectHardwareAutoTier();
    var initTier = perfApi.resolveTier(initPerfMode, initAutoTier);
    var perfState = {
      mode: initPerfMode,
      autoTier: initAutoTier,
      tier: initTier,
      preset: perfApi.getPreset(initTier)
    };
    window.__QM_PERF_STATE = {
      mode: perfState.mode,
      autoTier: perfState.autoTier,
      tier: perfState.tier,
      preset: perfState.preset
    };
    var watchdog = perfApi.createWatchdog();

    function syncPerfBtnUI() {
      if (!perfBtnEl) return;
      var label = perfApi.modeLabel(perfState.mode, perfState.tier);
      perfBtnEl.textContent = label;
      if (perfBtnEl.setAttribute) {
        perfBtnEl.setAttribute("data-perf-mode", perfState.mode);
        perfBtnEl.setAttribute("data-perf-tier", perfState.tier);
        perfBtnEl.setAttribute("aria-label", "画质与性能模式：" + label + "（点击切换）");
      }
    }

    function dispatchPerfChangeEvent(reason) {
      window.__QM_PERF_STATE = {
        mode: perfState.mode,
        autoTier: perfState.autoTier,
        tier: perfState.tier,
        preset: perfState.preset
      };
      syncPerfBtnUI();
      if (typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
        try {
          window.dispatchEvent(new CustomEvent("qm:perf-change", {
            detail: {
              mode: perfState.mode,
              autoTier: perfState.autoTier,
              tier: perfState.tier,
              preset: perfState.preset,
              reason: reason || "update"
            }
          }));
        } catch (_e) {}
      }
    }

    var w = 0, h = 0, dpr = 1;
    var cx = 0, cy = 0, maxR = 200, focalLen = 640;
    var t0 = performance.now();
    var paused = reduceMotion;
    var pausedTime = 0;
    function computeCloudSampleCount(viewW) {
      var p = perfState.preset || {};
      var compact = (viewW || window.innerWidth || 1440) <= 860;
      return compact ? (p.cloudSamplesMobile || 160) : (p.cloudSamplesDesktop || 280);
    }
    var VOXEL_COUNT = computeCloudSampleCount(window.innerWidth || 1440);
    var activeUntil = 0;
    var lastFrameNow = 0;

    function syncPlayBtnUI() {
      if (!playBtnEl) return;
      playBtnEl.textContent = paused ? "▶" : "⏸";
      if (playBtnEl.classList) playBtnEl.classList.toggle("active", paused);
      if (playBtnEl.setAttribute) {
        playBtnEl.setAttribute("aria-pressed", paused ? "true" : "false");
        playBtnEl.setAttribute("aria-label", paused ? "继续三维演化" : "暂停三维演化");
      }
    }

    /* 三维轨道相机：支持自动进动、接近锚点平稳刹停、360° 拖拽旋转+惯性、锁定章节自动转至正前景 */
    var cam = {
      baseYaw: 0.42,
      basePitch: 0.24,
      velYaw: 0,
      velPitch: 0,
      parYawTarget: 0,
      parPitchTarget: 0,
      parYaw: 0,
      parPitch: 0,
      yaw: 0.42,
      pitch: 0.24,
      brake: 1.0,
      autoBobPhase: 0,
      slewActive: false,
      slewTargetYaw: 0.42,
      slewTargetPitch: 0.24,
      scalePhase: 0,
      morphMix: 1,
      currKey: "3:2:0",
      prevCloud: null,
      currCloud: null,
      lastReadout: "",
      pointerInside: false,
      pointerX: -9999,
      pointerY: -9999,
      minAnchorDist: Infinity
    };

    var canUseSprites = typeof doc.createElement === "function" && typeof ctx.drawImage === "function";
    var sprites = null;
    function makeGlowSprite(coreHex, midHex, softEnvelope) {
      if (!canUseSprites) return null;
      var sz = 64, half = sz / 2;
      var off = doc.createElement("canvas");
      off.width = sz;
      off.height = sz;
      var g = off.getContext("2d");
      if (!g) return null;
      var grd = g.createRadialGradient(half, half, 0, half, half, half);
      if (softEnvelope) {
        grd.addColorStop(0, hexA(coreHex, 0.56));
        grd.addColorStop(0.36, hexA(midHex, 0.28));
        grd.addColorStop(0.72, hexA(midHex, 0.08));
        grd.addColorStop(1, hexA(midHex, 0));
      } else {
        grd.addColorStop(0, "#ffffff");
        grd.addColorStop(0.16, coreHex);
        grd.addColorStop(0.44, hexA(midHex, 0.46));
        grd.addColorStop(0.76, hexA(midHex, 0.12));
        grd.addColorStop(1, hexA(midHex, 0));
      }
      g.fillStyle = grd;
      g.beginPath();
      g.arc(half, half, half, 0, TAU);
      g.fill();
      return off;
    }
    if (canUseSprites) {
      sprites = {
        pos: makeGlowSprite("#b9f5ff", "#6fe3ff", false),
        neg: makeGlowSprite("#ead6ff", "#b79bff", false),
        nebPos: makeGlowSprite("#7ce7ff", "#1c569e", true),
        nebNeg: makeGlowSprite("#c6adff", "#492b82", true),
        amber: makeGlowSprite("#fff3d1", "#e5c17b", false)
      };
    }

    var nodes = [];
    var currN = 3, currL = 2, currM = 0;

    function orbLabel(n, l, m) {
      if (l === 0) return n + "s";
      if (l === 1) return n + (m === 0 ? "p_z" : (m === 1 ? "p_x" : "p_y"));
      if (l === 2) return n + (m === 0 ? "d_z²" : (m === 2 ? "d_{x²−y²}" : "d"));
      return n + "s";
    }

    function setTargetOrbital(n, l, m, forceResample) {
      var nextKey = n + ":" + l + ":" + m;
      if (!cam.currCloud) {
        cam.currCloud = P3D.sampleOrbitalCloud(n, l, m, VOXEL_COUNT, 2026);
        cam.prevCloud = cam.currCloud;
        cam.currKey = nextKey;
        cam.morphMix = 1;
        currN = n; currL = l; currM = m;
        return;
      }
      if (forceResample || nextKey !== cam.currKey) {
        cam.prevCloud = forceResample ? null : cam.currCloud;
        cam.currCloud = P3D.sampleOrbitalCloud(n, l, m, VOXEL_COUNT, 2026);
        if (forceResample) cam.prevCloud = cam.currCloud;
        cam.currKey = nextKey;
        cam.morphMix = (paused || forceResample) ? 1 : 0;
        currN = n; currL = l; currM = m;
      }
    }
    setTargetOrbital(3, 2, 0);

    function defaultAnchorPos3D(i, total) {
      var y = 1 - ((i + 0.5) / Math.max(1, total)) * 2;
      var r = Math.sqrt(Math.max(0, 1 - y * y));
      var theta = i * 2.39996323;
      return { x: Math.cos(theta) * r, y: y * 0.88, z: Math.sin(theta) * r };
    }

    var stageLeftBound = 24;
    var stageRightBound = 1000;
    var stageOuterPad = 24;
    var stageHeroBottom = 0;
    var anchorSpanX = 280;
    var anchorSpanY = 240;
    var anchorWorldR = 240;

    var targetCx = 0, targetCy = 0, targetMaxR = 200;
    var targetAnchorWorldR = 240, targetAnchorSpanX = 280, targetAnchorSpanY = 240;
    var targetStageRightBound = 1000;
    var lastCssCx = -999;

    function syncStageCssCenter(nextCxValue, force) {
      if (!(canvas.parentElement && canvas.parentElement.style && canvas.parentElement.style.setProperty)) return;
      if (w <= 1024) {
        if (force || lastCssCx !== -1) {
          canvas.parentElement.style.setProperty("--stage-cx", "50%");
          lastCssCx = -1;
        }
        return;
      }
      var rounded = Math.round(nextCxValue);
      if (force || Math.abs(rounded - lastCssCx) >= 1) {
        canvas.parentElement.style.setProperty("--stage-cx", rounded + "px");
        lastCssCx = rounded;
      }
    }

    function computeCorridorTargets(snapNow) {
      if (w > 1024) {
        var sidePad = clamp(w * 0.022, 20, 36);
        var expanded = !!stageCtrl.getState().catalogExpanded;
        var heroRight = sidePad + 296;
        var heroBottom = 210;
        var rightEdge = expanded ? (w - 22 - 326 - 14) : (w - 22 - 44);
        var parentBox = canvas.parentElement && canvas.parentElement.getBoundingClientRect
          ? canvas.parentElement.getBoundingClientRect()
          : { left: 0, top: 0 };
        var heroEl = doc.querySelector ? doc.querySelector(".home-hero") : null;
        var drawerEl = $("catalogDrawer");
        if (heroEl && heroEl.getBoundingClientRect) {
          var hr = heroEl.getBoundingClientRect();
          if (hr.width > 0) {
            heroRight = Math.max(sidePad, hr.right - (parentBox.left || 0));
            heroBottom = Math.max(0, hr.bottom - (parentBox.top || 0));
          }
        }
        if (expanded && drawerEl && drawerEl.getBoundingClientRect) {
          var dr = drawerEl.getBoundingClientRect();
          if (dr.width > 0) {
            rightEdge = Math.min(w - sidePad, dr.left - (parentBox.left || 0) - 14);
          }
        }
        var leftStage = sidePad + 64;
        var openW = Math.max(400, rightEdge - leftStage);

        targetCx = (leftStage + rightEdge) * 0.5;
        targetCy = h * 0.486;
        targetMaxR = Math.min(openW * 0.214, h * 0.256);
        targetAnchorWorldR = targetMaxR * 1.19;
        targetAnchorSpanX = Math.max(targetMaxR * 1.60, Math.min(openW * 0.42, targetMaxR * 2.18));
        targetAnchorSpanY = Math.max(targetMaxR * 1.28, Math.min(h * 0.34, targetMaxR * 1.62));
        stageOuterPad = sidePad;
        stageLeftBound = heroRight + 14;
        targetStageRightBound = rightEdge - 10;
        stageHeroBottom = heroBottom;
      } else {
        targetCx = w * 0.50;
        targetCy = h * 0.488;
        targetMaxR = Math.min(w * 0.26, h * 0.245);
        targetAnchorWorldR = targetMaxR * 1.14;
        targetAnchorSpanX = Math.max(targetMaxR * 1.28, w * 0.385);
        targetAnchorSpanY = Math.max(targetMaxR * 1.16, h * 0.32);
        stageOuterPad = 14;
        stageLeftBound = 14;
        targetStageRightBound = w - 14;
        stageHeroBottom = 0;
      }

      /* 仅在布局目标变更时一次性更新 CSS --stage-cx，避免在 rAF 每帧触发 DOM 样式重算 */
      syncStageCssCenter(targetCx, !!snapNow);

      if (snapNow || paused) {
        cx = targetCx;
        cy = targetCy;
        maxR = targetMaxR;
        anchorWorldR = targetAnchorWorldR;
        anchorSpanX = targetAnchorSpanX;
        anchorSpanY = targetAnchorSpanY;
        stageRightBound = targetStageRightBound;
        focalLen = Math.max(640, maxR * 3.8);
      }
    }

    function layout(snapNow) {
      computeCorridorTargets(snapNow !== false);
      if (!nodes.length || nodes.length !== chapters.length) {
        nodes = chapters.map(function (c, i) {
          var cfg = (P3D.CHAPTER_CONFIGS && P3D.CHAPTER_CONFIGS[c.num]) || null;
          var p3 = cfg ? cfg.pos3D : defaultAnchorPos3D(i, chapters.length || 8);
          return {
            c: c,
            i: i,
            cfg: cfg,
            pos3D: p3,
            sx: cx,
            sy: cy,
            zCam: 0,
            projScale: 1,
            fog: 1,
            hitRad: 28,
            glyph: c.glyph || fallbackGlyphs[i] || "•"
          };
        });
      }
    }

    function resize() {
      var box = canvas.parentElement.getBoundingClientRect();
      w = Math.max(320, Number.isFinite(box.width) && box.width > 0 ? box.width : (window.innerWidth || 320));
      h = Math.max(380, Number.isFinite(box.height) && box.height > 0 ? box.height : (window.innerHeight || 380));
      var dprBudget = perfApi.computeCanvasDpr(window.devicePixelRatio || 1, perfState.tier);
      dpr = dprBudget && Number.isFinite(dprBudget.stageDpr)
        ? dprBudget.stageDpr
        : Math.min(window.devicePixelRatio || 1, 1.35);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var nextSamples = computeCloudSampleCount(w);
      if (nextSamples !== VOXEL_COUNT) {
        VOXEL_COUNT = nextSamples;
        setTargetOrbital(currN, currL, currM, true);
      }
      layout(true);
    }

    function applyPerfState(nextModeVal, nextAutoTierVal, reason) {
      perfState.mode = perfApi.normalizeMode(nextModeVal);
      perfState.autoTier = nextAutoTierVal === "eco" ? "eco" : "balanced";
      perfState.tier = perfApi.resolveTier(perfState.mode, perfState.autoTier);
      perfState.preset = perfApi.getPreset(perfState.tier);
      dispatchPerfChangeEvent(reason);
      resize();
      if (paused) draw(performance.now(), true);
      else wakeStage();
    }

    /* 同步舞台浮动锁定操作条与悬停提示 (#anchorLockHud) */
    function syncStageHud() {
      if (!lockHudEl) return;
      var st = stageCtrl.getState();
      var lockCh = st.lockedChapter ? findChapterByNum(st.lockedChapter) : null;
      var hovCh = st.hoveredChapter ? findChapterByNum(st.hoveredChapter) : null;

      if (lockCh) {
        lockHudEl.className = "anchor-lock-hud is-locked show";
        lockHudEl.style.setProperty("--cacc", lockCh.color || "#ffd27a");
        lockHudEl.innerHTML =
          '<span class="hud-tag">已锁定 ' + esc(lockCh.num) + '</span>' +
          '<span class="hud-title">' + esc(lockCh.title) + '</span>' +
          '<a class="hud-link" id="hudEnterBtn" data-ch="' + esc(lockCh.num) + '" href="' + esc(lockCh.href) + '">进入章节 →</a>' +
          '<button type="button" class="hud-close" id="hudUnlockBtn" aria-label="解除章节锁定">解锁</button>';
        var unlockBtn = $("hudUnlockBtn");
        if (unlockBtn) {
          unlockBtn.addEventListener("click", function () {
            unlockUnifiedChapter();
          });
        }
        return;
      }

      if (hovCh) {
        lockHudEl.className = "anchor-lock-hud is-hover show";
        lockHudEl.style.setProperty("--cacc", hovCh.color || "#6fe3ff");
        lockHudEl.innerHTML =
          '<span class="hud-tag">' + esc(hovCh.num) + ' · ' + esc(hovCh.short) + '</span>' +
          '<span class="hud-title">' + esc(hovCh.title) + '</span>' +
          '<span class="hud-tip">单击锁定三维量子态并预览</span>';
        return;
      }

      lockHudEl.className = "anchor-lock-hud";
      lockHudEl.innerHTML = "";
    }

    function syncScaleBarUI() {
      if (!scaleBarEl || !scaleBarEl.querySelectorAll) return;
      var mode = stageCtrl.getState().scaleMode;
      var btns = scaleBarEl.querySelectorAll("[data-scale-btn]");
      Array.prototype.forEach.call(btns, function (b) {
        var active = b.getAttribute("data-scale-btn") === mode;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    function pushRingSegments3D(queue, pointFn, segCount, strokeHex, baseAlpha, lineWidth, dashed) {
      var prev = pointFn(0);
      var prevProj = P3D.projectPoint3D(prev, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
      for (var s = 1; s <= segCount; s++) {
        var curr = pointFn(s / segCount);
        var currProj = P3D.projectPoint3D(curr, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
        queue.push({
          type: "seg",
          zCam: (prevProj.zCam + currProj.zCam) * 0.5,
          x1: prevProj.sx,
          y1: prevProj.sy,
          x2: currProj.sx,
          y2: currProj.sy,
          col: strokeHex,
          alpha: baseAlpha * ((prevProj.fog + currProj.fog) * 0.5),
          lw: lineWidth * ((prevProj.scale + currProj.scale) * 0.5),
          dashed: !!dashed
        });
        prevProj = currProj;
      }
    }

    function enqueueCoordinateAndNodalCage(queue, scalePhase, time) {
      /* 1. 外层赤道暗金浑仪主环 + 内层银丝副游标环 */
      pushRingSegments3D(queue, function (u) {
        var a = u * TAU;
        return { x: Math.cos(a) * 1.09, y: 0, z: Math.sin(a) * 1.09 };
      }, 56, "#e5c17b", 0.30, 1.05, false);

      pushRingSegments3D(queue, function (u) {
        var a = u * TAU;
        return { x: Math.cos(a) * 1.02, y: 0, z: Math.sin(a) * 1.02 };
      }, 48, "#9ec2ff", 0.16, 0.82, false);

      /* 2. 赤道平面 36 道真三维透视游标刻度线（每 10° 一刻，每 30°/90° 暗金主刻线） */
      for (var t = 0; t < 36; t++) {
        var ang = (t / 36) * TAU;
        var isCardinal = (t % 9 === 0);
        var isMajor = (t % 3 === 0);
        var rIn = isCardinal ? 0.965 : (isMajor ? 0.995 : 1.03);
        var rOut = isCardinal ? 1.155 : (isMajor ? 1.125 : 1.085);
        var ca = Math.cos(ang), sa = Math.sin(ang);
        var pIn = P3D.projectPoint3D({ x: ca * rIn, y: 0, z: sa * rIn }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
        var pOut = P3D.projectPoint3D({ x: ca * rOut, y: 0, z: sa * rOut }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
        queue.push({
          type: "seg",
          zCam: (pIn.zCam + pOut.zCam) * 0.5,
          x1: pIn.sx,
          y1: pIn.sy,
          x2: pOut.sx,
          y2: pOut.sy,
          col: isMajor ? "#e5c17b" : "#9ec2ff",
          alpha: (isCardinal ? 0.52 : (isMajor ? 0.34 : 0.18)) * ((pIn.fog + pOut.fog) * 0.5),
          lw: (isCardinal ? 1.25 : (isMajor ? 0.95 : 0.72)) * ((pIn.scale + pOut.scale) * 0.5),
          dashed: false
        });
      }

      /* 3. 浑仪黄道倾角环（21.8° 倾角）与正交银丝子午经圈 */
      var eclTilt = 0.38;
      var cE = Math.cos(eclTilt), sE = Math.sin(eclTilt);
      pushRingSegments3D(queue, function (u) {
        var a = u * TAU;
        var rx = Math.cos(a) * 1.14;
        var rz = Math.sin(a) * 1.14;
        return { x: rx, y: rz * sE, z: rz * cE };
      }, 48, "#e5c17b", 0.13, 0.82, true);

      pushRingSegments3D(queue, function (u) {
        var a = u * TAU;
        return { x: Math.cos(a) * 1.05, y: Math.sin(a) * 1.05, z: 0 };
      }, 40, "#9ec2ff", 0.10, 0.80, true);

      pushRingSegments3D(queue, function (u) {
        var a = u * TAU;
        return { x: 0, y: Math.sin(a) * 1.05, z: Math.cos(a) * 1.05 };
      }, 40, "#9ec2ff", 0.10, 0.80, true);

      /* 4. 量子化主轴 z 轴与南北天极微刻度 */
      var north = P3D.projectPoint3D({ x: 0, y: 1.24, z: 0 }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
      var south = P3D.projectPoint3D({ x: 0, y: -1.24, z: 0 }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
      queue.push({
        type: "seg",
        zCam: 0,
        x1: south.sx,
        y1: south.sy,
        x2: north.sx,
        y2: north.sy,
        col: "#e5c17b",
        alpha: 0.20,
        lw: 0.9,
        dashed: true
      });

      var atomVis = Math.max(0, 1 - scalePhase * 1.55);
      if (atomVis > 0.05) {
        if (currL === 2 && currM === 0) {
          var ctNode = 1 / Math.sqrt(3);
          var stNode = Math.sqrt(2 / 3);
          var rCone = 0.72;
          pushRingSegments3D(queue, function (u) {
            var a = u * TAU;
            return { x: Math.cos(a) * rCone * stNode, y: rCone * ctNode, z: Math.sin(a) * rCone * stNode };
          }, 36, "#e5c17b", 0.28 * atomVis, 0.95, true);
          pushRingSegments3D(queue, function (u) {
            var a = u * TAU;
            return { x: Math.cos(a) * rCone * stNode, y: -rCone * ctNode, z: Math.sin(a) * rCone * stNode };
          }, 36, "#e5c17b", 0.28 * atomVis, 0.95, true);
        } else if (currL === 1 && currM === 0) {
          pushRingSegments3D(queue, function (u) {
            var a = u * TAU;
            return { x: Math.cos(a) * 0.68, y: 0, z: Math.sin(a) * 0.68 };
          }, 36, "#e5c17b", 0.30 * atomVis, 1.0, true);
        } else if (currN === 2 && currL === 0) {
          pushRingSegments3D(queue, function (u) {
            var a = u * TAU;
            return { x: Math.cos(a) * 0.25, y: 0, z: Math.sin(a) * 0.25 };
          }, 28, "#e5c17b", 0.34 * atomVis, 1.0, true);
        }

        /* 德布罗意驻波相位双包络环 */
        pushRingSegments3D(queue, function (u) {
          var a = u * TAU;
          var stand = Math.sin(6 * a) * Math.cos(time * 1.9) * 0.052;
          return { x: Math.cos(a) * 0.93, y: stand, z: Math.sin(a) * 0.93 };
        }, 72, "#7ce7ff", 0.24 * atomVis, 1.05, false);

        pushRingSegments3D(queue, function (u) {
          var a = u * TAU;
          var stand = -Math.sin(6 * a) * Math.cos(time * 1.9) * 0.052;
          return { x: Math.cos(a) * 0.93, y: stand, z: Math.sin(a) * 0.93 };
        }, 72, "#c6adff", 0.13 * atomVis, 0.85, false);
      }
    }

    function enqueueOrbitalCloud(queue, scalePhase, time) {
      if (!cam.currCloud) return;
      var cloudAlpha = Math.max(0, 1 - scalePhase * 1.16);
      if (cloudAlpha <= 0.02) return;
      var cloudZoom = 1 + scalePhase * 2.15;
      var mix = cam.morphMix;
      var prevArr = cam.prevCloud || cam.currCloud;
      var currArr = cam.currCloud;
      var len = currArr.length;
      var phaseBreath = paused ? 1 : (0.95 + 0.05 * Math.sin(time * 1.7));

      /* 库仑势心炽白微核（原子尺度下赋予波函数中心引力锚点） */
      if (scalePhase < 0.42) {
        var corePr = P3D.projectPoint3D({ x: 0, y: 0, z: 0 }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
        queue.push({
          type: "coulombCore",
          zCam: corePr.zCam,
          sx: corePr.sx,
          sy: corePr.sy,
          r: Math.max(4.5, 9.5 * corePr.scale),
          alpha: clamp(1 - scalePhase * 2.2, 0, 1)
        });
      }

      for (var i = 0; i < len; i++) {
        var b = currArr[i];
        var a = prevArr[i % prevArr.length] || b;
        var px = (a.x + (b.x - a.x) * mix) * cloudZoom;
        var py = (a.y + (b.y - a.y) * mix) * cloudZoom;
        var pz = (a.z + (b.z - a.z) * mix) * cloudZoom;

        if (px * px + py * py + pz * pz > 3.6) continue;

        var pr = P3D.projectPoint3D({ x: px, y: py, z: pz }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
        var sign = mix > 0.45 ? b.sign : a.sign;
        var baseSize = (3.6 + b.weight * 5.4) * pr.scale * phaseBreath * (1 + scalePhase * 0.45);
        var alpha = Math.min(0.90, (0.20 + b.weight * 0.48) * pr.fog * cloudAlpha);
        if (alpha < 0.025) continue;

        /* 柔和体积云雾底衬层：按当前画质档位 glowLayers 自适应密度 */
        var glowLayers = (perfState.preset && perfState.preset.glowLayers) || 2;
        var nebStride = glowLayers >= 3 ? 8 : (glowLayers >= 2 ? 12 : 24);
        if (i % nebStride === 0 && b.weight > 0.36) {
          queue.push({
            type: "nebula",
            zCam: pr.zCam + 1.5,
            sx: pr.sx,
            sy: pr.sy,
            r: clamp(baseSize * 2.55, 6, 44),
            sign: sign,
            alpha: Math.min(0.32, alpha * 0.34)
          });
        }

        queue.push({
          type: "voxel",
          zCam: pr.zCam,
          sx: pr.sx,
          sy: pr.sy,
          r: clamp(baseSize, 1.4, 22),
          sign: sign,
          alpha: alpha
        });
      }
    }

    function enqueueNucleusAndSpinCone(queue, scalePhase, time) {
      var nucVis = clamp((scalePhase - 0.06) / 0.18, 0, 1);
      if (nucVis <= 0.02) return;
      var nucRadiusWorld = 0.038 + 0.34 * Math.pow(Math.min(1, scalePhase * 1.35), 1.15);
      var shellFade = (scalePhase > 0.70 ? Math.max(0.14, 1 - (scalePhase - 0.70) * 2.7) : 1.0) * nucVis;

      var tet = [
        { x:  1, y:  1, z:  1, isProton: true,  lbl: "p⁺" },
        { x: -1, y: -1, z:  1, isProton: true,  lbl: "p⁺" },
        { x: -1, y:  1, z: -1, isProton: false, lbl: "n⁰" },
        { x:  1, y: -1, z: -1, isProton: false, lbl: "n⁰" }
      ];
      var invSqrt3 = 1 / Math.sqrt(3);

      for (var k = 0; k < 4; k++) {
        var nb = tet[k];
        var focusSplit = Math.max(0, (scalePhase - 0.62) / 0.38);
        var spread = k === 0 ? (1 - focusSplit) : (1 + focusSplit * 1.65);
        var vib = paused ? 0 : Math.sin(time * 2.6 + k * 1.7) * 0.06;
        var wx = nb.x * invSqrt3 * nucRadiusWorld * (spread + vib);
        var wy = nb.y * invSqrt3 * nucRadiusWorld * (spread - vib);
        var wz = nb.z * invSqrt3 * nucRadiusWorld * (spread + vib * 0.5);

        var pr = P3D.projectPoint3D({ x: wx, y: wy, z: wz }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
        var sphereR = clamp(maxR * nucRadiusWorld * 0.56 * pr.scale, 3.2, 38);
        var nAlpha = (k === 0 && focusSplit > 0.1)
          ? Math.max(0.10, (1 - focusSplit * 0.88))
          : shellFade * (1 - focusSplit * 0.62);

        queue.push({
          type: "nucleon",
          zCam: pr.zCam,
          sx: pr.sx,
          sy: pr.sy,
          r: sphereR,
          isProton: nb.isProton,
          lbl: nb.lbl,
          alpha: Math.min(0.95, nAlpha * Math.min(1.1, pr.fog + 0.18)),
          showLabel: scalePhase > 0.26 && scalePhase < 0.78
        });
      }

      var spinVis = scalePhase < 0.18
        ? 0
        : (scalePhase < 0.78 ? Math.min(1, (scalePhase - 0.18) * 3.2) : Math.max(0.22, 1 - (scalePhase - 0.78) * 2.5));

      if (spinVis > 0.04) {
        var thetaS = P3D.spinConeHalfAngle(0.5, 0.5);
        var coneLen = 0.56;
        var coneH = coneLen * Math.cos(thetaS);
        var coneRho = coneLen * Math.sin(thetaS);

        pushRingSegments3D(queue, function (u) {
          var a = u * TAU;
          return { x: Math.cos(a) * coneRho, y: coneH, z: Math.sin(a) * coneRho };
        }, 32, "#ffd27a", 0.42 * spinVis, 1.15, true);

        var larmorPhi = paused ? 0.85 : (-time * 1.65);
        var tip3D = {
          x: Math.cos(larmorPhi) * coneRho,
          y: coneH,
          z: Math.sin(larmorPhi) * coneRho
        };
        var origP = P3D.projectPoint3D({ x: 0, y: 0, z: 0 }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
        var tipP = P3D.projectPoint3D(tip3D, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
        var zAxisP = P3D.projectPoint3D({ x: 0, y: coneH, z: 0 }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);

        queue.push({
          type: "seg",
          zCam: (tipP.zCam + zAxisP.zCam) * 0.5,
          x1: zAxisP.sx,
          y1: zAxisP.sy,
          x2: tipP.sx,
          y2: tipP.sy,
          col: "#ffd27a",
          alpha: 0.38 * spinVis,
          lw: 1.0,
          dashed: true
        });

        queue.push({
          type: "spinVec",
          zCam: tipP.zCam * 0.5,
          x1: origP.sx,
          y1: origP.sy,
          x2: tipP.sx,
          y2: tipP.sy,
          scale: tipP.scale,
          alpha: spinVis
        });
      }
    }

    function enqueueQuarkGluonConfinement(queue, scalePhase, time) {
      var qcdVis = Math.max(0, (scalePhase - 0.52) / 0.48);
      if (qcdVis <= 0.02) return;

      var bagScale = 0.14 + 0.46 * qcdVis;

      var qRings = (perfState.preset && perfState.preset.quarkRings) || 2;
      pushRingSegments3D(queue, function (u) {
        var a = u * TAU;
        return { x: Math.cos(a) * bagScale * 1.18, y: 0, z: Math.sin(a) * bagScale * 1.18 };
      }, 36, "#ffd27a", 0.28 * qcdVis, 1.05, true);

      if (qRings >= 2) {
        pushRingSegments3D(queue, function (u) {
          var a = u * TAU;
          return { x: Math.cos(a) * bagScale * 1.18, y: Math.sin(a) * bagScale * 1.18, z: 0 };
        }, 36, "#6fe3ff", 0.18 * qcdVis, 0.9, true);
      }

      if (qRings >= 3) {
        pushRingSegments3D(queue, function (u) {
          var a = u * TAU;
          return { x: 0, y: Math.sin(a) * bagScale * 1.18, z: Math.cos(a) * bagScale * 1.18 };
        }, 36, "#b79bff", 0.15 * qcdVis, 0.85, true);
      }

      var quarkSpecs = [
        { lbl: "u", charge: "+⅔e", col: "#ff7585", baseAng: 0,                tilt:  0.34 },
        { lbl: "u", charge: "+⅔e", col: "#68eb9c", baseAng: TAU / 3,          tilt: -0.38 },
        { lbl: "d", charge: "−⅓e", col: "#6eb5ff", baseAng: (TAU * 2) / 3,    tilt:  0.26 }
      ];

      var qWorld = [];
      for (var q = 0; q < 3; q++) {
        var sp = quarkSpecs[q];
        var ph = sp.baseAng + (paused ? 0.68 : time * 0.72);
        var radMod = bagScale * (0.82 + (paused ? 0 : 0.11 * Math.sin(time * 2.1 + q * 2.0)));
        var yOsc = bagScale * (sp.tilt * Math.cos(ph * 1.5 + q));
        qWorld.push({
          x: Math.cos(ph) * radMod,
          y: yOsc,
          z: Math.sin(ph) * radMod,
          spec: sp
        });
      }

      var yJunction = P3D.computeSteinerPoint3D(qWorld[0], qWorld[1], qWorld[2]);
      var yProj = P3D.projectPoint3D(yJunction, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);

      for (var idx = 0; idx < 3; idx++) {
        var targetQ = qWorld[idx];
        var dx = targetQ.x - yJunction.x;
        var dy = targetQ.y - yJunction.y;
        var dz = targetQ.z - yJunction.z;
        var len = Math.max(1e-5, Math.hypot(dx, dy, dz));

        var refX = Math.abs(dy / len) < 0.85 ? 0 : 1;
        var refY = Math.abs(dy / len) < 0.85 ? 1 : 0;
        var ux = dy * 0 - dz * refY;
        var uy = dz * refX - dx * 0;
        var uz = dx * refY - dy * refX;
        var uLen = Math.max(1e-6, Math.hypot(ux, uy, uz));
        ux /= uLen; uy /= uLen; uz /= uLen;
        var vx = (dy * uz - dz * uy) / len;
        var vy = (dz * ux - dx * uz) / len;
        var vz = (dx * uy - dy * ux) / len;

        var coilSegs = 22;
        var helixAmp = bagScale * 0.085;
        var prevPt = P3D.projectPoint3D(yJunction, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);

        for (var c = 1; c <= coilSegs; c++) {
          var tFrac = c / coilSegs;
          var env = Math.sin(tFrac * Math.PI);
          var helixAng = tFrac * TAU * 3.5 - (paused ? 0 : time * 4.5) + idx * 2.1;
          var hx = yJunction.x + dx * tFrac + (ux * Math.cos(helixAng) + vx * Math.sin(helixAng)) * helixAmp * env;
          var hy = yJunction.y + dy * tFrac + (uy * Math.cos(helixAng) + vy * Math.sin(helixAng)) * helixAmp * env;
          var hz = yJunction.z + dz * tFrac + (uz * Math.cos(helixAng) + vz * Math.sin(helixAng)) * helixAmp * env;
          var currPt = P3D.projectPoint3D({ x: hx, y: hy, z: hz }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);

          queue.push({
            type: "fluxSeg",
            zCam: (prevPt.zCam + currPt.zCam) * 0.5,
            x1: prevPt.sx,
            y1: prevPt.sy,
            x2: currPt.sx,
            y2: currPt.sy,
            col: targetQ.spec.col,
            alpha: qcdVis * 0.82 * ((prevPt.fog + currPt.fog) * 0.5),
            lw: Math.max(1.2, 2.5 * ((prevPt.scale + currPt.scale) * 0.5))
          });
          prevPt = currPt;
        }

        var pU = paused ? 0.55 : ((time * 0.85 + idx * 0.33) % 1);
        var pulseP = P3D.projectPoint3D({
          x: yJunction.x + dx * pU,
          y: yJunction.y + dy * pU,
          z: yJunction.z + dz * pU
        }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
        queue.push({
          type: "gluonPulse",
          zCam: pulseP.zCam - 1,
          sx: pulseP.sx,
          sy: pulseP.sy,
          r: Math.max(3, 6.5 * pulseP.scale),
          col: targetQ.spec.col,
          alpha: qcdVis * 0.9
        });

        var qProj = P3D.projectPoint3D(targetQ, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
        queue.push({
          type: "quark",
          zCam: qProj.zCam,
          sx: qProj.sx,
          sy: qProj.sy,
          r: clamp(maxR * bagScale * 0.19 * qProj.scale, 7, 20),
          col: targetQ.spec.col,
          lbl: targetQ.spec.lbl,
          charge: targetQ.spec.charge,
          alpha: qcdVis * Math.min(1.0, qProj.fog + 0.22)
        });
      }

      queue.push({
        type: "yNode",
        zCam: yProj.zCam,
        sx: yProj.sx,
        sy: yProj.sy,
        r: Math.max(4.5, 9.5 * yProj.scale),
        alpha: qcdVis
      });
    }

    /* 八章三维宽幅空间光学徽章：沿浑仪椭球壳层向左右双翼舒展，悬停自动刹停凝固 */
    function enqueueChapterAnchors3D(queue, time) {
      var st = stageCtrl.getState();
      var origProj = P3D.projectPoint3D({ x: 0, y: 0, z: 0 }, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
      var minD = Infinity;
      var stretchX = anchorSpanX / Math.max(1, anchorWorldR);
      var stretchY = anchorSpanY / Math.max(1, anchorWorldR);

      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var isLocked = st.lockedChapter === n.c.num;
        var isHovered = st.hoveredChapter === n.c.num;
        var active = isLocked || isHovered;
        var filteredOut = !!(filterState.isFiltered && filterState.matchedSet && !filterState.matchedSet[n.c.num]);
        var dimmed = filteredOut || !!(st.lockedChapter && !isLocked && !isHovered);
        var bob = paused ? 0 : Math.sin(cam.autoBobPhase * 1.3 + i * 0.9) * 0.015;
        var worldPos = {
          x: n.pos3D.x,
          y: n.pos3D.y + bob,
          z: n.pos3D.z
        };
        var pr = P3D.projectPoint3D(worldPos, cam.yaw, cam.pitch, focalLen, cx, cy, anchorWorldR);
        var baseR = isLocked ? 23.0 : (isHovered ? 21.0 : 16.4);
        var perspR = clamp(baseR * Math.pow(pr.scale, 1.20), 11.5, 28.5);

        var rawSx = cx + (pr.sx - cx) * stretchX;
        var rawSy = cy + (pr.sy - cy) * stretchY;
        var topGuard = w > 1024 ? 72 : 56;
        var botGuard = w > 1024 ? h - 88 : h - 68;
        var sy = clamp(rawSy, topGuard + perspR, Math.max(topGuard + perspR + 20, botGuard - perspR));
        var minOrbX = (w > 1024 && sy < stageHeroBottom + 28)
          ? (stageLeftBound + perspR + 6)
          : (stageOuterPad + perspR + 10);
        var maxOrbX = stageRightBound - perspR - 6;
        var sx = maxOrbX > minOrbX ? clamp(rawSx, minOrbX, maxOrbX) : rawSx;

        n.sx = sx;
        n.sy = sy;
        n.zCam = pr.zCam;
        n.projScale = pr.scale;
        n.fog = pr.fog;
        n.hitRad = Math.max(29, perspR + 11);

        if (cam.pointerInside) {
          var d = Math.hypot(n.sx - cam.pointerX, n.sy - cam.pointerY);
          if (d < minD) minD = d;
        }

        var innerPos = {
          x: worldPos.x * 0.34,
          y: worldPos.y * 0.34,
          z: worldPos.z * 0.34
        };
        var inProj = P3D.projectPoint3D(innerPos, cam.yaw, cam.pitch, focalLen, cx, cy, maxR);
        var sparkT = paused ? 0.66 : ((time * (active ? 0.42 : 0.22) + i * 0.137) % 1);

        queue.push({
          type: "tether",
          zCam: (inProj.zCam + pr.zCam) * 0.5 + 2,
          x1: active ? origProj.sx : inProj.sx,
          y1: active ? origProj.sy : inProj.sy,
          x2: sx,
          y2: sy,
          col: n.c.color || "#6fe3ff",
          active: active,
          isLocked: isLocked,
          sparkT: sparkT,
          scale: pr.scale,
          alpha: (active ? 0.78 : (dimmed ? 0.10 : 0.26)) * pr.fog,
          lw: (isLocked ? 1.85 : (isHovered ? 1.50 : 0.92)) * pr.scale
        });

        queue.push({
          type: "anchor",
          zCam: pr.zCam,
          node: n,
          sx: sx,
          sy: sy,
          r: perspR,
          scale: pr.scale,
          fog: pr.fog,
          active: active,
          isLocked: isLocked,
          isHovered: isHovered,
          dimmed: dimmed,
          filteredOut: filteredOut,
          time: time
        });
      }

      cam.minAnchorDist = minD;
    }

    function renderQueueItem(it) {
      if (it.type === "seg") {
        if (it.alpha <= 0.015) return;
        ctx.beginPath();
        if (it.dashed) ctx.setLineDash([2.5, 4.5]);
        ctx.moveTo(it.x1, it.y1);
        ctx.lineTo(it.x2, it.y2);
        ctx.strokeStyle = hexA(it.col, it.alpha);
        ctx.lineWidth = Math.max(0.5, it.lw);
        ctx.stroke();
        if (it.dashed) ctx.setLineDash([]);
        return;
      }

      if (it.type === "coulombCore") {
        if (it.alpha <= 0.02) return;
        var cg = ctx.createRadialGradient(it.sx, it.sy, 0, it.sx, it.sy, it.r);
        cg.addColorStop(0, hexA("#ffffff", 0.92 * it.alpha));
        cg.addColorStop(0.32, hexA("#f6dfb0", 0.62 * it.alpha));
        cg.addColorStop(1, "rgba(229, 193, 123, 0)");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, it.r, 0, TAU);
        ctx.fill();
        return;
      }

      if (it.type === "nebula") {
        var nSpr = sprites && (it.sign > 0 ? sprites.nebPos : sprites.nebNeg);
        if (nSpr) {
          ctx.globalAlpha = it.alpha;
          var nd = it.r * 2;
          ctx.drawImage(nSpr, it.sx - it.r, it.sy - it.r, nd, nd);
          ctx.globalAlpha = 1;
        }
        return;
      }

      if (it.type === "voxel") {
        var spr = sprites && (it.sign > 0 ? sprites.pos : sprites.neg);
        if (spr) {
          ctx.globalAlpha = it.alpha;
          var d = it.r * 2;
          ctx.drawImage(spr, it.sx - it.r, it.sy - it.r, d, d);
          ctx.globalAlpha = 1;
        } else {
          ctx.beginPath();
          ctx.arc(it.sx, it.sy, Math.max(1.2, it.r * 0.45), 0, TAU);
          ctx.fillStyle = hexA(it.sign > 0 ? "#6fe3ff" : "#b79bff", it.alpha);
          ctx.fill();
        }
        return;
      }

      if (it.type === "nucleon") {
        if (it.alpha <= 0.02 || it.r <= 0.5) return;
        var baseCol = it.isProton ? "#ff8a75" : "#6fe3ff";
        var deepCol = it.isProton ? "#42111d" : "#0b2545";
        if (it.alpha >= 0.28) {
          var halo = ctx.createRadialGradient(it.sx, it.sy, it.r * 0.2, it.sx, it.sy, it.r * 1.9);
          halo.addColorStop(0, hexA(baseCol, 0.32 * it.alpha));
          halo.addColorStop(1, hexA(baseCol, 0));
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(it.sx, it.sy, it.r * 1.9, 0, TAU);
          ctx.fill();
        }

        var sg = ctx.createRadialGradient(
          it.sx - it.r * 0.34,
          it.sy - it.r * 0.34,
          it.r * 0.08,
          it.sx,
          it.sy,
          it.r
        );
        sg.addColorStop(0, hexA("#ffffff", 0.96 * it.alpha));
        sg.addColorStop(0.35, hexA(baseCol, 0.92 * it.alpha));
        sg.addColorStop(0.85, hexA(deepCol, 0.94 * it.alpha));
        sg.addColorStop(1, hexA(baseCol, 0.55 * it.alpha));
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, it.r, 0, TAU);
        ctx.fill();

        if (it.showLabel && it.r > 10) {
          ctx.font = "600 " + Math.round(clamp(it.r * 0.52, 9, 12)) + "px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          ctx.fillStyle = hexA("#f6f9ff", 0.88 * it.alpha);
          ctx.fillText(it.lbl, it.sx, it.sy + 3.5);
        }
        return;
      }

      if (it.type === "spinVec") {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(it.x1, it.y1);
        ctx.lineTo(it.x2, it.y2);
        ctx.strokeStyle = hexA("#ffd27a", 0.92 * it.alpha);
        ctx.lineWidth = Math.max(1.5, 2.3 * it.scale);
        ctx.stroke();

        var tipG = ctx.createRadialGradient(it.x2, it.y2, 0, it.x2, it.y2, 11 * it.scale);
        tipG.addColorStop(0, hexA("#ffffff", it.alpha));
        tipG.addColorStop(0.45, hexA("#ffd27a", 0.82 * it.alpha));
        tipG.addColorStop(1, "rgba(255,210,122,0)");
        ctx.fillStyle = tipG;
        ctx.beginPath();
        ctx.arc(it.x2, it.y2, 11 * it.scale, 0, TAU);
        ctx.fill();

        ctx.font = "600 10.5px 'JetBrains Mono', monospace";
        ctx.textAlign = "left";
        ctx.fillStyle = hexA("#ffd27a", 0.92 * it.alpha);
        ctx.fillText("S (54.7°)", it.x2 + 8, it.y2 - 4);
        ctx.restore();
        return;
      }

      if (it.type === "fluxSeg") {
        ctx.beginPath();
        ctx.moveTo(it.x1, it.y1);
        ctx.lineTo(it.x2, it.y2);
        ctx.strokeStyle = hexA("#ffe6a8", it.alpha * 0.78);
        ctx.lineWidth = it.lw;
        ctx.stroke();
        return;
      }

      if (it.type === "gluonPulse") {
        var pg = ctx.createRadialGradient(it.sx, it.sy, 0, it.sx, it.sy, it.r);
        pg.addColorStop(0, hexA("#ffffff", it.alpha));
        pg.addColorStop(0.45, hexA(it.col, it.alpha * 0.75));
        pg.addColorStop(1, hexA(it.col, 0));
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, it.r, 0, TAU);
        ctx.fill();
        return;
      }

      if (it.type === "yNode") {
        var yg = ctx.createRadialGradient(it.sx, it.sy, 0, it.sx, it.sy, it.r * 2.2);
        yg.addColorStop(0, hexA("#ffffff", it.alpha));
        yg.addColorStop(0.35, hexA("#ffd27a", 0.85 * it.alpha));
        yg.addColorStop(1, "rgba(255,210,122,0)");
        ctx.fillStyle = yg;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, it.r * 2.2, 0, TAU);
        ctx.fill();
        return;
      }

      if (it.type === "quark") {
        var qHalo = ctx.createRadialGradient(it.sx, it.sy, it.r * 0.2, it.sx, it.sy, it.r * 2.5);
        qHalo.addColorStop(0, hexA(it.col, 0.52 * it.alpha));
        qHalo.addColorStop(1, hexA(it.col, 0));
        ctx.fillStyle = qHalo;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, it.r * 2.5, 0, TAU);
        ctx.fill();

        var qg = ctx.createRadialGradient(it.sx - it.r * 0.32, it.sy - it.r * 0.32, it.r * 0.08, it.sx, it.sy, it.r);
        qg.addColorStop(0, hexA("#ffffff", 0.98 * it.alpha));
        qg.addColorStop(0.42, hexA(it.col, 0.95 * it.alpha));
        qg.addColorStop(1, hexA("#081126", 0.92 * it.alpha));
        ctx.fillStyle = qg;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, it.r, 0, TAU);
        ctx.fill();

        ctx.font = "600 11px 'JetBrains Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = hexA("#ffffff", 0.95 * it.alpha);
        ctx.fillText(it.lbl + " " + it.charge, it.sx, it.sy - it.r - 6);
        return;
      }

      if (it.type === "tether") {
        if (it.alpha <= 0.02) return;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(it.x1, it.y1);
        ctx.lineTo(it.x2, it.y2);
        if (typeof ctx.createLinearGradient === "function" && Math.hypot(it.x2 - it.x1, it.y2 - it.y1) > 2) {
          var tg = ctx.createLinearGradient(it.x1, it.y1, it.x2, it.y2);
          tg.addColorStop(0, hexA("#e5c17b", it.alpha * (it.active ? 0.24 : 0.06)));
          tg.addColorStop(0.52, hexA("#e5c17b", it.alpha * (it.active ? 0.56 : 0.34)));
          tg.addColorStop(1, hexA(it.col, Math.min(1, it.alpha * (it.active ? 1.05 : 0.88))));
          ctx.strokeStyle = tg;
        } else {
          ctx.strokeStyle = hexA(it.col, it.alpha);
        }
        ctx.lineWidth = Math.max(0.55, it.lw);
        ctx.stroke();

        /* 沿银金光丝游走的微光子相位珠 */
        var stU = clamp(it.sparkT || 0.6, 0.16, 0.90);
        var spX = it.x1 + (it.x2 - it.x1) * stU;
        var spY = it.y1 + (it.y2 - it.y1) * stU;
        var spR = (it.active ? 2.3 : 1.35) * clamp(it.scale || 1, 0.75, 1.25);
        ctx.beginPath();
        ctx.arc(spX, spY, Math.max(0.8, spR), 0, TAU);
        ctx.fillStyle = hexA(it.active ? "#fff4d6" : "#e5c17b", Math.min(0.95, it.alpha * (it.active ? 1.2 : 1.55)));
        ctx.fill();
        ctx.restore();
        return;
      }

      if (it.type === "anchor") {
        var n = it.node;
        var col = n.c.color || "#6fe3ff";
        var rad = it.r;
        var dimMul = it.filteredOut ? 0.24 : (it.dimmed ? 0.52 : 1.0);
        var minVis = it.filteredOut ? 0.14 : (it.dimmed ? 0.24 : 0.36);
        var visA = it.active ? 1.0 : clamp(it.fog * dimMul, minVis, 1.0);

        /* 第 1 层：克制的光学日冕晕圈（杜绝浑浊霓虹泛光） */
        var coronaR = rad * (it.isLocked ? 2.55 : 2.25);
        var aHalo = ctx.createRadialGradient(it.sx, it.sy, rad * 0.35, it.sx, it.sy, coronaR);
        aHalo.addColorStop(0, hexA(col, (it.isLocked ? 0.44 : (it.active ? 0.34 : 0.16)) * visA));
        aHalo.addColorStop(0.62, hexA("#e5c17b", (it.active ? 0.12 : 0.04) * visA));
        aHalo.addColorStop(1, hexA(col, 0));
        ctx.fillStyle = aHalo;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, coronaR, 0, TAU);
        ctx.fill();

        /* 第 2 层：精密星盘外游标圈与四象限微刻度准星 */
        var bezelR = rad + (it.active ? 5.0 : 3.4);
        ctx.save();
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, bezelR, 0, TAU);
        ctx.strokeStyle = hexA(it.isLocked ? "#e5c17b" : (it.active ? col : "#d8bc82"), (it.active ? 0.78 : 0.28) * visA);
        ctx.lineWidth = it.isLocked ? 1.25 : (it.active ? 1.05 : 0.75);
        ctx.stroke();

        var tickBaseAng = (it.active && !paused) ? ((it.time || 0) * 0.45) : (Math.PI * 0.25);
        for (var qk = 0; qk < 4; qk++) {
          var qa = tickBaseAng + qk * (Math.PI * 0.5);
          var cqa = Math.cos(qa), sqa = Math.sin(qa);
          var tIn = bezelR - (it.active ? 1.4 : 0.9);
          var tOut = bezelR + (it.active ? 2.6 : 1.7);
          ctx.beginPath();
          ctx.moveTo(it.sx + cqa * tIn, it.sy + sqa * tIn);
          ctx.lineTo(it.sx + cqa * tOut, it.sy + sqa * tOut);
          ctx.strokeStyle = hexA("#e5c17b", (it.active ? 0.88 : 0.40) * visA);
          ctx.lineWidth = it.active ? 1.15 : 0.8;
          ctx.stroke();
        }

        if (it.isLocked) {
          ctx.beginPath();
          ctx.arc(it.sx, it.sy, rad + 9.2, 0, TAU);
          ctx.strokeStyle = hexA("#e5c17b", 0.46);
          ctx.lineWidth = 0.95;
          ctx.setLineDash([4, 5]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();

        /* 第 3 层：深曜蓝宝石内凹光学透镜 + 金属包边 */
        var orbG = ctx.createRadialGradient(
          it.sx - rad * 0.32,
          it.sy - rad * 0.32,
          rad * 0.06,
          it.sx,
          it.sy,
          rad
        );
        orbG.addColorStop(0, hexA(col, (it.active ? 0.46 : 0.24) * visA));
        orbG.addColorStop(0.52, hexA("#091329", 0.96 * visA));
        orbG.addColorStop(1, hexA("#030612", 0.98 * visA));
        ctx.fillStyle = orbG;
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, rad, 0, TAU);
        ctx.fill();

        ctx.strokeStyle = hexA(it.isLocked ? "#f3d599" : (it.active ? "#e5c17b" : col), (it.active ? 0.96 : 0.72) * visA);
        ctx.lineWidth = it.isLocked ? 1.85 : (it.active ? 1.55 : Math.max(0.95, 1.18 * it.scale));
        ctx.stroke();

        /* 第 4 层：左上光学弯月折射高光弧 */
        ctx.beginPath();
        ctx.arc(it.sx, it.sy, Math.max(2, rad * 0.74), -0.82 * Math.PI, -0.28 * Math.PI);
        ctx.strokeStyle = hexA("#ffffff", (it.active ? 0.44 : 0.25) * visA);
        ctx.lineWidth = Math.max(0.8, 1.15 * it.scale);
        ctx.stroke();

        /* 第 5 层：典藏数学衬线物理符号 + 博物馆展签标注与暗金底线 */
        var isSingleGreek = n.glyph.length === 1;
        var glyphPx = Math.round((n.glyph.length > 3 ? 9.4 : (isSingleGreek ? 14.2 : 12.4)) * clamp(it.scale, 0.80, 1.24));
        ctx.font = (isSingleGreek ? "italic 600 " : "600 ") + glyphPx + "px Georgia, 'Times New Roman', 'Songti SC', serif";
        ctx.textAlign = "center";
        ctx.fillStyle = it.active ? "#fff9eb" : hexA(col, Math.min(1, visA + 0.24));
        ctx.fillText(n.glyph, it.sx, it.sy + glyphPx * 0.33);

        var rightBound = stageRightBound;
        var showTitle = it.active || (w >= 480 && !it.dimmed) || (w >= 420 && visA > 0.40);
        var estLabelW = it.isLocked ? 116 : (showTitle ? 88 : 28);
        var flipLeft = (it.sx + bezelR + 9 + estLabelW) > rightBound;
        var numPx = Math.round(10.5 * clamp(it.scale, 0.84, 1.16));
        var titlePx = Math.round(12.2 * clamp(it.scale, 0.84, 1.16));
        var shortLen = n.c.short ? n.c.short.length : 0;
        var ruleSpan = showTitle ? (numPx * 1.95 + shortLen * titlePx * 1.02) : (numPx * 1.5);

        if (!flipLeft) {
          var lx = it.sx + bezelR + 8;
          ctx.font = "600 " + numPx + "px 'JetBrains Mono', ui-monospace, monospace";
          ctx.fillStyle = hexA(it.active ? "#e5c17b" : col, (it.active ? 1.0 : 0.86) * visA);
          ctx.textAlign = "left";
          ctx.fillText(n.c.num, lx, it.sy + 3.2);

          if (showTitle) {
            ctx.font = (it.active ? "600 " : "500 ") + titlePx + "px 'Plus Jakarta Sans','PingFang SC',sans-serif";
            ctx.fillStyle = it.active ? "#f7f9ff" : hexA("#e5eeff", 0.82 * visA);
            ctx.fillText(n.c.short, lx + numPx * 1.95, it.sy + 3.5);
          }

          /* 展签发丝底线 */
          ctx.beginPath();
          ctx.moveTo(lx, it.sy + 7.8);
          ctx.lineTo(lx + ruleSpan, it.sy + 7.8);
          ctx.strokeStyle = hexA(it.active ? "#e5c17b" : col, (it.active ? 0.52 : 0.22) * visA);
          ctx.lineWidth = 0.75;
          ctx.stroke();

          if (it.isLocked) {
            ctx.font = "600 10.5px 'Plus Jakarta Sans','PingFang SC',sans-serif";
            ctx.fillStyle = "#e5c17b";
            ctx.fillText("再次点击进入 →", lx, it.sy + 21);
          }
        } else {
          var rx = it.sx - bezelR - 8;
          if (showTitle) {
            ctx.font = (it.active ? "600 " : "500 ") + titlePx + "px 'Plus Jakarta Sans','PingFang SC',sans-serif";
            ctx.fillStyle = it.active ? "#f7f9ff" : hexA("#e5eeff", 0.82 * visA);
            ctx.textAlign = "right";
            ctx.fillText(n.c.short, rx, it.sy + 3.5);
            var shortW = shortLen * titlePx * 1.02 + 6;
            ctx.font = "600 " + numPx + "px 'JetBrains Mono', ui-monospace, monospace";
            ctx.fillStyle = hexA(it.active ? "#e5c17b" : col, (it.active ? 1.0 : 0.86) * visA);
            ctx.fillText(n.c.num, rx - shortW, it.sy + 3.2);
          } else {
            ctx.font = "600 " + numPx + "px 'JetBrains Mono', ui-monospace, monospace";
            ctx.fillStyle = hexA(it.active ? "#e5c17b" : col, (it.active ? 1.0 : 0.86) * visA);
            ctx.textAlign = "right";
            ctx.fillText(n.c.num, rx, it.sy + 3.2);
          }

          ctx.beginPath();
          ctx.moveTo(rx - ruleSpan, it.sy + 7.8);
          ctx.lineTo(rx, it.sy + 7.8);
          ctx.strokeStyle = hexA(it.active ? "#e5c17b" : col, (it.active ? 0.52 : 0.22) * visA);
          ctx.lineWidth = 0.75;
          ctx.stroke();

          if (it.isLocked) {
            ctx.font = "600 10.5px 'Plus Jakarta Sans','PingFang SC',sans-serif";
            ctx.fillStyle = "#e5c17b";
            ctx.textAlign = "right";
            ctx.fillText("← 再次点击进入", rx, it.sy + 21);
          }
        }
      }
    }

    var isSoftwareHeadless = !!(typeof navigator !== "undefined" && navigator.webdriver);
    var stageScheduled = false;
    var stageTimerId = 0;
    var stageRafId = 0;
    function scheduleStage() {
      if (paused || doc.hidden || stageScheduled) return;
      stageScheduled = true;
      var st = stageCtrl.getState();
      var minMs = Math.max(12, Number((perfState.preset || {}).minFrameMs) || 16);
      var delay = isSoftwareHeadless ? 320 : minMs;
      if (!isSoftwareHeadless) {
        if (!cam.isSettled || performance.now() < activeUntil) {
          delay = minMs;
        } else if (st.lockedChapter || st.catalogExpanded || st.hoveredChapter) {
          delay = Math.max(minMs, perfState.tier === "eco" ? 180 : 120);
        } else {
          delay = Math.max(minMs, perfState.tier === "eco" ? 28 : 16);
        }
      }
      if (!isSoftwareHeadless && delay <= 17) {
        stageRafId = requestAnimationFrame(function (ts) {
          stageRafId = 0;
          stageScheduled = false;
          draw(ts);
        });
        return;
      }
      stageTimerId = setTimeout(function () {
        stageTimerId = 0;
        if (doc.hidden || paused) {
          stageScheduled = false;
          return;
        }
        stageRafId = requestAnimationFrame(function (ts) {
          stageRafId = 0;
          stageScheduled = false;
          draw(ts);
        });
      }, delay);
    }

    function wakeStage() {
      activeUntil = performance.now() + 420;
      if (doc.hidden) return;
      if (paused) {
        draw(performance.now(), true);
        return;
      }
      if (!stageScheduled) {
        scheduleStage();
      }
    }

    function slewToChapter(num) {
      var cfg = P3D.CHAPTER_CONFIGS && P3D.CHAPTER_CONFIGS[num];
      if (!cfg || !cfg.pos3D) return;
      var pose = P3D.computeAnchorFrontPose(cfg.pos3D, 0);
      cam.slewTargetYaw = pose.yaw;
      cam.slewTargetPitch = pose.pitch;
      cam.slewActive = true;
      cam.velYaw = 0;
      cam.velPitch = 0;
      if (paused) {
        cam.baseYaw = P3D.normalizeAngle(pose.yaw - cam.parYaw);
        cam.basePitch = clamp(pose.pitch - cam.parPitch, -1.12, 1.12);
      }
    }

    function resetCameraAndUnlock() {
      stageCtrl.unlock();
      stageCtrl.setScaleMode("auto");
      syncScaleBarUI();
      if (paused && !reduceMotion) {
        t0 = performance.now() - pausedTime * 1000;
        lastTime = pausedTime;
        paused = false;
      }
      syncPlayBtnUI();
      cam.slewTargetYaw = 0.42;
      cam.slewTargetPitch = 0.24;
      cam.slewActive = true;
      cam.velYaw = 0;
      cam.velPitch = 0;
      cam.parYawTarget = 0;
      cam.parPitchTarget = 0;
      if (paused) {
        cam.baseYaw = 0.42;
        cam.basePitch = 0.24;
      }
      if (stageBridge.resetFilters) stageBridge.resetFilters({ silentWake: true });
      if (stageBridge.syncCatalog) stageBridge.syncCatalog({ scrollIntoView: false });
      syncStageHud();
      wakeStage();
    }

    stageBridge.wake = wakeStage;
    stageBridge.slewToChapter = slewToChapter;
    stageBridge.resetCamera = resetCameraAndUnlock;
    stageBridge.relayout = computeCorridorTargets;
    stageBridge.syncHud = syncStageHud;

    var lastTime = 0;
    function updatePhysicsState(time) {
      var dt = clamp(time - lastTime || 0.016, 0.004, 0.12);
      lastTime = time;
      var st = stageCtrl.getState();

      /* 0. 右侧目录抽屉展开/收起时，平滑阻尼重定位三维浑仪几何中心与空间翼展（不触发 DOM CSS 重排） */
      var dCx = targetCx - cx;
      var dMaxR = targetMaxR - maxR;
      if (Math.abs(dCx) > 0.8 || Math.abs(dMaxR) > 0.6) {
        var corrFollow = paused ? 1 : (1 - Math.exp(-14 * dt));
        cx += dCx * corrFollow;
        cy += (targetCy - cy) * corrFollow;
        maxR += dMaxR * corrFollow;
        anchorWorldR += (targetAnchorWorldR - anchorWorldR) * corrFollow;
        anchorSpanX += (targetAnchorSpanX - anchorSpanX) * corrFollow;
        anchorSpanY += (targetAnchorSpanY - anchorSpanY) * corrFollow;
        stageRightBound += (targetStageRightBound - stageRightBound) * corrFollow;
        focalLen = Math.max(640, maxR * 3.8);
      } else if (cx !== targetCx || maxR !== targetMaxR) {
        cx = targetCx;
        cy = targetCy;
        maxR = targetMaxR;
        anchorWorldR = targetAnchorWorldR;
        anchorSpanX = targetAnchorSpanX;
        anchorSpanY = targetAnchorSpanY;
        stageRightBound = targetStageRightBound;
        focalLen = Math.max(640, maxR * 3.8);
      }

      /* 1. 计算光标接近锚点的平滑刹停系数 */
      var hardStop = st.isDragging || !!st.lockedChapter || !!st.hoveredChapter || st.hoverSource === "catalog";
      var brakeTarget = P3D.computeProximityBrake(cam.minAnchorDist, {
        isDragging: st.isDragging,
        isLocked: !!st.lockedChapter,
        isHovered: !!st.hoveredChapter,
        isCatalogHover: st.hoverSource === "catalog"
      });
      var brakeFollow = paused ? 1 : (hardStop ? 0.65 : (1 - Math.exp(-16 * dt)));
      cam.brake += (brakeTarget - cam.brake) * brakeFollow;

      /* 2. 当接近或悬停锚点时冻结被动视差偏移，杜绝球体在光标下“逃跑” */
      if (cam.brake > 0.32 && !st.isDragging) {
        var parFollow = 1 - Math.exp(-6.0 * dt);
        cam.parYaw += (cam.parYawTarget - cam.parYaw) * parFollow;
        cam.parPitch += (cam.parPitchTarget - cam.parPitch) * parFollow;
      }

      /* 3. 相机姿态合成：锁定转镜 / 拖拽惯性 / 自由进动 */
      if (cam.slewActive && !st.isDragging) {
        var desiredBaseYaw = P3D.normalizeAngle(cam.slewTargetYaw - cam.parYaw);
        var desiredBasePitch = clamp(cam.slewTargetPitch - cam.parPitch, -1.12, 1.12);
        var dYaw = P3D.shortestAngleDelta(cam.baseYaw, desiredBaseYaw);
        var dPitch = desiredBasePitch - cam.basePitch;
        var slewFollow = paused ? 1 : (1 - Math.exp(-8.5 * dt));
        cam.baseYaw = P3D.normalizeAngle(cam.baseYaw + dYaw * slewFollow);
        cam.basePitch = clamp(cam.basePitch + dPitch * slewFollow, -1.12, 1.12);
        if (Math.abs(dYaw) < 0.004 && Math.abs(dPitch) < 0.004) {
          cam.baseYaw = desiredBaseYaw;
          cam.basePitch = desiredBasePitch;
          cam.slewActive = false;
        }
      } else if (!st.isDragging) {
        if (Math.abs(cam.velYaw) > 1e-4 || Math.abs(cam.velPitch) > 1e-4) {
          cam.baseYaw = P3D.normalizeAngle(cam.baseYaw + cam.velYaw * dt);
          cam.basePitch = clamp(cam.basePitch + cam.velPitch * dt, -1.12, 1.12);
          var friction = Math.exp(-5.4 * dt);
          cam.velYaw *= friction;
          cam.velPitch *= friction;
        }
        if (!paused && !st.lockedChapter) {
          cam.baseYaw = P3D.normalizeAngle(cam.baseYaw + 0.21 * cam.brake * dt);
          cam.autoBobPhase += dt * cam.brake;
          /* 俯仰角温和回归自然水平微倾角 */
          var naturalPitch = 0.24 + Math.sin(cam.autoBobPhase * 0.32) * 0.11;
          cam.basePitch += (naturalPitch - cam.basePitch) * (0.35 * cam.brake * dt);
        }
      }

      cam.yaw = P3D.normalizeAngle(cam.baseYaw + cam.parYaw);
      cam.pitch = clamp(cam.basePitch + cam.parPitch, -1.18, 1.18);

      /* 4. 目标物理尺度与目标量子轨道态（锁定时优先展示被锁定章，未锁定时响应悬停预览或底部分段刻度） */
      var focusNum = st.lockedChapter || st.hoveredChapter;
      var targetScale = 0;
      var readoutText = "";

      if (focusNum && P3D.CHAPTER_CONFIGS && P3D.CHAPTER_CONFIGS[focusNum]) {
        var cfg = P3D.CHAPTER_CONFIGS[focusNum];
        setTargetOrbital(cfg.n, cfg.l, cfg.m);
        targetScale = cfg.scaleTarget;
        readoutText = cfg.readout;
      } else if (st.scaleMode !== "auto" && P3D.SCALE_MODE_TARGETS && Number.isFinite(P3D.SCALE_MODE_TARGETS[st.scaleMode])) {
        setTargetOrbital(3, 2, 0);
        targetScale = P3D.SCALE_MODE_TARGETS[st.scaleMode];
        readoutText = P3D.scaleReadoutForPhase(targetScale, orbLabel(currN, currL, currM));
      } else {
        setTargetOrbital(3, 2, 0);
        if (paused) {
          targetScale = 0.0;
        } else {
          var cyc = (time % 24) / 24;
          targetScale = cyc < 0.38 ? 0.0 : (cyc < 0.68 ? 0.50 : 0.96);
        }
        readoutText = P3D.scaleReadoutForPhase(cam.scalePhase, orbLabel(currN, currL, currM));
      }

      var fastTransition = !!(focusNum || st.scaleMode !== "auto");
      var scaleRate = fastTransition ? 5.2 : 1.15;
      var scaleFollow = paused ? 1 : (1 - Math.exp(-scaleRate * dt));
      if (Math.abs(targetScale - cam.scalePhase) < 0.002) {
        cam.scalePhase = targetScale;
      } else {
        cam.scalePhase += (targetScale - cam.scalePhase) * scaleFollow;
      }
      if (cam.morphMix < 1) {
        cam.morphMix = Math.min(1, cam.morphMix + dt * 3.0);
      }
      cam.isSettled = !st.isDragging
        && !cam.slewActive
        && Math.abs(targetCx - cx) < 0.5
        && cam.morphMix >= 1
        && Math.abs(targetScale - cam.scalePhase) < 0.002;

      if (readoutEl && readoutText && readoutText !== cam.lastReadout) {
        readoutEl.textContent = readoutText;
        cam.lastReadout = readoutText;
      }
      if (canvas.setAttribute) {
        if (!cam.attrCache) cam.attrCache = {};
        var nextAttrs = {
          "data-scale-regime": cam.scalePhase < 0.34 ? "atomic-orbital" : (cam.scalePhase < 0.72 ? "nucleus-spin" : "qcd-quark-flux"),
          "data-scale-mode": st.scaleMode,
          "data-quantum-state": orbLabel(currN, currL, currM),
          "data-locked-chapter": st.lockedChapter || "",
          "data-hovered-chapter": st.hoveredChapter || "",
          "data-braked": cam.brake < 0.16 ? "true" : "false"
        };
        for (var ak in nextAttrs) {
          if (cam.attrCache[ak] !== nextAttrs[ak]) {
            canvas.setAttribute(ak, nextAttrs[ak]);
            cam.attrCache[ak] = nextAttrs[ak];
          }
        }
      }
    }

    function draw(now, forceDraw) {
      if (doc.hidden && !forceDraw) return;
      var minFrameMs = Number((perfState.preset || {}).minFrameMs) || 16;
      var frameDeltaMs = (lastFrameNow > 0 && Number.isFinite(now)) ? (now - lastFrameNow) : 16.7;
      if (!forceDraw && !paused && lastFrameNow > 0 && Number.isFinite(now) && frameDeltaMs >= 0 && frameDeltaMs < (minFrameMs - 0.5)) {
        scheduleStage();
        return;
      }
      var drawStart = performance.now();
      if (Number.isFinite(now)) lastFrameNow = now;
      if (!paused) {
        pausedTime = (now - t0) / 1000;
      }
      var time = pausedTime;
      ctx.clearRect(0, 0, w, h);
      if (!nodes.length) return;

      updatePhysicsState(time);

      /* 星盘圣殿天光与二维天球子午微刻度环 */
      var bgGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 1.48);
      bgGlow.addColorStop(0, "rgba(32, 74, 144, 0.24)");
      bgGlow.addColorStop(0.36, "rgba(18, 42, 92, 0.13)");
      bgGlow.addColorStop(0.72, "rgba(10, 20, 46, 0.05)");
      bgGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bgGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * 1.48, 0, TAU);
      ctx.fill();

      var rHorizon1 = maxR * 1.25;
      var rHorizon2 = maxR * 1.56;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rHorizon1, 0, TAU);
      ctx.strokeStyle = "rgba(229, 193, 123, 0.075)";
      ctx.lineWidth = 0.75;
      ctx.stroke();

      ctx.beginPath();
      ctx.setLineDash([2, 7]);
      ctx.arc(cx, cy, rHorizon2, 0, TAU);
      ctx.strokeStyle = "rgba(158, 194, 255, 0.065)";
      ctx.lineWidth = 0.75;
      ctx.stroke();
      ctx.setLineDash([]);

      for (var hk = 0; hk < 12; hk++) {
        var ha = (hk / 12) * TAU;
        var isCardH = (hk % 3 === 0);
        var hIn = rHorizon1 * (isCardH ? 0.968 : 0.985);
        var hOut = rHorizon1 * (isCardH ? 1.042 : 1.022);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ha) * hIn, cy + Math.sin(ha) * hIn);
        ctx.lineTo(cx + Math.cos(ha) * hOut, cy + Math.sin(ha) * hOut);
        ctx.strokeStyle = isCardH ? "rgba(229, 193, 123, 0.20)" : "rgba(158, 194, 255, 0.09)";
        ctx.lineWidth = isCardH ? 0.95 : 0.7;
        ctx.stroke();
      }
      ctx.restore();

      var drawQueue = [];
      enqueueCoordinateAndNodalCage(drawQueue, cam.scalePhase, time);
      enqueueOrbitalCloud(drawQueue, cam.scalePhase, time);
      enqueueNucleusAndSpinCone(drawQueue, cam.scalePhase, time);
      enqueueQuarkGluonConfinement(drawQueue, cam.scalePhase, time);
      enqueueChapterAnchors3D(drawQueue, time);

      drawQueue.sort(function (a, b) { return b.zCam - a.zCam; });

      for (var i = 0; i < drawQueue.length; i++) {
        renderQueueItem(drawQueue[i]);
      }

      var drawMs = performance.now() - drawStart;
      var wdActive = perfState.mode === "auto"
        && perfState.tier !== "eco"
        && !paused
        && !doc.hidden
        && !isSoftwareHeadless;
      if (wdActive && watchdog && typeof watchdog.sample === "function") {
        if (watchdog.sample(drawMs, frameDeltaMs, true)) {
          applyPerfState("auto", "eco", "watchdog-downgrade");
          return;
        }
      }

      scheduleStage();
    }

    function findNode(mx, my) {
      var candidates = nodes.slice().sort(function (a, b) { return a.zCam - b.zCam; });
      for (var i = 0; i < candidates.length; i++) {
        var n = candidates[i];
        var dx = n.sx - mx;
        var dy = n.sy - my;
        if (dx * dx + dy * dy <= n.hitRad * n.hitRad) {
          return n;
        }
      }
      return null;
    }

    function updateCursor() {
      var st = stageCtrl.getState();
      if (st.isDragging) {
        canvas.style.cursor = "grabbing";
      } else if (st.hoveredChapter && st.hoverSource === "canvas") {
        canvas.style.cursor = "pointer";
      } else {
        canvas.style.cursor = "grab";
      }
    }

    /* 360° 指针拖拽旋转与惯性测速 */
    var dragLastX = 0, dragLastY = 0, dragLastTs = 0, activePointerId = null;

    canvas.addEventListener("pointerdown", function (ev) {
      if (ev.button != null && ev.button !== 0) return;
      activePointerId = ev.pointerId;
      dragLastX = ev.clientX;
      dragLastY = ev.clientY;
      dragLastTs = performance.now();
      cam.velYaw = 0;
      cam.velPitch = 0;
      stageCtrl.beginDrag();
      if (canvas.setPointerCapture && ev.pointerId != null) {
        try { canvas.setPointerCapture(ev.pointerId); } catch (_e) {}
      }
      updateCursor();
      wakeStage();
    });

    canvas.addEventListener("pointermove", function (ev) {
      var b = canvas.getBoundingClientRect();
      var mx = ev.clientX - b.left;
      var my = ev.clientY - b.top;
      cam.pointerInside = true;
      cam.pointerX = mx;
      cam.pointerY = my;

      var st = stageCtrl.getState();
      if (st.isDragging && (activePointerId == null || ev.pointerId === activePointerId)) {
        var dx = ev.clientX - dragLastX;
        var dy = ev.clientY - dragLastY;
        var nowTs = performance.now();
        var dtMs = Math.max(8, nowTs - dragLastTs);
        dragLastX = ev.clientX;
        dragLastY = ev.clientY;
        dragLastTs = nowTs;

        var travel = stageCtrl.addDragDelta(dx, dy);
        if (travel >= 3) {
          cam.slewActive = false;
          var yawStep = -dx * 0.0068;
          var pitchStep = dy * 0.0056;
          cam.baseYaw = P3D.normalizeAngle(cam.baseYaw + yawStep);
          cam.basePitch = clamp(cam.basePitch + pitchStep, -1.12, 1.12);
          cam.velYaw = clamp((yawStep / dtMs) * 1000 * 0.45, -3.2, 3.2);
          cam.velPitch = clamp((pitchStep / dtMs) * 1000 * 0.45, -2.4, 2.4);
        }
        updateCursor();
        wakeStage();
        return;
      }

      var hit = findNode(mx, my);
      var nextHoverNum = hit ? hit.c.num : null;
      if (nextHoverNum !== st.hoveredChapter || (nextHoverNum && st.hoverSource !== "canvas")) {
        stageCtrl.setHover(nextHoverNum, "canvas");
        if (stageBridge.syncCatalog) {
          stageBridge.syncCatalog({ scrollIntoView: !!nextHoverNum });
        }
        syncStageHud();
      }
      updateCursor();
      wakeStage();
    });

    function finishPointerDrag(ev) {
      if (!stageCtrl.getState().isDragging) return;
      if (canvas.releasePointerCapture && ev && ev.pointerId != null) {
        try { canvas.releasePointerCapture(ev.pointerId); } catch (_e) {}
      }
      activePointerId = null;
      stageCtrl.endDrag();
      updateCursor();
      wakeStage();
    }

    canvas.addEventListener("pointerup", finishPointerDrag);
    canvas.addEventListener("pointercancel", finishPointerDrag);

    canvas.addEventListener("pointerleave", function () {
      cam.pointerInside = false;
      cam.pointerX = -9999;
      cam.pointerY = -9999;
      cam.minAnchorDist = Infinity;
      cam.parYawTarget = 0;
      cam.parPitchTarget = 0;
      var st = stageCtrl.getState();
      if (!st.isDragging && st.hoverSource === "canvas" && st.hoveredChapter) {
        stageCtrl.setHover(null, null);
        if (stageBridge.syncCatalog) stageBridge.syncCatalog({ scrollIntoView: false });
        syncStageHud();
      }
      updateCursor();
      wakeStage();
    });

    /* 单击三维锚点 -> 锁定预览并转向正前景；二次单击已锁定锚点 -> 进入章节；单击空白处 -> 解锁或温和收起目录抽屉 */
    canvas.addEventListener("click", function (ev) {
      if (stageCtrl.wasRecentDrag()) {
        stageCtrl.clearDragTravel();
        return;
      }
      stageCtrl.clearDragTravel();
      var b = canvas.getBoundingClientRect();
      var hit = findNode(ev.clientX - b.left, ev.clientY - b.top);
      if (hit && hit.c) {
        applyUnifiedChapterSelection(hit.c.num, "canvas");
      } else if (stageCtrl.getState().lockedChapter) {
        unlockUnifiedChapter();
      } else if (w > 1024 && stageCtrl.getState().catalogExpanded) {
        setCatalogExpandedUnified(false);
      }
    });

    /* 三维相机柔和景深微视差（仅作用于 3D 舞台视角，固定两侧文字排版不晃动；靠近锚点时自动冻结） */
    window.addEventListener("pointermove", function (ev) {
      var vw = window.innerWidth || w;
      var vh = window.innerHeight || h;
      if (!(vw > 0 && vh > 0)) return;
      if (stageCtrl.getState().isDragging) return;
      var nx = clamp((ev.clientX / vw) * 2 - 1, -1, 1);
      var ny = clamp((ev.clientY / vh) * 2 - 1, -1, 1);
      if (cam.brake > 0.35) {
        cam.parYawTarget = nx * 0.22;
        cam.parPitchTarget = ny * 0.14;
      }
    });

    /* 底部分段物理尺度切换与视角复位控制栏 */
    if (scaleBarEl && scaleBarEl.addEventListener) {
      scaleBarEl.addEventListener("click", function (ev) {
        var target = ev.target && ev.target.closest ? ev.target.closest("[data-scale-btn]") : null;
        if (!target) return;
        var mode = target.getAttribute("data-scale-btn");
        if (!mode) return;
        /* 手动切换全局物理尺度时，若之前锁定了某章则温和解锁以立即呈现所选尺度 */
        if (stageCtrl.getState().lockedChapter) {
          stageCtrl.unlock();
          if (stageBridge.syncCatalog) stageBridge.syncCatalog({ scrollIntoView: false });
          syncStageHud();
        }
        stageCtrl.setScaleMode(mode);
        syncScaleBarUI();
        wakeStage();
      });
    }
    if (playBtnEl && playBtnEl.addEventListener) {
      syncPlayBtnUI();
      playBtnEl.addEventListener("click", function () {
        if (paused) {
          t0 = performance.now() - pausedTime * 1000;
          lastTime = pausedTime;
          paused = false;
        } else {
          pausedTime = (performance.now() - t0) / 1000;
          paused = true;
        }
        syncPlayBtnUI();
        wakeStage();
      });
    }
    if (resetBtnEl && resetBtnEl.addEventListener) {
      resetBtnEl.addEventListener("click", function () {
        resetCameraAndUnlock();
      });
    }
    if (perfBtnEl && perfBtnEl.addEventListener) {
      syncPerfBtnUI();
      perfBtnEl.addEventListener("click", function () {
        var next = perfApi.nextMode(perfState.mode);
        safeLocalSet(perfApi.STORAGE_KEY, next);
        var nextAuto = next === "auto" ? detectHardwareAutoTier() : perfState.autoTier;
        if (next === "auto" && watchdog && typeof watchdog.reset === "function") {
          watchdog.reset();
        }
        applyPerfState(next, nextAuto, "user-toggle");
      });
    }

    if (doc.addEventListener) {
      doc.addEventListener("visibilitychange", function () {
        if (doc.hidden) {
          if (stageTimerId) {
            clearTimeout(stageTimerId);
            stageTimerId = 0;
          }
          if (stageRafId) {
            if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(stageRafId);
            stageRafId = 0;
          }
          stageScheduled = false;
        } else {
          lastFrameNow = 0;
          if (!paused) {
            t0 = performance.now() - pausedTime * 1000;
            wakeStage();
          }
        }
      });
    }

    /* 键盘无障碍操控：1-8 锁定对应章节，Enter 进入已锁定章，Esc 优先关闭顶栏浮层/抽屉，再解除锁定 */
    window.addEventListener("keydown", function (ev) {
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      var qj = $("qmQuickJump");
      if (qj && qj.open) return;

      if (ev.key === "Escape") {
        if (stageBridge.isOverlayOpen && stageBridge.isOverlayOpen()) {
          ev.preventDefault();
          if (stageBridge.closeOverlays) stageBridge.closeOverlays(true);
          return;
        }
        if (stageCtrl.getState().lockedChapter) {
          ev.preventDefault();
          unlockUnifiedChapter();
          return;
        }
      }
      if (ev.key === "Enter" && stageCtrl.getState().lockedChapter && (!tag || tag === "body" || ev.target === canvas)) {
        var lockedCh = findChapterByNum(stageCtrl.getState().lockedChapter);
        if (lockedCh) {
          ev.preventDefault();
          navigateToHref(lockedCh.href, lockedCh.num);
        }
        return;
      }
      if (!ev.metaKey && !ev.ctrlKey && !ev.altKey && /^[1-8]$/.test(ev.key)) {
        var numStr = "0" + ev.key;
        applyUnifiedChapterSelection(numStr, "keyboard");
      }
    });

    var rt = null;
    window.addEventListener("resize", function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        resize();
        wakeStage();
      }, 120);
    });

    resize();
    syncPerfBtnUI();
    updateCursor();

    /* 检查 URL ?focus=0X 或刚从章节页返回的上下文记忆 */
    var focusParam = "";
    try {
      var sp = window.location && window.location.search ? new URLSearchParams(window.location.search) : null;
      focusParam = sp ? (sp.get("focus") || sp.get("chapter") || "") : "";
    } catch (_e) {}
    if (focusParam && findChapterByNum(focusParam)) {
      stageCtrl.lockChapterDirect(focusParam);
      slewToChapter(focusParam);
      syncStageHud();
    }

    draw(performance.now(), true);
  }

  /* ---------- 右侧液态星辉玻璃章表 (CHAPTER CATALOG)、底部 C1–C8 命令坞与顶栏标签筛选联动 ---------- */
  function initCatalog() {
    var list = $("catalogList");
    if (!list) return;
    var catalogEl = $("catalog");
    var spineList = $("catalogSpineList");
    var toggleBtn = $("catalogToggleBtn");
    var topCatBtn = $("topCatBtn");
    var closeBtn = $("catalogCloseBtn");
    var resetFilterBtn = $("catalogResetFilterBtn");
    var cmdFiltersEl = $("cmdChapterFilters");
    var cmdCountEl = $("cmdCount");
    var tagFilterBtn = $("tagFilterBtn");
    var tagFilterGrid = $("tagFilterGrid");
    var chapters = window.QM_CHAPTERS || [];
    var detail = $("detailView");
    var empty = $("catalogEmpty");
    var count = $("catalogCount");
    var search = $("catSearch");
    var recentReturnedChapter = safeSessionGet("qm_last_chapter");

    function syncCatalogExpandedUI() {
      var exp = !!stageCtrl.getState().catalogExpanded;
      if (catalogEl && catalogEl.setAttribute) {
        catalogEl.setAttribute("data-expanded", exp ? "true" : "false");
      }
      if (toggleBtn && toggleBtn.setAttribute) {
        toggleBtn.setAttribute("aria-expanded", exp ? "true" : "false");
        toggleBtn.setAttribute("aria-label", exp ? "收起章表" : "展开章表");
      }
      if (topCatBtn) {
        if (topCatBtn.classList) topCatBtn.classList.toggle("is-active", exp);
        if (topCatBtn.setAttribute) topCatBtn.setAttribute("aria-expanded", exp ? "true" : "false");
      }
    }
    stageBridge.syncCatalogExpanded = syncCatalogExpandedUI;

    if (toggleBtn && toggleBtn.addEventListener) {
      toggleBtn.addEventListener("click", function () {
        setCatalogExpandedUnified(!stageCtrl.getState().catalogExpanded);
      });
    }
    if (topCatBtn && topCatBtn.addEventListener) {
      topCatBtn.addEventListener("click", function () {
        if (stageBridge.closeOverlays) stageBridge.closeOverlays(false);
        setCatalogExpandedUnified(!stageCtrl.getState().catalogExpanded);
      });
    }
    if (closeBtn && closeBtn.addEventListener) {
      closeBtn.addEventListener("click", function () {
        setCatalogExpandedUnified(false);
      });
    }

    function wireChapterBtnEvents(btn) {
      var num = btn.getAttribute("data-num");
      btn.addEventListener("pointerenter", function () {
        stageCtrl.setHover(num, "catalog");
        syncCatalogVisualState({ scrollIntoView: false });
        if (stageBridge.syncHud) stageBridge.syncHud();
        if (stageBridge.wake) stageBridge.wake();
      });
      btn.addEventListener("pointerleave", function () {
        if (stageCtrl.getState().hoverSource === "catalog") {
          stageCtrl.setHover(null, null);
          syncCatalogVisualState({ scrollIntoView: false });
          if (stageBridge.syncHud) stageBridge.syncHud();
          if (stageBridge.wake) stageBridge.wake();
        }
      });
      btn.addEventListener("click", function () {
        recentReturnedChapter = null;
        applyUnifiedChapterSelection(num, "catalog");
      });
    }

    function renderSpine() {
      if (!spineList) return;
      spineList.innerHTML = chapters.map(function (c) {
        return '<button type="button" class="spine-item" data-num="' + esc(c.num) + '" aria-pressed="false" aria-label="' + esc(c.num + " " + c.short + "：" + c.title) + '" style="--cacc:' + esc(c.color) + '">' +
          '<span class="sn">' + esc(c.num) + '</span>' +
          '<span class="st" aria-hidden="true">' + esc(c.num) + ' · ' + esc(c.short) + '</span>' +
          '</button>';
      }).join("");
      if (spineList.querySelectorAll) {
        Array.prototype.forEach.call(spineList.querySelectorAll(".spine-item"), wireChapterBtnEvents);
      }
    }

    function renderTagGrid() {
      if (!tagFilterGrid) return;
      var tags = P3D.extractConceptTags(chapters);
      var html = '<button type="button" class="tag-filter-btn active" data-tag="" aria-pressed="true">全部概念</button>';
      for (var i = 0; i < tags.length; i++) {
        html += '<button type="button" class="tag-filter-btn" data-tag="' + esc(tags[i]) + '" aria-pressed="false">' + esc(tags[i]) + '</button>';
      }
      tagFilterGrid.innerHTML = html;
      tagFilterGrid.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("[data-tag]") : null;
        if (!btn) return;
        var picked = btn.getAttribute("data-tag") || "";
        filterState.tagFilter = (filterState.tagFilter === picked && picked !== "") ? "" : picked;
        if (stageBridge.closeOverlays) stageBridge.closeOverlays(false);
        if (filterState.tagFilter && (window.innerWidth || 1440) > 1024 && !stageCtrl.getState().catalogExpanded) {
          setCatalogExpandedUnified(true);
        }
        render();
        var first = list.querySelector(".cat-item");
        if (first && filterState.tagFilter) {
          var firstNum = first.getAttribute("data-num");
          stageCtrl.setHover(firstNum, "tag");
          if (stageBridge.slewToChapter) stageBridge.slewToChapter(firstNum);
        } else {
          stageCtrl.setHover(null, null);
        }
        if (stageBridge.syncHud) stageBridge.syncHud();
        if (stageBridge.wake) stageBridge.wake();
      });
    }

    function syncFilterControlsUI(shownCount) {
      var normCode = P3D.normalizeChapterFilterCode(filterState.chapterFilter);
      if (cmdFiltersEl && cmdFiltersEl.querySelectorAll) {
        Array.prototype.forEach.call(cmdFiltersEl.querySelectorAll("[data-ch-filter]"), function (chip) {
          var chipCode = P3D.normalizeChapterFilterCode(chip.getAttribute("data-ch-filter"));
          var active = chipCode === normCode;
          chip.classList.toggle("active", active);
          chip.setAttribute("aria-pressed", active ? "true" : "false");
        });
      }
      if (cmdCountEl) {
        cmdCountEl.textContent = "显示 " + shownCount + " / " + chapters.length + " 章";
      }
      if (tagFilterBtn) {
        var hasTag = !!filterState.tagFilter;
        if (tagFilterBtn.classList) tagFilterBtn.classList.toggle("has-filter", hasTag);
        tagFilterBtn.textContent = hasTag ? ("标签 · " + filterState.tagFilter) : "标签";
      }
      if (tagFilterGrid && tagFilterGrid.querySelectorAll) {
        Array.prototype.forEach.call(tagFilterGrid.querySelectorAll("[data-tag]"), function (b) {
          var bt = b.getAttribute("data-tag") || "";
          var active = bt === filterState.tagFilter;
          b.classList.toggle("active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
      }
    }

    function showDetail(c) {
      if (!detail) return;
      if (!c) {
        detail.classList.remove("show");
        detail.innerHTML = "";
        return;
      }
      detail.classList.add("show");
      detail.style.setProperty("--cacc", c.color);
      var slug = (c.href || "").split("/")[1] || "";
      var bookLink = slug
        ? '<a data-ch="' + esc(c.num) + '" href="chapters/' + esc(slug) + '/manuscripts/book.html">本章书稿</a>'
        : "";
      var modsList = (c.modules || []).map(function (m) {
        var mxTag = m.mx ? ('<span class="mx">' + esc(m.mx) + '</span>') : "";
        return '<a class="det-mod-link" data-ch="' + esc(c.num) + '" href="' + esc(m.href) + '">' +
          mxTag + '<span class="mt">' + esc(m.title) + '</span><span class="ma" aria-hidden="true">→</span></a>';
      }).join("");
      var modsHtml = modsList ? ('<div class="det-modules" aria-label="本章 3D 实验室列表">' + modsList + '</div>') : "";
      detail.innerHTML =
        '<div class="det-head"><h3>C' + parseInt(c.num, 10) + " · " + esc(c.title) + '</h3>' +
        '<button type="button" class="det-unlock" id="detailUnlockBtn" aria-label="解除锁定">解锁</button></div>' +
        '<p>' + esc(c.summary) + '</p>' +
        modsHtml +
        '<div class="actions"><a class="pri" data-ch="' + esc(c.num) + '" href="' + esc(c.href) + '">进入第 ' + esc(c.num) + ' 章门户 →</a>' + bookLink + '</div>';

      var unBtn = $("detailUnlockBtn");
      if (unBtn) {
        unBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          unlockUnifiedChapter();
        });
      }
    }

    function syncCatalogVisualState(opts) {
      var st = stageCtrl.getState();
      var focusObj = (st.hoveredChapter || st.lockedChapter) ? findChapterByNum(st.hoveredChapter || st.lockedChapter) : null;
      if (catalogEl && catalogEl.style && catalogEl.style.setProperty) {
        catalogEl.style.setProperty("--cacc", (focusObj && focusObj.color) || "#ffd27a");
      }

      var items = list.querySelectorAll(".cat-item");
      var targetEl = null;
      Array.prototype.forEach.call(items, function (btn) {
        var num = btn.getAttribute("data-num");
        var isLocked = st.lockedChapter === num;
        var isHover = st.hoveredChapter === num;
        var isRecent = !st.lockedChapter && !st.hoveredChapter && recentReturnedChapter === num;
        btn.classList.toggle("sel", isLocked);
        btn.classList.toggle("is-hover", isHover && !isLocked);
        btn.classList.toggle("is-recent", isRecent);
        btn.setAttribute("aria-pressed", isLocked ? "true" : "false");
        if ((opts && opts.scrollIntoView) && st.catalogExpanded && (num === (st.hoveredChapter || st.lockedChapter))) {
          targetEl = btn;
        }
      });

      if (spineList && spineList.querySelectorAll) {
        Array.prototype.forEach.call(spineList.querySelectorAll(".spine-item"), function (btn) {
          var num = btn.getAttribute("data-num");
          var isLocked = st.lockedChapter === num;
          var isHover = st.hoveredChapter === num;
          var isRecent = !st.lockedChapter && !st.hoveredChapter && recentReturnedChapter === num;
          btn.classList.toggle("sel", isLocked);
          btn.classList.toggle("is-hover", isHover && !isLocked);
          btn.classList.toggle("is-recent", isRecent);
          btn.setAttribute("aria-pressed", isLocked ? "true" : "false");
        });
      }

      var lockedObj = st.lockedChapter ? findChapterByNum(st.lockedChapter) : null;
      showDetail(lockedObj);

      if (targetEl && typeof targetEl.scrollIntoView === "function") {
        try { targetEl.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" }); } catch (_e) {}
      }
    }

    stageBridge.syncCatalog = syncCatalogVisualState;

    function render() {
      var filterRes = P3D.filterChapters(chapters, filterState);
      var shown = (filterRes && Array.isArray(filterRes.matchedChapters))
        ? filterRes.matchedChapters
        : chapters;
      var matched = Object.create(null);
      for (var m = 0; m < shown.length; m++) {
        matched[shown[m].num] = true;
      }
      filterState.matchedSet = matched;
      filterState.isFiltered = !!(filterRes && filterRes.isFiltered);

      var st = stageCtrl.getState();
      list.innerHTML = shown.map(function (c) {
        var isSel = st.lockedChapter === c.num ? " sel" : "";
        var isRecent = (!st.lockedChapter && recentReturnedChapter === c.num) ? " is-recent" : "";
        var subText = (c.tags && c.tags.length)
          ? c.tags.slice(0, 3).join(" · ")
          : ((c.short || "") + " · " + (c.pages || ""));
        var cNumInt = parseInt(c.num, 10);
        var cBadge = Number.isFinite(cNumInt) ? ("C" + cNumInt) : c.num;
        return '<button type="button" class="cat-item' + isSel + isRecent + '" data-num="' + esc(c.num) + '" aria-pressed="' + (isSel ? "true" : "false") + '" style="--cacc:' + esc(c.color) + '">' +
          '<span class="cat-code"><span class="cat-swatch" aria-hidden="true"></span>' + esc(cBadge) + '</span>' +
          '<span class="t">' + esc(c.title) + '<small>' + esc(subText) + '</small></span>' +
          '<span class="cat-arr" aria-hidden="true">›</span></button>';
      }).join("");
      if (empty) empty.style.display = shown.length ? "none" : "block";
      if (count) count.textContent = String(shown.length);

      syncFilterControlsUI(shown.length);
      Array.prototype.forEach.call(list.querySelectorAll(".cat-item"), wireChapterBtnEvents);
      syncCatalogVisualState({ scrollIntoView: false });
    }

    function resetAllFilters(opts) {
      filterState.chapterFilter = "all";
      filterState.tagFilter = "";
      filterState.query = "";
      if (search) search.value = "";
      stageCtrl.setHover(null, null);
      render();
      if (!(opts && opts.silentWake)) {
        if (stageBridge.syncHud) stageBridge.syncHud();
        if (stageBridge.wake) stageBridge.wake();
      }
    }
    stageBridge.resetFilters = resetAllFilters;

    if (resetFilterBtn && resetFilterBtn.addEventListener) {
      resetFilterBtn.addEventListener("click", function () {
        stageCtrl.unlock();
        resetAllFilters();
      });
    }

    /* 底部居中命令坞 C1–C8 / 全部 快速章节筛选与三维转镜 */
    if (cmdFiltersEl && cmdFiltersEl.addEventListener) {
      cmdFiltersEl.addEventListener("click", function (ev) {
        var chip = ev.target && ev.target.closest ? ev.target.closest("[data-ch-filter]") : null;
        if (!chip) return;
        var nextCode = P3D.normalizeChapterFilterCode(chip.getAttribute("data-ch-filter"));
        var currCode = P3D.normalizeChapterFilterCode(filterState.chapterFilter);
        if (nextCode === "all" || nextCode === currCode) {
          filterState.chapterFilter = "all";
          stageCtrl.unlock();
          stageCtrl.setHover(null, null);
          render();
          if (stageBridge.syncHud) stageBridge.syncHud();
          if (stageBridge.wake) stageBridge.wake();
          return;
        }
        filterState.chapterFilter = nextCode;
        stageCtrl.lockChapterDirect(nextCode);
        if (stageBridge.slewToChapter) stageBridge.slewToChapter(nextCode);
        render();
        if (stageBridge.syncHud) stageBridge.syncHud();
        if (stageBridge.wake) stageBridge.wake();
      });
    }

    /* 记录从详情区或卡片点击进入章节的返回上下文 */
    if (doc.addEventListener) {
      doc.addEventListener("click", function (ev) {
        var link = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
        if (!link) return;
        var href = link.getAttribute("href") || "";
        var m = href.match(/chapters\/(\d{2})-/);
        if (m && m[1]) {
          safeSessionSet("qm_last_chapter", m[1]);
        }
      });
    }

    if (search) {
      search.addEventListener("input", function () {
        filterState.query = search.value.trim();
        if (!filterState.query) {
          stageCtrl.setHover(null, null);
          render();
          if (stageBridge.syncHud) stageBridge.syncHud();
          if (stageBridge.wake) stageBridge.wake();
          return;
        }
        if ((window.innerWidth || 1440) > 1024 && !stageCtrl.getState().catalogExpanded) {
          setCatalogExpandedUnified(true);
        }
        render();
        var first = list.querySelector(".cat-item");
        if (first) {
          var firstNum = first.getAttribute("data-num");
          stageCtrl.setHover(firstNum, "search");
          if (stageBridge.slewToChapter) stageBridge.slewToChapter(firstNum);
          if (stageBridge.syncHud) stageBridge.syncHud();
          if (stageBridge.wake) stageBridge.wake();
        }
      });
      search.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          var first = list.querySelector(".cat-item");
          if (first) {
            ev.preventDefault();
            first.click();
          }
        } else if (ev.key === "Escape") {
          if (search.value) {
            search.value = "";
            filterState.query = "";
            stageCtrl.setHover(null, null);
            render();
            if (stageBridge.syncHud) stageBridge.syncHud();
            if (stageBridge.wake) stageBridge.wake();
          } else {
            search.blur();
            unlockUnifiedChapter();
          }
        }
      });
    }

    syncCatalogExpandedUI();
    renderSpine();
    renderTagGrid();
    render();
  }

  /* ---------- 首页顶栏互斥浮层（标签 / 术语 / 关于）与右侧学习路径抽屉状态机 ---------- */
  function initHomeOverlays() {
    var entries = {
      tag:   { btn: $("tagFilterBtn"), panel: $("tagPopover"),   isDrawer: false },
      gloss: { btn: $("glossBtn"),     panel: $("glossPopover"), isDrawer: false },
      about: { btn: $("aboutBtn"),     panel: $("aboutPopover"), isDrawer: false },
      path:  { btn: $("pathBtn"),      panel: $("pathDrawer"),   isDrawer: true }
    };
    var backdrop = $("drawerBackdrop");
    var pathCloseBtn = $("pathCloseBtn");
    var hasAny = false;
    for (var k in entries) {
      if (entries[k].btn && entries[k].panel) { hasAny = true; break; }
    }
    if (!hasAny) return;

    var activeKey = null;

    function closeAll(restoreFocus) {
      var prevKey = activeKey;
      activeKey = null;
      for (var id in entries) {
        var ent = entries[id];
        if (ent.panel && ent.panel.classList) ent.panel.classList.remove("is-open");
        if (ent.btn && ent.btn.setAttribute) ent.btn.setAttribute("aria-expanded", "false");
      }
      if (backdrop && backdrop.classList) backdrop.classList.remove("is-open");
      if (restoreFocus && prevKey && entries[prevKey] && entries[prevKey].btn && entries[prevKey].btn.focus) {
        try { entries[prevKey].btn.focus(); } catch (_e) {}
      }
    }

    function toggle(key) {
      if (activeKey === key) {
        closeAll(false);
        return;
      }
      closeAll(false);
      var ent = entries[key];
      if (!ent || !ent.panel) return;
      activeKey = key;
      if (ent.panel.classList) ent.panel.classList.add("is-open");
      if (ent.btn && ent.btn.setAttribute) ent.btn.setAttribute("aria-expanded", "true");
      if (ent.isDrawer && backdrop && backdrop.classList) {
        backdrop.classList.add("is-open");
      }
    }

    stageBridge.closeOverlays = closeAll;
    stageBridge.isOverlayOpen = function () { return !!activeKey; };

    Object.keys(entries).forEach(function (key) {
      var ent = entries[key];
      if (ent.btn && ent.btn.addEventListener) {
        ent.btn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          toggle(key);
        });
      }
    });

    if (pathCloseBtn && pathCloseBtn.addEventListener) {
      pathCloseBtn.addEventListener("click", function () {
        closeAll(true);
      });
    }
    if (backdrop && backdrop.addEventListener) {
      backdrop.addEventListener("click", function () {
        closeAll(false);
      });
    }

    if (doc.querySelectorAll) {
      Array.prototype.forEach.call(doc.querySelectorAll("[data-close-pop]"), function (b) {
        b.addEventListener("click", function () {
          closeAll(true);
        });
      });
    }

    if (doc.addEventListener) {
      doc.addEventListener("click", function (ev) {
        if (!activeKey) return;
        var ent = entries[activeKey];
        if (!ent || ent.isDrawer) return;
        var t = ev.target;
        if (ent.panel && ent.panel.contains && ent.panel.contains(t)) return;
        if (ent.btn && ent.btn.contains && ent.btn.contains(t)) return;
        closeAll(false);
      });
    }
  }

  /* ---------- 首屏下方章节与实验卡片掠射镜面高光（保持栅格几何笔直不倾斜） ---------- */
  function initSpatialCards() {
    if (reduceMotion || !doc.querySelectorAll) return;
    var cards = doc.querySelectorAll(".home-below .card, .home-below .clean-card, .home-below .lab-entry");
    Array.prototype.forEach.call(cards, function (card) {
      card.addEventListener("pointermove", function (ev) {
        var r = card.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0)) return;
        var ux = (ev.clientX - r.left) / r.width;
        var uy = (ev.clientY - r.top) / r.height;
        card.style.setProperty("--gx", (ux * 100).toFixed(1) + "%");
        card.style.setProperty("--gy", (uy * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--gx", "88%");
        card.style.setProperty("--gy", "0%");
      });
    });
  }

  /* ---------- 入场显现 ---------- */
  function initReveal() {
    if (!doc.querySelectorAll) return;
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

  /* ---------- 当前章节导航高亮与访问上下文写入 ---------- */
  function initNav() {
    var path = (window.location && window.location.pathname) || "";
    var chMatch = path.match(/chapters\/(\d{2})-/);
    if (chMatch && chMatch[1]) {
      safeSessionSet("qm_last_chapter", chMatch[1]);
    }
    if (!doc.querySelectorAll) return;
    Array.prototype.forEach.call(doc.querySelectorAll(".chapter-nav a"), function (a) {
      var href = a.getAttribute("href") || "";
      if (href && path.indexOf(href.replace(/^\.\.\//, "").split("/")[0]) !== -1) {
        a.classList.add("active");
      }
    });
  }

  /* ---------- 章节门户 ?ret=M* 返回高亮定位 ---------- */
  function initChapterReturnHighlight() {
    if (!doc.querySelector || !window.location || !window.location.search) return;
    var ret = "";
    try {
      ret = new URLSearchParams(window.location.search).get("ret") || "";
    } catch (_e) {
      return;
    }
    ret = String(ret).trim().toUpperCase();
    if (!/^M\d{1,2}$/.test(ret)) return;
    var card = doc.querySelector('.lab-card-3d[data-mx="' + ret + '"]') || $("mod-" + ret);
    if (!card) return;
    if (card.classList) card.classList.add("is-returned");
    if (typeof card.scrollIntoView === "function") {
      setTimeout(function () {
        try {
          card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        } catch (_e) {}
      }, 80);
    }
  }

  function boot() {
    if ($("catalog") && typeof stageCtrl.setCatalogExpanded === "function") {
      var savedOpen = safeSessionGet("qm_cat_open");
      var defaultOpen = (window.innerWidth || 1440) > 1024 ? (savedOpen !== "0") : false;
      stageCtrl.setCatalogExpanded(defaultOpen);
    }
    initHomeOverlays();
    initAtomMap();
    initCatalog();
    initSpatialCards();
    initReveal();
    initNav();
    initChapterReturnHighlight();
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
