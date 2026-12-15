/* Quantum Mechanics · Chapter 2 (Wave Function & Schrödinger Equation: M5–M7, plus CN solver for M14)
 * Pure JS, zero dependencies.
 * UMD export: window.QM_CH2_PHYSICS (browser) / module.exports (Node.js).
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QM_CH2_PHYSICS = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  var PI = Math.PI;
  var TWO_PI = 2 * PI;
  var SQRT_TWO_PI = Math.sqrt(TWO_PI);

  /* Deterministic Mulberry32 PRNG for reproducible Monte Carlo hit sampling */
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

  function clamp01(v) {
    if (!Number.isFinite(v)) return 0;
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function sinc(x) {
    if (Math.abs(x) < 1e-12) return 1;
    return Math.sin(x) / x;
  }

  function trapzIntegral(xArr, yArr) {
    var n = xArr.length;
    if (n < 2) return 0;
    var sum = 0;
    for (var i = 0; i < n - 1; i++) {
      sum += 0.5 * (yArr[i] + yArr[i + 1]) * (xArr[i + 1] - xArr[i]);
    }
    return sum;
  }

  /* ==================== M5: Double-Slit Interference & Complementarity ==================== */

  /**
   * Englert–Greenberger–Yasin wave–particle complementarity relation:
   * Given path distinguishability D ∈ [0, 1], optimal fringe visibility is V = sqrt(1 - D²),
   * satisfying V² + D² = 1 identically.
   */
  function complementarityCheck(D) {
    var d = clamp01(Number(D));
    var v = Math.sqrt(Math.max(0, 1 - d * d));
    return {
      D: d,
      V: v,
      sumSquares: v * v + d * d
    };
  }

  function normalizeDoubleSlitParams(params) {
    var p = params || {};
    var slitSep = (p.slitSep > 0) ? Number(p.slitSep) : 1.0;
    var slitWidth = (p.slitWidth > 0) ? Number(p.slitWidth) : 0.2;
    var wavelength = (p.wavelength > 0) ? Number(p.wavelength) : 0.05;
    var screenDist = (p.screenDist > 0) ? Number(p.screenDist) : 10.0;

    var hasD = p.whichWayD !== undefined && p.whichWayD !== null && Number.isFinite(Number(p.whichWayD));
    var hasV = p.visibility !== undefined && p.visibility !== null && Number.isFinite(Number(p.visibility));
    var D, V;
    if (hasD && !hasV) {
      D = clamp01(Number(p.whichWayD));
      V = Math.sqrt(Math.max(0, 1 - D * D));
    } else if (hasV && !hasD) {
      V = clamp01(Number(p.visibility));
      D = Math.sqrt(Math.max(0, 1 - V * V));
    } else if (hasD && hasV) {
      D = clamp01(Number(p.whichWayD));
      var vMax = Math.sqrt(Math.max(0, 1 - D * D));
      V = Math.min(clamp01(Number(p.visibility)), vMax);
    } else {
      D = 0;
      V = 1;
    }

    return {
      slitSep: slitSep,
      slitWidth: slitWidth,
      wavelength: wavelength,
      screenDist: screenDist,
      visibility: V,
      whichWayD: D,
      yMax: (p.yMax > 0 && Number.isFinite(Number(p.yMax)))
        ? Number(p.yMax)
        : Math.max((2.5 * wavelength * screenDist) / slitWidth, (6 * wavelength * screenDist) / slitSep)
    };
  }

  function evaluateDoubleSlitPoint(y, cfg) {
    var sinTheta = y / Math.hypot(y, cfg.screenDist);
    var beta = (PI * cfg.slitWidth * sinTheta) / cfg.wavelength;
    var delta = (TWO_PI * cfg.slitSep * sinTheta) / cfg.wavelength;
    var s = sinc(beta);
    var env = s * s;
    var fr = 0.5 * (1 + cfg.visibility * Math.cos(delta));
    return {
      envelope: env,
      fringe: fr,
      intensity: env * fr,
      classical: 0.5 * env
    };
  }

  /**
   * Exact Fraunhofer double-slit diffraction & interference intensity with complementarity V = sqrt(1 - D²).
   * - envelope[i] = sinc²(π a sinθ / λ) (single-slit diffraction envelope)
   * - fringe[i]   = 0.5 * (1 + V cos(2π d sinθ / λ)) (two-slit interference factor)
   * - intensity[i] = envelope[i] * fringe[i]
   * - classical[i] = 0.5 * envelope[i] (equals intensity[i] when V = 0 / D = 1; equals fringe-average of intensity)
   * - prob[i], probClassical[i]: normalized probability densities (∫ prob dy = 1 over yArr)
   */
  function doubleSlitIntensity(yArr, params) {
    var cfg = normalizeDoubleSlitParams(params);
    var n = yArr ? yArr.length : 0;
    var yOut = new Array(n);
    var envelope = new Array(n);
    var fringe = new Array(n);
    var intensity = new Array(n);
    var classical = new Array(n);

    for (var i = 0; i < n; i++) {
      var y = Number(yArr[i]);
      yOut[i] = y;
      var pt = evaluateDoubleSlitPoint(y, cfg);
      envelope[i] = pt.envelope;
      fringe[i] = pt.fringe;
      intensity[i] = pt.intensity;
      classical[i] = pt.classical;
    }

    var areaI = trapzIntegral(yOut, intensity);
    var areaC = trapzIntegral(yOut, classical);
    var prob = new Array(n);
    var probClassical = new Array(n);

    for (var j = 0; j < n; j++) {
      prob[j] = areaI > 0 ? intensity[j] / areaI : (n === 1 && intensity[0] > 0 ? 1 : 0);
      probClassical[j] = areaC > 0 ? classical[j] / areaC : (n === 1 && classical[0] > 0 ? 1 : 0);
    }

    return {
      y: yOut,
      envelope: envelope,
      fringe: fringe,
      intensity: intensity,
      classical: classical,
      prob: prob,
      probClassical: probClassical,
      visibility: cfg.visibility,
      whichWayD: cfg.whichWayD,
      fringeSpacing: (cfg.wavelength * cfg.screenDist) / cfg.slitSep
    };
  }

  /**
   * Single-electron landing position via exact rejection sampling against the theoretical double-slit intensity.
   * Returns { y, intensity, detectedSlit } where detectedSlit ∈ {0, 1, 2} (0 = path unresolved).
   */
  function sampleDoubleSlitHit(params, rng) {
    var cfg = normalizeDoubleSlitParams(params);
    var rand = (typeof rng === 'function') ? rng : Math.random;
    var yMax = cfg.yMax;
    /* Exact global maximum of intensity(y) = 0.5 * sinc²(β) * (1 + V cos δ) is achieved at y = 0 */
    var maxIntensity = 0.5 * (1 + cfg.visibility);

    var yHit = 0;
    var hitIntensity = maxIntensity;
    var maxAttempts = 10000;

    for (var k = 0; k < maxAttempts; k++) {
      var yCand = (rand() * 2 - 1) * yMax;
      var pt = evaluateDoubleSlitPoint(yCand, cfg);
      if (rand() * maxIntensity <= pt.intensity) {
        yHit = yCand;
        hitIntensity = pt.intensity;
        break;
      }
    }

    /* Which-way detector click: resolves slit 1 or 2 with probability D */
    var detectedSlit = 0;
    if (cfg.whichWayD > 0 && rand() < cfg.whichWayD) {
      detectedSlit = rand() < 0.5 ? 1 : 2;
    }

    return {
      y: yHit,
      intensity: hitIntensity,
      detectedSlit: detectedSlit
    };
  }

  /* ==================== M6: Hilbert Space & State Superposition ==================== */

  /**
   * Normalized 1D infinite square-well eigenstate on [0, L]:
   * ψ_n(x) = sqrt(2/L) * sin(n π x / L) for 0 <= x <= L, and 0 outside.
   */
  function wellEigenstate(n, x, L) {
    var length = (L === undefined) ? 1 : Number(L);
    var nn = Number(n);
    if (!(nn >= 1) || !(length > 0) || x < 0 || x > length) {
      return 0;
    }
    return Math.sqrt(2 / length) * Math.sin((nn * PI * x) / length);
  }

  /**
   * Normalized two-eigenstate superposition in an infinite square well [0, L]:
   * Ψ(x, t) = c1Norm * e^{-i n1² ω0 t} ψ_{n1}(x) + c2Norm * e^{i(relPhase - n2² ω0 t)} ψ_{n2}(x).
   * Returns { re, im, prob, probClassical, interference, norm, expX, c1Norm, c2Norm, beatFreq, deltaPhase }
   * satisfying prob[i] === probClassical[i] + interference[i] identically.
   */
  function superpositionState(xArr, t, params) {
    var p = params || {};
    var time = (t === undefined) ? 0 : Number(t);
    var n1 = (p.n1 !== undefined) ? Math.max(1, Math.round(Number(p.n1))) : 1;
    var n2 = (p.n2 !== undefined) ? Math.max(1, Math.round(Number(p.n2))) : 2;
    var c1Raw = (p.c1 !== undefined) ? Number(p.c1) : 1;
    var c2Raw = (p.c2 !== undefined) ? Number(p.c2) : 1;
    var relPhase = (p.relPhase !== undefined) ? Number(p.relPhase) : 0;
    var L = (p.L > 0) ? Number(p.L) : 1;
    var omega0 = (p.omega0 !== undefined) ? Number(p.omega0) : 1;

    var sameState = (n1 === n2);
    var normSqCoeff = c1Raw * c1Raw + c2Raw * c2Raw + (sameState ? 2 * c1Raw * c2Raw * Math.cos(relPhase) : 0);
    var c1Norm, c2Norm;
    if (normSqCoeff > 1e-30) {
      var invNorm = 1 / Math.sqrt(normSqCoeff);
      c1Norm = c1Raw * invNorm;
      c2Norm = c2Raw * invNorm;
    } else {
      c1Norm = 1;
      c2Norm = 0;
    }

    var omega1 = n1 * n1 * omega0;
    var omega2 = n2 * n2 * omega0;
    var phase1 = -omega1 * time;
    var phase2 = relPhase - omega2 * time;
    var deltaPhase = phase2 - phase1;

    var a1Re = c1Norm * Math.cos(phase1);
    var a1Im = c1Norm * Math.sin(phase1);
    var a2Re = c2Norm * Math.cos(phase2);
    var a2Im = c2Norm * Math.sin(phase2);

    var w1 = c1Norm * c1Norm;
    var w2 = c2Norm * c2Norm;
    /* 2 * Re(a1* a2) = 2 * (a1Re * a2Re + a1Im * a2Im) = 2 * c1Norm * c2Norm * cos(deltaPhase) */
    var crossCoeff = 2 * (a1Re * a2Re + a1Im * a2Im);

    var len = xArr ? xArr.length : 0;
    var re = new Array(len);
    var im = new Array(len);
    var prob = new Array(len);
    var probClassical = new Array(len);
    var interference = new Array(len);
    var xProb = new Array(len);

    for (var i = 0; i < len; i++) {
      var x = Number(xArr[i]);
      var psi1 = wellEigenstate(n1, x, L);
      var psi2 = wellEigenstate(n2, x, L);

      var r = a1Re * psi1 + a2Re * psi2;
      var m = a1Im * psi1 + a2Im * psi2;
      var pTot = r * r + m * m;
      var pCl = w1 * psi1 * psi1 + w2 * psi2 * psi2;
      var pInt = crossCoeff * psi1 * psi2;

      re[i] = r;
      im[i] = m;
      prob[i] = pTot;
      probClassical[i] = pCl;
      interference[i] = pInt;
      xProb[i] = x * pTot;
    }

    var norm = trapzIntegral(xArr, prob);
    var expX = norm > 0 ? trapzIntegral(xArr, xProb) / norm : 0;

    return {
      re: re,
      im: im,
      prob: prob,
      probClassical: probClassical,
      interference: interference,
      norm: norm,
      expX: expX,
      c1Norm: c1Norm,
      c2Norm: c2Norm,
      beatFreq: Math.abs(omega2 - omega1),
      deltaPhase: deltaPhase
    };
  }

  /* ==================== M7: Free Gaussian Wave Packet & Crank–Nicolson TDSE ==================== */

  /**
   * Exact analytical solution of the 1D free-particle TDSE iℏ ∂_t ψ = -(ℏ²/2m) ∂_x² ψ
   * for an initial minimum-uncertainty Gaussian packet with position std dev σ0:
   * ψ(x, 0) = (2π σ0²)^{-1/4} exp(-(x - x0)²/(4 σ0²) + i p0 (x - x0)/ℏ).
   * Spreading law: σ(t) = σ0 * sqrt(1 + (ℏ t / (2 m σ0²))²), center x_c(t) = x0 + (p0/m) t.
   */
  function gaussianPacketAnalytic(xArr, t, params) {
    var p = params || {};
    var time = (t === undefined) ? 0 : Number(t);
    var x0 = (p.x0 !== undefined) ? Number(p.x0) : 0;
    var p0 = (p.p0 !== undefined) ? Number(p.p0) : 0;
    var sigma0 = (p.sigma0 > 0) ? Number(p.sigma0) : 1;
    var mass = (p.mass > 0) ? Number(p.mass) : 1;
    var hbar = (p.hbar > 0) ? Number(p.hbar) : 1;

    var tau = (hbar * time) / (2 * mass * sigma0 * sigma0);
    var sigmaT = sigma0 * Math.sqrt(1 + tau * tau);
    var sigmaP = hbar / (2 * sigma0);
    var xCenter = x0 + (p0 / mass) * time;

    var invFourSigmaT2 = 1 / (4 * sigmaT * sigmaT);
    var ampPrefactor = Math.pow(TWO_PI * sigmaT * sigmaT, -0.25);
    var phaseTimeOffset = -(p0 * p0 * time) / (2 * mass * hbar) - 0.5 * Math.atan(tau);

    var len = xArr ? xArr.length : 0;
    var re = new Array(len);
    var im = new Array(len);
    var prob = new Array(len);
    var phase = new Array(len);

    for (var i = 0; i < len; i++) {
      var x = Number(xArr[i]);
      var xi = x - xCenter;
      var xi2 = xi * xi;
      var env = ampPrefactor * Math.exp(-xi2 * invFourSigmaT2);
      var phi = (p0 * (x - x0)) / hbar + phaseTimeOffset + tau * xi2 * invFourSigmaT2;

      re[i] = env * Math.cos(phi);
      im[i] = env * Math.sin(phi);
      prob[i] = env * env;
      phase[i] = phi;
    }

    var norm = trapzIntegral(xArr, prob);

    /* Time-invariant momentum-space probability density |φ(p)|² */
    var pNorm = 1 / (SQRT_TWO_PI * sigmaP);
    var invTwoSigmaP2 = 1 / (2 * sigmaP * sigmaP);
    function momentumProb(pInput) {
      if (typeof pInput === 'number') {
        var dp0 = pInput - p0;
        return pNorm * Math.exp(-dp0 * dp0 * invTwoSigmaP2);
      }
      var mLen = pInput ? pInput.length : 0;
      var out = new Array(mLen);
      for (var k = 0; k < mLen; k++) {
        var dp = Number(pInput[k]) - p0;
        out[k] = pNorm * Math.exp(-dp * dp * invTwoSigmaP2);
      }
      return out;
    }

    return {
      re: re,
      im: im,
      prob: prob,
      phase: phase,
      sigmaT: sigmaT,
      sigmaP: sigmaP,
      xCenter: xCenter,
      norm: norm,
      momentumProb: momentumProb
    };
  }

  /**
   * Single unconditionally unitary Crank–Nicolson time step for the 1D TDSE:
   *   (I + i dt/(2ℏ) H) ψ^{n+1} = (I - i dt/(2ℏ) H) ψ^n
   * with second-order central finite-difference kinetic operator, homogeneous Dirichlet boundaries,
   * and exact complex tridiagonal Thomas elimination (zero pivoting needed since Re(A) = I > 0).
   * Reusable across M7 (free wave packet) and M14 (Ehrenfest theorem / harmonic & anharmonic potentials).
   */
  function crankNicolsonStep1D(re, im, VArr, dx, dt, mass, hbar) {
    var n = re ? re.length : 0;
    if (n === 0) {
      return { re: new Float64Array(0), im: new Float64Array(0), prob: new Float64Array(0), norm: 0 };
    }
    var m = (mass === undefined) ? 1 : Number(mass);
    var hb = (hbar === undefined) ? 1 : Number(hbar);
    var alpha = (hb * dt) / (4 * m * dx * dx);
    var halfDtOverHb = dt / (2 * hb);
    var isVArr = VArr !== null && VArr !== undefined && typeof VArr !== 'number';
    var vConst = (typeof VArr === 'number') ? VArr : 0;

    /* Workspace arrays for modified superdiagonal c' and modified RHS b' */
    var cpRe = new Float64Array(n);
    var cpIm = new Float64Array(n);
    var bpRe = new Float64Array(n);
    var bpIm = new Float64Array(n);

    var outRe = new Float64Array(n);
    var outIm = new Float64Array(n);
    var prob = new Float64Array(n);

    /* Forward elimination sweep:
     * Diagonal of A: d_j = 1 + i * gamma_j, where gamma_j = 2*alpha + (dt / (2*hb)) * V_j
     * Off-diagonal of A: a_j = c_j = -i * alpha
     * RHS: b_j = (1 - i * gamma_j) ψ_j + i * alpha * (ψ_{j-1} + ψ_{j+1}) */
    for (var j = 0; j < n; j++) {
      var vj = isVArr ? Number(VArr[j]) : vConst;
      var gamma = 2 * alpha + halfDtOverHb * vj;

      var psiR = re[j];
      var psiI = im[j];
      var sumNbrR = (j > 0 ? re[j - 1] : 0) + (j < n - 1 ? re[j + 1] : 0);
      var sumNbrI = (j > 0 ? im[j - 1] : 0) + (j < n - 1 ? im[j + 1] : 0);

      /* b_j = (psiR + gamma * psiI - alpha * sumNbrI) + i * (psiI - gamma * psiR + alpha * sumNbrR) */
      var bR = psiR + gamma * psiI - alpha * sumNbrI;
      var bI = psiI - gamma * psiR + alpha * sumNbrR;

      var wR, wI, rR, rI;
      if (j === 0) {
        wR = 1;
        wI = gamma;
        rR = bR;
        rI = bI;
      } else {
        /* w = d_j - (-i*alpha) * cp_{j-1} = (1 - alpha * cpIm_{j-1}) + i * (gamma + alpha * cpRe_{j-1}) */
        wR = 1 - alpha * cpIm[j - 1];
        wI = gamma + alpha * cpRe[j - 1];
        /* r = b_j - (-i*alpha) * bp_{j-1} = (bR - alpha * bpIm_{j-1}) + i * (bI + alpha * bpRe_{j-1}) */
        rR = bR - alpha * bpIm[j - 1];
        rI = bI + alpha * bpRe[j - 1];
      }

      var invDen = 1 / (wR * wR + wI * wI);
      if (j < n - 1) {
        /* cp_j = (-i * alpha) / (wR + i * wI) = (-alpha * wI - i * alpha * wR) / |w|² */
        cpRe[j] = (-alpha * wI) * invDen;
        cpIm[j] = (-alpha * wR) * invDen;
      }
      bpRe[j] = (rR * wR + rI * wI) * invDen;
      bpIm[j] = (rI * wR - rR * wI) * invDen;
    }

    /* Back substitution */
    outRe[n - 1] = bpRe[n - 1];
    outIm[n - 1] = bpIm[n - 1];
    for (var k = n - 2; k >= 0; k--) {
      var nxtR = outRe[k + 1];
      var nxtI = outIm[k + 1];
      var cR = cpRe[k];
      var cI = cpIm[k];
      outRe[k] = bpRe[k] - (cR * nxtR - cI * nxtI);
      outIm[k] = bpIm[k] - (cR * nxtI + cI * nxtR);
    }

    /* Compute probability density and discrete L² norm preserved identically by Cayley operator */
    var sumProb = 0;
    for (var idx = 0; idx < n; idx++) {
      var pr = outRe[idx] * outRe[idx] + outIm[idx] * outIm[idx];
      prob[idx] = pr;
      sumProb += pr;
    }

    return {
      re: outRe,
      im: outIm,
      prob: prob,
      norm: sumProb * dx
    };
  }

  return Object.freeze({
    createRng: createRng,
    complementarityCheck: complementarityCheck,
    doubleSlitIntensity: doubleSlitIntensity,
    sampleDoubleSlitHit: sampleDoubleSlitHit,
    wellEigenstate: wellEigenstate,
    superpositionState: superpositionState,
    gaussianPacketAnalytic: gaussianPacketAnalytic,
    crankNicolsonStep1D: crankNicolsonStep1D
  });
});
