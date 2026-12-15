/* Quantum Mechanics · Chapter 7 Pure JS Physics Engine
 * Time-Independent Perturbation Theory:
 *   - M22: Two-Level System & Avoided Crossing
 *   - M23: General Non-Degenerate Perturbation Theory & Charged Harmonic Oscillator Stark Effect
 *   - M24: Degenerate Perturbation Theory & Hydrogen n=2 Linear Stark Effect (with 3D Hybrid Orbital Sampling)
 *
 * Zero external dependencies. UMD export: window.QM_CH7_PHYSICS (browser) and module.exports (Node).
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QM_CH7_PHYSICS = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this), function () {
  "use strict";

  var PI = Math.PI;
  var TAU = 2 * PI;
  var INV_SQRT2 = Math.SQRT1_2;

  var CONSTANTS = Object.freeze({
    HARTREE_TO_EV: 27.211386245988,
    BOHR_RADIUS_M: 5.29177210903e-11,
    ATOMIC_EFIELD_V_PER_M: 5.14220674763e11,
    H_N2_ENERGY_HA: -0.125,
    H_N2_ENERGY_EV: -0.125 * 27.211386245988
  });

  /* Deterministic Mulberry32 PRNG for reproducible 3D orbital Monte Carlo sampling */
  function createRng(seed) {
    var a = (seed >>> 0) || 2026;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function cleanZero(x) {
    return Object.is(x, -0) || Math.abs(x) === 0 ? 0 : x;
  }

  function toComplex(v) {
    if (typeof v === "number") {
      return { re: v, im: 0 };
    }
    if (v && typeof v === "object") {
      return { re: Number(v.re) || 0, im: Number(v.im) || 0 };
    }
    return { re: 0, im: 0 };
  }

  function isMatrixComplex(M) {
    for (var i = 0; i < M.length; i++) {
      var row = M[i];
      for (var j = 0; j < row.length; j++) {
        var el = row[j];
        if (el && typeof el === "object" && Math.abs(Number(el.im) || 0) > 0) {
          return true;
        }
      }
    }
    return false;
  }

  /* Cyclic Jacobi eigensolver for real symmetric N x N matrices.
   * Returns eigenvalues sorted ascending and corresponding orthonormal eigenvectors (as row arrays).
   */
  function jacobiEigenSymmetric(matrix, maxSweeps, tol) {
    var n = matrix.length;
    if (n === 0) {
      return { eigenvalues: [], eigenvectors: [], sweeps: 0 };
    }
    var eps = tol || 1e-14;
    var limit = maxSweeps || 100;

    var A = new Array(n);
    var V = new Array(n);
    for (var i = 0; i < n; i++) {
      A[i] = new Float64Array(n);
      V[i] = new Float64Array(n);
      for (var j = 0; j < n; j++) {
        A[i][j] = Number(matrix[i][j]);
        V[i][j] = i === j ? 1 : 0;
      }
    }

    /* Enforce symmetry numerically */
    for (var r = 0; r < n; r++) {
      for (var c = r + 1; c < n; c++) {
        var avg = 0.5 * (A[r][c] + A[c][r]);
        A[r][c] = avg;
        A[c][r] = avg;
      }
    }

    var sweep = 0;
    for (; sweep < limit; sweep++) {
      var maxOff = 0;
      for (var p = 0; p < n - 1; p++) {
        for (var q = p + 1; q < n; q++) {
          var apq = Math.abs(A[p][q]);
          if (apq > maxOff) maxOff = apq;
        }
      }
      if (maxOff <= eps) break;

      for (var p2 = 0; p2 < n - 1; p2++) {
        for (var q2 = p2 + 1; q2 < n; q2++) {
          var g = A[p2][q2];
          if (Math.abs(g) <= eps * 0.1) continue;

          var diff = A[q2][q2] - A[p2][p2];
          var t;
          if (Math.abs(g) < 1e-30 * Math.abs(diff)) {
            t = g / diff;
          } else {
            var tau = diff / (2 * g);
            t = tau >= 0
              ? 1 / (tau + Math.sqrt(1 + tau * tau))
              : -1 / (-tau + Math.sqrt(1 + tau * tau));
          }
          var cRot = 1 / Math.sqrt(1 + t * t);
          var sRot = t * cRot;

          A[p2][p2] -= t * g;
          A[q2][q2] += t * g;
          A[p2][q2] = 0;
          A[q2][p2] = 0;

          for (var k = 0; k < n; k++) {
            if (k !== p2 && k !== q2) {
              var akp = A[k][p2];
              var akq = A[k][q2];
              var np = cRot * akp - sRot * akq;
              var nq = sRot * akp + cRot * akq;
              A[k][p2] = np;
              A[p2][k] = np;
              A[k][q2] = nq;
              A[q2][k] = nq;
            }
          }

          for (var kv = 0; kv < n; kv++) {
            var vkp = V[kv][p2];
            var vkq = V[kv][q2];
            V[kv][p2] = cRot * vkp - sRot * vkq;
            V[kv][q2] = sRot * vkp + cRot * vkq;
          }
        }
      }
    }

    var pairs = new Array(n);
    for (var idx = 0; idx < n; idx++) {
      var vec = new Array(n);
      for (var rowIdx = 0; rowIdx < n; rowIdx++) {
        vec[rowIdx] = cleanZero(V[rowIdx][idx]);
      }
      pairs[idx] = { val: cleanZero(A[idx][idx]), vec: vec };
    }
    pairs.sort(function (a, b) {
      return a.val - b.val;
    });

    var eigenvalues = new Array(n);
    var eigenvectors = new Array(n);
    for (var m = 0; m < n; m++) {
      eigenvalues[m] = pairs[m].val;
      eigenvectors[m] = pairs[m].vec;
    }

    return {
      eigenvalues: eigenvalues,
      eigenvectors: eigenvectors,
      sweeps: sweep
    };
  }

  /* =========================================================================
   * M22: Two-Level System & Avoided Crossing
   * H = [[delta/2, V], [V, -delta/2]]
   * ========================================================================= */
  function twoLevelSystem(delta, V) {
    var d = Number(delta);
    var v = Number(V);
    if (!Number.isFinite(d) || !Number.isFinite(v)) {
      throw new Error("twoLevelSystem requires finite numeric delta and V");
    }

    var halfD = 0.5 * d;
    var R = Math.hypot(halfD, v);
    var ePlus = cleanZero(R);
    var eMinus = cleanZero(-R);
    var gap = cleanZero(2 * R);

    /* Exact mixing angle theta satisfies:
     *   H [cos(theta), sin(theta)]^T = +R [cos(theta), sin(theta)]^T
     *   H [-sin(theta), cos(theta)]^T = -R [-sin(theta), cos(theta)]^T
     * Since halfD = R cos(2*theta) and v = R sin(2*theta), theta = 0.5 * atan2(2*v, d).
     */
    var mixingAngleRad = R === 0 ? 0 : 0.5 * Math.atan2(2 * v, d);
    var cosT = Math.cos(mixingAngleRad);
    var sinT = Math.sin(mixingAngleRad);

    var w1Plus = cleanZero(cosT * cosT);
    var w2Plus = cleanZero(sinT * sinT);
    var w1Minus = cleanZero(sinT * sinT);
    var w2Minus = cleanZero(cosT * cosT);

    /* Non-degenerate 2nd-order perturbation for adiabatic upper (+) and lower (-) branches:
     *   E_pert,+ = +|delta|/2 + V^2 / |delta|
     *   E_pert,- = -|delta|/2 - V^2 / |delta|
     * Diverges to ±Infinity at delta = 0 when V != 0; equals 0 when delta = 0 and V = 0.
     */
    var absD = Math.abs(d);
    var ePertPlus;
    var ePertMinus;
    if (absD === 0) {
      if (v === 0) {
        ePertPlus = 0;
        ePertMinus = 0;
      } else {
        ePertPlus = Infinity;
        ePertMinus = -Infinity;
      }
    } else {
      ePertPlus = 0.5 * absD + (v * v) / absD;
      ePertMinus = -ePertPlus;
    }

    return {
      delta: d,
      V: v,
      ePlus: ePlus,
      eMinus: eMinus,
      gap: gap,
      minGap: cleanZero(2 * Math.abs(v)),
      ePertPlus: ePertPlus,
      ePertMinus: ePertMinus,
      diabaticEnergies: [cleanZero(halfD), cleanZero(-halfD)],
      mixingAngleRad: cleanZero(mixingAngleRad),
      mixingAngleDeg: cleanZero((mixingAngleRad * 180) / PI),
      eigenstatePlus: [cleanZero(cosT), cleanZero(sinT)],
      eigenstateMinus: [cleanZero(-sinT), cleanZero(cosT)],
      weightsPlus: [w1Plus, w2Plus],
      weightsMinus: [w1Minus, w2Minus],
      pertValid: absD > 2 * Math.abs(v)
    };
  }

  function avoidedCrossingSweep(deltaMin, deltaMax, steps, V) {
    var dMin = Number(deltaMin);
    var dMax = Number(deltaMax);
    var nSteps = Math.max(1, Math.floor(Number(steps) || 100));
    var v = Number(V);
    if (!Number.isFinite(dMin) || !Number.isFinite(dMax) || !Number.isFinite(v)) {
      throw new Error("avoidedCrossingSweep requires finite numeric arguments");
    }

    var points = new Array(nSteps + 1);
    var minGapObserved = Infinity;
    var minGapDelta = dMin;
    var span = dMax - dMin;

    for (var i = 0; i <= nSteps; i++) {
      var d = i === nSteps ? dMax : dMin + (span * i) / nSteps;
      var pt = twoLevelSystem(d, v);
      points[i] = pt;
      if (pt.gap < minGapObserved) {
        minGapObserved = pt.gap;
        minGapDelta = d;
      }
    }

    return {
      deltaMin: dMin,
      deltaMax: dMax,
      steps: nSteps,
      V: v,
      theoreticalMinGap: cleanZero(2 * Math.abs(v)),
      minGapObserved: cleanZero(minGapObserved),
      minGapDelta: cleanZero(minGapDelta),
      points: points
    };
  }

  /* =========================================================================
   * M23: General Finite-Dimensional Non-Degenerate Perturbation Theory
   * ========================================================================= */
  function nonDegeneratePerturbation(E0Arr, HprimeMatrix, levelIdx) {
    if (!Array.isArray(E0Arr) || E0Arr.length === 0) {
      throw new Error("E0Arr must be a non-empty array of unperturbed energies");
    }
    var n = E0Arr.length;
    if (!Array.isArray(HprimeMatrix) || HprimeMatrix.length !== n) {
      throw new Error("HprimeMatrix must be an N x N matrix matching E0Arr.length");
    }
    for (var r = 0; r < n; r++) {
      if (!Array.isArray(HprimeMatrix[r]) || HprimeMatrix[r].length !== n) {
        throw new Error("HprimeMatrix row " + r + " must have length " + n);
      }
    }
    var idx = Math.floor(Number(levelIdx));
    if (!Number.isInteger(idx) || idx < 0 || idx >= n) {
      throw new Error("levelIdx out of bounds: " + levelIdx);
    }

    var complexMode = isMatrixComplex(HprimeMatrix);
    var e0 = Number(E0Arr[idx]);
    var hnn = toComplex(HprimeMatrix[idx][idx]);
    if (Math.abs(hnn.im) > 1e-10) {
      throw new Error("Diagonal element H'_{nn} must be real for Hermitian perturbation");
    }
    var e1 = cleanZero(hnn.re);
    var e2 = 0;
    var isGroundState = true;
    var psi1Coeffs = new Array(n);
    var terms = [];
    var normSqExtra = 0;

    for (var m = 0; m < n; m++) {
      if (m === idx) {
        psi1Coeffs[m] = complexMode ? { re: 0, im: 0 } : 0;
        continue;
      }
      var em0 = Number(E0Arr[m]);
      var dE = e0 - em0;
      if (Math.abs(dE) < 1e-12) {
        throw new Error("Degenerate level detected between index " + idx + " and " + m + "; use degenerate perturbation theory");
      }
      if (em0 < e0) {
        isGroundState = false;
      }
      /* H'_{m, n} = <m^(0) | H' | n^(0)> */
      var hmn = toComplex(HprimeMatrix[m][idx]);
      var hnm = toComplex(HprimeMatrix[idx][m]);
      /* Verify approximate Hermiticity: H_{nm} = H_{mn}^* */
      if (Math.hypot(hnm.re - hmn.re, hnm.im + hmn.im) > 1e-8 * (1 + Math.hypot(hmn.re, hmn.im))) {
        throw new Error("HprimeMatrix is not Hermitian at (" + m + ", " + idx + ")");
      }

      var absSq = hmn.re * hmn.re + hmn.im * hmn.im;
      var contrib = absSq / dE;
      e2 += contrib;

      var cRe = cleanZero(hmn.re / dE);
      var cIm = cleanZero(hmn.im / dE);
      normSqExtra += cRe * cRe + cIm * cIm;
      psi1Coeffs[m] = complexMode ? { re: cRe, im: cIm } : cRe;

      terms.push({
        m: m,
        e0m: em0,
        energyDenominator: dE,
        matrixElement: complexMode ? hmn : cleanZero(hmn.re),
        absSq: absSq,
        e2Contribution: cleanZero(contrib),
        coeff1: complexMode ? { re: cRe, im: cIm } : cRe
      });
    }

    var invNorm = 1 / Math.sqrt(1 + normSqExtra);
    var psiNormalized = new Array(n);
    for (var k = 0; k < n; k++) {
      if (complexMode) {
        var baseRe = k === idx ? 1 : psi1Coeffs[k].re;
        var baseIm = k === idx ? 0 : psi1Coeffs[k].im;
        psiNormalized[k] = { re: cleanZero(baseRe * invNorm), im: cleanZero(baseIm * invNorm) };
      } else {
        psiNormalized[k] = cleanZero((k === idx ? 1 : psi1Coeffs[k]) * invNorm);
      }
    }

    e2 = cleanZero(e2);
    var eTotal = cleanZero(e0 + e1 + e2);

    return {
      levelIdx: idx,
      e0: e0,
      e1: e1,
      e2: e2,
      eTotal: eTotal,
      isGroundState: isGroundState,
      groundStateE2NonPositive: !isGroundState || e2 <= 1e-15,
      psi1Coeffs: psi1Coeffs,
      psiNormalized: psiNormalized,
      mixingNormSq: normSqExtra,
      terms: terms
    };
  }

  /* =========================================================================
   * M23: Charged 1D Harmonic Oscillator in Uniform Electric Field H' = -q E x
   * ========================================================================= */
  function starkOscillatorPotential(x, fieldE, q, m, omega) {
    var xv = Number(x);
    var E = Number(fieldE);
    var qv = q === undefined ? 1 : Number(q);
    var mv = m === undefined ? 1 : Number(m);
    var wv = omega === undefined ? 1 : Number(omega);
    var v0 = 0.5 * mv * wv * wv * xv * xv;
    var vPert = -qv * E * xv;
    return {
      x: xv,
      v0: v0,
      vPert: vPert,
      vTotal: v0 + vPert
    };
  }

  function starkOscillator(fieldE, nMax, q, m, omega, hbar, truncDim) {
    var E = Number(fieldE);
    var maxN = nMax === undefined ? 6 : Math.max(0, Math.floor(Number(nMax)));
    var qv = q === undefined ? 1 : Number(q);
    var mv = m === undefined ? 1 : Number(m);
    var wv = omega === undefined ? 1 : Number(omega);
    var hb = hbar === undefined ? 1 : Number(hbar);

    if (!Number.isFinite(E) || !(mv > 0) || !(wv > 0) || !(hb > 0)) {
      throw new Error("starkOscillator requires finite fieldE and positive m, omega, hbar");
    }

    var polarizability = (qv * qv) / (mv * wv * wv);
    var x0 = (qv * E) / (mv * wv * wv);
    var inducedDipole = qv * x0;
    var exactShift = -0.5 * polarizability * E * E;

    /* Characteristic harmonic oscillator length x_osc = sqrt(hbar / (m * omega)) */
    var xOsc = Math.sqrt(hb / (mv * wv));
    var shiftDimless = Math.abs(x0) / xOsc;

    /* Choose truncated Fock basis dimension large enough that levels 0..maxN converge accurately
     * unless caller explicitly requests a specific truncDim (>= maxN + 2).
     */
    var autoDim = Math.min(80, Math.max(maxN + 16, maxN + 2 + Math.ceil(2 * shiftDimless * shiftDimless + 6 * shiftDimless + 10)));
    var dim = truncDim !== undefined ? Math.max(maxN + 2, Math.floor(Number(truncDim))) : autoDim;

    var E0Arr = new Array(dim);
    var Hprime = new Array(dim);
    var Htotal = new Array(dim);
    var couplingPrefactor = -qv * E * Math.sqrt(hb / (2 * mv * wv));

    for (var i = 0; i < dim; i++) {
      E0Arr[i] = (i + 0.5) * hb * wv;
      Hprime[i] = new Array(dim);
      Htotal[i] = new Array(dim);
      for (var j = 0; j < dim; j++) {
        Hprime[i][j] = 0;
        Htotal[i][j] = i === j ? E0Arr[i] : 0;
      }
    }

    for (var n = 0; n < dim - 1; n++) {
      var elem = couplingPrefactor * Math.sqrt(n + 1);
      Hprime[n][n + 1] = elem;
      Hprime[n + 1][n] = elem;
      Htotal[n][n + 1] = elem;
      Htotal[n + 1][n] = elem;
    }

    var diag = jacobiEigenSymmetric(Htotal, 120, 1e-14);

    var levels = new Array(maxN + 1);
    var maxNumericalError = 0;
    for (var lv = 0; lv <= maxN; lv++) {
      var pert = nonDegeneratePerturbation(E0Arr, Hprime, lv);
      var eExact = (lv + 0.5) * hb * wv + exactShift;
      var eNum = diag.eigenvalues[lv];
      var numErr = Math.abs(eNum - eExact);
      if (numErr > maxNumericalError) maxNumericalError = numErr;

      levels[lv] = {
        n: lv,
        e0: pert.e0,
        e1: pert.e1,
        e2: pert.e2,
        ePert: pert.eTotal,
        eExact: eExact,
        eNumerical: eNum,
        perturbationError: Math.abs(pert.eTotal - eExact),
        numericalError: numErr,
        psi1Coeffs: pert.psi1Coeffs.slice(0, maxN + 2)
      };
    }

    return {
      fieldE: E,
      nMax: maxN,
      q: qv,
      m: mv,
      omega: wv,
      hbar: hb,
      x0: cleanZero(x0),
      xOsc: xOsc,
      polarizability: polarizability,
      inducedDipole: cleanZero(inducedDipole),
      energyShiftExact: cleanZero(exactShift),
      energyShiftPert1: 0,
      energyShiftPert2: cleanZero(exactShift),
      truncationDim: dim,
      maxNumericalError: maxNumericalError,
      levels: levels
    };
  }

  /* =========================================================================
   * M24: Degenerate Perturbation Theory & Hydrogen n=2 Linear Stark Effect
   * Basis order: [|2s>, |2p_0>, |2p_+1>, |2p_-1>]
   * H'_{ij} = e * E * <i | z | j>, with <2s | z | 2p_0> = -3 a_0
   * ========================================================================= */
  function hydrogenN2Stark(fieldAtomic) {
    var E = Number(fieldAtomic);
    if (!Number.isFinite(E)) {
      throw new Error("hydrogenN2Stark requires a finite numeric fieldAtomic");
    }

    /* Dipole matrix <i|z|j> in atomic units (a_0 = 1) */
    var zMatrix = [
      [0, -3, 0, 0],
      [-3, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ];

    /* Perturbation matrix H' = e * E * z (in Hartree, e = 1, a_0 = 1) */
    var offDiag = cleanZero(-3 * E);
    var matrix = [
      [0, offDiag, 0, 0],
      [offDiag, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ];

    /* Exact analytical eigenstates and eigenvalues ordered descending: [+3|E|, 0, 0, -3|E|].
     * For E >= 0:
     *   |psi_+> = (|2s> - |2p_0>)/sqrt(2),  dE = +3 E,  <z> = +3 a_0,  d_z = -3 e a_0
     *   |2p_+1>,                            dE = 0,     <z> = 0,       d_z = 0
     *   |2p_-1>,                            dE = 0,     <z> = 0,       d_z = 0
     *   |psi_-> = (|2s> + |2p_0>)/sqrt(2),  dE = -3 E,  <z> = -3 a_0,  d_z = +3 e a_0
     * For E < 0, the upper (+3|E|) and lower (-3|E|) hybrid eigenstates swap roles naturally.
     */
    var flip = E < 0;
    var split = cleanZero(3 * Math.abs(E));
    var vecMinus = [INV_SQRT2, -INV_SQRT2, 0, 0]; /* (|2s> - |2p_0>)/sqrt(2), <z> = +3 */
    var vecPlus = [INV_SQRT2, INV_SQRT2, 0, 0];   /* (|2s> + |2p_0>)/sqrt(2), <z> = -3 */

    var eigenstates = [
      flip ? vecPlus.slice() : vecMinus.slice(),
      [0, 0, 1, 0],
      [0, 0, 0, 1],
      flip ? vecMinus.slice() : vecPlus.slice()
    ];

    var eigenvalues = [split, 0, 0, cleanZero(-split)];
    var zExpectations = [flip ? -3 : 3, 0, 0, flip ? 3 : -3];
    /* Electric dipole moment d_z = -e <z>, so U = -d_z * E = +e * E * <z> = eigenvalue */
    var dipoleMoments = [flip ? 3 : -3, 0, 0, flip ? -3 : 3];
    var energyShiftEv = eigenvalues.map(function (evHa) {
      return cleanZero(evHa * CONSTANTS.HARTREE_TO_EV);
    });
    var totalEnergiesHa = eigenvalues.map(function (evHa) {
      return CONSTANTS.H_N2_ENERGY_HA + evHa;
    });
    var totalEnergiesEv = totalEnergiesHa.map(function (eHa) {
      return eHa * CONSTANTS.HARTREE_TO_EV;
    });

    var stateLabels = [
      flip ? "(|2s⟩ + |2p₀⟩)/√2" : "(|2s⟩ - |2p₀⟩)/√2",
      "|2p₊₁⟩",
      "|2p₋₁⟩",
      flip ? "(|2s⟩ - |2p₀⟩)/√2" : "(|2s⟩ + |2p₀⟩)/√2"
    ];

    return {
      fieldAtomic: E,
      fieldVPerM: cleanZero(E * CONSTANTS.ATOMIC_EFIELD_V_PER_M),
      basisLabels: ["2s", "2p_0", "2p_+1", "2p_-1"],
      stateLabels: stateLabels,
      zMatrix: zMatrix,
      matrix: matrix,
      eigenvalues: eigenvalues,
      eigenstates: eigenstates,
      zExpectations: zExpectations,
      dipoleMoments: dipoleMoments,
      energyShiftEv: energyShiftEv,
      unperturbedEnergyHa: CONSTANTS.H_N2_ENERGY_HA,
      unperturbedEnergyEv: CONSTANTS.H_N2_ENERGY_EV,
      totalEnergiesHa: totalEnergiesHa,
      totalEnergiesEv: totalEnergiesEv,
      hartreeToEv: CONSTANTS.HARTREE_TO_EV
    };
  }

  /* Exact Hydrogen n=2 hybrid wavefunction psi(r, cosTheta) = c2s * psi_2s + c2p0 * psi_2p0
   * In atomic units (a_0 = 1):
   *   psi_2s(r)        = (1 / (4*sqrt(2*pi))) * (2 - r) * exp(-r/2)
   *   psi_2p0(r,theta) = (1 / (4*sqrt(2*pi))) * r * cos(theta) * exp(-r/2)
   */
  var PSI_N2_PREFACTOR = 1 / (4 * Math.sqrt(2 * PI));

  function hydrogenN2Psi(c2s, c2p0, r, cosTheta) {
    var a = toComplex(c2s);
    var b = toComplex(c2p0);
    var env = PSI_N2_PREFACTOR * Math.exp(-0.5 * r);
    var f2s = 2 - r;
    var f2p = r * cosTheta;
    var re = env * (a.re * f2s + b.re * f2p);
    var im = env * (a.im * f2s + b.im * f2p);
    return {
      re: re,
      im: im,
      probDensity: re * re + im * im,
      phase: Math.atan2(im, re)
    };
  }

  function sampleGammaInt(k, rng) {
    var s = 0;
    for (var i = 0; i < k; i++) {
      var u = rng();
      if (u < 1e-15) u = 1e-15;
      s -= Math.log(u);
    }
    return s;
  }

  /* Exact rejection sampler for p_2s(r) = (1/8) * r^2 * (2 - r)^2 * exp(-r) on [0, infinity)
   * Envelope g(r) = (1/4)*Gamma(3,1) + (3/4)*Gamma(5,1) = (1/32)*r^2*(4 + r^2)*exp(-r)
   * Ratio p_2s(r) / (4*g(r)) = (2 - r)^2 / (4 + r^2) <= 1 everywhere for r >= 0.
   */
  function sampleR2sExact(rng) {
    while (true) {
      var r = rng() < 0.25 ? sampleGammaInt(3, rng) : sampleGammaInt(5, rng);
      var num = (2 - r) * (2 - r);
      var den = 4 + r * r;
      if (rng() * den <= num) {
        return r;
      }
    }
  }

  /* Exact conditional sampler for mu = cos(theta) in [-1, 1] given r:
   *   p(mu | r) proportional to A + B*mu + C*mu^2 >= 0
   * Solved by safeguarded Newton-bisection on the monotonic cubic CDF F(mu) = u.
   */
  function sampleCosThetaGivenR(A, B, C, u) {
    var norm = 2 * A + (2 / 3) * C;
    if (norm <= 1e-30) {
      return 2 * u - 1;
    }
    var target = u * norm;
    var lo = -1;
    var hi = 1;
    var mu = 2 * u - 1;

    for (var iter = 0; iter < 48; iter++) {
      var fVal = A * (mu + 1) + 0.5 * B * (mu * mu - 1) + (C / 3) * (mu * mu * mu + 1) - target;
      if (Math.abs(fVal) <= 1e-14 * norm) break;
      if (fVal < 0) lo = mu;
      else hi = mu;

      var df = A + B * mu + C * mu * mu;
      var nextMu = df > 1e-15 ? mu - fVal / df : 0.5 * (lo + hi);
      if (nextMu <= lo || nextMu >= hi || !Number.isFinite(nextMu)) {
        nextMu = 0.5 * (lo + hi);
      }
      if (Math.abs(hi - lo) <= 1e-14) {
        mu = 0.5 * (lo + hi);
        break;
      }
      mu = nextMu;
    }
    return Math.max(-1, Math.min(1, mu));
  }

  /* 3D exact Monte Carlo sampling of hybrid orbital c2s |2s> + c2p0 |2p_0>
   * Exact expectation value: <z> = -6 a_0 Re(c2s* c2p0), electric dipole d_z = -e <z>.
   * Coordinates (x, y, z) are in Bohr radii (a_0 = 1) with z along the electric field / polar axis.
   */
  function sampleHybridN2Orbital(c2s, c2p0, count, seed) {
    var rawA = toComplex(c2s);
    var rawB = toComplex(c2p0);
    var norm2 = rawA.re * rawA.re + rawA.im * rawA.im + rawB.re * rawB.re + rawB.im * rawB.im;
    var a;
    var b;
    if (norm2 < 1e-30) {
      a = { re: 1, im: 0 };
      b = { re: 0, im: 0 };
    } else {
      var invN = 1 / Math.sqrt(norm2);
      a = { re: rawA.re * invN, im: rawA.im * invN };
      b = { re: rawB.re * invN, im: rawB.im * invN };
    }

    var p2s = a.re * a.re + a.im * a.im;
    var p2p0 = b.re * b.re + b.im * b.im;
    var crossRe = a.re * b.re + a.im * b.im; /* Re(c2s* * c2p0) */

    var exactZExpectation = cleanZero(-6 * crossRe);
    var exactDipoleMoment = cleanZero(6 * crossRe);
    var exactRExpectation = cleanZero(6 * p2s + 5 * p2p0);

    var nSamples = Math.max(1, Math.floor(Number(count) || 2000));
    var usedSeed = seed === undefined ? 2026 : (Number(seed) >>> 0);
    var rng = createRng(usedSeed);

    var points = new Array(nSamples);
    var sumX = 0;
    var sumY = 0;
    var sumZ = 0;
    var sumR = 0;

    for (var i = 0; i < nSamples; i++) {
      /* Exact marginal radial sampling: mixture of p_2s(r) and p_2p(r) = Gamma(5, 1) */
      var r = rng() < p2s ? sampleR2sExact(rng) : sampleGammaInt(5, rng);

      /* Exact conditional angular sampling for cos(theta) given r */
      var f2s = 2 - r;
      var A = p2s * f2s * f2s;
      var B = 2 * crossRe * r * f2s;
      var C = p2p0 * r * r;
      var cosTheta = sampleCosThetaGivenR(A, B, C, rng());
      var sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));
      var phi = TAU * rng();

      var x = r * sinTheta * Math.cos(phi);
      var y = r * sinTheta * Math.sin(phi);
      var z = r * cosTheta;

      var psi = hydrogenN2Psi(a, b, r, cosTheta);
      var sign = psi.re >= 0 ? 1 : -1;

      sumX += x;
      sumY += y;
      sumZ += z;
      sumR += r;

      points[i] = {
        x: x,
        y: y,
        z: z,
        r: r,
        cosTheta: cosTheta,
        phi: phi,
        psiRe: psi.re,
        psiIm: psi.im,
        phase: psi.phase,
        sign: sign,
        probDensity: psi.probDensity
      };
    }

    return {
      c2s: a,
      c2p0: b,
      p2s: p2s,
      p2p0: p2p0,
      reOverlap: crossRe,
      count: nSamples,
      seed: usedSeed,
      exactZExpectation: exactZExpectation,
      exactDipoleMoment: exactDipoleMoment,
      exactRExpectation: exactRExpectation,
      sampledMeanX: sumX / nSamples,
      sampledMeanY: sumY / nSamples,
      sampledMeanZ: sumZ / nSamples,
      sampledMeanR: sumR / nSamples,
      points: points
    };
  }

  return {
    CONSTANTS: CONSTANTS,
    jacobiEigenSymmetric: jacobiEigenSymmetric,
    twoLevelSystem: twoLevelSystem,
    avoidedCrossingSweep: avoidedCrossingSweep,
    nonDegeneratePerturbation: nonDegeneratePerturbation,
    starkOscillatorPotential: starkOscillatorPotential,
    starkOscillator: starkOscillator,
    hydrogenN2Stark: hydrogenN2Stark,
    hydrogenN2Psi: hydrogenN2Psi,
    sampleHybridN2Orbital: sampleHybridN2Orbital
  };
});
