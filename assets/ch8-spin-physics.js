/* Quantum Mechanics · Chapter 8 Pure JS Physics Engine
 * Electron Spin, Angular Momentum Coupling & Zeeman/Paschen-Back Spectroscopy:
 *   - M25: Pauli Algebra, Bloch Sphere, Stern-Gerlach (Single & Cascaded) & Larmor Precession
 *   - M26: Clebsch-Gordan Coefficients (Exact Racah / Condon-Shortley), Vector Coupling Cone & Na 3p D1/D2
 *   - M27: Electron Spin Magnetic Moment (g_s = 2), Lande g_J Factor & Exact Zeeman -> Paschen-Back Spectrum
 *
 * Zero external dependencies. UMD export: window.QM_CH8_PHYSICS (browser) and module.exports (Node).
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QM_CH8_PHYSICS = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this), function () {
  "use strict";

  var PI = Math.PI;
  var TAU = 2 * PI;
  var RAD_TO_DEG = 180 / PI;

  var CONSTANTS = Object.freeze({
    G_L: 1,
    G_S: 2,
    G_S_QED: 2.00231930436256,
    BOHR_MAGNETON_EV_PER_T: 5.7883818060e-5,
    BOHR_MAGNETON_J_PER_T: 9.2740100783e-24,
    HC_EV_NM: 1239.841984332
  });

  function cleanZero(x) {
    return Object.is(x, -0) || Math.abs(x) === 0 ? 0 : x;
  }

  function clamp(x, lo, hi) {
    return x < lo ? lo : (x > hi ? hi : x);
  }

  function normPhi(phi) {
    var r = phi % TAU;
    if (r < 0) r += TAU;
    if (Math.abs(r - TAU) < 1e-15 || Math.abs(r) < 1e-15) r = 0;
    return cleanZero(r);
  }

  function isHalfInt(x) {
    return Number.isFinite(x) && Math.abs(2 * x - Math.round(2 * x)) < 1e-9;
  }

  function twoX(x) {
    return Math.round(2 * x);
  }

  function formatHalfInt(x) {
    var t = twoX(x);
    if (t % 2 === 0) return String(t / 2);
    return t + "/2";
  }

  function formatSignedHalfInt(x) {
    var t = twoX(x);
    if (t === 0) return "0";
    var sign = t > 0 ? "+" : "-";
    var absT = Math.abs(t);
    if (absT % 2 === 0) return sign + String(absT / 2);
    return sign + absT + "/2";
  }

  /* Complex number helpers */
  function c(re, im) {
    return { re: cleanZero(re || 0), im: cleanZero(im || 0) };
  }

  function cFrozen(re, im) {
    return Object.freeze({ re: cleanZero(re || 0), im: cleanZero(im || 0) });
  }

  function cAdd(a, b) {
    return c(a.re + b.re, a.im + b.im);
  }

  function cSub(a, b) {
    return c(a.re - b.re, a.im - b.im);
  }

  function cMul(a, b) {
    return c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
  }

  function mat2Mul(A, B) {
    return [
      [
        cAdd(cMul(A[0][0], B[0][0]), cMul(A[0][1], B[1][0])),
        cAdd(cMul(A[0][0], B[0][1]), cMul(A[0][1], B[1][1]))
      ],
      [
        cAdd(cMul(A[1][0], B[0][0]), cMul(A[1][1], B[1][0])),
        cAdd(cMul(A[1][0], B[0][1]), cMul(A[1][1], B[1][1]))
      ]
    ];
  }

  function mat2Add(A, B) {
    return [
      [cAdd(A[0][0], B[0][0]), cAdd(A[0][1], B[0][1])],
      [cAdd(A[1][0], B[1][0]), cAdd(A[1][1], B[1][1])]
    ];
  }

  function mat2Sub(A, B) {
    return [
      [cSub(A[0][0], B[0][0]), cSub(A[0][1], B[0][1])],
      [cSub(A[1][0], B[1][0]), cSub(A[1][1], B[1][1])]
    ];
  }

  function mat2Trace(M) {
    return cAdd(M[0][0], M[1][1]);
  }

  function mat2Det(M) {
    return cSub(cMul(M[0][0], M[1][1]), cMul(M[0][1], M[1][0]));
  }

  /* =========================================================================
   * M25: Pauli Matrices, Bloch Sphere, Stern-Gerlach & Larmor Precession
   * ========================================================================= */
  var PAULI = Object.freeze({
    I: Object.freeze([
      Object.freeze([cFrozen(1, 0), cFrozen(0, 0)]),
      Object.freeze([cFrozen(0, 0), cFrozen(1, 0)])
    ]),
    x: Object.freeze([
      Object.freeze([cFrozen(0, 0), cFrozen(1, 0)]),
      Object.freeze([cFrozen(1, 0), cFrozen(0, 0)])
    ]),
    y: Object.freeze([
      Object.freeze([cFrozen(0, 0), cFrozen(0, -1)]),
      Object.freeze([cFrozen(0, 1), cFrozen(0, 0)])
    ]),
    z: Object.freeze([
      Object.freeze([cFrozen(1, 0), cFrozen(0, 0)]),
      Object.freeze([cFrozen(0, 0), cFrozen(-1, 0)])
    ])
  });

  function normalizePauliKey(k) {
    if (k === 0 || k === "0" || k === "I" || k === "i") return "I";
    if (k === 1 || k === "1" || k === "x" || k === "X") return "x";
    if (k === 2 || k === "2" || k === "y" || k === "Y") return "y";
    if (k === 3 || k === "3" || k === "z" || k === "Z") return "z";
    throw new Error("Invalid Pauli index: " + k + " (expected 'I'/'x'/'y'/'z' or 0..3)");
  }

  function pauliProduct(i, j) {
    var ki = normalizePauliKey(i);
    var kj = normalizePauliKey(j);
    var A = PAULI[ki];
    var B = PAULI[kj];
    var prod = mat2Mul(A, B);
    var rev = mat2Mul(B, A);
    var commutator = mat2Sub(prod, rev);
    var anticommutator = mat2Add(prod, rev);

    /* Decompose prod = c_k * sigma_k using Tr(sigma_k * prod) / 2 */
    var keys = ["I", "x", "y", "z"];
    var resultKey = "I";
    var coeff = c(0, 0);
    for (var idx = 0; idx < keys.length; idx++) {
      var candidate = keys[idx];
      var tr = mat2Trace(mat2Mul(PAULI[candidate], prod));
      var ck = c(0.5 * tr.re, 0.5 * tr.im);
      if (Math.hypot(ck.re, ck.im) > 0.5) {
        resultKey = candidate;
        coeff = ck;
        break;
      }
    }

    var sym = resultKey === "I" ? "I" : "σ_" + resultKey;
    var label;
    if (coeff.re === 1 && coeff.im === 0) label = sym;
    else if (coeff.re === -1 && coeff.im === 0) label = "-" + sym;
    else if (coeff.re === 0 && coeff.im === 1) label = "i " + sym;
    else if (coeff.re === 0 && coeff.im === -1) label = "-i " + sym;
    else label = "(" + coeff.re + "+" + coeff.im + "i) " + sym;

    return {
      i: ki,
      j: kj,
      matrix: prod,
      commutator: commutator,
      anticommutator: anticommutator,
      coeff: coeff,
      resultKey: resultKey,
      label: label,
      trace: mat2Trace(prod),
      determinant: mat2Det(prod)
    };
  }

  function spinorFromBloch(theta, phi) {
    var th = Number(theta);
    var ph = phi === undefined ? 0 : Number(phi);
    if (!Number.isFinite(th) || !Number.isFinite(ph)) {
      throw new Error("spinorFromBloch requires finite theta and phi");
    }
    var cosHalf = Math.cos(0.5 * th);
    var sinHalf = Math.sin(0.5 * th);
    var alphaRe = cleanZero(cosHalf);
    var alphaIm = 0;
    var betaRe = cleanZero(sinHalf * Math.cos(ph));
    var betaIm = cleanZero(sinHalf * Math.sin(ph));

    var sinT = Math.sin(th);
    var bx = cleanZero(sinT * Math.cos(ph));
    var by = cleanZero(sinT * Math.sin(ph));
    var bz = cleanZero(Math.cos(th));

    return {
      alpha: c(alphaRe, alphaIm),
      beta: c(betaRe, betaIm),
      alphaRe: alphaRe,
      alphaIm: alphaIm,
      betaRe: betaRe,
      betaIm: betaIm,
      theta: th,
      phi: ph,
      bloch: { x: bx, y: by, z: bz }
    };
  }

  function blochFromSpinor(alphaRe, alphaIm, betaRe, betaIm) {
    var ar, ai, br, bi;
    if (arguments.length === 2 && typeof alphaRe === "object" && alphaRe !== null) {
      ar = Number(alphaRe.re) || 0;
      ai = Number(alphaRe.im) || 0;
      br = Number(alphaIm && alphaIm.re) || 0;
      bi = Number(alphaIm && alphaIm.im) || 0;
    } else {
      ar = Number(alphaRe) || 0;
      ai = Number(alphaIm) || 0;
      br = Number(betaRe) || 0;
      bi = Number(betaIm) || 0;
    }

    var norm2 = ar * ar + ai * ai + br * br + bi * bi;
    if (!(norm2 > 1e-30)) {
      throw new Error("Zero spinor cannot be mapped to the Bloch sphere");
    }
    var norm = Math.sqrt(norm2);
    ar /= norm;
    ai /= norm;
    br /= norm;
    bi /= norm;

    /* <sigma_x> = 2 Re(alpha* beta), <sigma_y> = 2 Im(alpha* beta), <sigma_z> = |alpha|^2 - |beta|^2 */
    var sx = cleanZero(2 * (ar * br + ai * bi));
    var sy = cleanZero(2 * (ar * bi - ai * br));
    var sz = cleanZero((ar * ar + ai * ai) - (br * br + bi * bi));

    var theta = cleanZero(Math.acos(clamp(sz, -1, 1)));
    var rho = Math.hypot(sx, sy);
    var phi = rho < 1e-14 ? 0 : normPhi(Math.atan2(sy, sx));

    return {
      x: sx,
      y: sy,
      z: sz,
      bloch: { x: sx, y: sy, z: sz },
      theta: theta,
      phi: phi,
      norm: norm,
      purity: sx * sx + sy * sy + sz * sz,
      normalizedSpinor: {
        alpha: c(ar, ai),
        beta: c(br, bi)
      }
    };
  }

  function extractBlochVector(stateBloch) {
    if (stateBloch === "unpolarized") {
      return { x: 0, y: 0, z: 0 };
    }
    if (typeof stateBloch === "string") {
      var parsed = parseStageSpec(stateBloch);
      var sign = parsed.select;
      return {
        x: cleanZero(sign * Math.sin(parsed.theta) * Math.cos(parsed.phi)),
        y: cleanZero(sign * Math.sin(parsed.theta) * Math.sin(parsed.phi)),
        z: cleanZero(sign * Math.cos(parsed.theta))
      };
    }
    if (!stateBloch || typeof stateBloch !== "object") {
      throw new Error("Invalid stateBloch input");
    }
    if (stateBloch.bloch && typeof stateBloch.bloch.x === "number") {
      return {
        x: Number(stateBloch.bloch.x),
        y: Number(stateBloch.bloch.y),
        z: Number(stateBloch.bloch.z)
      };
    }
    if (typeof stateBloch.x === "number" && typeof stateBloch.y === "number" && typeof stateBloch.z === "number") {
      return {
        x: Number(stateBloch.x),
        y: Number(stateBloch.y),
        z: Number(stateBloch.z)
      };
    }
    if (typeof stateBloch.theta === "number") {
      var th = Number(stateBloch.theta);
      var ph = Number(stateBloch.phi || 0);
      return {
        x: cleanZero(Math.sin(th) * Math.cos(ph)),
        y: cleanZero(Math.sin(th) * Math.sin(ph)),
        z: cleanZero(Math.cos(th))
      };
    }
    throw new Error("stateBloch must provide {x,y,z}, {bloch:{x,y,z}}, or {theta,phi}");
  }

  function sternGerlachProb(stateBloch, axisTheta, axisPhi) {
    var s = extractBlochVector(stateBloch);
    var th = Number(axisTheta);
    var ph = axisPhi === undefined ? 0 : Number(axisPhi);
    if (!Number.isFinite(th) || !Number.isFinite(ph)) {
      throw new Error("sternGerlachProb requires finite axisTheta and axisPhi");
    }

    var nx = cleanZero(Math.sin(th) * Math.cos(ph));
    var ny = cleanZero(Math.sin(th) * Math.sin(ph));
    var nz = cleanZero(Math.cos(th));

    var dot = cleanZero(s.x * nx + s.y * ny + s.z * nz);
    var sNorm = Math.hypot(s.x, s.y, s.z);
    var angleRad = sNorm > 1e-14 ? Math.acos(clamp(dot / sNorm, -1, 1)) : 0.5 * PI;

    var pUp = cleanZero(clamp(0.5 * (1 + dot), 0, 1));
    var pDown = cleanZero(clamp(1 - pUp, 0, 1));

    var upSpinor = spinorFromBloch(th, ph);
    var downTheta = cleanZero(PI - th);
    var downPhi = normPhi(ph + PI);
    var downSpinor = spinorFromBloch(downTheta, downPhi);

    return {
      axis: { x: nx, y: ny, z: nz, theta: th, phi: normPhi(ph) },
      dot: dot,
      angleRad: cleanZero(angleRad),
      angleDeg: cleanZero(angleRad * RAD_TO_DEG),
      pUp: pUp,
      pDown: pDown,
      expectationSzAxis: cleanZero(0.5 * dot),
      collapsedUp: {
        bloch: { x: nx, y: ny, z: nz },
        theta: th,
        phi: normPhi(ph),
        spinor: { alpha: upSpinor.alpha, beta: upSpinor.beta }
      },
      collapsedDown: {
        bloch: { x: cleanZero(-nx), y: cleanZero(-ny), z: cleanZero(-nz) },
        theta: downTheta,
        phi: downPhi,
        spinor: { alpha: downSpinor.alpha, beta: downSpinor.beta }
      }
    };
  }

  function parseStageSpec(stage) {
    if (typeof stage === "string") {
      var trimmed = stage.trim().toUpperCase();
      var axisChar = trimmed[0];
      var signChar = trimmed.length > 1 ? trimmed.slice(1) : "+";
      var select = (signChar === "-" || signChar === "DOWN" || signChar === "-1") ? -1 : 1;
      var theta, phi;
      if (axisChar === "Z") {
        theta = 0;
        phi = 0;
      } else if (axisChar === "X") {
        theta = 0.5 * PI;
        phi = 0;
      } else if (axisChar === "Y") {
        theta = 0.5 * PI;
        phi = 0.5 * PI;
      } else {
        throw new Error("Unknown Stern-Gerlach stage string: " + stage);
      }
      return {
        label: axisChar + (select > 0 ? "+" : "-"),
        theta: theta,
        phi: phi,
        select: select
      };
    }

    if (stage && typeof stage === "object") {
      var selRaw = stage.select !== undefined ? stage.select : (stage.outcome !== undefined ? stage.outcome : 1);
      var sel = (selRaw === -1 || selRaw === "-" || selRaw === "down" || selRaw === "DOWN") ? -1 : 1;
      var th, ph, lbl;
      if (typeof stage.axis === "string") {
        var base = parseStageSpec(stage.axis + (sel > 0 ? "+" : "-"));
        th = base.theta;
        ph = base.phi;
        lbl = stage.label || base.label;
      } else {
        th = Number(stage.axisTheta !== undefined ? stage.axisTheta : (stage.theta !== undefined ? stage.theta : 0));
        ph = Number(stage.axisPhi !== undefined ? stage.axisPhi : (stage.phi !== undefined ? stage.phi : 0));
        lbl = stage.label || ("n(" + (th * RAD_TO_DEG).toFixed(1) + "°," + (ph * RAD_TO_DEG).toFixed(1) + "°)" + (sel > 0 ? "+" : "-"));
      }
      return { label: lbl, theta: th, phi: ph, select: sel };
    }

    throw new Error("Invalid Stern-Gerlach stage specification");
  }

  /* Cascaded Stern-Gerlach analyzer chain.
   * - Single-argument cascadedSternGerlach(['Z+', 'X+', 'Z-']):
   *     Stage 0 acts as the state-preparation polarizer (totalTransmission relative to prepared beam = 1/4,
   *     ovenTransmission from unpolarized oven beam = 1/8).
   * - Two-argument cascadedSternGerlach(stages, initialState):
   *     Applies stage 0 directly to initialState (e.g. 'unpolarized' or a Bloch vector).
   */
  function cascadedSternGerlach(stages, initialState) {
    if (!Array.isArray(stages)) {
      throw new Error("cascadedSternGerlach requires an array of stages");
    }
    var hasExplicitInitial = initialState !== undefined && initialState !== null;
    if (stages.length === 0) {
      var initBloch = hasExplicitInitial ? extractBlochVector(initialState) : null;
      return {
        stages: [],
        totalTransmission: 1,
        ovenTransmission: 1,
        finalState: initBloch ? { bloch: initBloch } : null
      };
    }

    var currentState = hasExplicitInitial ? { bloch: extractBlochVector(initialState) } : null;
    var cumulative = 1;
    var ovenCumulative = 1;
    var results = new Array(stages.length);

    for (var i = 0; i < stages.length; i++) {
      var spec = parseStageSpec(stages[i]);
      var isPrep = i === 0 && !hasExplicitInitial;
      var prob;
      var stepTransmission;
      var ovenStep;
      var outState;

      if (isPrep) {
        /* Unpolarized oven -> first polarizer transmits 1/2 and prepares pure eigenstate */
        prob = sternGerlachProb({ x: 0, y: 0, z: 0 }, spec.theta, spec.phi);
        stepTransmission = 1;
        ovenStep = 0.5;
        outState = spec.select > 0 ? prob.collapsedUp : prob.collapsedDown;
      } else {
        prob = sternGerlachProb(currentState, spec.theta, spec.phi);
        stepTransmission = spec.select > 0 ? prob.pUp : prob.pDown;
        ovenStep = stepTransmission;
        outState = spec.select > 0 ? prob.collapsedUp : prob.collapsedDown;
      }

      cumulative = cleanZero(cumulative * stepTransmission);
      ovenCumulative = cleanZero(ovenCumulative * ovenStep);
      currentState = outState;

      results[i] = {
        index: i,
        label: spec.label,
        axisTheta: spec.theta,
        axisPhi: spec.phi,
        select: spec.select,
        isPreparation: isPrep,
        pUp: prob.pUp,
        pDown: prob.pDown,
        stepTransmission: stepTransmission,
        cumulativeTransmission: cumulative,
        ovenCumulativeTransmission: ovenCumulative,
        outState: outState
      };
    }

    return {
      stages: results,
      totalTransmission: cumulative,
      ovenTransmission: ovenCumulative,
      finalState: currentState
    };
  }

  /* Exact Larmor precession in uniform magnetic field B || +z:
   *   H = +(hbar * omegaL / 2) * sigma_z
   *   |chi(t)> = [ exp(-i omegaL t / 2) cos(theta0/2),  exp(+i (phi0 + omegaL t / 2)) sin(theta0/2) ]^T
   *   s(t) = (sin(theta0) cos(phi0 + omegaL t), sin(theta0) sin(phi0 + omegaL t), cos(theta0))
   */
  function larmorPrecession(theta0, phi0, omegaL, t) {
    var th = Number(theta0);
    var ph0 = Number(phi0);
    var w = Number(omegaL);
    var time = Number(t);
    if (!Number.isFinite(th) || !Number.isFinite(ph0) || !Number.isFinite(w) || !Number.isFinite(time)) {
      throw new Error("larmorPrecession requires finite theta0, phi0, omegaL, t");
    }

    var halfPhase = 0.5 * w * time;
    var phiT = ph0 + w * time;
    var cosHalf = Math.cos(0.5 * th);
    var sinHalf = Math.sin(0.5 * th);

    var alpha = c(cosHalf * Math.cos(-halfPhase), cosHalf * Math.sin(-halfPhase));
    var beta = c(sinHalf * Math.cos(ph0 + halfPhase), sinHalf * Math.sin(ph0 + halfPhase));

    var sinT = Math.sin(th);
    var bx = cleanZero(sinT * Math.cos(phiT));
    var by = cleanZero(sinT * Math.sin(phiT));
    var bz = cleanZero(Math.cos(th));

    return {
      theta: th,
      phi: phiT,
      phiWrapped: normPhi(phiT),
      omegaL: w,
      t: time,
      period: w !== 0 ? TAU / Math.abs(w) : Infinity,
      bloch: { x: bx, y: by, z: bz },
      spinor: { alpha: alpha, beta: beta }
    };
  }

  /* =========================================================================
   * M26: Clebsch-Gordan Coefficients (Exact Racah Formula, Condon-Shortley)
   * ========================================================================= */
  var EXACT_FACT = [1];
  for (var fi = 1; fi <= 18; fi++) {
    EXACT_FACT[fi] = EXACT_FACT[fi - 1] * fi;
  }

  var LOG_FACT = [0];
  function logFactorial(n) {
    for (var k = LOG_FACT.length; k <= n; k++) {
      LOG_FACT[k] = LOG_FACT[k - 1] + Math.log(k);
    }
    return LOG_FACT[n];
  }

  function clebschGordan(j1, m1, j2, m2, J, M) {
    if (!isHalfInt(j1) || !isHalfInt(m1) || !isHalfInt(j2) || !isHalfInt(m2) || !isHalfInt(J) || !isHalfInt(M)) {
      return 0;
    }

    var tj1 = twoX(j1);
    var tm1 = twoX(m1);
    var tj2 = twoX(j2);
    var tm2 = twoX(m2);
    var tJ = twoX(J);
    var tM = twoX(M);

    /* Basic positivity & magnetic projection bounds */
    if (tj1 < 0 || tj2 < 0 || tJ < 0) return 0;
    if (Math.abs(tm1) > tj1 || Math.abs(tm2) > tj2 || Math.abs(tM) > tJ) return 0;

    /* Same half-integer parity for each (j, m) pair */
    if (((tj1 - tm1) & 1) !== 0) return 0;
    if (((tj2 - tm2) & 1) !== 0) return 0;
    if (((tJ - tM) & 1) !== 0) return 0;

    /* m1 + m2 = M selection rule */
    if (tm1 + tm2 !== tM) return 0;

    /* Triangle inequality & integer sum j1 + j2 + J */
    var sA = tj1 + tj2 - tJ;
    var sB = tj1 - tj2 + tJ;
    var sC = -tj1 + tj2 + tJ;
    var sSum = tj1 + tj2 + tJ;
    if (sA < 0 || sB < 0 || sC < 0 || (sSum & 1) !== 0) return 0;

    /* Integer factorial arguments */
    var a = sA >> 1;                /* j1 + j2 - J */
    var b = sB >> 1;                /* j1 - j2 + J */
    var cc = sC >> 1;               /* -j1 + j2 + J */
    var d = (sSum >> 1) + 1;        /* j1 + j2 + J + 1 */

    var p1 = (tj1 + tm1) >> 1;      /* j1 + m1 */
    var p2 = (tj1 - tm1) >> 1;      /* j1 - m1 */
    var p3 = (tj2 + tm2) >> 1;      /* j2 + m2 */
    var p4 = (tj2 - tm2) >> 1;      /* j2 - m2 */
    var p5 = (tJ + tM) >> 1;        /* J + M */
    var p6 = (tJ - tM) >> 1;        /* J - M */

    var off1 = (tJ - tj2 + tm1) >> 1; /* J - j2 + m1 */
    var off2 = (tJ - tj1 - tm2) >> 1; /* J - j1 - m2 */

    var kMin = Math.max(0, -off1, -off2);
    var kMax = Math.min(a, p2, p3);
    if (kMin > kMax) return 0;

    var twoJPlus1 = tJ + 1;

    /* Exact integer factorial path when d <= 18 (zero log/exp rounding noise) */
    if (d <= 18) {
      var preNum = twoJPlus1 * EXACT_FACT[a] * EXACT_FACT[b] * EXACT_FACT[cc];
      var preFac1 = Math.sqrt(preNum / EXACT_FACT[d]);
      var preFac2 = Math.sqrt(
        EXACT_FACT[p1] * EXACT_FACT[p2] * EXACT_FACT[p3] *
        EXACT_FACT[p4] * EXACT_FACT[p5] * EXACT_FACT[p6]
      );
      var sumExact = 0;
      for (var k = kMin; k <= kMax; k++) {
        var den =
          EXACT_FACT[k] *
          EXACT_FACT[a - k] *
          EXACT_FACT[p2 - k] *
          EXACT_FACT[p3 - k] *
          EXACT_FACT[off1 + k] *
          EXACT_FACT[off2 + k];
        var term = 1 / den;
        sumExact += (k & 1) === 0 ? term : -term;
      }
      return cleanZero(preFac1 * preFac2 * sumExact);
    }

    /* Overflow-safe log-factorial path for arbitrarily large angular momenta */
    var logPref = 0.5 * (
      Math.log(twoJPlus1) +
      logFactorial(a) + logFactorial(b) + logFactorial(cc) - logFactorial(d) +
      logFactorial(p1) + logFactorial(p2) + logFactorial(p3) +
      logFactorial(p4) + logFactorial(p5) + logFactorial(p6)
    );
    var sumLog = 0;
    for (var k2 = kMin; k2 <= kMax; k2++) {
      var logDen =
        logFactorial(k2) +
        logFactorial(a - k2) +
        logFactorial(p2 - k2) +
        logFactorial(p3 - k2) +
        logFactorial(off1 + k2) +
        logFactorial(off2 + k2);
      var term2 = Math.exp(logPref - logDen);
      sumLog += (k2 & 1) === 0 ? term2 : -term2;
    }
    return cleanZero(sumLog);
  }

  function cgTable(j1, j2) {
    if (!isHalfInt(j1) || !isHalfInt(j2) || j1 < 0 || j2 < 0) {
      throw new Error("cgTable requires non-negative integer or half-integer j1 and j2");
    }
    var tj1 = twoX(j1);
    var tj2 = twoX(j2);
    var dim1 = tj1 + 1;
    var dim2 = tj2 + 1;
    var dim = dim1 * dim2;

    var uncoupledBasis = [];
    for (var tm1 = tj1; tm1 >= -tj1; tm1 -= 2) {
      for (var tm2 = tj2; tm2 >= -tj2; tm2 -= 2) {
        var m1 = tm1 / 2;
        var m2 = tm2 / 2;
        uncoupledBasis.push({
          m1: cleanZero(m1),
          m2: cleanZero(m2),
          M: cleanZero((tm1 + tm2) / 2),
          label: "|" + formatSignedHalfInt(m1) + ", " + formatSignedHalfInt(m2) + "⟩"
        });
      }
    }

    var jValues = [];
    var coupledBasis = [];
    var matrix = [];

    for (var tJ = tj1 + tj2; tJ >= Math.abs(tj1 - tj2); tJ -= 2) {
      var J = tJ / 2;
      jValues.push(J);
      for (var tM = tJ; tM >= -tJ; tM -= 2) {
        var M = cleanZero(tM / 2);
        var row = new Array(dim);
        var terms = [];
        var normSq = 0;

        for (var col = 0; col < dim; col++) {
          var u = uncoupledBasis[col];
          var coeff = clebschGordan(j1, u.m1, j2, u.m2, J, M);
          row[col] = coeff;
          if (Math.abs(coeff) > 1e-14) {
            var prob = coeff * coeff;
            normSq += prob;
            terms.push({
              m1: u.m1,
              m2: u.m2,
              coeff: coeff,
              prob: prob,
              label: u.label
            });
          }
        }

        matrix.push(row);
        coupledBasis.push({
          J: J,
          M: M,
          label: "|J=" + formatHalfInt(J) + ", M=" + formatSignedHalfInt(M) + "⟩",
          terms: terms,
          normSq: normSq
        });
      }
    }

    /* Verify U * U^T = I (row orthonormality) and U^T * U = I (column completeness) */
    var rowMaxErr = 0;
    var colMaxErr = 0;
    for (var r1 = 0; r1 < dim; r1++) {
      for (var r2 = 0; r2 < dim; r2++) {
        var dotR = 0;
        var dotC = 0;
        for (var k = 0; k < dim; k++) {
          dotR += matrix[r1][k] * matrix[r2][k];
          dotC += matrix[k][r1] * matrix[k][r2];
        }
        var target = r1 === r2 ? 1 : 0;
        var errR = Math.abs(dotR - target);
        var errC = Math.abs(dotC - target);
        if (errR > rowMaxErr) rowMaxErr = errR;
        if (errC > colMaxErr) colMaxErr = errC;
      }
    }

    return {
      j1: j1,
      j2: j2,
      dimension: dim,
      jValues: jValues,
      uncoupledBasis: uncoupledBasis,
      coupledBasis: coupledBasis,
      matrix: matrix,
      verification: {
        dimensionMatches: coupledBasis.length === dim && uncoupledBasis.length === dim,
        rowOrthonormalityMaxError: rowMaxErr,
        colOrthonormalityMaxError: colMaxErr,
        isOrthogonal: rowMaxErr < 1e-12 && colMaxErr < 1e-12
      }
    };
  }

  /* =========================================================================
   * M26: 3D Vector Coupling Cone Geometry & Sodium 3p D1/D2 Fine Structure
   * ========================================================================= */
  var SODIUM_3P_DOUBLET = Object.freeze({
    element: "Na",
    transition: "3p -> 3s",
    l: 1,
    s: 0.5,
    /* NIST vacuum wavelengths (nm) and standard air wavelengths (nm) */
    lambdaD1VacNm: 589.7558147,
    lambdaD2VacNm: 589.1583264,
    lambdaD1AirNm: 589.5924,
    lambdaD2AirNm: 588.9950,
    wavenumberSplitCmInv: 17.196,
    energyD1Ev: CONSTANTS.HC_EV_NM / 589.7558147,
    energyD2Ev: CONSTANTS.HC_EV_NM / 589.1583264,
    splittingEv: (CONSTANTS.HC_EV_NM / 589.1583264) - (CONSTANTS.HC_EV_NM / 589.7558147),
    splittingMeV: ((CONSTANTS.HC_EV_NM / 589.1583264) - (CONSTANTS.HC_EV_NM / 589.7558147)) * 1000,
    xi3pMeV: (((CONSTANTS.HC_EV_NM / 589.1583264) - (CONSTANTS.HC_EV_NM / 589.7558147)) * 1000) * (2 / 3),
    levels: Object.freeze({
      P3_2: Object.freeze({
        term: "3²P_{3/2}",
        line: "D2",
        j: 1.5,
        degeneracy: 4,
        lsExpectation: 0.5,
        shiftFromCentroidMeV: (((CONSTANTS.HC_EV_NM / 589.1583264) - (CONSTANTS.HC_EV_NM / 589.7558147)) * 1000) / 3,
        landeG: 4 / 3
      }),
      P1_2: Object.freeze({
        term: "3²P_{1/2}",
        line: "D1",
        j: 0.5,
        degeneracy: 2,
        lsExpectation: -1,
        shiftFromCentroidMeV: -2 * (((CONSTANTS.HC_EV_NM / 589.1583264) - (CONSTANTS.HC_EV_NM / 589.7558147)) * 1000) / 3,
        landeG: 2 / 3
      })
    })
  });

  function sodiumFineStructure() {
    var p32 = SODIUM_3P_DOUBLET.levels.P3_2;
    var p12 = SODIUM_3P_DOUBLET.levels.P1_2;
    var centroidCheck =
      (p32.degeneracy * p32.shiftFromCentroidMeV + p12.degeneracy * p12.shiftFromCentroidMeV) /
      (p32.degeneracy + p12.degeneracy);

    return {
      element: SODIUM_3P_DOUBLET.element,
      transition: SODIUM_3P_DOUBLET.transition,
      lambdaD1VacNm: SODIUM_3P_DOUBLET.lambdaD1VacNm,
      lambdaD2VacNm: SODIUM_3P_DOUBLET.lambdaD2VacNm,
      lambdaD1AirNm: SODIUM_3P_DOUBLET.lambdaD1AirNm,
      lambdaD2AirNm: SODIUM_3P_DOUBLET.lambdaD2AirNm,
      energyD1Ev: SODIUM_3P_DOUBLET.energyD1Ev,
      energyD2Ev: SODIUM_3P_DOUBLET.energyD2Ev,
      splittingMeV: SODIUM_3P_DOUBLET.splittingMeV,
      splittingEv: SODIUM_3P_DOUBLET.splittingEv,
      xi3pMeV: SODIUM_3P_DOUBLET.xi3pMeV,
      centroidShiftMeV: cleanZero(centroidCheck),
      D2: p32,
      D1: p12
    };
  }

  function validateLSJ(l, s, j) {
    if (!isHalfInt(l) || !isHalfInt(s) || !isHalfInt(j) || l < 0 || s < 0 || j < 0) {
      throw new Error("l, s, j must be non-negative integers or half-integers");
    }
    var tl = twoX(l);
    var ts = twoX(s);
    var tj = twoX(j);
    if (tj < Math.abs(tl - ts) || tj > tl + ts || ((tl + ts + tj) & 1) !== 0) {
      throw new Error("Invalid angular momentum coupling: j=" + j + " violates triangle rule for l=" + l + ", s=" + s);
    }
  }

  function vectorCouplingGeometry(l, s, j, mj) {
    validateLSJ(l, s, j);
    var mjVal = mj === undefined ? j : Number(mj);
    if (!isHalfInt(mjVal) || Math.abs(mjVal) > j + 1e-9 || ((twoX(j) - twoX(mjVal)) & 1) !== 0) {
      throw new Error("Invalid mj=" + mjVal + " for j=" + j);
    }

    var L2 = l * (l + 1);
    var S2 = s * (s + 1);
    var J2 = j * (j + 1);
    var Lmag = Math.sqrt(L2);
    var Smag = Math.sqrt(S2);
    var Jmag = Math.sqrt(J2);

    /* Exact expectation values in units of hbar^2 */
    var lsExpectation = cleanZero(0.5 * (J2 - L2 - S2));
    var ljExpectation = cleanZero(0.5 * (J2 + L2 - S2));
    var sjExpectation = cleanZero(0.5 * (J2 + S2 - L2));

    var cosThetaLS = (Lmag > 0 && Smag > 0) ? cleanZero(clamp(lsExpectation / (Lmag * Smag), -1, 1)) : 0;
    var cosThetaLJ = (Lmag > 0 && Jmag > 0) ? cleanZero(clamp(ljExpectation / (Lmag * Jmag), -1, 1)) : 0;
    var cosThetaSJ = (Smag > 0 && Jmag > 0) ? cleanZero(clamp(sjExpectation / (Smag * Jmag), -1, 1)) : 0;

    var thetaLSRad = (Lmag > 0 && Smag > 0) ? Math.acos(cosThetaLS) : 0;
    var thetaLJRad = (Lmag > 0 && Jmag > 0) ? Math.acos(cosThetaLJ) : 0;
    var thetaSJRad = (Smag > 0 && Jmag > 0) ? Math.acos(cosThetaSJ) : 0;

    /* Common transverse precession radius of L and S around J: L sin(theta_LJ) == S sin(theta_SJ) */
    var precessionRadiusAroundJ = Jmag > 0
      ? cleanZero(Lmag * Math.sin(thetaLJRad))
      : cleanZero(Lmag);

    var cosThetaJz = Jmag > 0 ? cleanZero(clamp(mjVal / Jmag, -1, 1)) : 0;
    var thetaJzRad = Jmag > 0 ? Math.acos(cosThetaJz) : 0;
    var Jperp = cleanZero(Math.sqrt(Math.max(0, J2 - mjVal * mjVal)));

    return {
      l: l,
      s: s,
      j: j,
      mj: cleanZero(mjVal),
      Lmag: Lmag,
      Smag: Smag,
      Jmag: Jmag,
      lsExpectation: lsExpectation,
      ljExpectation: ljExpectation,
      sjExpectation: sjExpectation,
      cosThetaLS: cosThetaLS,
      cosThetaLJ: cosThetaLJ,
      cosThetaSJ: cosThetaSJ,
      thetaLSRad: cleanZero(thetaLSRad),
      thetaLJRad: cleanZero(thetaLJRad),
      thetaSJRad: cleanZero(thetaSJRad),
      thetaLSDeg: cleanZero(thetaLSRad * RAD_TO_DEG),
      thetaLJDeg: cleanZero(thetaLJRad * RAD_TO_DEG),
      thetaSJDeg: cleanZero(thetaSJRad * RAD_TO_DEG),
      precessionRadiusAroundJ: precessionRadiusAroundJ,
      cosThetaJz: cosThetaJz,
      thetaJzRad: cleanZero(thetaJzRad),
      thetaJzDeg: cleanZero(thetaJzRad * RAD_TO_DEG),
      Jperp: Jperp,
      sodiumDExample: sodiumFineStructure()
    };
  }

  /* =========================================================================
   * M27: Lande g_J Factor, g_s = 2 Magnetic Moment Geometry &
   *      Exact Zeeman -> Paschen-Back Block-Diagonal Spectrum
   * ========================================================================= */
  function landeG(l, s, j, gL, gS) {
    validateLSJ(l, s, j);
    if (j === 0) return 0;
    var gl = gL === undefined ? CONSTANTS.G_L : Number(gL);
    var gs = gS === undefined ? CONSTANTS.G_S : Number(gS);

    var L2 = l * (l + 1);
    var S2 = s * (s + 1);
    var J2 = j * (j + 1);

    var fracL = (J2 + L2 - S2) / (2 * J2);
    var fracS = (J2 + S2 - L2) / (2 * J2);
    return cleanZero(gl * fracL + gs * fracS);
  }

  /* Vector geometry of total magnetic moment mu = -(mu_B / hbar) * (g_L L + g_S S)
   * Demonstrates that g_s = 2 != g_l = 1 tilts mu away from -J, while its projection
   * along J equals exactly -g_J * mu_B * J / hbar.
   */
  function magneticMomentGeometry(l, s, j, gL, gS) {
    validateLSJ(l, s, j);
    var gl = gL === undefined ? CONSTANTS.G_L : Number(gL);
    var gs = gS === undefined ? CONSTANTS.G_S : Number(gS);

    var L2 = l * (l + 1);
    var S2 = s * (s + 1);
    var J2 = j * (j + 1);
    var Lmag = Math.sqrt(L2);
    var Smag = Math.sqrt(S2);
    var Jmag = Math.sqrt(J2);

    var lsExp = 0.5 * (J2 - L2 - S2);
    var gJ = landeG(l, s, j, gl, gs);

    /* M = g_L L + g_S S, so mu = -(mu_B / hbar) M */
    var M2 = Math.max(0, gl * gl * L2 + gs * gs * S2 + 2 * gl * gs * lsExp);
    var muMag = Math.sqrt(M2);

    /* Exact signed projection of mu along +J_hat (in units of mu_B): -g_J * sqrt(j(j+1)) */
    var muParallelJ = cleanZero(-gJ * Jmag);
    var muPerpJ = cleanZero(Math.sqrt(Math.max(0, M2 - gJ * gJ * J2)));

    var cosAngleNegMuJ;
    var cosAngleMuJ;
    var tiltAngleRad;
    var angleMuJRad;

    if (Jmag === 0 || muMag === 0) {
      cosAngleNegMuJ = 0;
      cosAngleMuJ = 0;
      tiltAngleRad = 0;
      angleMuJRad = 0;
    } else {
      cosAngleNegMuJ = cleanZero(clamp((gJ * Jmag) / muMag, -1, 1));
      cosAngleMuJ = cleanZero(-cosAngleNegMuJ);
      tiltAngleRad = Math.acos(cosAngleNegMuJ);
      angleMuJRad = Math.acos(cosAngleMuJ);
    }

    return {
      l: l,
      s: s,
      j: j,
      gL: gl,
      gS: gs,
      gJ: gJ,
      Lmag: Lmag,
      Smag: Smag,
      Jmag: Jmag,
      muMag: muMag,
      muParallelJ: muParallelJ,
      effectiveMuParallelJ: muParallelJ,
      muPerpJ: muPerpJ,
      cosAngleMuJ: cosAngleMuJ,
      angleMuJRad: cleanZero(angleMuJRad),
      angleMuJDeg: cleanZero(angleMuJRad * RAD_TO_DEG),
      cosAngleNegMuJ: cosAngleNegMuJ,
      tiltAngleRad: cleanZero(tiltAngleRad),
      tiltAngleDeg: cleanZero(tiltAngleRad * RAD_TO_DEG),
      isCollinear: Math.abs(muPerpJ) < 1e-12
    };
  }

  /* Exact block-diagonalization of H = xi_SO * (L . S) + mu_B * B * (L_z + 2 S_z)
   * for a single electron (s = 1/2) with orbital angular momentum l (integer >= 0).
   * Blocks are labeled by good quantum number m_J = m_l + m_s:
   *   - 1x1 stretched blocks at m_J = ±(l + 1/2)
   *   - 2x2 blocks for |m_J| <= l - 1/2, solved analytically with zero numerical error!
   */
  function zeemanPaschenBackSpectrum(l, xiSO, B_field, muB) {
    var lInt = Math.round(Number(l));
    if (!Number.isInteger(lInt) || lInt < 0 || Math.abs(lInt - Number(l)) > 1e-9) {
      throw new Error("zeemanPaschenBackSpectrum requires a non-negative integer l");
    }
    var xi = Number(xiSO);
    var B = Number(B_field);
    var mb = muB === undefined ? 1 : Number(muB);
    if (!Number.isFinite(xi) || !Number.isFinite(B) || !Number.isFinite(mb)) {
      throw new Error("zeemanPaschenBackSpectrum requires finite xiSO, B_field, muB");
    }

    var wB = mb * B;
    var dim = 2 * (2 * lInt + 1);

    /* Uncoupled basis |m_l, m_s>, ordered m_l = l, l-1, ..., -l; m_s = +1/2, -1/2 */
    var uncoupledBasis = new Array(dim);
    var basisIndex = {};
    var bIdx = 0;
    for (var ml = lInt; ml >= -lInt; ml--) {
      for (var msSign = 1; msSign >= -1; msSign -= 2) {
        var ms = 0.5 * msSign;
        var key = ml + ":" + msSign;
        basisIndex[key] = bIdx;
        uncoupledBasis[bIdx] = {
          index: bIdx,
          ml: ml,
          ms: ms,
          mJ: ml + ms,
          label: "|m_l=" + (ml > 0 ? "+" + ml : String(ml)) + ", m_s=" + (ms > 0 ? "+1/2" : "-1/2") + "⟩"
        };
        bIdx++;
      }
    }

    /* Construct full exact Hamiltonian matrix in uncoupled basis */
    var hamiltonianMatrix = new Array(dim);
    for (var r = 0; r < dim; r++) {
      hamiltonianMatrix[r] = new Array(dim);
      for (var cc = 0; cc < dim; cc++) {
        hamiltonianMatrix[r][cc] = 0;
      }
    }

    for (var idx = 0; idx < dim; idx++) {
      var st = uncoupledBasis[idx];
      /* Diagonal: xi * m_l * m_s + mu_B * B * (m_l + 2*m_s) */
      hamiltonianMatrix[idx][idx] = cleanZero(xi * st.ml * st.ms + wB * (st.ml + 2 * st.ms));
      /* Off-diagonal: (xi/2) * (L_+ S_- + L_- S_+) couples |ml, +1/2> <-> |ml+1, -1/2> */
      if (st.ms > 0 && st.ml + 1 <= lInt) {
        var partnerIdx = basisIndex[(st.ml + 1) + ":-1"];
        var off = cleanZero(0.5 * xi * Math.sqrt(lInt * (lInt + 1) - st.ml * (st.ml + 1)));
        hamiltonianMatrix[idx][partnerIdx] = off;
        hamiltonianMatrix[partnerIdx][idx] = off;
      }
    }

    var absXi = Math.abs(xi);
    var absWB = Math.abs(wB);
    var regimeRatio = absXi === 0 ? (absWB === 0 ? 0 : Infinity) : absWB / absXi;
    var regime;
    if (absWB === 0) regime = "zero-field";
    else if (regimeRatio < 0.2) regime = "zeeman";
    else if (regimeRatio > 5.0) regime = "paschen-back";
    else regime = "intermediate";

    var jPlus = lInt + 0.5;
    var jMinus = lInt > 0 ? lInt - 0.5 : 0.5;
    var gPlus = landeG(lInt, 0.5, jPlus);
    var gMinus = lInt > 0 ? landeG(lInt, 0.5, jMinus) : gPlus;
    var eSOPlus = 0.5 * lInt * xi;
    var eSOMinus = -0.5 * (lInt + 1) * xi;

    var blocks = [];
    var levels = [];

    /* Iterate m_J from +(l + 1/2) down to -(l + 1/2) */
    var twoMJMax = 2 * lInt + 1;
    for (var twoMJ = twoMJMax; twoMJ >= -twoMJMax; twoMJ -= 2) {
      var mJ = twoMJ / 2;

      if (Math.abs(twoMJ) === twoMJMax) {
        /* 1x1 stretched block: |m_l = ±l, m_s = ±1/2> */
        var sgn = twoMJ > 0 ? 1 : -1;
        var mlSt = sgn * lInt;
        var msSt = sgn * 0.5;
        var idxSt = basisIndex[mlSt + ":" + sgn];
        var energySt = cleanZero(0.5 * lInt * xi + sgn * (lInt + 1) * wB);
        var fullVecSt = new Array(dim).fill(0);
        fullVecSt[idxSt] = 1;

        var levelSt = {
          id: "mJ=" + formatSignedHalfInt(mJ) + ":stretched",
          mJ: mJ,
          branch: "stretched",
          jWeak: jPlus,
          gJWeak: gPlus,
          mlStrong: mlSt,
          msStrong: msSt,
          energy: energySt,
          weakFieldApprox: cleanZero(eSOPlus + mJ * gPlus * wB),
          strongFieldApprox: cleanZero((mlSt + 2 * msSt) * wB + xi * mlSt * msSt),
          uncoupledWeights: [
            { ml: mlSt, ms: msSt, amplitude: 1, probability: 1 }
          ],
          fullEigenvector: fullVecSt
        };
        levels.push(levelSt);
        blocks.push({
          mJ: mJ,
          size: 1,
          basis: [{ ml: mlSt, ms: msSt }],
          matrix: [[energySt]],
          eigenvalues: [energySt],
          eigenvectors: [[1]],
          levels: [levelSt]
        });
      } else {
        /* 2x2 interior block:
         *   |1> = |ml1 = mJ - 1/2, ms = +1/2>
         *   |2> = |ml2 = mJ + 1/2, ms = -1/2>
         */
        var ml1 = Math.round(mJ - 0.5);
        var ml2 = Math.round(mJ + 0.5);
        var idx1 = basisIndex[ml1 + ":1"];
        var idx2 = basisIndex[ml2 + ":-1"];

        var h11 = cleanZero(0.5 * xi * ml1 + (mJ + 0.5) * wB);
        var h22 = cleanZero(-0.5 * xi * ml2 + (mJ - 0.5) * wB);
        var h12 = cleanZero(0.5 * xi * Math.sqrt((lInt + 0.5) * (lInt + 0.5) - mJ * mJ));

        var mid = 0.5 * (h11 + h22); /* = -xi/4 + mJ * wB */
        var halfDiff = 0.5 * (h11 - h22); /* = (mJ * xi + wB) / 2 */
        var rad = Math.hypot(halfDiff, h12);

        var eUp = cleanZero(mid + rad);
        var eLo = cleanZero(mid - rad);
        var theta = rad === 0 ? 0 : 0.5 * Math.atan2(h12, halfDiff);
        var cosT = cleanZero(Math.cos(theta));
        var sinT = cleanZero(Math.sin(theta));

        var fullVecUp = new Array(dim).fill(0);
        fullVecUp[idx1] = cosT;
        fullVecUp[idx2] = sinT;

        var fullVecLo = new Array(dim).fill(0);
        fullVecLo[idx1] = cleanZero(-sinT);
        fullVecLo[idx2] = cosT;

        /* Adiabatic weak-field (B -> 0) and strong-field (|B| -> inf) identifications */
        var upIsJPlus = xi >= 0;
        var jWeakUp = upIsJPlus ? jPlus : jMinus;
        var gWeakUp = upIsJPlus ? gPlus : gMinus;
        var eSOWeakUp = upIsJPlus ? eSOPlus : eSOMinus;

        var jWeakLo = upIsJPlus ? jMinus : jPlus;
        var gWeakLo = upIsJPlus ? gMinus : gPlus;
        var eSOWeakLo = upIsJPlus ? eSOMinus : eSOPlus;

        var upIsState1Strong = wB >= 0;
        var mlStrongUp = upIsState1Strong ? ml1 : ml2;
        var msStrongUp = upIsState1Strong ? 0.5 : -0.5;
        var mlStrongLo = upIsState1Strong ? ml2 : ml1;
        var msStrongLo = upIsState1Strong ? -0.5 : 0.5;

        var levelUp = {
          id: "mJ=" + formatSignedHalfInt(mJ) + ":upper",
          mJ: mJ,
          branch: "upper",
          jWeak: jWeakUp,
          gJWeak: gWeakUp,
          mlStrong: mlStrongUp,
          msStrong: msStrongUp,
          energy: eUp,
          weakFieldApprox: cleanZero(eSOWeakUp + mJ * gWeakUp * wB),
          strongFieldApprox: cleanZero((mlStrongUp + 2 * msStrongUp) * wB + xi * mlStrongUp * msStrongUp),
          uncoupledWeights: [
            { ml: ml1, ms: 0.5, amplitude: cosT, probability: cleanZero(cosT * cosT) },
            { ml: ml2, ms: -0.5, amplitude: sinT, probability: cleanZero(sinT * sinT) }
          ],
          fullEigenvector: fullVecUp
        };

        var levelLo = {
          id: "mJ=" + formatSignedHalfInt(mJ) + ":lower",
          mJ: mJ,
          branch: "lower",
          jWeak: jWeakLo,
          gJWeak: gWeakLo,
          mlStrong: mlStrongLo,
          msStrong: msStrongLo,
          energy: eLo,
          weakFieldApprox: cleanZero(eSOWeakLo + mJ * gWeakLo * wB),
          strongFieldApprox: cleanZero((mlStrongLo + 2 * msStrongLo) * wB + xi * mlStrongLo * msStrongLo),
          uncoupledWeights: [
            { ml: ml1, ms: 0.5, amplitude: cleanZero(-sinT), probability: cleanZero(sinT * sinT) },
            { ml: ml2, ms: -0.5, amplitude: cosT, probability: cleanZero(cosT * cosT) }
          ],
          fullEigenvector: fullVecLo
        };

        levels.push(levelUp, levelLo);
        blocks.push({
          mJ: mJ,
          size: 2,
          basis: [{ ml: ml1, ms: 0.5 }, { ml: ml2, ms: -0.5 }],
          matrix: [[h11, h12], [h12, h22]],
          eigenvalues: [eUp, eLo],
          eigenvectors: [[cosT, sinT], [cleanZero(-sinT), cosT]],
          mixingAngleRad: cleanZero(theta),
          levels: [levelUp, levelLo]
        });
      }
    }

    var traceSum = 0;
    for (var li = 0; li < levels.length; li++) {
      traceSum += levels[li].energy;
    }

    return {
      l: lInt,
      s: 0.5,
      xiSO: xi,
      B_field: B,
      muB: mb,
      dimension: dim,
      regimeRatio: regimeRatio,
      regime: regime,
      traceSum: cleanZero(traceSum),
      uncoupledBasis: uncoupledBasis,
      hamiltonianMatrix: hamiltonianMatrix,
      blocks: blocks,
      levels: levels
    };
  }

  function zeemanPaschenBackSweep(l, xiSO, bMin, bMax, steps, muB) {
    var nSteps = Math.max(1, Math.floor(Number(steps) || 100));
    var b0 = Number(bMin);
    var b1 = Number(bMax);
    var span = b1 - b0;

    var fields = new Array(nSteps + 1);
    var snapshots = new Array(nSteps + 1);
    var branchesMap = {};
    var branchOrder = [];

    for (var i = 0; i <= nSteps; i++) {
      var B = i === nSteps ? b1 : b0 + (span * i) / nSteps;
      fields[i] = B;
      var spec = zeemanPaschenBackSpectrum(l, xiSO, B, muB);
      snapshots[i] = spec;

      for (var k = 0; k < spec.levels.length; k++) {
        var lv = spec.levels[k];
        if (!branchesMap[lv.id]) {
          branchesMap[lv.id] = {
            id: lv.id,
            mJ: lv.mJ,
            branch: lv.branch,
            jWeak: lv.jWeak,
            gJWeak: lv.gJWeak,
            mlStrong: lv.mlStrong,
            msStrong: lv.msStrong,
            energies: new Array(nSteps + 1),
            weakFieldApprox: new Array(nSteps + 1),
            strongFieldApprox: new Array(nSteps + 1)
          };
          branchOrder.push(lv.id);
        }
        branchesMap[lv.id].energies[i] = lv.energy;
        branchesMap[lv.id].weakFieldApprox[i] = lv.weakFieldApprox;
        branchesMap[lv.id].strongFieldApprox[i] = lv.strongFieldApprox;
      }
    }

    var branches = branchOrder.map(function (id) {
      return branchesMap[id];
    });

    return {
      l: Math.round(Number(l)),
      xiSO: Number(xiSO),
      bMin: b0,
      bMax: b1,
      steps: nSteps,
      muB: muB === undefined ? 1 : Number(muB),
      fields: fields,
      branches: branches,
      snapshots: snapshots
    };
  }

  return {
    CONSTANTS: CONSTANTS,
    SODIUM_3P_DOUBLET: SODIUM_3P_DOUBLET,
    PAULI: PAULI,
    pauliProduct: pauliProduct,
    spinorFromBloch: spinorFromBloch,
    blochFromSpinor: blochFromSpinor,
    sternGerlachProb: sternGerlachProb,
    cascadedSternGerlach: cascadedSternGerlach,
    larmorPrecession: larmorPrecession,
    clebschGordan: clebschGordan,
    cgTable: cgTable,
    vectorCouplingGeometry: vectorCouplingGeometry,
    sodiumFineStructure: sodiumFineStructure,
    landeG: landeG,
    magneticMomentGeometry: magneticMomentGeometry,
    zeemanPaschenBackSpectrum: zeemanPaschenBackSpectrum,
    zeemanPaschenBackSweep: zeemanPaschenBackSweep
  };
});
