/* Quantum Mechanics · Multi-Scale 3D Physics & Perspective Projection Kernel
 * Zero external dependencies. Runs identically in browser (window.QMPhysics3D) and Node unit tests.
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QMPhysics3D = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this), function () {
  "use strict";

  var PI = Math.PI;
  var TAU = PI * 2;
  var THIRD_PI = PI / 3;
  var TWO_THIRD_PI = (2 * PI) / 3;

  /* 确定性伪随机数发生器 (Mulberry32)，保证三维电子云蒙特卡洛采样跨帧可复现且平滑形变 */
  function createRng(seed) {
    var a = (seed >>> 0) || 1337;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* 精确归一化氢原子径向波函数 R_{nl}(r)（原子单位 a0 = 1）：∫_0^∞ r^2 |R_{nl}(r)|^2 dr = 1 */
  function radialR(n, l, r) {
    if (!(r >= 0)) return 0;
    if (n === 1 && l === 0) return 2 * Math.exp(-r);
    if (n === 2 && l === 0) return (1 / (2 * Math.SQRT2)) * (2 - r) * Math.exp(-r * 0.5);
    if (n === 2 && l === 1) return (1 / (2 * Math.sqrt(6))) * r * Math.exp(-r * 0.5);
    if (n === 3 && l === 0) return (2 / (81 * Math.sqrt(3))) * (27 - 18 * r + 2 * r * r) * Math.exp(-r / 3);
    if (n === 3 && l === 1) return (4 / (81 * Math.sqrt(6))) * (6 * r - r * r) * Math.exp(-r / 3);
    if (n === 3 && l === 2) return (4 / (81 * Math.sqrt(30))) * r * r * Math.exp(-r / 3);
    return 0;
  }

  /* 精确标准正交实球谐函数 Y_{lm}(θ, φ)：∫ |Y_{lm}|^2 dΩ = 1 */
  function realSphericalHarmonic(l, m, cosTheta, phi) {
    var ct = Math.max(-1, Math.min(1, cosTheta));
    var st2 = Math.max(0, 1 - ct * ct);
    var st = Math.sqrt(st2);
    if (l === 0) {
      return 0.5 / Math.sqrt(PI);
    }
    if (l === 1) {
      var c1 = Math.sqrt(3 / (4 * PI));
      if (m === 0) return c1 * ct;
      if (m === 1) return c1 * st * Math.cos(phi);
      return c1 * st * Math.sin(phi);
    }
    if (l === 2) {
      if (m === 0) return Math.sqrt(5 / (16 * PI)) * (3 * ct * ct - 1);
      var c21 = Math.sqrt(15 / (4 * PI));
      if (m === 1) return c21 * st * ct * Math.cos(phi);
      if (m === -1) return c21 * st * ct * Math.sin(phi);
      var c22 = Math.sqrt(15 / (16 * PI));
      if (m === 2) return c22 * st2 * Math.cos(2 * phi);
      return c22 * st2 * Math.sin(2 * phi);
    }
    return 0;
  }

  /* 三维空间含符号波函数 ψ_{nlm}(x, y, z)（y 轴向上为量子化极轴 z_phys） */
  function psi3D(n, l, m, x, y, z) {
    /* 采用物理极轴沿屏幕垂直方向 y_up（即 z_phys = -y_screen 或 +y_world），此处约定 world y 为量子化极轴 */
    var r = Math.sqrt(x * x + y * y + z * z);
    if (r < 1e-7) {
      return radialR(n, l, 0) * realSphericalHarmonic(l, m, 1, 0);
    }
    var cosTheta = y / r;
    var phi = Math.atan2(z, x);
    return radialR(n, l, r) * realSphericalHarmonic(l, m, cosTheta, phi);
  }

  var cdfCache = {};
  function buildRadialCDF(n, l) {
    var key = n + ":" + l;
    if (cdfCache[key]) return cdfCache[key];
    var rMax = n === 1 ? 7.5 : (n === 2 ? 16.0 : 28.0);
    var steps = 420;
    var dr = rMax / steps;
    var arr = new Array(steps + 1);
    var sum = 0;
    arr[0] = { r: 0, c: 0 };
    for (var i = 1; i <= steps; i++) {
      var rMid = (i - 0.5) * dr;
      var rv = radialR(n, l, rMid);
      var prob = rMid * rMid * rv * rv * dr;
      sum += prob;
      arr[i] = { r: i * dr, c: sum };
    }
    var norm = sum > 0 ? sum : 1;
    for (var j = 1; j <= steps; j++) {
      arr[j].c /= norm;
    }
    cdfCache[key] = { arr: arr, rMax: rMax };
    return cdfCache[key];
  }

  function sampleRadiusFromCDF(cdfObj, u) {
    var arr = cdfObj.arr;
    var lo = 0, hi = arr.length - 1;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (arr[mid].c < u) lo = mid + 1;
      else hi = mid;
    }
    var idx = Math.max(1, lo);
    var prev = arr[idx - 1];
    var curr = arr[idx];
    var span = Math.max(1e-12, curr.c - prev.c);
    var t = Math.max(0, Math.min(1, (u - prev.c) / span));
    return prev.r + (curr.r - prev.r) * t;
  }

  function maxSphericalHarmonicSq(l, m) {
    if (l === 0) return 1 / (4 * PI);
    if (l === 1) return 3 / (4 * PI);
    if (l === 2) {
      if (m === 0) return (5 / (16 * PI)) * 4; /* ct = ±1 => (3-1)^2 = 4 */
      return 15 / (16 * PI); /* max of sin^2 cos^2 is 1/4 => 15/(4π)*1/4 = 15/(16π); sin^4 is 1 => 15/(16π) */
    }
    return 1;
  }

  /* 严格遵循 |ψ_{nlm}(r,θ,φ)|^2 = r^2|R_{nl}(r)|^2 dr · |Y_{lm}(θ,φ)|^2 dΩ 的三维蒙特卡洛体采样
   * 输出归一化至视觉世界半径 [-1, 1] 附近的三维点集，保留真实相位符号 sign = sgn(ψ)
   */
  var cloudCache = {};
  function sampleOrbitalCloud(n, l, m, count, seed) {
    var total = Math.max(16, count || 1200);
    var key = [n, l, m, total, seed || 2026].join(":");
    if (cloudCache[key]) return cloudCache[key];

    var rng = createRng((seed || 2026) + n * 97 + l * 31 + (m + 4) * 13);
    var cdfObj = buildRadialCDF(n, l);
    var ySqMax = maxSphericalHarmonicSq(l, m) * 1.002;
    /* Characteristic visual radius normalization so n=1,2,3 fit comfortably in 3D viewport while preserving nodal ratios */
    var rNorm = n === 1 ? 3.1 : (n === 2 ? 8.2 : 16.8);
    var pts = [];

    for (var i = 0; i < total; i++) {
      var r = sampleRadiusFromCDF(cdfObj, rng());
      var ct = 0, phi = 0, yVal = 0;
      for (var attempt = 0; attempt < 64; attempt++) {
        ct = 1 - 2 * rng();
        phi = TAU * rng();
        yVal = realSphericalHarmonic(l, m, ct, phi);
        if (rng() * ySqMax <= yVal * yVal) {
          break;
        }
      }
      var st = Math.sqrt(Math.max(0, 1 - ct * ct));
      var rVal = radialR(n, l, r);
      var psiVal = rVal * yVal;
      var sign = psiVal >= 0 ? 1 : -1;
      var rn = r / rNorm;
      pts.push({
        /* World coords: y is vertical quantization axis (+z_phys upward = -y_screen, handled in projection) */
        x: rn * st * Math.cos(phi),
        y: rn * ct,
        z: rn * st * Math.sin(phi),
        rBohr: r,
        cosTheta: ct,
        sign: sign,
        weight: Math.min(1, Math.sqrt(Math.abs(psiVal)) * (n === 1 ? 1.4 : (n === 2 ? 2.6 : 4.2)))
      });
    }

    cloudCache[key] = pts;
    return pts;
  }

  /* 格点 QCD 三夸克重子禁闭弦：精确三维 Fermat-Torricelli / Steiner 120° Y 型弦结点求解
   * 最小化 V_QCD = σ Σ_{i=1}^3 |r_i - r_Y|。当三角形所有内角 < 120° 时三条色流管互成精确 120°；
   * 若某内角 >= 120°，极值点精确退化至该钝角夸克顶点。
   */
  function computeSteinerPoint3D(p1, p2, p3) {
    var a = Math.hypot(p2.x - p3.x, p2.y - p3.y, p2.z - p3.z);
    var b = Math.hypot(p3.x - p1.x, p3.y - p1.y, p3.z - p1.z);
    var c = Math.hypot(p1.x - p2.x, p1.y - p2.y, p1.z - p2.z);

    if (a < 1e-7 || b < 1e-7 || c < 1e-7) {
      return {
        x: (p1.x + p2.x + p3.x) / 3,
        y: (p1.y + p2.y + p3.y) / 3,
        z: (p1.z + p2.z + p3.z) / 3
      };
    }

    var cosA = Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)));
    var cosB = Math.max(-1, Math.min(1, (a * a + c * c - b * b) / (2 * a * c)));
    var cosC = Math.max(-1, Math.min(1, (a * a + b * b - c * c) / (2 * a * b)));

    if (cosA <= -0.5) return { x: p1.x, y: p1.y, z: p1.z };
    if (cosB <= -0.5) return { x: p2.x, y: p2.y, z: p2.z };
    if (cosC <= -0.5) return { x: p3.x, y: p3.y, z: p3.z };

    var angA = Math.acos(cosA);
    var angB = Math.acos(cosB);
    var angC = Math.acos(cosC);

    var sA = Math.sin(angA + THIRD_PI);
    var sB = Math.sin(angB + THIRD_PI);
    var sC = Math.sin(angC + THIRD_PI);

    if (Math.abs(sA) < 1e-8 || Math.abs(sB) < 1e-8 || Math.abs(sC) < 1e-8) {
      return {
        x: (p1.x + p2.x + p3.x) / 3,
        y: (p1.y + p2.y + p3.y) / 3,
        z: (p1.z + p2.z + p3.z) / 3
      };
    }

    var w1 = a / sA;
    var w2 = b / sB;
    var w3 = c / sC;
    var wSum = w1 + w2 + w3;

    return {
      x: (w1 * p1.x + w2 * p2.x + w3 * p3.x) / wSum,
      y: (w1 * p1.y + w2 * p2.y + w3 * p3.y) / wSum,
      z: (w1 * p1.z + w2 * p2.z + w3 * p3.z) / wSum
    };
  }

  /* 量子角动量 / 自旋测不准进动半顶角：cos θ = m_s / √(s(s+1))
   * 对 s = 1/2, m_s = +1/2，|S| = √3/2 ħ，θ = arccos(1/√3) ≈ 54.7356°
   */
  function spinConeHalfAngle(s, ms) {
    var mag = Math.sqrt(Math.max(1e-12, s * (s + 1)));
    var ratio = Math.max(-1, Math.min(1, ms / mag));
    return Math.acos(ratio);
  }

  /* 三维正交相机旋转与透视投影
   * 输入世界坐标 pt = {x, y, z}（y 为向上量子化极轴，屏幕纵轴向下故 sy = cy - yCam * persp）
   * zCam < 0 表示靠近观察者（前景放大 s > 1），zCam > 0 表示远离观察者（远景缩小 s < 1 并叠加景深雾化）
   */
  function projectPoint3D(pt, yaw, pitch, focalLength, cx, cy, worldRadius) {
    var f = Math.max(120, Number.isFinite(focalLength) ? focalLength : 620);
    var R = Math.max(1, Number.isFinite(worldRadius) ? worldRadius : 200);
    var cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    var cpitch = Math.cos(pitch), spitch = Math.sin(pitch);

    var wx = pt.x * R;
    var wy = pt.y * R;
    var wz = pt.z * R;

    /* 1. 绕垂直极轴 Y 偏航旋转 (yaw) */
    var x1 = wx * cyaw + wz * syaw;
    var z1 = -wx * syaw + wz * cyaw;

    /* 2. 绕水平轴 X 俯仰旋转 (pitch) */
    var y2 = wy * cpitch - z1 * spitch;
    var zCam = wy * spitch + z1 * cpitch;

    var denom = Math.max(f * 0.22, f + zCam);
    var scale = f / denom;

    /* 归一化深度雾化因子：前景 zCam < 0 接近 1.0，背面远景平滑衰减至 ~0.28 */
    var depthNorm = zCam / Math.max(1, R);
    var fog = Math.max(0.24, Math.min(1.18, 0.80 - 0.36 * depthNorm));

    return {
      sx: cx + x1 * scale,
      sy: cy - y2 * scale,
      zCam: zCam,
      scale: scale,
      fog: fog
    };
  }

  /* 八章三维空间球壳锚点与对应真实物理尺度/量子态配置
   * 采用黄金角三维球面螺旋 + 双量子壳层分布，任意三维旋转视角下均立体错落、互不重叠
   */
  var CHAPTER_CONFIGS = {
    "01": {
      n: 1, l: 0, m: 0,
      scaleTarget: 0.0,
      pos3D: { x: -0.97, y: 0.53, z: -0.21 },
      readout: "原子尺度 0.1 nm · 氢基态 1s 概率云 |ψ|² 与德布罗意驻波 2πr = nλ"
    },
    "02": {
      n: 2, l: 1, m: 0,
      scaleTarget: 0.0,
      pos3D: { x: 0.70, y: 0.09, z: 0.92 },
      readout: "原子尺度 0.1 nm · 2p_z 态波函数正负相位 (±ψ) 与赤道节面 z = 0"
    },
    "03": {
      n: 2, l: 0, m: 0,
      scaleTarget: 0.06,
      pos3D: { x: 1.10, y: -0.32, z: 0.29 },
      readout: "原子尺度 0.1 nm · 2s 束缚态径向球节面 R(2a₀) = 0 与内外反相壳层"
    },
    "04": {
      n: 3, l: 2, m: 0,
      scaleTarget: 0.48,
      pos3D: { x: 0.76, y: -0.65, z: -0.49 },
      readout: "核子尺度 1 fm · 角动量算符不对易测不准锥 [L_x, L_y] = iħL_z"
    },
    "05": {
      n: 3, l: 2, m: 0,
      scaleTarget: 0.0,
      pos3D: { x: -0.25, y: 0.76, z: 0.96 },
      readout: "原子尺度 0.1 nm · 中心力场 3d_z² 态 |ψ|² 与双圆锥节面 cos²θ = 1/3"
    },
    "06": {
      n: 2, l: 1, m: 1,
      scaleTarget: 0.55,
      pos3D: { x: -0.74, y: -0.20, z: -0.89 },
      readout: "核子尺度 1 fm · 希尔伯特正交基矢完备性 Σ|k⟩⟨k| = I 与表象投影"
    },
    "07": {
      n: 3, l: 2, m: 2,
      scaleTarget: 0.04,
      pos3D: { x: 0.26, y: 0.34, z: -0.89 },
      readout: "原子尺度 0.1 nm · 微扰对称破缺 3d_{x²−y²} 四叶反相云与简并分裂"
    },
    "08": {
      n: 3, l: 2, m: 0,
      scaleTarget: 0.96,
      pos3D: { x: -0.89, y: -0.88, z: 0.57 },
      readout: "夸克尺度 <1 fm · 自旋 1/2 拉莫尔进动 (54.7°) 与质子 uud Y 型色流管"
    }
  };

  /* 闲置跨尺度自动演化读数 */
  function scaleReadoutForPhase(scalePhase, orbLabel) {
    if (scalePhase < 0.34) {
      return "原子尺度 0.1 nm · 氢原子 " + (orbLabel || "3d_z²") + " 三维概率密度 |ψ|² 与相位节面";
    }
    if (scalePhase < 0.72) {
      return "核子尺度 1 fm · 原子核费米团簇 (p·n) 汤川势场与自旋拉莫尔进动 (54.7°)";
    }
    return "夸克尺度 <1 fm · 核子内部 uud 三色价夸克与 QCD 120° Y 型胶子色流管禁闭";
  }

  /* 将任意弧度归一化至 [-π, π]，确保镜头转镜始终沿最短球面优弧平滑旋转 */
  function normalizeAngle(rad) {
    if (!Number.isFinite(rad)) return 0;
    var a = rad % TAU;
    if (a > PI) a -= TAU;
    if (a < -PI) a += TAU;
    return a;
  }

  function shortestAngleDelta(fromRad, toRad) {
    return normalizeAngle(toRad - fromRad);
  }

  /* 计算将指定三维章节锚点旋转至正前景无遮挡最佳观察位（zCam < 0，略偏左避开右侧目录抽屉）的相机欧拉角 */
  function computeAnchorFrontPose(pos3D, azimuthBias) {
    var p = pos3D || { x: 0, y: 0, z: -1 };
    var px = Number.isFinite(p.x) ? p.x : 0;
    var py = Number.isFinite(p.y) ? p.y : 0;
    var pz = Number.isFinite(p.z) ? p.z : -1;
    var rXZ = Math.hypot(px, pz);
    var bias = Number.isFinite(azimuthBias) ? azimuthBias : 0.18;
    var targetYaw = rXZ > 1e-5 ? normalizeAngle(Math.atan2(px, -pz) + bias) : 0;
    var rawPitch = -Math.atan2(py, Math.max(0.25, rXZ)) * 0.42 + 0.10;
    var targetPitch = Math.max(-0.42, Math.min(0.46, rawPitch));
    return { yaw: targetYaw, pitch: targetPitch };
  }

  /* 光标接近三维锚点时的自动刹停系数：返回 0 表示完全稳住静止，返回 1 表示正常自由进动 */
  function computeProximityBrake(minDistPx, stateFlags) {
    var flags = stateFlags || {};
    if (flags.isDragging || flags.isLocked || flags.isHovered || flags.isCatalogHover) {
      return 0;
    }
    if (!Number.isFinite(minDistPx)) return 1;
    var inner = 36;
    var outer = 92;
    if (minDistPx <= inner) return 0;
    if (minDistPx >= outer) return 1;
    var u = (minDistPx - inner) / (outer - inner);
    return u * u * (3 - 2 * u);
  }

  var SCALE_MODE_TARGETS = {
    atomic: 0.0,
    nuclear: 0.50,
    qcd: 0.96
  };

  /* 三维舞台与右侧粒子谱 100% 双向对称的“单击锁定预览 -> 二次点击进入”状态机 */
  function createStageController(initialOpts) {
    var opts = initialOpts || {};
    var state = {
      scaleMode: opts.scaleMode || "auto",
      hoveredChapter: null,
      lockedChapter: opts.lockedChapter || null,
      hoverSource: null,
      dragTravel: 0,
      isDragging: false,
      catalogExpanded: !!opts.catalogExpanded
    };
    var DRAG_THRESHOLD = 5;

    function activeFocusChapter() {
      return state.hoveredChapter || state.lockedChapter || null;
    }

    return {
      getState: function () {
        return {
          scaleMode: state.scaleMode,
          hoveredChapter: state.hoveredChapter,
          lockedChapter: state.lockedChapter,
          hoverSource: state.hoverSource,
          focusChapter: activeFocusChapter(),
          isDragging: state.isDragging,
          dragTravel: state.dragTravel,
          catalogExpanded: state.catalogExpanded
        };
      },
      beginDrag: function () {
        state.isDragging = true;
        state.dragTravel = 0;
      },
      addDragDelta: function (dx, dy) {
        var step = Math.hypot(dx || 0, dy || 0);
        state.dragTravel += step;
        return state.dragTravel;
      },
      endDrag: function () {
        var wasDragGesture = state.dragTravel >= DRAG_THRESHOLD;
        state.isDragging = false;
        return wasDragGesture;
      },
      wasRecentDrag: function () {
        return state.dragTravel >= DRAG_THRESHOLD;
      },
      clearDragTravel: function () {
        state.dragTravel = 0;
      },
      setHover: function (chapterNum, source) {
        state.hoveredChapter = chapterNum || null;
        state.hoverSource = chapterNum ? (source || "canvas") : null;
        return state.hoveredChapter;
      },
      selectChapter: function (chapterNum) {
        if (!chapterNum) return { action: "noop", chapter: null };
        if (state.dragTravel >= DRAG_THRESHOLD) {
          return { action: "ignored-drag", chapter: state.lockedChapter };
        }
        if (state.lockedChapter === chapterNum) {
          return { action: "navigate", chapter: chapterNum };
        }
        state.lockedChapter = chapterNum;
        return { action: "lock", chapter: chapterNum };
      },
      lockChapterDirect: function (chapterNum) {
        state.lockedChapter = chapterNum || null;
        return state.lockedChapter;
      },
      unlock: function () {
        var prev = state.lockedChapter;
        state.lockedChapter = null;
        return prev;
      },
      setScaleMode: function (mode) {
        if (mode === "auto" || mode === "atomic" || mode === "nuclear" || mode === "qcd") {
          state.scaleMode = mode;
        }
        return state.scaleMode;
      },
      setCatalogExpanded: function (expanded) {
        state.catalogExpanded = !!expanded;
        return state.catalogExpanded;
      },
      toggleCatalogExpanded: function () {
        state.catalogExpanded = !state.catalogExpanded;
        return state.catalogExpanded;
      }
    };
  }

  /* 规范化章节筛选码（支持 "all" / "" / "C1".."C8" / "1".."8" / "01".."08"） */
  function normalizeChapterFilterCode(raw) {
    if (!raw) return "all";
    var s = String(raw).trim().toLowerCase();
    if (!s || s === "all" || s === "全部") return "all";
    var m = s.match(/^c?0?([1-9]\d*)$/);
    if (!m) return s;
    var n = parseInt(m[1], 10);
    return n < 10 ? ("0" + n) : String(n);
  }

  /* 提取全书去重核心物理概念标签（用于首页顶栏“标签”下拉筛选器） */
  function extractConceptTags(chapters) {
    var list = Array.isArray(chapters) ? chapters : [];
    var seen = {};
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
  }

  /* 多维章节检索与筛选纯函数（同时支持命令坞 C1–C8、顶栏概念标签与关键词检索） */
  function filterChapters(chapters, criteria) {
    var list = Array.isArray(chapters) ? chapters : [];
    var crit = criteria || {};
    var chCode = normalizeChapterFilterCode(crit.chapterFilter);
    var tag = crit.tagFilter ? String(crit.tagFilter).trim() : "";
    var q = crit.query ? String(crit.query).trim().toLowerCase() : "";

    var matched = [];
    var nums = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!c) continue;
      if (chCode !== "all" && c.num !== chCode) continue;
      if (tag && (!Array.isArray(c.tags) || c.tags.indexOf(tag) === -1)) continue;
      if (q) {
        var idxCode = "c" + parseInt(c.num || "0", 10);
        var hay = [
          c.num || "",
          idxCode,
          c.title || "",
          c.short || "",
          c.pages || "",
          (c.tags || []).join(" "),
          c.summary || ""
        ].join(" ").toLowerCase();
        if (hay.indexOf(q) === -1) continue;
      }
      matched.push(c);
      if (c.num) nums.push(c.num);
    }

    return {
      matchedChapters: matched,
      matchedNums: nums,
      totalCount: list.length,
      matchCount: matched.length,
      isFiltered: chCode !== "all" || !!tag || !!q
    };
  }

  return {
    TWO_THIRD_PI: TWO_THIRD_PI,
    SCALE_MODE_TARGETS: SCALE_MODE_TARGETS,
    radialR: radialR,
    realSphericalHarmonic: realSphericalHarmonic,
    psi3D: psi3D,
    sampleOrbitalCloud: sampleOrbitalCloud,
    computeSteinerPoint3D: computeSteinerPoint3D,
    spinConeHalfAngle: spinConeHalfAngle,
    projectPoint3D: projectPoint3D,
    normalizeAngle: normalizeAngle,
    shortestAngleDelta: shortestAngleDelta,
    computeAnchorFrontPose: computeAnchorFrontPose,
    computeProximityBrake: computeProximityBrake,
    createStageController: createStageController,
    normalizeChapterFilterCode: normalizeChapterFilterCode,
    extractConceptTags: extractConceptTags,
    filterChapters: filterChapters,
    CHAPTER_CONFIGS: CHAPTER_CONFIGS,
    scaleReadoutForPhase: scaleReadoutForPhase
  };
});
