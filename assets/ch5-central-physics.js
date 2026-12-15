/* ============================================================================
 * ch5-central-physics.js · 第 5 章 中心力场与氢原子纯 JS 量子物理计算引擎
 * 覆盖模块：
 *   M15 球谐函数与角动量空间量子化
 *   M16 氢原子 3D 解析波函数（n <= 4）与蒙特卡洛电子云采样
 *   M17 有效势、径向期望与三维球方势阱 s 态束缚能级
 *   M18 氢原子光谱跃迁与正常塞曼效应（精确 3 线分裂）
 * 零外部依赖；浏览器挂载 window.QM_CH5_PHYSICS，Node 通过 module.exports 导出。
 * ============================================================================ */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QM_CH5_PHYSICS = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this), function () {
  "use strict";

  var PI = Math.PI;
  var TAU = PI * 2;

  /* CODATA 2018/2022 精确物理常数（用于原子单位与光谱/塞曼 SI 换算） */
  var CONSTANTS = {
    RYDBERG_EV: 13.605693122994,          // R_∞ hc (eV)
    HC_EV_NM: 1239.841984332,             // hc (eV·nm)
    C_M_S: 299792458,                     // 光速 (m/s)
    H_J_S: 6.62607015e-34,                // 普朗克常数 (J·s)
    HBAR_J_S: 1.054571817e-34,            // 约化普朗克常数 (J·s)
    E_CHARGE_C: 1.602176634e-19,          // 元电荷 (C)
    MU_B_J_T: 9.2740100783e-24,           // 玻尔磁子 (J/T)
    MU_B_EV_T: 5.7883818060e-5,           // 玻尔磁子 (eV/T)
    LARMOR_HZ_PER_T: 9.2740100783e-24 / 6.62607015e-34, // μ_B / h ≈ 1.3996244936e10 Hz/T
    A0_M: 5.29177210903e-11               // 玻尔半径 (m)
  };

  /* 预计算阶乘表（支持至 20!，超出按需递推） */
  var FACT_TABLE = [1];
  for (var fi = 1; fi <= 20; fi++) {
    FACT_TABLE[fi] = FACT_TABLE[fi - 1] * fi;
  }
  function factorial(n) {
    if (!Number.isInteger(n) || n < 0) return NaN;
    if (n < FACT_TABLE.length) return FACT_TABLE[n];
    var res = FACT_TABLE[FACT_TABLE.length - 1];
    for (var i = FACT_TABLE.length; i <= n; i++) res *= i;
    return res;
  }

  /* 确定性伪随机数发生器 (Mulberry32)，确保电子云采样跨帧/跨平台完全可复现 */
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

  /* ==========================================================================
   * M15: 球谐函数与角动量空间量子化
   * ========================================================================== */

  /**
   * 缔合勒让德多项式 P_l^{mAbs}(x)（无 Condon-Shortley 相位，即 Ferrers 约定：
   * P_l^m(x) = (1 - x^2)^{m/2} d^m P_l(x)/dx^m，与曾谨言教材及实球谐函数正号约定一致；
   * 复球谐函数 complexSphericalHarmonic 显式引入标准 (-1)^m Condon-Shortley 相位）。
   * 通用递推精确支持 l = 0..4 及更高阶。
   */
  function assocLegendre(l, mAbs, x) {
    if (!Number.isInteger(l) || !Number.isInteger(mAbs) || l < 0 || mAbs < 0 || mAbs > l) {
      return 0;
    }
    var xc = Math.max(-1, Math.min(1, x));
    var pmm = 1.0;
    if (mAbs > 0) {
      var somx2 = Math.sqrt(Math.max(0, 1 - xc * xc));
      var odd = 1.0;
      for (var i = 1; i <= mAbs; i++) {
        pmm *= odd * somx2;
        odd += 2.0;
      }
    }
    if (l === mAbs) return pmm;

    var pmmp1 = xc * (2 * mAbs + 1) * pmm;
    if (l === mAbs + 1) return pmmp1;

    var pll = 0;
    for (var ll = mAbs + 2; ll <= l; ll++) {
      pll = ((2 * ll - 1) * xc * pmmp1 - (ll + mAbs - 1) * pmm) / (ll - mAbs);
      pmm = pmmp1;
      pmmp1 = pll;
    }
    return pll;
  }

  function shNormFactor(l, mAbs) {
    return Math.sqrt(((2 * l + 1) / (4 * PI)) * (factorial(l - mAbs) / factorial(l + mAbs)));
  }

  /**
   * 精确标准正交实球谐函数 Y_{l,m}(θ, φ)，满足 ∫ |Y_{l,m}|^2 dΩ = 1。
   * 对 l <= 2 与 qm-physics3d.js 逐项完全一致（p_x, p_y, p_z, d_{z^2}, d_{xz}, d_{yz}, d_{x^2-y^2}, d_{xy}），
   * 并通用精确支持 l = 0..4 及更高角动量。
   * 参数 theta ∈ [0, π] 为极角（弧度），phi 为方位角（弧度）。
   */
  function realSphericalHarmonic(l, m, theta, phi) {
    if (!Number.isInteger(l) || !Number.isInteger(m) || l < 0 || Math.abs(m) > l) {
      return 0;
    }
    var mAbs = Math.abs(m);
    var norm = shNormFactor(l, mAbs);
    var plm = assocLegendre(l, mAbs, Math.cos(theta));
    if (m === 0) return norm * plm;
    if (m > 0) return Math.SQRT2 * norm * plm * Math.cos(mAbs * phi);
    return Math.SQRT2 * norm * plm * Math.sin(mAbs * phi);
  }

  /**
   * 精确标准正交复球谐函数 Y_l^m(θ, φ)（采用量子力学标准 Condon-Shortley 相位）：
   *   m >= 0: Y_l^m = (-1)^m sqrt((2l+1)/(4π) * (l-m)!/(l+m)!) P_l^m(cosθ) e^{i m φ}
   *   m <  0: Y_l^m = (-1)^|m| (Y_l^|m|)^* = sqrt((2l+1)/(4π) * (l-|m|)!/(l+|m|)!) P_l^|m|(cosθ) e^{i m φ}
   * 满足 ∫ (Y_l^m)^* Y_{l'}^{m'} dΩ = δ_{ll'} δ_{mm'} 与升降算符标准相位关系。
   */
  function complexSphericalHarmonic(l, m, theta, phi) {
    if (!Number.isInteger(l) || !Number.isInteger(m) || l < 0 || Math.abs(m) > l) {
      return { re: 0, im: 0, abs: 0, prob: 0, phase: 0 };
    }
    var mAbs = Math.abs(m);
    var cs = (m > 0 && (m % 2 === 1)) ? -1 : 1;
    var amp = cs * shNormFactor(l, mAbs) * assocLegendre(l, mAbs, Math.cos(theta));
    var ang = m * phi;
    var re = amp * Math.cos(ang);
    var im = amp * Math.sin(ang);
    var abs = Math.abs(amp);
    return {
      re: re,
      im: im,
      abs: abs,
      prob: abs * abs,
      phase: Math.atan2(im, re)
    };
  }

  /**
   * 角动量空间量子化进动锥几何参数（支持轨道角动量整数 l 与自旋半整数 s）：
   *   |L| = sqrt(l(l+1)) ħ, L_z = m ħ, L_⊥ = sqrt(l(l+1) - m^2) ħ, cosθ = m / sqrt(l(l+1))
   */
  function angularMomentumCone(l, m, hbar) {
    var hb = (typeof hbar === "number" && hbar > 0) ? hbar : 1;
    var lVal = Math.max(0, Number(l) || 0);
    var mVal = Number(m) || 0;
    var Lmag = Math.sqrt(lVal * (lVal + 1)) * hb;
    var Lz = mVal * hb;
    var Lperp = Math.sqrt(Math.max(0, lVal * (lVal + 1) - mVal * mVal)) * hb;
    var cosTheta = Lmag > 0 ? Math.max(-1, Math.min(1, Lz / Lmag)) : 0;
    var thetaRad = Lmag > 0 ? Math.acos(cosTheta) : 0;
    var thetaDeg = (thetaRad * 180) / PI;
    return {
      l: lVal,
      m: mVal,
      hbar: hb,
      Lmag: Lmag,
      Lz: Lz,
      Lperp: Lperp,
      cosTheta: cosTheta,
      thetaRad: thetaRad,
      thetaDeg: thetaDeg
    };
  }

  /* ==========================================================================
   * M16: 氢原子 3D 解析波函数（n <= 4 及一般 n）与电子云采样
   * ========================================================================== */

  /**
   * 广义拉盖尔多项式 L_k^{(α)}(x)（标准 DLMF / 物理学归一化）：
   *   L_0^{(α)}(x) = 1
   *   L_1^{(α)}(x) = 1 + α - x
   *   (j+1) L_{j+1}^{(α)}(x) = (2j + 1 + α - x) L_j^{(α)}(x) - (j + α) L_{j-1}^{(α)}(x)
   */
  function genLaguerre(k, alpha, x) {
    if (!Number.isInteger(k) || k < 0) return 0;
    if (k === 0) return 1;
    var L0 = 1;
    var L1 = 1 + alpha - x;
    if (k === 1) return L1;
    var Lprev = L0;
    var Lcurr = L1;
    for (var j = 1; j < k; j++) {
      var Lnext = ((2 * j + 1 + alpha - x) * Lcurr - (j + alpha) * Lprev) / (j + 1);
      Lprev = Lcurr;
      Lcurr = Lnext;
    }
    return Lcurr;
  }

  /**
   * 类氢原子精确归一化径向波函数 R_{nl}(r; Z)（原子单位 a_0 = 1）：
   *   ∫_0^∞ r^2 |R_{nl}(r; Z)|^2 dr = 1
   * 精确支持 n = 1..4（及任意正整数 n >= 1, 0 <= l < n）。
   */
  function radialR(n, l, r, Z) {
    var zVal = (typeof Z === "number" && Z > 0) ? Z : 1;
    if (!Number.isInteger(n) || !Number.isInteger(l) || n < 1 || l < 0 || l >= n) return 0;
    if (!(r >= 0)) return 0;
    var scale = (2 * zVal) / n;
    var rho = scale * r;
    var k = n - l - 1;
    var norm = Math.sqrt(
      Math.pow(scale, 3) * (factorial(k) / (2 * n * factorial(n + l)))
    );
    var rhoPow = l === 0 ? 1 : Math.pow(rho, l);
    return norm * Math.exp(-0.5 * rho) * rhoPow * genLaguerre(k, 2 * l + 1, rho);
  }

  /** 径向概率密度 P_{nl}(r) = r^2 |R_{nl}(r; Z)|^2 */
  function radialProbDensity(n, l, r, Z) {
    if (!(r >= 0)) return 0;
    var rv = radialR(n, l, r, Z);
    return r * r * rv * rv;
  }

  /**
   * 氢原子三维实波函数 ψ_{nlm}(x, y, z; Z)（原子单位 a_0 = 1）。
   * 坐标极轴约定（均保持严格右手坐标系 det = +1，x̂ × ŷ = ẑ）：
   *   - 默认（options.zUp = false）：物理坐标 (X, Y, Z) → Three.js y-up 世界坐标 (X, Z, -Y)，
   *     取 world +y 为物理量子化极轴 ẑ（cosθ = y/r, φ = atan2(-z, x)）。
   *   - 若传入 options.zUp = true：采用传统数学/物理 z-up 约定（cosθ = z/r, φ = atan2(y, x)）。
   * 支持 psi3D(n, l, m, x, y, z, Z, options) 或 psi3D(n, l, m, x, y, z, options)。
   */
  function psi3D(n, l, m, x, y, z, Z, options) {
    var zVal = 1;
    var opts = options || {};
    if (typeof Z === "object" && Z !== null) {
      opts = Z;
      zVal = (typeof opts.Z === "number" && opts.Z > 0) ? opts.Z : 1;
    } else if (typeof Z === "number" && Z > 0) {
      zVal = Z;
    }

    var r = Math.sqrt(x * x + y * y + z * z);
    if (r < 1e-12) {
      return radialR(n, l, 0, zVal) * realSphericalHarmonic(l, m, 0, 0);
    }
    var cosTheta;
    var phi;
    if (opts.zUp) {
      cosTheta = z / r;
      phi = Math.atan2(y, x);
    } else {
      cosTheta = y / r;
      phi = Math.atan2(-z, x);
    }
    var theta = Math.acos(Math.max(-1, Math.min(1, cosTheta)));
    return radialR(n, l, r, zVal) * realSphericalHarmonic(l, m, theta, phi);
  }

  /* 径向 CDF 与角向峰值只读缓存（加速交互式电子云重采样） */
  var radialCdfCache = {};
  function getRadialCdf(n, l, Z) {
    var key = n + ":" + l + ":" + Z;
    if (radialCdfCache[key]) return radialCdfCache[key];
    var rMax = (4.5 * n * n + 8) / Z;
    var steps = 1024;
    var dr = rMax / steps;
    var rGrid = new Float64Array(steps + 1);
    var cdf = new Float64Array(steps + 1);
    var sum = 0;
    for (var i = 1; i <= steps; i++) {
      var rMid = (i - 0.5) * dr;
      sum += radialProbDensity(n, l, rMid, Z) * dr;
      rGrid[i] = i * dr;
      cdf[i] = sum;
    }
    var norm = sum > 0 ? sum : 1;
    for (var j = 1; j <= steps; j++) {
      cdf[j] /= norm;
    }
    cdf[steps] = 1;
    radialCdfCache[key] = { rGrid: rGrid, cdf: cdf, rMax: rMax };
    return radialCdfCache[key];
  }

  function sampleFromCdf(cdfObj, u) {
    var cdf = cdfObj.cdf;
    var rGrid = cdfObj.rGrid;
    var lo = 0;
    var hi = cdf.length - 1;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (cdf[mid] < u) lo = mid + 1;
      else hi = mid;
    }
    var idx = Math.max(1, lo);
    var c0 = cdf[idx - 1];
    var c1 = cdf[idx];
    var t = Math.max(0, Math.min(1, (u - c0) / Math.max(1e-15, c1 - c0)));
    return rGrid[idx - 1] + (rGrid[idx] - rGrid[idx - 1]) * t;
  }

  var angularMaxSqCache = {};
  function maxRealSphericalHarmonicSq(l, m) {
    var key = l + ":" + m;
    if (angularMaxSqCache[key] !== undefined) return angularMaxSqCache[key];
    var mAbs = Math.abs(m);
    var norm = shNormFactor(l, mAbs);
    var factor = m === 0 ? norm : Math.SQRT2 * norm;
    var maxVal = 0;
    var samples = 400;
    for (var i = 0; i <= samples; i++) {
      var ct = -1 + (2 * i) / samples;
      var val = factor * assocLegendre(l, mAbs, ct);
      var sq = val * val;
      if (sq > maxVal) maxVal = sq;
    }
    var bound = Math.max(1e-12, maxVal * 1.02);
    angularMaxSqCache[key] = bound;
    return bound;
  }

  /**
   * 氢原子三维电子云确定性 Mulberry32 采样：
   *   - 径向按 P_{nl}(r) = r^2 |R_{nl}(r)|^2 逆 CDF 精确采样
   *   - 角向按 |Y_{l,m}(θ, φ)|^2 d(cosθ) dφ 精确拒绝采样
   * 默认输出 Three.js y-up 原子单位坐标（a_0 = 1）；可通过 options.zUp=true 切换 z-up，
   * 通过 options.normalize=true 输出归一化至特征视觉半径 rNorm 的坐标。
   * 返回：
   *   {
   *     points: [{ x, y, z, sign, bright, rBohr, cosTheta }],
   *     radialNodes: n - l - 1,
   *     angularNodes: l,
   *     totalNodes: n - 1,
   *     n, l, m, Z, rNorm
   *   }
   */
  function sampleOrbitalCloud(n, l, m, count, seed, options) {
    var opts = options || {};
    var zVal = (typeof opts.Z === "number" && opts.Z > 0) ? opts.Z : 1;
    var total = Math.max(1, Math.floor(count || 1200));
    var baseSeed = (seed === undefined || seed === null) ? 2026 : (seed >>> 0);
    var radialNodes = Math.max(0, n - l - 1);
    var angularNodes = Math.max(0, l);
    var rNorm = (1.6 * n * n + 1.5) / zVal;

    if (!Number.isInteger(n) || !Number.isInteger(l) || !Number.isInteger(m) ||
        n < 1 || l < 0 || l >= n || Math.abs(m) > l) {
      return {
        points: [],
        radialNodes: 0,
        angularNodes: 0,
        totalNodes: 0,
        n: n,
        l: l,
        m: m,
        Z: zVal,
        rNorm: rNorm
      };
    }

    var rng = createRng((baseSeed + n * 97 + l * 31 + (m + 8) * 13) >>> 0);
    var cdfObj = getRadialCdf(n, l, zVal);
    var useComplex = !!opts.complex;
    var ySqMax = useComplex ? (maxRealSphericalHarmonicSq(l, m) * (m === 0 ? 1 : 0.52)) : maxRealSphericalHarmonicSq(l, m);
    var useZUp = !!opts.zUp;
    var normalizeCoords = !!opts.normalize;

    var rawPts = new Array(total);
    var psiMags = new Float64Array(total);
    var maxPsiMag = 0;

    for (var i = 0; i < total; i++) {
      var r = sampleFromCdf(cdfObj, rng());
      var ct = 0;
      var theta = 0;
      var phi = 0;
      var yVal = 0;
      var yPhase = 0;
      for (var attempt = 0; attempt < 512; attempt++) {
        ct = 1 - 2 * rng();
        theta = Math.acos(Math.max(-1, Math.min(1, ct)));
        phi = TAU * rng();
        if (useComplex) {
          var yc = complexSphericalHarmonic(l, m, theta, phi);
          yVal = yc.abs;
          yPhase = yc.phase;
          if (rng() * ySqMax <= yc.prob) break;
        } else {
          yVal = realSphericalHarmonic(l, m, theta, phi);
          if (rng() * ySqMax <= yVal * yVal) break;
        }
      }
      var st = Math.sqrt(Math.max(0, 1 - ct * ct));
      var rVal = radialR(n, l, r, zVal);
      var psiVal = rVal * yVal;
      var absPsi = Math.abs(psiVal);
      psiMags[i] = absPsi;
      if (absPsi > maxPsiMag) maxPsiMag = absPsi;

      var radOut = normalizeCoords ? (r / rNorm) : r;
      var px, py, pz;
      if (useZUp) {
        px = radOut * st * Math.cos(phi);
        py = radOut * st * Math.sin(phi);
        pz = radOut * ct;
      } else {
        /* 严格右手系映射 (X, Y, Z)_phys → (X, Z, -Y)_world：world +y 为物理量子化轴 ẑ */
        px = radOut * st * Math.cos(phi);
        py = radOut * ct;
        pz = -radOut * st * Math.sin(phi);
      }

      var ptObj = {
        x: px,
        y: py,
        z: pz,
        sign: psiVal >= 0 ? 1 : -1,
        bright: 1,
        rBohr: r,
        cosTheta: ct
      };
      if (useComplex) {
        ptObj.phase = rVal < 0 ? (yPhase + PI) : yPhase;
      }
      rawPts[i] = ptObj;
    }

    var refScale = maxPsiMag > 0 ? maxPsiMag : 1;
    for (var j = 0; j < total; j++) {
      // Moderate contrast floor (0.48..1.0) so density isn't double-encoded on top of Monte Carlo point density
      var b = 0.48 + 0.52 * Math.pow(psiMags[j] / refScale, 0.25);
      rawPts[j].bright = Math.max(0.48, Math.min(1, b));
    }

    return {
      points: rawPts,
      radialNodes: radialNodes,
      angularNodes: angularNodes,
      totalNodes: Math.max(0, n - 1),
      n: n,
      l: l,
      m: m,
      Z: zVal,
      rNorm: rNorm
    };
  }

  /* 轨道记号（兼容 quantum.js 并扩展至 f 轨道 l = 3） */
  var L_LETTERS = ["s", "p", "d", "f", "g"];
  function orbitalLabel(n, l, m) {
    var shell = L_LETTERS[l] || ("l" + l);
    if (l === 0) return n + shell;
    if (l === 1) return n + "p" + (m === 0 ? "z" : (m === 1 ? "x" : "y"));
    if (l === 2) {
      var dMap = { "-2": "xy", "-1": "yz", "0": "z²", "1": "xz", "2": "x²−y²" };
      return n + "d" + (dMap[String(m)] || m);
    }
    if (l === 3) {
      var fMap = {
        "-3": "y(3x²−y²)",
        "-2": "xyz",
        "-1": "yz²",
        "0": "z³",
        "1": "xz²",
        "2": "z(x²−y²)",
        "3": "x(x²−3y²)"
      };
      return n + "f_" + (fMap[String(m)] || m);
    }
    return n + shell + "(" + m + ")";
  }

  /* ==========================================================================
   * M17: 有效势、径向期望与三维球方势阱
   * ========================================================================== */

  function findRadialNodes(n, l, Z) {
    var expected = n - l - 1;
    if (expected <= 0) return [];
    var rMax = (3.5 * n * n + 6) / Z;
    var steps = 2000;
    var roots = [];
    var prevR = 0;
    var prevSign = 0;
    for (var i = 1; i <= steps; i++) {
      var r = (rMax * i) / steps;
      var v = radialR(n, l, r, Z);
      if (Math.abs(v) < 1e-15) continue;
      var s = v > 0 ? 1 : -1;
      if (prevSign !== 0 && s !== prevSign) {
        var a = prevR;
        var b = r;
        for (var k = 0; k < 64; k++) {
          var mid = 0.5 * (a + b);
          var vm = radialR(n, l, mid, Z);
          if (Math.abs(vm) < 1e-16) { a = b = mid; break; }
          if ((vm > 0 ? 1 : -1) === prevSign) a = mid;
          else b = mid;
        }
        roots.push(0.5 * (a + b));
        if (roots.length === expected) break;
      }
      prevSign = s;
      prevR = r;
    }
    return roots;
  }

  function findMostProbableRadius(n, l, Z) {
    /* 无径向节点圆轨道（l = n - 1，如 1s, 2p, 3d, 4f）存在精确解析解 r_mp = n^2 a_0 / Z */
    if (l === n - 1) return (n * n) / Z;

    /* 精确解析导数因子：u(ρ) = ρ^{l+1} e^{-ρ/2} L_k^{(2l+1)}(ρ)，
     * du/dρ = 0 <=> g(ρ) = (l + 1 - ρ/2) L_k^{(2l+1)}(ρ) - ρ L_{k-1}^{(2l+2)}(ρ) = 0 */
    var k = n - l - 1;
    var scale = (2 * Z) / n;
    function derivFactor(r) {
      var rho = scale * r;
      var term1 = (l + 1 - 0.5 * rho) * genLaguerre(k, 2 * l + 1, rho);
      var term2 = k > 0 ? rho * genLaguerre(k - 1, 2 * l + 2, rho) : 0;
      return term1 - term2;
    }

    var rMax = (3.6 * n * n + 6) / Z;
    var steps = 2400;
    var dr = rMax / steps;
    var bestIdx = 1;
    var bestVal = -1;
    for (var i = 1; i < steps; i++) {
      var r = i * dr;
      var p = radialProbDensity(n, l, r, Z);
      if (p > bestVal) {
        bestVal = p;
        bestIdx = i;
      }
    }

    /* 在全局峰值邻域用解析导数 g(r) = 0 二分求解至双精度机器极限 (< 1e-14) */
    var a = Math.max(1e-9, (bestIdx - 2) * dr);
    var b = Math.min(rMax, (bestIdx + 2) * dr);
    var fa = derivFactor(a);
    var fb = derivFactor(b);
    if (fa * fb <= 0) {
      for (var it = 0; it < 80; it++) {
        var mid = 0.5 * (a + b);
        var fm = derivFactor(mid);
        if (Math.abs(fm) < 1e-15 || b - a < 1e-15) {
          return mid;
        }
        if ((fa > 0 && fm > 0) || (fa < 0 && fm < 0)) {
          a = mid;
          fa = fm;
        } else {
          b = mid;
        }
      }
      return 0.5 * (a + b);
    }
    return bestIdx * dr;
  }

  /**
   * 氢原子径向期望值精确解析公式（原子单位 a_0 = 1）：
   *   <r>     = [3n^2 - l(l+1)] / (2Z)
   *   <r^2>   = n^2 [5n^2 + 1 - 3l(l+1)] / (2Z^2)
   *   <r^{-1}> = Z / n^2
   *   <r^{-2}> = Z^2 / [n^3 (l + 1/2)]
   *   rMostProb = argmax_{r>0} r^2 |R_{nl}(r)|^2（1s=1, 2p=4, 3d=9, 4f=16）
   */
  function hydrogenExpectations(n, l, Z) {
    var zVal = (typeof Z === "number" && Z > 0) ? Z : 1;
    if (!Number.isInteger(n) || !Number.isInteger(l) || n < 1 || l < 0 || l >= n) {
      return null;
    }
    var n2 = n * n;
    var ll1 = l * (l + 1);
    var rMean = (3 * n2 - ll1) / (2 * zVal);
    var r2Mean = (n2 * (5 * n2 + 1 - 3 * ll1)) / (2 * zVal * zVal);
    var deltaR = Math.sqrt(Math.max(0, r2Mean - rMean * rMean));
    var invRMean = zVal / n2;
    var invR2Mean = (zVal * zVal) / (n * n2 * (l + 0.5));
    var invR3Mean = l > 0 ? (zVal * zVal * zVal) / (n * n2 * l * (l + 0.5) * (l + 1)) : null;
    var rMostProb = findMostProbableRadius(n, l, zVal);
    var radialNodeRadii = findRadialNodes(n, l, zVal);

    return {
      n: n,
      l: l,
      Z: zVal,
      rMean: rMean,
      r2Mean: r2Mean,
      deltaR: deltaR,
      invRMean: invRMean,
      invR2Mean: invR2Mean,
      invR3Mean: invR3Mean,
      rMostProb: rMostProb,
      radialNodes: n - l - 1,
      radialNodeRadii: radialNodeRadii
    };
  }

  /**
   * 氢原子径向有效势（原子单位 Hartree，ħ = m_e = e = 4πε_0 = 1）：
   *   V_eff(r) = -Z / r + l(l + 1) / (2 r^2)
   */
  function effectivePotential(r, l, Z) {
    var zVal = (typeof Z === "number" && Z > 0) ? Z : 1;
    var lVal = Number(l) || 0;
    if (!(r > 0)) return lVal > 0 ? Infinity : -Infinity;
    return -zVal / r + (lVal * (lVal + 1)) / (2 * r * r);
  }

  /**
   * 三维球方势阱（V(r) = -V0 for r < a, 0 for r >= a）l = 0 (s 态) 束缚能级精确求解。
   * 边界条件 u(0) = 0 导出超越方程：
   *   ξ cot(ξ) = -sqrt(z0^2 - ξ^2),   z0 = a * sqrt(2 m V0) / ħ
   * 临界阈值：z0_c = π/2，即 V0 * a^2 > π^2 ħ^2 / (8m) 才存在至少一个束缚态。
   */
  function solveSphericalWellSStates(V0, a, m, hbar) {
    var mVal = (typeof m === "number" && m > 0) ? m : 1;
    var hb = (typeof hbar === "number" && hbar > 0) ? hbar : 1;
    var v0Val = Math.max(0, Number(V0) || 0);
    var aVal = Number(a) || 0;
    var z0Critical = PI / 2;
    var V0a2Critical = (PI * PI * hb * hb) / (8 * mVal);
    var V0Critical = aVal > 0 ? V0a2Critical / (aVal * aVal) : Infinity;

    if (!(aVal > 0) || !(v0Val > 0)) {
      return {
        V0: v0Val,
        a: aVal,
        m: mVal,
        hbar: hb,
        z0: 0,
        z0Critical: z0Critical,
        V0a2Critical: V0a2Critical,
        V0Critical: V0Critical,
        hasBoundState: false,
        boundCount: 0,
        levels: []
      };
    }

    var z0 = (aVal * Math.sqrt(2 * mVal * v0Val)) / hb;
    var levels = [];

    /* 第 k 个束缚态（k = 1, 2, ...）严格存在当且仅当 z0 > (k - 1/2) π，
     * 根唯一落于区间 ((k - 1/2) π, min(k π, z0))。
     * 等价无极点函数 h_k(ξ) = (-1)^{k-1} [ξ cos(ξ) + sqrt(z0^2 - ξ^2) sin(ξ)]
     * 在左端点 > 0、右端点 < 0，二分求解至机器精度。 */
    var eps = 1e-12;
    for (var k = 1; ; k++) {
      var left = (k - 0.5) * PI;
      if (z0 <= left + eps) break;
      var right = Math.min(k * PI, z0);
      var sign = (k % 2 === 1) ? 1 : -1;

      var lo = left;
      var hi = right;
      for (var it = 0; it < 80; it++) {
        var mid = 0.5 * (lo + hi);
        var etaMid = Math.sqrt(Math.max(0, z0 * z0 - mid * mid));
        var hVal = sign * (mid * Math.cos(mid) + etaMid * Math.sin(mid));
        if (hVal > 0) lo = mid;
        else hi = mid;
        if (hi - lo < 1e-15) break;
      }

      var xi = 0.5 * (lo + hi);
      var eta = Math.sqrt(Math.max(0, z0 * z0 - xi * xi));
      var kWave = xi / aVal;
      var kappa = eta / aVal;
      var energy = -(hb * hb * kappa * kappa) / (2 * mVal);
      var bindingEnergy = -energy;
      var energyAboveBottom = (hb * hb * kWave * kWave) / (2 * mVal);
      var cotXi = Math.cos(xi) / Math.sin(xi);
      var residual = Math.abs(xi * cotXi + eta);

      levels.push({
        index: k,
        xi: xi,
        eta: eta,
        k: kWave,
        kappa: kappa,
        energy: energy,
        bindingEnergy: bindingEnergy,
        energyAboveBottom: energyAboveBottom,
        residual: residual
      });
    }

    return {
      V0: v0Val,
      a: aVal,
      m: mVal,
      hbar: hb,
      z0: z0,
      z0Critical: z0Critical,
      V0a2Critical: V0a2Critical,
      V0Critical: V0Critical,
      hasBoundState: levels.length > 0,
      boundCount: levels.length,
      levels: levels
    };
  }

  /* ==========================================================================
   * M18: 氢原子光谱与正常塞曼效应
   * ========================================================================== */

  /** 氢原子玻尔能级 E_n = -13.605693... * Z^2 / n^2 (eV) */
  function hydrogenEnergyEv(n, Z) {
    var zVal = (typeof Z === "number" && Z > 0) ? Z : 1;
    if (!Number.isInteger(n) || n < 1) return NaN;
    return -(CONSTANTS.RYDBERG_EV * zVal * zVal) / (n * n);
  }

  /**
   * 波长 (nm) -> 光子 RGB 颜色（Bruton 可见光 380–780 nm 光谱映射，UV/IR 给出辨识色并标记 visible=false）
   */
  function wavelengthToRgb(wavelengthNm) {
    var wl = Number(wavelengthNm);
    var r = 0, g = 0, b = 0, factor = 0;
    var visible = wl >= 380 && wl <= 780;

    if (wl < 380) {
      return { r: 122, g: 82, b: 228, hex: "#7a52e4", css: "rgb(122, 82, 228)", visible: false, band: "UV" };
    }
    if (wl > 780) {
      return { r: 168, g: 34, b: 52, hex: "#a82234", css: "rgb(168, 34, 52)", visible: false, band: "IR" };
    }

    if (wl < 440) {
      r = -(wl - 440) / (440 - 380);
      g = 0;
      b = 1;
    } else if (wl < 490) {
      r = 0;
      g = (wl - 440) / (490 - 440);
      b = 1;
    } else if (wl < 510) {
      r = 0;
      g = 1;
      b = -(wl - 510) / (510 - 490);
    } else if (wl < 580) {
      r = (wl - 510) / (580 - 510);
      g = 1;
      b = 0;
    } else if (wl < 645) {
      r = 1;
      g = -(wl - 645) / (645 - 580);
      b = 0;
    } else {
      r = 1;
      g = 0;
      b = 0;
    }

    if (wl < 420) {
      factor = 0.3 + (0.7 * (wl - 380)) / (420 - 380);
    } else if (wl <= 700) {
      factor = 1.0;
    } else {
      factor = 0.3 + (0.7 * (780 - wl)) / (780 - 700);
    }

    var gamma = 0.8;
    var ri = r > 0 ? Math.round(255 * Math.pow(r * factor, gamma)) : 0;
    var gi = g > 0 ? Math.round(255 * Math.pow(g * factor, gamma)) : 0;
    var bi = b > 0 ? Math.round(255 * Math.pow(b * factor, gamma)) : 0;
    var hex = "#" +
      ("0" + ri.toString(16)).slice(-2) +
      ("0" + gi.toString(16)).slice(-2) +
      ("0" + bi.toString(16)).slice(-2);

    return {
      r: ri,
      g: gi,
      b: bi,
      hex: hex,
      css: "rgb(" + ri + ", " + gi + ", " + bi + ")",
      visible: visible,
      band: "Visible"
    };
  }

  var SERIES_META = {
    1: { name: "Lyman", zh: "莱曼系", prefix: "Ly" },
    2: { name: "Balmer", zh: "巴尔末系", prefix: "H" },
    3: { name: "Paschen", zh: "帕邢系", prefix: "Pa" },
    4: { name: "Brackett", zh: "布拉开系", prefix: "Br" },
    5: { name: "Pfund", zh: "普丰德系", prefix: "Pf" },
    6: { name: "Humphreys", zh: "汉弗莱系", prefix: "Hu" }
  };
  var GREEK_STEPS = ["", "α", "β", "γ", "δ", "ε", "ζ"];

  /**
   * 氢原子光谱跃迁 nHi -> nLo：
   * 返回精确能量差 (eV)、波长 (nm)、波数 (cm^-1 与 m^-1)、频率 (Hz)、RGB 颜色与所属线系。
   */
  function spectralTransition(nHi, nLo, Z) {
    var zVal = (typeof Z === "number" && Z > 0) ? Z : 1;
    if (!Number.isInteger(nHi) || !Number.isInteger(nLo) || nLo < 1 || nHi <= nLo) {
      return null;
    }
    var eHiEv = hydrogenEnergyEv(nHi, zVal);
    var eLoEv = hydrogenEnergyEv(nLo, zVal);
    var deltaEEv = eHiEv - eLoEv;
    var wavelengthNm = CONSTANTS.HC_EV_NM / deltaEEv;
    var wavenumberMInv = 1e9 / wavelengthNm;
    var wavenumberCmInv = 1e7 / wavelengthNm;
    var frequencyHz = CONSTANTS.C_M_S / (wavelengthNm * 1e-9);
    var color = wavelengthToRgb(wavelengthNm);
    var meta = SERIES_META[nLo] || { name: "Series-" + nLo, zh: "n=" + nLo + " 线系", prefix: "n" + nLo + "-" };
    var step = nHi - nLo;
    var lineName = meta.prefix + (GREEK_STEPS[step] || ("(" + nHi + "→" + nLo + ")"));

    return {
      nHi: nHi,
      nLo: nLo,
      Z: zVal,
      eHiEv: eHiEv,
      eLoEv: eLoEv,
      deltaEEv: deltaEEv,
      wavelengthNm: wavelengthNm,
      wavenumberCmInv: wavenumberCmInv,
      wavenumberMInv: wavenumberMInv,
      frequencyHz: frequencyHz,
      series: meta.name,
      seriesZh: meta.zh,
      lineName: lineName,
      band: color.band,
      visible: color.visible,
      rgb: { r: color.r, g: color.g, b: color.b },
      hex: color.hex,
      css: color.css
    };
  }

  /**
   * 正常塞曼效应（忽略自旋 / 单重态 g_L = 1）：
   * 外磁场 B_Tesla 下子能级分裂 ΔE = m_l μ_B B。
   * 枚举满足电偶极选择定则 Δl = ±1 与 Δm_l ∈ {-1, 0, +1} 的全部跃迁分量，
   * 严格验证无论 lHi, lLo 取何值，分裂谱线始终退化为恰好 3 条等距谱线：
   *   Δν ∈ { -μ_B B / h, 0, +μ_B B / h }（当 B != 0）。
   */
  function normalZeemanSplitting(nHi, lHi, nLo, lLo, B_Tesla, Z) {
    var zVal = (typeof Z === "number" && Z > 0) ? Z : 1;
    var B = Number(B_Tesla) || 0;
    var base = spectralTransition(nHi, nLo, zVal);
    var validQ = !!base &&
      Number.isInteger(lHi) && Number.isInteger(lLo) &&
      lHi >= 0 && lHi < nHi && lLo >= 0 && lLo < nLo;
    var dipoleAllowed = validQ && Math.abs(lHi - lLo) === 1;

    var larmorFreqHz = CONSTANTS.LARMOR_HZ_PER_T * B;
    var zeemanShiftEv = CONSTANTS.MU_B_EV_T * B;

    if (!validQ) {
      return {
        nHi: nHi, lHi: lHi, nLo: nLo, lLo: lLo, Z: zVal, B_Tesla: B,
        valid: false,
        dipoleAllowed: false,
        baseTransition: base,
        larmorFreqHz: larmorFreqHz,
        zeemanShiftEv: zeemanShiftEv,
        upperLevels: [],
        lowerLevels: [],
        transitions: [],
        branches: [],
        distinctLines: [],
        lineCount: 0
      };
    }

    var upperLevels = [];
    for (var mh = -lHi; mh <= lHi; mh++) {
      upperLevels.push({
        m: mh,
        shiftEv: mh * zeemanShiftEv,
        energyEv: base.eHiEv + mh * zeemanShiftEv
      });
    }

    var lowerLevels = [];
    for (var ml = -lLo; ml <= lLo; ml++) {
      lowerLevels.push({
        m: ml,
        shiftEv: ml * zeemanShiftEv,
        energyEv: base.eLoEv + ml * zeemanShiftEv
      });
    }

    var transitions = [];
    var groupMap = { "-1": [], "0": [], "1": [] };
    var polLabels = { "-1": "σ-", "0": "π", "1": "σ+" };

    if (dipoleAllowed) {
      for (var m1 = -lHi; m1 <= lHi; m1++) {
        for (var m2 = -lLo; m2 <= lLo; m2++) {
          var dm = m1 - m2;
          if (dm !== -1 && dm !== 0 && dm !== 1) continue;
          var dEv = dm * zeemanShiftEv;
          var dFreq = dm * larmorFreqHz;
          var freq = base.frequencyHz + dFreq;
          var wlNm = (CONSTANTS.C_M_S / freq) * 1e9;
          var item = {
            mHi: m1,
            mLo: m2,
            deltaM: dm,
            polarization: polLabels[String(dm)],
            deltaEEv: dEv,
            deltaFreqHz: dFreq,
            freqHz: freq,
            wavelengthNm: wlNm,
            deltaWavelengthNm: wlNm - base.wavelengthNm
          };
          transitions.push(item);
          groupMap[String(dm)].push(item);
        }
      }
    }

    var branches = [];
    var dmOrder = [-1, 0, 1];
    for (var bi = 0; bi < dmOrder.length; bi++) {
      var dmv = dmOrder[bi];
      var grp = groupMap[String(dmv)];
      if (grp.length === 0) continue;
      var rep = grp[0];
      branches.push({
        deltaM: dmv,
        polarization: polLabels[String(dmv)],
        deltaFreqHz: rep.deltaFreqHz,
        deltaEEv: rep.deltaEEv,
        freqHz: rep.freqHz,
        wavelengthNm: rep.wavelengthNm,
        deltaWavelengthNm: rep.deltaWavelengthNm,
        degeneracy: grp.length
      });
    }

    /* 按实际跃迁频率合并重合谱线（B = 0 合并为 1 条；B != 0 严格为 3 条等距谱线） */
    var sortedBranches = branches.slice().sort(function (a, b) {
      return a.deltaFreqHz - b.deltaFreqHz;
    });
    var distinctLines = [];
    for (var di = 0; di < sortedBranches.length; di++) {
      var br = sortedBranches[di];
      var last = distinctLines.length > 0 ? distinctLines[distinctLines.length - 1] : null;
      if (last && Math.abs(br.deltaFreqHz - last.deltaFreqHz) <= 1e-3) {
        last.degeneracy += br.degeneracy;
        last.polarizations.push(br.polarization);
      } else {
        distinctLines.push({
          deltaM: br.deltaM,
          polarization: br.polarization,
          polarizations: [br.polarization],
          deltaFreqHz: br.deltaFreqHz,
          deltaEEv: br.deltaEEv,
          freqHz: br.freqHz,
          wavelengthNm: br.wavelengthNm,
          deltaWavelengthNm: br.deltaWavelengthNm,
          degeneracy: br.degeneracy
        });
      }
    }

    return {
      nHi: nHi,
      lHi: lHi,
      nLo: nLo,
      lLo: lLo,
      Z: zVal,
      B_Tesla: B,
      valid: true,
      dipoleAllowed: dipoleAllowed,
      baseTransition: base,
      larmorFreqHz: larmorFreqHz,
      zeemanShiftEv: zeemanShiftEv,
      upperLevels: upperLevels,
      lowerLevels: lowerLevels,
      transitions: transitions,
      branches: branches,
      distinctLines: distinctLines,
      lineCount: distinctLines.length
    };
  }

  return {
    CONSTANTS: CONSTANTS,
    factorial: factorial,
    createRng: createRng,
    /* M15 */
    assocLegendre: assocLegendre,
    realSphericalHarmonic: realSphericalHarmonic,
    complexSphericalHarmonic: complexSphericalHarmonic,
    angularMomentumCone: angularMomentumCone,
    /* M16 */
    genLaguerre: genLaguerre,
    radialR: radialR,
    radialProbDensity: radialProbDensity,
    psi3D: psi3D,
    sampleOrbitalCloud: sampleOrbitalCloud,
    orbitalLabel: orbitalLabel,
    /* M17 */
    hydrogenExpectations: hydrogenExpectations,
    effectivePotential: effectivePotential,
    solveSphericalWellSStates: solveSphericalWellSStates,
    /* M18 */
    hydrogenEnergyEv: hydrogenEnergyEv,
    wavelengthToRgb: wavelengthToRgb,
    spectralTransition: spectralTransition,
    normalZeemanSplitting: normalZeemanSplitting
  };
});
