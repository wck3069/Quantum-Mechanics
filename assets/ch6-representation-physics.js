/* ============================================================================
 * ch6-representation-physics.js · 第 6 章 量子力学表象与绘景纯 JS 物理计算引擎
 * 覆盖模块：
 *   M19 狄拉克符号与幺正表象变换（内积/外积、U(2)/Wigner D^(1) 变换、不变量验证）
 *   M20 坐标表象与动量表象傅里叶对偶（纯 JS 基-2 Cooley-Tukey FFT、4 种预置波函数）
 *   M21 薛定谔绘景 vs 海森堡绘景（二能级哈密顿量独立双绘景演化与严格恒等校验）
 * 零外部依赖；浏览器挂载 window.QM_CH6_PHYSICS，Node 通过 module.exports 导出。
 * ============================================================================ */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QM_CH6_PHYSICS = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this), function () {
  "use strict";

  var PI = Math.PI;
  var TAU = PI * 2;
  var INV_SQRT2 = Math.SQRT1_2;

  /* ==========================================================================
   * 复数与复矩阵基础运算原语
   * ========================================================================== */

  function c(re, im) {
    return { re: Number(re) || 0, im: Number(im) || 0 };
  }

  function toComplex(v) {
    if (typeof v === "number") return { re: v, im: 0 };
    if (v && typeof v === "object") return { re: Number(v.re) || 0, im: Number(v.im) || 0 };
    return { re: 0, im: 0 };
  }

  function cAdd(a, b) {
    var za = toComplex(a), zb = toComplex(b);
    return { re: za.re + zb.re, im: za.im + zb.im };
  }

  function cSub(a, b) {
    var za = toComplex(a), zb = toComplex(b);
    return { re: za.re - zb.re, im: za.im - zb.im };
  }

  function cMul(a, b) {
    var za = toComplex(a), zb = toComplex(b);
    return {
      re: za.re * zb.re - za.im * zb.im,
      im: za.re * zb.im + za.im * zb.re
    };
  }

  function cDiv(a, b) {
    var za = toComplex(a), zb = toComplex(b);
    var denom = zb.re * zb.re + zb.im * zb.im;
    if (denom === 0) return { re: NaN, im: NaN };
    return {
      re: (za.re * zb.re + za.im * zb.im) / denom,
      im: (za.im * zb.re - za.re * zb.im) / denom
    };
  }

  function cConj(a) {
    var za = toComplex(a);
    return { re: za.re, im: -za.im };
  }

  function cAbs2(a) {
    var za = toComplex(a);
    return za.re * za.re + za.im * za.im;
  }

  function cAbs(a) {
    var za = toComplex(a);
    return Math.hypot(za.re, za.im);
  }

  function cExpI(theta) {
    return { re: Math.cos(theta), im: Math.sin(theta) };
  }

  function toKet(vec) {
    var out = new Array(vec.length);
    for (var i = 0; i < vec.length; i++) out[i] = toComplex(vec[i]);
    return out;
  }

  function toMatrix(M) {
    var rows = M.length;
    var out = new Array(rows);
    for (var i = 0; i < rows; i++) {
      var cols = M[i].length;
      out[i] = new Array(cols);
      for (var j = 0; j < cols; j++) {
        out[i][j] = toComplex(M[i][j]);
      }
    }
    return out;
  }

  function matDag(M) {
    var rows = M.length;
    var cols = rows > 0 ? M[0].length : 0;
    var out = new Array(cols);
    for (var i = 0; i < cols; i++) {
      out[i] = new Array(rows);
      for (var j = 0; j < rows; j++) {
        out[i][j] = cConj(M[j][i]);
      }
    }
    return out;
  }

  function matMul(A, B) {
    var m = A.length;
    var kLen = m > 0 ? A[0].length : 0;
    var n = B.length > 0 ? B[0].length : 0;
    var out = new Array(m);
    for (var i = 0; i < m; i++) {
      out[i] = new Array(n);
      for (var j = 0; j < n; j++) {
        var re = 0, im = 0;
        for (var k = 0; k < kLen; k++) {
          var a = toComplex(A[i][k]);
          var b = toComplex(B[k][j]);
          re += a.re * b.re - a.im * b.im;
          im += a.re * b.im + a.im * b.re;
        }
        out[i][j] = { re: re, im: im };
      }
    }
    return out;
  }

  function matVec(A, v) {
    var m = A.length;
    var n = v.length;
    var out = new Array(m);
    for (var i = 0; i < m; i++) {
      var re = 0, im = 0;
      for (var j = 0; j < n; j++) {
        var a = toComplex(A[i][j]);
        var b = toComplex(v[j]);
        re += a.re * b.re - a.im * b.im;
        im += a.re * b.im + a.im * b.re;
      }
      out[i] = { re: re, im: im };
    }
    return out;
  }

  function matTrace(A) {
    var n = Math.min(A.length, A.length > 0 ? A[0].length : 0);
    var re = 0, im = 0;
    for (var i = 0; i < n; i++) {
      var z = toComplex(A[i][i]);
      re += z.re;
      im += z.im;
    }
    return { re: re, im: im };
  }

  function matNormFrob(A) {
    var s = 0;
    for (var i = 0; i < A.length; i++) {
      for (var j = 0; j < A[i].length; j++) {
        s += cAbs2(A[i][j]);
      }
    }
    return Math.sqrt(s);
  }

  function normalizeKet(ket) {
    var v = toKet(ket);
    var norm2 = 0;
    for (var i = 0; i < v.length; i++) norm2 += cAbs2(v[i]);
    if (norm2 <= 0) return v;
    var inv = 1 / Math.sqrt(norm2);
    for (var j = 0; j < v.length; j++) {
      v[j] = { re: v[j].re * inv, im: v[j].im * inv };
    }
    return v;
  }

  function isHermitian(A, tol) {
    var eps = typeof tol === "number" ? tol : 1e-10;
    var n = A.length;
    for (var i = 0; i < n; i++) {
      if (A[i].length !== n) return false;
      var diag = toComplex(A[i][i]);
      if (Math.abs(diag.im) > eps) return false;
      for (var j = i + 1; j < n; j++) {
        var a = toComplex(A[i][j]);
        var b = toComplex(A[j][i]);
        if (Math.hypot(a.re - b.re, a.im + b.im) > eps) return false;
      }
    }
    return true;
  }

  /**
   * N×N 厄米矩阵实本征值精确求解（升序返回实数数组）：
   *   - N = 1, 2: 解析闭式解
   *   - N >= 3: 复厄米 Jacobi 相似对角化（收敛至 < 1e-15）
   */
  function hermitianEigenvalues(A) {
    var H = toMatrix(A);
    var n = H.length;
    if (n === 0) return [];
    if (n === 1) return [H[0][0].re];
    if (n === 2) {
      var a = H[0][0].re;
      var d = H[1][1].re;
      var off2 = cAbs2(H[0][1]);
      var mid = 0.5 * (a + d);
      var rad = Math.sqrt(0.25 * (a - d) * (a - d) + off2);
      return [mid - rad, mid + rad];
    }

    /* 强制严格厄米化并执行复 Jacobi 旋转 H <- G† H G */
    var M = new Array(n);
    var scale = 0;
    for (var i = 0; i < n; i++) {
      M[i] = new Array(n);
      for (var j = 0; j < n; j++) {
        if (i === j) {
          M[i][j] = { re: H[i][i].re, im: 0 };
        } else {
          M[i][j] = {
            re: 0.5 * (H[i][j].re + H[j][i].re),
            im: 0.5 * (H[i][j].im - H[j][i].im)
          };
        }
        scale += cAbs2(M[i][j]);
      }
    }
    scale = Math.sqrt(scale) || 1;
    var tol = 1e-15 * scale;
    var maxSweeps = 50;

    for (var sweep = 0; sweep < maxSweeps; sweep++) {
      var maxOff = 0;
      for (var p = 0; p < n - 1; p++) {
        for (var q = p + 1; q < n; q++) {
          var hpq = M[p][q];
          var r = Math.hypot(hpq.re, hpq.im);
          if (r > maxOff) maxOff = r;
          if (r <= tol) continue;

          var ur = hpq.re / r;
          var ui = hpq.im / r;
          var app = M[p][p].re;
          var aqq = M[q][q].re;
          var tau = (aqq - app) / (2 * r);
          var t = (tau >= 0 ? 1 : -1) / (Math.abs(tau) + Math.sqrt(1 + tau * tau));
          var cosT = 1 / Math.sqrt(1 + t * t);
          var sinT = t * cosT;

          /* Step 1: B = M * G (更新第 p, q 列) */
          var colP = new Array(n);
          var colQ = new Array(n);
          for (var row = 0; row < n; row++) {
            var mp = M[row][p];
            var mq = M[row][q];
            /* G_pp = cosT, G_qp = -sinT * u*, G_pq = sinT * u, G_qq = cosT */
            var uStarMqRe = ur * mq.re + ui * mq.im;
            var uStarMqIm = ur * mq.im - ui * mq.re;
            var uMpRe = ur * mp.re - ui * mp.im;
            var uMpIm = ur * mp.im + ui * mp.re;
            colP[row] = { re: cosT * mp.re - sinT * uStarMqRe, im: cosT * mp.im - sinT * uStarMqIm };
            colQ[row] = { re: sinT * uMpRe + cosT * mq.re, im: sinT * uMpIm + cosT * mq.im };
          }
          for (var row2 = 0; row2 < n; row2++) {
            M[row2][p] = colP[row2];
            M[row2][q] = colQ[row2];
          }

          /* Step 2: M' = G† * B (更新第 p, q 行) */
          var rowP = new Array(n);
          var rowQ = new Array(n);
          for (var col = 0; col < n; col++) {
            var bp = M[p][col];
            var bq = M[q][col];
            /* (G†)_pp = cosT, (G†)_pq = -sinT * u, (G†)_qp = sinT * u*, (G†)_qq = cosT */
            var uBqRe = ur * bq.re - ui * bq.im;
            var uBqIm = ur * bq.im + ui * bq.re;
            var uStarBpRe = ur * bp.re + ui * bp.im;
            var uStarBpIm = ur * bp.im - ui * bp.re;
            rowP[col] = { re: cosT * bp.re - sinT * uBqRe, im: cosT * bp.im - sinT * uBqIm };
            rowQ[col] = { re: sinT * uStarBpRe + cosT * bq.re, im: sinT * uStarBpIm + cosT * bq.im };
          }
          for (var col2 = 0; col2 < n; col2++) {
            M[p][col2] = rowP[col2];
            M[q][col2] = rowQ[col2];
          }
          M[p][p].im = 0;
          M[q][q].im = 0;
          M[p][q] = { re: 0, im: 0 };
          M[q][p] = { re: 0, im: 0 };
        }
      }
      if (maxOff <= tol) break;
    }

    var eigs = new Array(n);
    for (var k = 0; k < n; k++) eigs[k] = M[k][k].re;
    eigs.sort(function (x, y) { return x - y; });
    return eigs;
  }

  function cSqrt(z) {
    var r = Math.hypot(z.re, z.im);
    var re = Math.sqrt(0.5 * (r + z.re));
    var im = Math.sqrt(Math.max(0, 0.5 * (r - z.re)));
    return { re: re, im: z.im < 0 ? -im : im };
  }

  function matrixEigenvalues(A) {
    var M = toMatrix(A);
    if (isHermitian(M)) return hermitianEigenvalues(M);
    if (M.length === 2 && M[0].length === 2) {
      var tr = cAdd(M[0][0], M[1][1]);
      var det = cSub(cMul(M[0][0], M[1][1]), cMul(M[0][1], M[1][0]));
      var halfTr = { re: 0.5 * tr.re, im: 0.5 * tr.im };
      var disc = cSub(cMul(halfTr, halfTr), det);
      var sDisc = cSqrt(disc);
      var l1 = cSub(halfTr, sDisc);
      var l2 = cAdd(halfTr, sDisc);
      return [l1, l2].sort(function (a, b) {
        return a.re !== b.re ? a.re - b.re : a.im - b.im;
      });
    }
    return hermitianEigenvalues(M);
  }

  /* ==========================================================================
   * M19: 狄拉克符号与幺正表象变换
   * ========================================================================== */

  /** 狄拉克内积 <bra | ket> = Σ_i bra_i^* ket_i */
  function innerProduct(bra, ket) {
    var n = Math.min(bra.length, ket.length);
    var re = 0, im = 0;
    for (var i = 0; i < n; i++) {
      var a = toComplex(bra[i]);
      var b = toComplex(ket[i]);
      re += a.re * b.re + a.im * b.im;
      im += a.re * b.im - a.im * b.re;
    }
    return { re: re, im: im };
  }

  /** 狄拉克外积 |ket><bra|，矩阵元 M_{ij} = ket_i * bra_j^* */
  function outerProduct(ket, bra) {
    var m = ket.length;
    var n = bra.length;
    var out = new Array(m);
    for (var i = 0; i < m; i++) {
      out[i] = new Array(n);
      var ki = toComplex(ket[i]);
      for (var j = 0; j < n; j++) {
        var bj = toComplex(bra[j]);
        out[i][j] = {
          re: ki.re * bj.re + ki.im * bj.im,
          im: ki.im * bj.re - ki.re * bj.im
        };
      }
    }
    return out;
  }

  /**
   * 一般 2×2 幺正矩阵 U(θ, φ, λ) ∈ U(2)：
   *   [ cos(θ/2),          -e^{iλ} sin(θ/2)      ]
   *   [ e^{iφ} sin(θ/2),    e^{i(φ+λ)} cos(θ/2)  ]
   */
  function unitaryRotation2D(theta, phi, lambda) {
    var th = Number(theta) || 0;
    var ph = Number(phi) || 0;
    var la = Number(lambda) || 0;
    var ct = Math.cos(0.5 * th);
    var st = Math.sin(0.5 * th);
    var ePhi = cExpI(ph);
    var eLam = cExpI(la);
    var eSum = cExpI(ph + la);
    return [
      [c(ct, 0), c(-eLam.re * st, -eLam.im * st)],
      [c(ePhi.re * st, ePhi.im * st), c(eSum.re * ct, eSum.im * ct)]
    ];
  }

  /**
   * 3×3 复幺正表象变换：自旋/角动量 j = 1 维格纳 D 矩阵 D^{(1)}(α, β, γ) ∈ SU(2) ⊂ U(3)。
   * 基矢序为 |m = +1>, |m = 0>, |m = -1>：
   *   D^{(1)}_{m' m}(α, β, γ) = e^{-i m' α} d^{(1)}_{m' m}(β) e^{-i m γ}
   * 严格满足 U† U = U U† = I_3 与 det(U) = 1。
   */
  function unitaryRotation3D(alpha, beta, gamma) {
    var a = Number(alpha) || 0;
    var b = Number(beta) || 0;
    var g = Number(gamma) || 0;
    var cb = Math.cos(b);
    var sb = Math.sin(b);
    var dMat = [
      [0.5 * (1 + cb), -sb * INV_SQRT2, 0.5 * (1 - cb)],
      [sb * INV_SQRT2, cb, -sb * INV_SQRT2],
      [0.5 * (1 - cb), sb * INV_SQRT2, 0.5 * (1 + cb)]
    ];
    var mVals = [1, 0, -1];
    var out = new Array(3);
    for (var i = 0; i < 3; i++) {
      out[i] = new Array(3);
      for (var j = 0; j < 3; j++) {
        var phase = -(mVals[i] * a + mVals[j] * g);
        var ePhase = cExpI(phase);
        var amp = dMat[i][j];
        out[i][j] = { re: amp * ePhase.re, im: amp * ePhase.im };
      }
    }
    return out;
  }

  /**
   * 幺正表象变换：|ψ'> = U |ψ>,  A' = U A U†
   * 同步返回幺正误差、变换前后态范数、算符迹、期望值与本征谱，严格验证量子表象不变量。
   */
  function transformRepresentation(U, ket, opA) {
    var Um = toMatrix(U);
    var Udag = matDag(Um);
    var v = toKet(ket);
    var A = toMatrix(opA);
    var n = Um.length;

    /* 幺正性误差 max(||U†U - I||_F, ||UU† - I||_F) */
    var prod1 = matMul(Udag, Um);
    var prod2 = matMul(Um, Udag);
    var err1Sq = 0, err2Sq = 0;
    for (var i = 0; i < n; i++) {
      for (var j = 0; j < n; j++) {
        var id = i === j ? 1 : 0;
        var d1r = prod1[i][j].re - id, d1i = prod1[i][j].im;
        var d2r = prod2[i][j].re - id, d2i = prod2[i][j].im;
        err1Sq += d1r * d1r + d1i * d1i;
        err2Sq += d2r * d2r + d2i * d2i;
      }
    }
    var unitarityErr = Math.max(Math.sqrt(err1Sq), Math.sqrt(err2Sq));

    var ketPrime = matVec(Um, v);
    var opPrime = matMul(matMul(Um, A), Udag);

    var norm2Before = innerProduct(v, v).re;
    var norm2After = innerProduct(ketPrime, ketPrime).re;
    var normBefore = Math.sqrt(Math.max(0, norm2Before));
    var normAfter = Math.sqrt(Math.max(0, norm2After));

    var rawExpBefore = innerProduct(v, matVec(A, v));
    var rawExpAfter = innerProduct(ketPrime, matVec(opPrime, ketPrime));
    var expBefore = norm2Before > 0
      ? { re: rawExpBefore.re / norm2Before, im: rawExpBefore.im / norm2Before }
      : { re: 0, im: 0 };
    var expAfter = norm2After > 0
      ? { re: rawExpAfter.re / norm2After, im: rawExpAfter.im / norm2After }
      : { re: 0, im: 0 };

    var traceBefore = matTrace(A);
    var traceAfter = matTrace(opPrime);
    var eigsBefore = matrixEigenvalues(A);
    var eigsAfter = matrixEigenvalues(opPrime);

    var maxEigDiff = 0;
    for (var k = 0; k < Math.min(eigsBefore.length, eigsAfter.length); k++) {
      var diff = (typeof eigsBefore[k] === "number" && typeof eigsAfter[k] === "number")
        ? Math.abs(eigsBefore[k] - eigsAfter[k])
        : cAbs(cSub(eigsBefore[k], eigsAfter[k]));
      if (diff > maxEigDiff) maxEigDiff = diff;
    }

    return {
      ketPrime: ketPrime,
      opPrime: opPrime,
      unitarityErr: unitarityErr,
      normBefore: normBefore,
      normAfter: normAfter,
      traceBefore: traceBefore,
      traceAfter: traceAfter,
      traceDiff: cAbs(cSub(traceBefore, traceAfter)),
      expBefore: expBefore,
      expAfter: expAfter,
      expDiff: cAbs(cSub(expBefore, expAfter)),
      eigsBefore: eigsBefore,
      eigsAfter: eigsAfter,
      maxEigDiff: maxEigDiff
    };
  }

  /* ==========================================================================
   * M20: 坐标表象与动量表象傅里叶对偶（纯 JS 基-2 Cooley-Tukey FFT）
   * ========================================================================== */

  /**
   * 纯 JS 精确基-2 Cooley-Tukey 一维快速傅里叶变换（支持任意 2^k 点，非原地修改）。
   *   inverse = false: X_k = Σ_{n=0}^{N-1} x_n exp(-2πi k n / N)
   *   inverse = true : x_n = (1/N) Σ_{k=0}^{N-1} X_k exp(+2πi k n / N)
   */
  function fft1D(re, im, inverse) {
    var N = re.length;
    if (N < 1 || (N & (N - 1)) !== 0) {
      throw new Error("fft1D requires power-of-2 length, got " + N);
    }
    var outRe = new Float64Array(N);
    var outIm = new Float64Array(N);
    for (var i = 0; i < N; i++) {
      outRe[i] = Number(re[i]) || 0;
      outIm[i] = im ? (Number(im[i]) || 0) : 0;
    }
    if (N === 1) return { re: outRe, im: outIm };

    /* 位反转置换 */
    var j = 0;
    for (var idx = 1; idx < N; idx++) {
      var bit = N >> 1;
      while (j & bit) {
        j ^= bit;
        bit >>= 1;
      }
      j ^= bit;
      if (idx < j) {
        var tr = outRe[idx]; outRe[idx] = outRe[j]; outRe[j] = tr;
        var ti = outIm[idx]; outIm[idx] = outIm[j]; outIm[j] = ti;
      }
    }

    var sign = inverse ? 1 : -1;
    for (var len = 2; len <= N; len <<= 1) {
      var half = len >> 1;
      var angStep = (sign * TAU) / len;
      for (var start = 0; start < N; start += len) {
        for (var k = 0; k < half; k++) {
          var ang = angStep * k;
          var wr = Math.cos(ang);
          var wi = Math.sin(ang);
          var i0 = start + k;
          var i1 = i0 + half;
          var ur = outRe[i0];
          var ui = outIm[i0];
          var vr = outRe[i1] * wr - outIm[i1] * wi;
          var vi = outRe[i1] * wi + outIm[i1] * wr;
          outRe[i0] = ur + vr;
          outIm[i0] = ui + vi;
          outRe[i1] = ur - vr;
          outIm[i1] = ui - vi;
        }
      }
    }

    if (inverse) {
      var invN = 1 / N;
      for (var s = 0; s < N; s++) {
        outRe[s] *= invN;
        outIm[s] *= invN;
      }
    }

    return { re: outRe, im: outIm };
  }

  /** 生成以原点为中心的均匀 2^k 网格：x_j = (-N/2 + j) * (L / N) */
  function makeCenteredGrid(N, L) {
    var dx = L / N;
    var arr = new Float64Array(N);
    var x0 = -0.5 * N * dx;
    for (var j = 0; j < N; j++) arr[j] = x0 + j * dx;
    return arr;
  }

  function computeMoments1D(grid, re, im, step) {
    var N = grid.length;
    var prob = new Float64Array(N);
    var norm = 0;
    var sum1 = 0;
    var sum2 = 0;
    for (var i = 0; i < N; i++) {
      var p = re[i] * re[i] + im[i] * im[i];
      prob[i] = p;
      var w = p * step;
      var g = grid[i];
      norm += w;
      sum1 += g * w;
      sum2 += g * g * w;
    }
    var mean = norm > 0 ? sum1 / norm : 0;
    var mean2 = norm > 0 ? sum2 / norm : 0;
    var std = Math.sqrt(Math.max(0, mean2 - mean * mean));
    return { prob: prob, norm: norm, mean: mean, std: std };
  }

  /**
   * 坐标表象 -> 动量表象：
   *   φ(p_k) = (Δx / sqrt(2πħ)) Σ_j ψ(x_j) exp(-i p_k x_j / ħ)
   * 其中 Δp = 2πħ / (N Δx), p_k = p_0 + k Δp, p_0 = -(N/2) Δp。
   * 通过精确分解 p_k x_j = p_k x_0 + (2πħ/N) k j + p_0 j Δx，
   * 保证相位严格准确、与 momentumToPosition 构成机器精度代数逆、且严格满足帕塞瓦尔恒等式。
   */
  function positionToMomentum(xArr, psiRe, psiIm, hbar) {
    var hb = (typeof hbar === "number" && hbar > 0) ? hbar : 1;
    var N = xArr.length;
    if (N < 2 || (N & (N - 1)) !== 0) {
      throw new Error("positionToMomentum requires power-of-2 grid length >= 2, got " + N);
    }
    var dx = (xArr[N - 1] - xArr[0]) / (N - 1);
    var x0 = xArr[0];
    var dp = (TAU * hb) / (N * dx);
    var p0 = -0.5 * N * dp;
    var pArr = new Float64Array(N);
    for (var k = 0; k < N; k++) pArr[k] = p0 + k * dp;

    /* 前置相位调制：p_0 = -(N/2)Δp 时 exp(-i p_0 j Δx / ħ) = exp(+i π j) = (-1)^j 严格无三角舍入误差 */
    var modRe = new Float64Array(N);
    var modIm = new Float64Array(N);
    for (var j = 0; j < N; j++) {
      var pr = Number(psiRe[j]) || 0;
      var pi = psiIm ? (Number(psiIm[j]) || 0) : 0;
      var sgn = (j & 1) ? -1 : 1;
      modRe[j] = pr * sgn;
      modIm[j] = pi * sgn;
    }

    var spec = fft1D(modRe, modIm, false);

    /* 后置相位与连续归一化因子：(Δx / sqrt(2πħ)) * exp(-i p_k x_0 / ħ)
     * 拆分 x_0 = -(N/2)Δx + δx_0：居中部分严格化为 (-1)^{k - N/2}，彻底避免大角度三角归约漂移 */
    var normFactor = dx / Math.sqrt(TAU * hb);
    var xCenter0 = -0.5 * N * dx;
    var dxOffset = x0 - xCenter0;
    var halfN = N >> 1;
    var hasOffset = Math.abs(dxOffset) > 1e-14 * dx;
    var phiRe = new Float64Array(N);
    var phiIm = new Float64Array(N);
    for (var m = 0; m < N; m++) {
      var signShift = ((m - halfN) & 1) ? -normFactor : normFactor;
      var sr = spec.re[m];
      var si = spec.im[m];
      if (!hasOffset) {
        phiRe[m] = sr * signShift;
        phiIm[m] = si * signShift;
      } else {
        var postAng = -(pArr[m] * dxOffset) / hb;
        var cp = Math.cos(postAng) * signShift;
        var sp = Math.sin(postAng) * signShift;
        phiRe[m] = sr * cp - si * sp;
        phiIm[m] = sr * sp + si * cp;
      }
    }

    var xStats = computeMoments1D(xArr, psiRe, psiIm || new Float64Array(N), dx);
    var pStats = computeMoments1D(pArr, phiRe, phiIm, dp);

    return {
      pArr: pArr,
      re: phiRe,
      im: phiIm,
      prob: pStats.prob,
      normX: xStats.norm,
      normP: pStats.norm,
      parsevalErr: Math.abs(pStats.norm - xStats.norm),
      meanX: xStats.mean,
      deltaX: xStats.std,
      meanP: pStats.mean,
      deltaP: pStats.std,
      uncertaintyProduct: xStats.std * pStats.std,
      dx: dx,
      dp: dp,
      x0: x0,
      p0: p0
    };
  }

  /**
   * 动量表象 -> 坐标表象：
   *   ψ(x_j) = (Δp / sqrt(2πħ)) Σ_k φ(p_k) exp(+i p_k x_j / ħ)
   * 可选第 5 参数 x0Opt 指定坐标网格起点（默认居中 -(N/2) Δx，与 makeCenteredGrid 对齐）。
   */
  function momentumToPosition(pArr, phiRe, phiIm, hbar, x0Opt) {
    var hb = (typeof hbar === "number" && hbar > 0) ? hbar : 1;
    var N = pArr.length;
    if (N < 2 || (N & (N - 1)) !== 0) {
      throw new Error("momentumToPosition requires power-of-2 grid length >= 2, got " + N);
    }
    var dp = (pArr[N - 1] - pArr[0]) / (N - 1);
    var p0 = pArr[0];
    var dx = (TAU * hb) / (N * dp);
    var x0 = (typeof x0Opt === "number" && Number.isFinite(x0Opt)) ? x0Opt : (-0.5 * N * dx);
    var xArr = new Float64Array(N);
    for (var j = 0; j < N; j++) xArr[j] = x0 + j * dx;

    /* 前置相位调制：exp(+i p_k x_0 / ħ)，拆分 x_0 = -(N/2)Δx + δx_0 消除大角度三角舍入 */
    var xCenter0 = -0.5 * N * dx;
    var dxOffset = x0 - xCenter0;
    var halfN = N >> 1;
    var hasXOffset = Math.abs(dxOffset) > 1e-14 * dx;
    var modRe = new Float64Array(N);
    var modIm = new Float64Array(N);
    for (var k = 0; k < N; k++) {
      var fr = Number(phiRe[k]) || 0;
      var fi = phiIm ? (Number(phiIm[k]) || 0) : 0;
      var signShift = ((k - halfN) & 1) ? -1 : 1;
      if (!hasXOffset) {
        modRe[k] = fr * signShift;
        modIm[k] = fi * signShift;
      } else {
        var ang = (pArr[k] * dxOffset) / hb;
        var ca = Math.cos(ang) * signShift;
        var sa = Math.sin(ang) * signShift;
        modRe[k] = fr * ca - fi * sa;
        modIm[k] = fr * sa + fi * ca;
      }
    }

    /* fft1D(..., true) 已含 1/N，故总缩放因子为 (N Δp) / sqrt(2πħ) = sqrt(2πħ) / Δx */
    var inv = fft1D(modRe, modIm, true);
    var normFactor = Math.sqrt(TAU * hb) / dx;
    var pCenter0 = -0.5 * N * dp;
    var dpOffset = p0 - pCenter0;
    var hasPOffset = Math.abs(dpOffset) > 1e-14 * dp;
    var psiRe = new Float64Array(N);
    var psiIm = new Float64Array(N);
    for (var m = 0; m < N; m++) {
      var sgnM = (m & 1) ? -normFactor : normFactor;
      var sr = inv.re[m];
      var si = inv.im[m];
      if (!hasPOffset) {
        psiRe[m] = sr * sgnM;
        psiIm[m] = si * sgnM;
      } else {
        var postAng = (dpOffset * m * dx) / hb;
        var cp = Math.cos(postAng) * sgnM;
        var sp = Math.sin(postAng) * sgnM;
        psiRe[m] = sr * cp - si * sp;
        psiIm[m] = sr * sp + si * cp;
      }
    }

    var pStats = computeMoments1D(pArr, phiRe, phiIm || new Float64Array(N), dp);
    var xStats = computeMoments1D(xArr, psiRe, psiIm, dx);

    return {
      xArr: xArr,
      re: psiRe,
      im: psiIm,
      prob: xStats.prob,
      normX: xStats.norm,
      normP: pStats.norm,
      parsevalErr: Math.abs(pStats.norm - xStats.norm),
      meanX: xStats.mean,
      deltaX: xStats.std,
      meanP: pStats.mean,
      deltaP: pStats.std,
      uncertaintyProduct: xStats.std * pStats.std,
      dx: dx,
      dp: dp,
      x0: x0,
      p0: p0
    };
  }

  /**
   * 4 种预置坐标表象波函数生成器：
   *   - 'gaussian'   : 高斯波包（默认饱和海森堡不确定关系 Δx Δp = ħ/2）
   *   - 'square'     : 矩形方波脉冲（动量空间呈 sinc² 衍射谱）
   *   - 'doublePeak' : 双峰相干叠加态 / 薛定谔猫态（动量空间呈杨氏干涉条纹）
   *   - 'well'       : 宽度 L 无限深方势阱第 n 定态（动量空间呈 ±nπħ/L 双驻波峰）
   */
  function presetWavefunction(kind, xArr, params) {
    var p = params || {};
    var hb = (typeof p.hbar === "number" && p.hbar > 0) ? p.hbar : 1;
    var x0 = Number(p.x0) || 0;
    var p0 = Number(p.p0) || 0;
    var N = xArr.length;
    var dx = N > 1 ? Math.abs(xArr[N - 1] - xArr[0]) / (N - 1) : 1;
    var re = new Float64Array(N);
    var im = new Float64Array(N);

    var rawKind = String(kind || "gaussian").toLowerCase().replace(/[\s_-]+/g, "");
    var canonical = "gaussian";

    if (rawKind === "gaussian" || rawKind === "gauss") {
      canonical = "gaussian";
      var sigma = (typeof p.sigma === "number" && p.sigma > 0) ? p.sigma : 1.0;
      var ampG = Math.pow(1 / (TAU * sigma * sigma), 0.25);
      for (var i = 0; i < N; i++) {
        var xr = xArr[i] - x0;
        var env = ampG * Math.exp(-(xr * xr) / (4 * sigma * sigma));
        var phG = (p0 * xArr[i]) / hb;
        re[i] = env * Math.cos(phG);
        im[i] = env * Math.sin(phG);
      }
    } else if (rawKind === "square" || rawKind === "box" || rawKind === "tophat" || rawKind === "rect") {
      canonical = "square";
      var width = (typeof p.width === "number" && p.width > 0) ? p.width
        : ((typeof p.a === "number" && p.a > 0) ? p.a : 2.0);
      var halfW = 0.5 * width;
      var ampS = 1 / Math.sqrt(width);
      for (var i2 = 0; i2 < N; i2++) {
        if (Math.abs(xArr[i2] - x0) <= halfW) {
          var phS = (p0 * xArr[i2]) / hb;
          re[i2] = ampS * Math.cos(phS);
          im[i2] = ampS * Math.sin(phS);
        }
      }
    } else if (rawKind === "doublepeak" || rawKind === "double" || rawKind === "cat" || rawKind === "superposition") {
      canonical = "doublePeak";
      var sigD = (typeof p.sigma === "number" && p.sigma > 0) ? p.sigma : 0.7;
      var sep = (typeof p.separation === "number" && p.separation > 0) ? p.separation
        : ((typeof p.d === "number" && p.d > 0) ? p.d : 3.0);
      var relPhase = Number(p.phase) || 0;
      var cRel = Math.cos(relPhase);
      var sRel = Math.sin(relPhase);
      for (var i3 = 0; i3 < N; i3++) {
        var xL = xArr[i3] - (x0 - 0.5 * sep);
        var xR = xArr[i3] - (x0 + 0.5 * sep);
        var gL = Math.exp(-(xL * xL) / (4 * sigD * sigD));
        var gR = Math.exp(-(xR * xR) / (4 * sigD * sigD));
        var baseRe = gL + gR * cRel;
        var baseIm = gR * sRel;
        var phD = (p0 * xArr[i3]) / hb;
        var cpD = Math.cos(phD), spD = Math.sin(phD);
        re[i3] = baseRe * cpD - baseIm * spD;
        im[i3] = baseRe * spD + baseIm * cpD;
      }
    } else if (rawKind === "well" || rawKind === "infinitewell" || rawKind === "wellstate" || rawKind === "boxstate") {
      canonical = "well";
      var nLevel = Math.max(1, Math.floor(Number(p.n) || 1));
      var L = (typeof p.width === "number" && p.width > 0) ? p.width
        : ((typeof p.L === "number" && p.L > 0) ? p.L : 4.0);
      var left = x0 - 0.5 * L;
      var right = x0 + 0.5 * L;
      var ampW = Math.sqrt(2 / L);
      for (var i4 = 0; i4 < N; i4++) {
        var xv = xArr[i4];
        if (xv >= left && xv <= right) {
          var envW = ampW * Math.sin((nLevel * PI * (xv - left)) / L);
          var phW = (p0 * xv) / hb;
          re[i4] = envW * Math.cos(phW);
          im[i4] = envW * Math.sin(phW);
        }
      }
    } else {
      throw new Error("Unknown presetWavefunction kind: " + kind);
    }

    var norm = 0;
    for (var k = 0; k < N; k++) {
      norm += (re[k] * re[k] + im[k] * im[k]) * dx;
    }
    if (p.normalize !== false && norm > 0) {
      var invSqrt = 1 / Math.sqrt(norm);
      for (var k2 = 0; k2 < N; k2++) {
        re[k2] *= invSqrt;
        im[k2] *= invSqrt;
      }
      norm = 1;
    }

    var prob = new Float64Array(N);
    for (var k3 = 0; k3 < N; k3++) {
      prob[k3] = re[k3] * re[k3] + im[k3] * im[k3];
    }

    return {
      kind: canonical,
      xArr: xArr,
      re: re,
      im: im,
      prob: prob,
      norm: norm
    };
  }

  /* ==========================================================================
   * M21: 薛定谔绘景 vs 海森堡绘景（二能级体系严格等价性验证）
   * ========================================================================== */

  var PAULI = {
    x: [[c(0, 0), c(1, 0)], [c(1, 0), c(0, 0)]],
    y: [[c(0, 0), c(0, -1)], [c(0, 1), c(0, 0)]],
    z: [[c(1, 0), c(0, 0)], [c(0, 0), c(-1, 0)]]
  };

  function pauliBlochAxis(opMat) {
    return {
      x: 0.5 * matTrace(matMul(opMat, PAULI.x)).re,
      y: 0.5 * matTrace(matMul(opMat, PAULI.y)).re,
      z: 0.5 * matTrace(matMul(opMat, PAULI.z)).re
    };
  }

  /**
   * 二能级系统 H = (1/2) ħ ω_0 σ_z，初态 |ψ(0)> = (cos(θ_0/2), e^{i φ_0} sin(θ_0/2))^T：
   *   1. 薛定谔绘景（独立计算）：|ψ_S(t)> = U(t) |ψ(0)>，计算 <σ_x,y,z>_S 与进动布洛赫矢 blochS
   *   2. 海森堡绘景（独立计算）：σ_{x,y,z}^{(H)}(t) = U†(t) σ_{x,y,z} U(t)，
   *      用静态初态 |ψ(0)> 计算 <σ_x,y,z>_H，并分解反向旋转的可观测量坐标轴三元组 axesH
   * 返回 { blochS, axesH, expS, expH, maxDiff, ... }，严格满足 maxDiff < 1e-13。
   */
  function twoLevelPictureComparison(t, omega0, theta0, phi0, hbar) {
    var hb = (typeof hbar === "number" && hbar > 0) ? hbar : 1;
    var tv = Number(t) || 0;
    var w0 = Number(omega0) || 0;
    var th0 = Number(theta0) || 0;
    var ph0 = Number(phi0) || 0;

    var cHalf = Math.cos(0.5 * th0);
    var sHalf = Math.sin(0.5 * th0);
    var ePhi0 = cExpI(ph0);
    var psi0 = [
      c(cHalf, 0),
      c(ePhi0.re * sHalf, ePhi0.im * sHalf)
    ];

    /* 时间演化算符 U(t) = exp(-i H t / ħ) = diag(e^{-i ω_0 t / 2}, e^{+i ω_0 t / 2}) */
    var halfPhase = 0.5 * w0 * tv;
    var U = [
      [cExpI(-halfPhase), c(0, 0)],
      [c(0, 0), cExpI(halfPhase)]
    ];
    var Udag = matDag(U);

    /* ---------- 路径 1：薛定谔绘景（态矢演化，算符固定） ---------- */
    var psiS = matVec(U, psi0);
    var expS = {
      x: innerProduct(psiS, matVec(PAULI.x, psiS)).re,
      y: innerProduct(psiS, matVec(PAULI.y, psiS)).re,
      z: innerProduct(psiS, matVec(PAULI.z, psiS)).re
    };
    var blochS = { x: expS.x, y: expS.y, z: expS.z };

    /* ---------- 路径 2：海森堡绘景（算符演化，态矢静止） ---------- */
    var sigmaHx = matMul(matMul(Udag, PAULI.x), U);
    var sigmaHy = matMul(matMul(Udag, PAULI.y), U);
    var sigmaHz = matMul(matMul(Udag, PAULI.z), U);

    var expH = {
      x: innerProduct(psi0, matVec(sigmaHx, psi0)).re,
      y: innerProduct(psi0, matVec(sigmaHy, psi0)).re,
      z: innerProduct(psi0, matVec(sigmaHz, psi0)).re
    };

    var axesH = {
      x: pauliBlochAxis(sigmaHx),
      y: pauliBlochAxis(sigmaHy),
      z: pauliBlochAxis(sigmaHz)
    };

    var bloch0 = {
      x: innerProduct(psi0, matVec(PAULI.x, psi0)).re,
      y: innerProduct(psi0, matVec(PAULI.y, psi0)).re,
      z: innerProduct(psi0, matVec(PAULI.z, psi0)).re
    };

    var maxDiff = Math.max(
      Math.abs(expS.x - expH.x),
      Math.abs(expS.y - expH.y),
      Math.abs(expS.z - expH.z)
    );

    return {
      t: tv,
      omega0: w0,
      theta0: th0,
      phi0: ph0,
      hbar: hb,
      psi0: psi0,
      psiS: psiS,
      bloch0: bloch0,
      blochS: blochS,
      axesH: axesH,
      sigmaH: { x: sigmaHx, y: sigmaHy, z: sigmaHz },
      expS: expS,
      expH: expH,
      energy: 0.5 * hb * w0 * expS.z,
      maxDiff: maxDiff
    };
  }

  return {
    /* 复数与复矩阵基础原语 */
    c: c,
    toComplex: toComplex,
    cAdd: cAdd,
    cSub: cSub,
    cMul: cMul,
    cDiv: cDiv,
    cConj: cConj,
    cAbs: cAbs,
    cAbs2: cAbs2,
    cExpI: cExpI,
    matDag: matDag,
    matMul: matMul,
    matVec: matVec,
    matTrace: matTrace,
    matNormFrob: matNormFrob,
    normalizeKet: normalizeKet,
    isHermitian: isHermitian,
    hermitianEigenvalues: hermitianEigenvalues,
    PAULI: PAULI,
    /* M19 */
    innerProduct: innerProduct,
    outerProduct: outerProduct,
    unitaryRotation2D: unitaryRotation2D,
    unitaryRotation3D: unitaryRotation3D,
    transformRepresentation: transformRepresentation,
    /* M20 */
    fft1D: fft1D,
    makeCenteredGrid: makeCenteredGrid,
    positionToMomentum: positionToMomentum,
    momentumToPosition: momentumToPosition,
    presetWavefunction: presetWavefunction,
    /* M21 */
    twoLevelPictureComparison: twoLevelPictureComparison
  };
});
