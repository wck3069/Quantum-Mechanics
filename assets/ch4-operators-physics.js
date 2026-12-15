/* Quantum Mechanics · Chapter 4 (Observables, Operators, Uncertainty & Ehrenfest) Physics Engine
 * Modules:
 *   M12 — Hermitian Operators, Complex Matrix Algebra, Jacobi Diagonalization & Angular Momentum
 *   M13 — Robertson-Schrodinger Uncertainty Relations & Squeezed Coherent States (with Wigner Function)
 *   M14 — Ehrenfest Theorem & Conservation Laws (1D Crank-Nicolson Unitary Evolution vs RK4 Classical)
 *
 * Pure zero-dependency JavaScript. UMD export:
 *   Browser: window.QM_CH4_PHYSICS
 *   Node:    module.exports
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QM_CH4_PHYSICS = api;
  }
  if (typeof window !== "undefined") {
    window.QM_CH4_PHYSICS = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this), function () {
  "use strict";

  var PI = Math.PI;

  /* =========================================================================
   * Complex Number Primitives
   * Accepts both plain real numbers and { re, im } objects on input.
   * ========================================================================= */

  function complex(re, im) {
    return { re: re || 0, im: im || 0 };
  }

  function toComplex(z) {
    if (typeof z === "number") {
      return { re: z, im: 0 };
    }
    if (z && typeof z === "object") {
      return {
        re: typeof z.re === "number" ? z.re : 0,
        im: typeof z.im === "number" ? z.im : 0
      };
    }
    throw new TypeError("Expected number or complex object { re, im }, got " + typeof z);
  }

  function cAdd(a, b) {
    var ca = toComplex(a);
    var cb = toComplex(b);
    return { re: ca.re + cb.re, im: ca.im + cb.im };
  }

  function cSub(a, b) {
    var ca = toComplex(a);
    var cb = toComplex(b);
    return { re: ca.re - cb.re, im: ca.im - cb.im };
  }

  function cMul(a, b) {
    var ca = toComplex(a);
    var cb = toComplex(b);
    return {
      re: ca.re * cb.re - ca.im * cb.im,
      im: ca.re * cb.im + ca.im * cb.re
    };
  }

  function cDiv(a, b) {
    var ca = toComplex(a);
    var cb = toComplex(b);
    var denom = cb.re * cb.re + cb.im * cb.im;
    if (denom === 0) {
      throw new RangeError("Complex division by zero");
    }
    return {
      re: (ca.re * cb.re + ca.im * cb.im) / denom,
      im: (ca.im * cb.re - ca.re * cb.im) / denom
    };
  }

  function cConj(a) {
    var ca = toComplex(a);
    return { re: ca.re, im: -ca.im };
  }

  function cAbs2(a) {
    var ca = toComplex(a);
    return ca.re * ca.re + ca.im * ca.im;
  }

  function cAbs(a) {
    var ca = toComplex(a);
    return Math.hypot(ca.re, ca.im);
  }

  /* =========================================================================
   * M12: General Complex Matrix & State-Vector Algebra
   * ========================================================================= */

  function assertMatrix(A, name) {
    if (!Array.isArray(A) || A.length === 0 || !Array.isArray(A[0]) || A[0].length === 0) {
      throw new TypeError(name + " must be a non-empty 2D matrix");
    }
    var cols = A[0].length;
    for (var i = 1; i < A.length; i++) {
      if (!Array.isArray(A[i]) || A[i].length !== cols) {
        throw new RangeError(name + " must have consistent row lengths");
      }
    }
  }

  function assertSquareMatrix(A, name) {
    assertMatrix(A, name);
    if (A.length !== A[0].length) {
      throw new RangeError(name + " must be a square matrix, got " + A.length + "x" + A[0].length);
    }
  }

  function normalizeMatrix(A) {
    assertMatrix(A, "matrix");
    var rows = A.length;
    var cols = A[0].length;
    var out = new Array(rows);
    for (var i = 0; i < rows; i++) {
      var row = new Array(cols);
      for (var j = 0; j < cols; j++) {
        row[j] = toComplex(A[i][j]);
      }
      out[i] = row;
    }
    return out;
  }

  function normalizeVector(psi) {
    if (!Array.isArray(psi) || psi.length === 0) {
      throw new TypeError("psi must be a non-empty vector");
    }
    var out = new Array(psi.length);
    for (var i = 0; i < psi.length; i++) {
      out[i] = toComplex(psi[i]);
    }
    return out;
  }

  function matAdd(A, B) {
    var mA = normalizeMatrix(A);
    var mB = normalizeMatrix(B);
    var rows = mA.length;
    var cols = mA[0].length;
    if (mB.length !== rows || mB[0].length !== cols) {
      throw new RangeError("Matrix dimensions must match for addition");
    }
    var out = new Array(rows);
    for (var i = 0; i < rows; i++) {
      var row = new Array(cols);
      for (var j = 0; j < cols; j++) {
        row[j] = { re: mA[i][j].re + mB[i][j].re, im: mA[i][j].im + mB[i][j].im };
      }
      out[i] = row;
    }
    return out;
  }

  function matSub(A, B) {
    var mA = normalizeMatrix(A);
    var mB = normalizeMatrix(B);
    var rows = mA.length;
    var cols = mA[0].length;
    if (mB.length !== rows || mB[0].length !== cols) {
      throw new RangeError("Matrix dimensions must match for subtraction");
    }
    var out = new Array(rows);
    for (var i = 0; i < rows; i++) {
      var row = new Array(cols);
      for (var j = 0; j < cols; j++) {
        row[j] = { re: mA[i][j].re - mB[i][j].re, im: mA[i][j].im - mB[i][j].im };
      }
      out[i] = row;
    }
    return out;
  }

  function matScale(scalar, A) {
    var s = toComplex(scalar);
    var mA = normalizeMatrix(A);
    var rows = mA.length;
    var cols = mA[0].length;
    var out = new Array(rows);
    for (var i = 0; i < rows; i++) {
      var row = new Array(cols);
      for (var j = 0; j < cols; j++) {
        var a = mA[i][j];
        row[j] = {
          re: s.re * a.re - s.im * a.im,
          im: s.re * a.im + s.im * a.re
        };
      }
      out[i] = row;
    }
    return out;
  }

  function matMul(A, B) {
    var mA = normalizeMatrix(A);
    var mB = normalizeMatrix(B);
    var rows = mA.length;
    var inner = mA[0].length;
    if (mB.length !== inner) {
      throw new RangeError("Inner matrix dimensions must match for matMul: " + inner + " vs " + mB.length);
    }
    var cols = mB[0].length;
    var out = new Array(rows);
    for (var i = 0; i < rows; i++) {
      var row = new Array(cols);
      for (var j = 0; j < cols; j++) {
        var sRe = 0;
        var sIm = 0;
        for (var k = 0; k < inner; k++) {
          var a = mA[i][k];
          var b = mB[k][j];
          sRe += a.re * b.re - a.im * b.im;
          sIm += a.re * b.im + a.im * b.re;
        }
        row[j] = { re: sRe, im: sIm };
      }
      out[i] = row;
    }
    return out;
  }

  function matDag(A) {
    var mA = normalizeMatrix(A);
    var rows = mA.length;
    var cols = mA[0].length;
    var out = new Array(cols);
    for (var j = 0; j < cols; j++) {
      var row = new Array(rows);
      for (var i = 0; i < rows; i++) {
        row[i] = { re: mA[i][j].re, im: -mA[i][j].im };
      }
      out[j] = row;
    }
    return out;
  }

  function matCommutator(A, B) {
    assertSquareMatrix(A, "A");
    assertSquareMatrix(B, "B");
    if (A.length !== B.length) {
      throw new RangeError("Matrices must have same size for commutator");
    }
    return matSub(matMul(A, B), matMul(B, A));
  }

  function matAntiCommutator(A, B) {
    assertSquareMatrix(A, "A");
    assertSquareMatrix(B, "B");
    if (A.length !== B.length) {
      throw new RangeError("Matrices must have same size for anticommutator");
    }
    return matAdd(matMul(A, B), matMul(B, A));
  }

  function isHermitian(A, tol) {
    if (tol === undefined) tol = 1e-10;
    if (!Array.isArray(A) || A.length === 0 || !Array.isArray(A[0])) return false;
    var n = A.length;
    for (var r = 0; r < n; r++) {
      if (!Array.isArray(A[r]) || A[r].length !== n) return false;
    }
    for (var i = 0; i < n; i++) {
      var diag = toComplex(A[i][i]);
      if (!isFinite(diag.re) || !isFinite(diag.im) || Math.abs(diag.im) > tol) {
        return false;
      }
      for (var j = i + 1; j < n; j++) {
        var aij = toComplex(A[i][j]);
        var aji = toComplex(A[j][i]);
        if (!isFinite(aij.re) || !isFinite(aij.im) || !isFinite(aji.re) || !isFinite(aji.im)) {
          return false;
        }
        var dRe = aij.re - aji.re;
        var dIm = aij.im + aji.im; // aij - conj(aji)
        if (Math.hypot(dRe, dIm) > tol) return false;
      }
    }
    return true;
  }

  function matTrace(A) {
    assertSquareMatrix(A, "A");
    var mA = normalizeMatrix(A);
    var sRe = 0;
    var sIm = 0;
    for (var i = 0; i < mA.length; i++) {
      sRe += mA[i][i].re;
      sIm += mA[i][i].im;
    }
    return { re: sRe, im: sIm };
  }

  function matVecMul(A, psi) {
    var mA = normalizeMatrix(A);
    var v = normalizeVector(psi);
    var rows = mA.length;
    var cols = mA[0].length;
    if (v.length !== cols) {
      throw new RangeError("Matrix columns (" + cols + ") must match vector length (" + v.length + ")");
    }
    var out = new Array(rows);
    for (var i = 0; i < rows; i++) {
      var sRe = 0;
      var sIm = 0;
      for (var j = 0; j < cols; j++) {
        var a = mA[i][j];
        var x = v[j];
        sRe += a.re * x.re - a.im * x.im;
        sIm += a.re * x.im + a.im * x.re;
      }
      out[i] = { re: sRe, im: sIm };
    }
    return out;
  }

  /**
   * Dirac inner product <phi | psi> = sum_i conj(phi_i) * psi_i.
   */
  function vecInner(phi, psi) {
    var vPhi = normalizeVector(phi);
    var vPsi = normalizeVector(psi);
    if (vPhi.length !== vPsi.length) {
      throw new RangeError("Vectors must have equal length for vecInner");
    }
    var sRe = 0;
    var sIm = 0;
    for (var i = 0; i < vPhi.length; i++) {
      var a = vPhi[i];
      var b = vPsi[i];
      // conj(a) * b = (a.re - i a.im)(b.re + i b.im)
      sRe += a.re * b.re + a.im * b.im;
      sIm += a.re * b.im - a.im * b.re;
    }
    return { re: sRe, im: sIm };
  }

  function vecNorm(psi) {
    var v = normalizeVector(psi);
    var s = 0;
    for (var i = 0; i < v.length; i++) {
      s += v[i].re * v[i].re + v[i].im * v[i].im;
    }
    return Math.sqrt(s);
  }

  function vecNormalize(psi) {
    var v = normalizeVector(psi);
    var nrm = vecNorm(v);
    if (nrm === 0) {
      throw new RangeError("Cannot normalize zero vector");
    }
    var out = new Array(v.length);
    for (var i = 0; i < v.length; i++) {
      out[i] = { re: v[i].re / nrm, im: v[i].im / nrm };
    }
    return out;
  }

  /**
   * Quantum expectation value <A>_psi = <psi | A | psi> / <psi | psi>.
   */
  function matExpectation(A, psi) {
    assertSquareMatrix(A, "A");
    var v = normalizeVector(psi);
    var normSq = 0;
    for (var i = 0; i < v.length; i++) {
      normSq += v[i].re * v[i].re + v[i].im * v[i].im;
    }
    if (normSq === 0) {
      throw new RangeError("State vector psi must be non-zero");
    }
    var aPsi = matVecMul(A, v);
    var ip = vecInner(v, aPsi);
    return { re: ip.re / normSq, im: ip.im / normSq };
  }

  /**
   * High-precision complex Hermitian Jacobi eigenvalue solver (supports 2x2, 3x3, and
   * general NxN real-symmetric or complex-Hermitian matrices).
   *
   * Returns { eigenvalues, eigenvectors, iterations, converged, maxResidual }:
   *   - eigenvalues: ascending real array [lambda_0, ..., lambda_{N-1}]
   *   - eigenvectors: orthonormal column vectors [v_0, ..., v_{N-1}] (each an array of {re, im})
   *     satisfying H * v_k = lambda_k * v_k, <v_j | v_k> = delta_{jk}, sum_k |v_k><v_k| = I.
   */
  function jacobiHermitianEigen(H, options) {
    var opts = options || {};
    var tol = typeof opts.tol === "number" ? opts.tol : 1e-14;
    var hermTol = typeof opts.hermitianTol === "number" ? opts.hermitianTol : 1e-8;
    assertSquareMatrix(H, "H");
    if (!isHermitian(H, hermTol)) {
      throw new RangeError("jacobiHermitianEigen requires a Hermitian matrix");
    }

    var mH = normalizeMatrix(H);
    var n = mH.length;

    if (n === 1) {
      return {
        eigenvalues: [mH[0][0].re],
        eigenvectors: [[{ re: 1, im: 0 }]],
        iterations: 0,
        converged: true,
        maxResidual: 0
      };
    }

    // Symmetrize working copy A = (H + H^\dagger)/2 and initialize V = I
    var A = new Array(n);
    var V = new Array(n);
    var frobSq = 0;
    for (var i = 0; i < n; i++) {
      A[i] = new Array(n);
      V[i] = new Array(n);
      for (var j = 0; j < n; j++) {
        if (i === j) {
          A[i][j] = { re: mH[i][i].re, im: 0 };
        } else {
          A[i][j] = {
            re: 0.5 * (mH[i][j].re + mH[j][i].re),
            im: 0.5 * (mH[i][j].im - mH[j][i].im)
          };
        }
        frobSq += A[i][j].re * A[i][j].re + A[i][j].im * A[i][j].im;
        V[i][j] = { re: i === j ? 1 : 0, im: 0 };
      }
    }

    var scale = Math.max(1, Math.sqrt(frobSq));
    var stopThreshold = tol * scale;
    var maxIter = typeof opts.maxIter === "number" ? opts.maxIter : Math.max(200, 100 * n * n);
    var converged = false;
    var iter = 0;

    for (iter = 0; iter < maxIter; iter++) {
      // Find largest off-diagonal magnitude |A[p][q]| (p < q)
      var p = 0;
      var q = 1;
      var maxOff = 0;
      for (var rIdx = 0; rIdx < n; rIdx++) {
        for (var cIdx = rIdx + 1; cIdx < n; cIdx++) {
          var mag = Math.hypot(A[rIdx][cIdx].re, A[rIdx][cIdx].im);
          if (mag > maxOff) {
            maxOff = mag;
            p = rIdx;
            q = cIdx;
          }
        }
      }

      if (maxOff <= stopThreshold) {
        converged = true;
        break;
      }

      var app = A[p][p].re;
      var aqq = A[q][q].re;
      var uRe = A[p][q].re / maxOff; // e^{+i phi}
      var uIm = A[p][q].im / maxOff;

      // Solve t^2 - 2*tau*t - 1 = 0 with |t| <= 1, tau = (aqq - app) / (2 * maxOff)
      var tau = (aqq - app) / (2 * maxOff);
      var t;
      if (tau >= 0) {
        t = -1 / (tau + Math.sqrt(1 + tau * tau));
      } else {
        t = 1 / (-tau + Math.sqrt(1 + tau * tau));
      }
      var c = 1 / Math.sqrt(1 + t * t);
      var s = t * c;

      // Update diagonal and pivot entries
      A[p][p] = { re: app + maxOff * t, im: 0 };
      A[q][q] = { re: aqq - maxOff * t, im: 0 };
      A[p][q] = { re: 0, im: 0 };
      A[q][p] = { re: 0, im: 0 };

      // Update remaining entries of A = U^\dagger A U
      // Column transform:
      //   col_p' =  c * col_p + s * conj(u) * col_q
      //   col_q' = -s * u * col_p + c * col_q
      for (var k = 0; k < n; k++) {
        if (k === p || k === q) continue;
        var hkp = A[k][p];
        var hkq = A[k][q];

        // s * conj(u) * hkq = s * (uRe - i uIm)(hkq.re + i hkq.im)
        var suConjRe = s * (uRe * hkq.re + uIm * hkq.im);
        var suConjIm = s * (uRe * hkq.im - uIm * hkq.re);
        var newKpRe = c * hkp.re + suConjRe;
        var newKpIm = c * hkp.im + suConjIm;

        // -s * u * hkp = -s * (uRe + i uIm)(hkp.re + i hkp.im)
        var suRe = s * (uRe * hkp.re - uIm * hkp.im);
        var suIm = s * (uRe * hkp.im + uIm * hkp.re);
        var newKqRe = -suRe + c * hkq.re;
        var newKqIm = -suIm + c * hkq.im;

        A[k][p] = { re: newKpRe, im: newKpIm };
        A[p][k] = { re: newKpRe, im: -newKpIm };
        A[k][q] = { re: newKqRe, im: newKqIm };
        A[q][k] = { re: newKqRe, im: -newKqIm };
      }

      // Accumulate eigenvectors V = V * U
      for (var row = 0; row < n; row++) {
        var vkp = V[row][p];
        var vkq = V[row][q];

        var vSuConjRe = s * (uRe * vkq.re + uIm * vkq.im);
        var vSuConjIm = s * (uRe * vkq.im - uIm * vkq.re);
        var newVkpRe = c * vkp.re + vSuConjRe;
        var newVkpIm = c * vkp.im + vSuConjIm;

        var vSuRe = s * (uRe * vkp.re - uIm * vkp.im);
        var vSuIm = s * (uRe * vkp.im + uIm * vkp.re);
        var newVkqRe = -vSuRe + c * vkq.re;
        var newVkqIm = -vSuIm + c * vkq.im;

        V[row][p] = { re: newVkpRe, im: newVkpIm };
        V[row][q] = { re: newVkqRe, im: newVkqIm };
      }
    }

    // Collect, sort ascending by eigenvalue, normalize & fix canonical phase
    var pairs = new Array(n);
    for (var col = 0; col < n; col++) {
      var vec = new Array(n);
      for (var ri = 0; ri < n; ri++) {
        vec[ri] = V[ri][col];
      }
      vec = vecNormalize(vec);
      // Fix global phase so first significant component is real positive
      var phaseMag = 0;
      var phRe = 1;
      var phIm = 0;
      for (var vi = 0; vi < n; vi++) {
        var mComp = Math.hypot(vec[vi].re, vec[vi].im);
        if (mComp > 1e-10) {
          phaseMag = mComp;
          phRe = vec[vi].re / mComp;
          phIm = -vec[vi].im / mComp; // multiply by exp(-i arg)
          break;
        }
      }
      if (phaseMag > 0) {
        for (var vj = 0; vj < n; vj++) {
          var vr = vec[vj].re;
          var vim = vec[vj].im;
          vec[vj] = {
            re: vr * phRe - vim * phIm,
            im: vr * phIm + vim * phRe
          };
        }
      }
      pairs[col] = { value: A[col][col].re, vector: vec };
    }

    pairs.sort(function (x, y) { return x.value - y.value; });

    var eigenvalues = new Array(n);
    var eigenvectors = new Array(n);
    var maxResidual = 0;
    for (var idx = 0; idx < n; idx++) {
      eigenvalues[idx] = pairs[idx].value;
      eigenvectors[idx] = pairs[idx].vector;
      var hv = matVecMul(mH, eigenvectors[idx]);
      var resSq = 0;
      for (var ci = 0; ci < n; ci++) {
        var dr = hv[ci].re - eigenvalues[idx] * eigenvectors[idx][ci].re;
        var di = hv[ci].im - eigenvalues[idx] * eigenvectors[idx][ci].im;
        resSq += dr * dr + di * di;
      }
      var res = Math.sqrt(resSq);
      if (res > maxResidual) maxResidual = res;
    }

    return {
      eigenvalues: eigenvalues,
      eigenvectors: eigenvectors,
      iterations: iter,
      converged: converged,
      maxResidual: maxResidual
    };
  }

  /**
   * Construct exact angular momentum operator matrices { Jx, Jy, Jz, Jplus, Jminus, J2 }
   * in the |l, m> eigenbasis (m = l, l-1, ..., -l) for any integer or half-integer l >= 0
   * (including l = 1/2 and l = 1).
   * Satisfies [Jx, Jy] = i*hbar*Jz (cyclic) and [J^2, Jz] = 0.
   */
  function angularMomentumMatrices(l, hbar) {
    if (hbar === undefined) hbar = 1;
    if (typeof l !== "number" || !isFinite(l) || l < 0 || Math.abs(2 * l - Math.round(2 * l)) > 1e-12) {
      throw new RangeError("Angular momentum quantum number l must be a non-negative integer or half-integer, got " + l);
    }
    if (typeof hbar !== "number" || !isFinite(hbar) || hbar <= 0) {
      throw new RangeError("hbar must be positive, got " + hbar);
    }

    var dim = Math.round(2 * l) + 1;
    function zeroMat() {
      var M = new Array(dim);
      for (var i = 0; i < dim; i++) {
        M[i] = new Array(dim);
        for (var j = 0; j < dim; j++) {
          M[i][j] = { re: 0, im: 0 };
        }
      }
      return M;
    }

    var Jx = zeroMat();
    var Jy = zeroMat();
    var Jz = zeroMat();
    var Jplus = zeroMat();
    var Jminus = zeroMat();
    var J2 = zeroMat();
    var j2Val = hbar * hbar * l * (l + 1);

    for (var idx = 0; idx < dim; idx++) {
      var mVal = l - idx;
      Jz[idx][idx] = { re: hbar * mVal, im: 0 };
      J2[idx][idx] = { re: j2Val, im: 0 };
    }

    // Jplus maps column c (m = l - c) -> row c - 1 (m + 1)
    for (var c = 1; c < dim; c++) {
      var mCol = l - c;
      var coeff = hbar * Math.sqrt(l * (l + 1) - mCol * (mCol + 1));
      Jplus[c - 1][c] = { re: coeff, im: 0 };
      Jminus[c][c - 1] = { re: coeff, im: 0 };

      // Jx = (J+ + J-) / 2
      Jx[c - 1][c] = { re: 0.5 * coeff, im: 0 };
      Jx[c][c - 1] = { re: 0.5 * coeff, im: 0 };

      // Jy = (J+ - J-) / (2i) = -i/2 * (J+ - J-)
      Jy[c - 1][c] = { re: 0, im: -0.5 * coeff };
      Jy[c][c - 1] = { re: 0, im: 0.5 * coeff };
    }

    return {
      l: l,
      dim: dim,
      hbar: hbar,
      Jx: Jx,
      Jy: Jy,
      Jz: Jz,
      Jplus: Jplus,
      Jminus: Jminus,
      J2: J2
    };
  }

  /**
   * Demonstrates operator ordering non-commutativity on a state |psi>:
   * computes A(B|psi>), B(A|psi>), difference vector [A, B]|psi>, norms, and normalized overlap.
   */
  function commutatorOrderDemo(A, B, psi) {
    assertSquareMatrix(A, "A");
    assertSquareMatrix(B, "B");
    var v = normalizeVector(psi);
    var bPsi = matVecMul(B, v);
    var aPsi = matVecMul(A, v);
    var abPsi = matVecMul(A, bPsi);
    var baPsi = matVecMul(B, aPsi);

    var diffPsi = new Array(v.length);
    for (var i = 0; i < v.length; i++) {
      diffPsi[i] = {
        re: abPsi[i].re - baPsi[i].re,
        im: abPsi[i].im - baPsi[i].im
      };
    }

    var abNorm = vecNorm(abPsi);
    var baNorm = vecNorm(baPsi);
    var diffNorm = vecNorm(diffPsi);
    var innerAB_BA = vecInner(abPsi, baPsi);
    var overlap = (abNorm > 0 && baNorm > 0) ? cAbs(innerAB_BA) / (abNorm * baNorm) : 0;
    var commutesOnState = diffNorm <= 1e-10 * Math.max(1, abNorm, baNorm);

    return {
      abPsi: abPsi,
      baPsi: baPsi,
      diffPsi: diffPsi,
      abNorm: abNorm,
      baNorm: baNorm,
      diffNorm: diffNorm,
      innerAB_BA: innerAB_BA,
      overlap: overlap,
      commutesOnState: commutesOnState
    };
  }

  /* =========================================================================
   * M13: Generalized Uncertainty Relations & Squeezed Coherent States
   * ========================================================================= */

  /**
   * Squeezed coherent Gaussian state |x0, p0; r, phi> = D(alpha) S(r e^{i phi}) |0>.
   * Uses cancellation-free half-angle variance formulas:
   *   Vxx = (hbar / (2*m*omega)) * (exp(-2r)*cos^2(phi/2) + exp(2r)*sin^2(phi/2))
   *   Vpp = (m*hbar*omega / 2)   * (exp(2r)*cos^2(phi/2)  + exp(-2r)*sin^2(phi/2))
   *   Cov(x, p) = -(hbar / 2) * sinh(2r) * sin(phi)
   * Guarantees:
   *   - Robertson inequality: deltaX * deltaP >= hbar / 2
   *   - Schrodinger inequality identically saturated:
   *     (deltaX * deltaP)^2 === (hbar/2)^2 + Cov(x, p)^2
   *   - Exact positive Gaussian Wigner phase-space distribution W(x, p).
   */
  function squeezedGaussianState(xArr, r, phi, x0, p0, m, omega, hbar) {
    if (x0 === undefined) x0 = 0;
    if (p0 === undefined) p0 = 0;
    if (m === undefined) m = 1;
    if (omega === undefined) omega = 1;
    if (hbar === undefined) hbar = 1;
    if (typeof r !== "number" || !isFinite(r)) {
      throw new RangeError("Squeezing parameter r must be finite, got " + r);
    }
    if (typeof phi !== "number" || !isFinite(phi)) {
      throw new RangeError("Squeezing angle phi must be finite, got " + phi);
    }
    if (m <= 0 || omega <= 0 || hbar <= 0) {
      throw new RangeError("m, omega, hbar must be positive");
    }

    var sigX0Sq = hbar / (2 * m * omega);
    var sigP0Sq = (m * hbar * omega) / 2;

    var halfPhi = 0.5 * phi;
    var cosH = Math.cos(halfPhi);
    var sinH = Math.sin(halfPhi);
    var cosH2 = cosH * cosH;
    var sinH2 = sinH * sinH;
    var expPos = Math.exp(2 * r);
    var expNeg = Math.exp(-2 * r);

    var Vxx = sigX0Sq * (expNeg * cosH2 + expPos * sinH2);
    var Vpp = sigP0Sq * (expPos * cosH2 + expNeg * sinH2);
    var covXP = -0.5 * hbar * Math.sinh(2 * r) * Math.sin(phi);

    var deltaX = Math.sqrt(Vxx);
    var deltaP = Math.sqrt(Vpp);
    var product = deltaX * deltaP;
    var robertsonBound = 0.5 * hbar;
    var schrodingerBound = Math.hypot(robertsonBound, covXP);

    // Chirp parameter beta = Cov(x, p) / Vxx
    var beta = covXP / Vxx;
    var norm = Math.pow(1 / (2 * PI * Vxx), 0.25);
    var invFourVxx = 1 / (4 * Vxx);
    var halfBetaOverHbar = beta / (2 * hbar);

    var len = xArr.length;
    var re = new Array(len);
    var im = new Array(len);
    var prob = new Array(len);

    for (var i = 0; i < len; i++) {
      var dx = xArr[i] - x0;
      var env = norm * Math.exp(-dx * dx * invFourVxx);
      var phase = halfBetaOverHbar * dx * dx + (p0 * dx) / hbar;
      re[i] = env * Math.cos(phase);
      im[i] = env * Math.sin(phase);
      prob[i] = env * env;
    }

    var wignerNorm = 1 / (PI * hbar);
    var twoOverHbar2 = 2 / (hbar * hbar);

    function wignerAt(x, p) {
      var dx = x - x0;
      var dp = p - p0;
      var quad = Vpp * dx * dx - 2 * covXP * dx * dp + Vxx * dp * dp;
      return wignerNorm * Math.exp(-twoOverHbar2 * quad);
    }

    function wignerGrid(nx, np, xMax, pMax) {
      if (nx < 1 || np < 1 || Math.floor(nx) !== nx || Math.floor(np) !== np) {
        throw new RangeError("nx and np must be positive integers");
      }
      if (xMax <= 0 || pMax <= 0) {
        throw new RangeError("xMax and pMax must be positive");
      }
      var xAxis = new Array(nx);
      var pAxis = new Array(np);
      var dxStep = nx > 1 ? (2 * xMax) / (nx - 1) : 0;
      var dpStep = np > 1 ? (2 * pMax) / (np - 1) : 0;

      for (var ix = 0; ix < nx; ix++) {
        xAxis[ix] = nx > 1 ? -xMax + ix * dxStep : 0;
      }
      for (var ip = 0; ip < np; ip++) {
        pAxis[ip] = np > 1 ? -pMax + ip * dpStep : 0;
      }

      var values = new Array(np);
      var maxVal = 0;
      var integral = 0;

      for (var jp = 0; jp < np; jp++) {
        var row = new Array(nx);
        var wp = (jp === 0 || jp === np - 1) ? 0.5 : 1;
        var pVal = pAxis[jp];
        for (var jx = 0; jx < nx; jx++) {
          var val = wignerAt(xAxis[jx], pVal);
          row[jx] = val;
          if (val > maxVal) maxVal = val;
          var wx = (jx === 0 || jx === nx - 1) ? 0.5 : 1;
          integral += wx * wp * val;
        }
        values[jp] = row;
      }
      integral *= dxStep * dpStep;

      return {
        xAxis: xAxis,
        pAxis: pAxis,
        values: values,
        dx: dxStep,
        dp: dpStep,
        maxVal: maxVal,
        integral: integral
      };
    }

    return {
      re: re,
      im: im,
      prob: prob,
      deltaX: deltaX,
      deltaP: deltaP,
      covXP: covXP,
      product: product,
      robertsonBound: robertsonBound,
      schrodingerBound: schrodingerBound,
      robertsonSatisfied: product >= robertsonBound - 1e-12 * Math.max(1, robertsonBound),
      schrodingerSaturated: Math.abs(product - schrodingerBound) <= 1e-12 * Math.max(1, schrodingerBound),
      wignerAt: wignerAt,
      wignerGrid: wignerGrid
    };
  }

  /**
   * General Robertson-Schrodinger uncertainty relation for arbitrary finite-dimensional
   * Hermitian operators A, B and non-zero state vector psi:
   *   Delta A * Delta B >= (1/2) * |<[A, B]>|
   */
  function robertsonUncertainty(A, B, psi) {
    assertSquareMatrix(A, "A");
    assertSquareMatrix(B, "B");
    if (A.length !== B.length) {
      throw new RangeError("Operators A and B must have the same dimension");
    }
    if (!isHermitian(A, 1e-8) || !isHermitian(B, 1e-8)) {
      throw new RangeError("Operators A and B must be Hermitian");
    }
    var psiNorm = vecNormalize(psi);
    var n = psiNorm.length;
    if (n !== A.length) {
      throw new RangeError("State dimension must match operator dimension");
    }

    var expA = matExpectation(A, psiNorm).re;
    var expB = matExpectation(B, psiNorm).re;

    // |a> = (A - <A>I)|psi>, |b> = (B - <B>I)|psi>
    var aPsi = matVecMul(A, psiNorm);
    var bPsi = matVecMul(B, psiNorm);
    var shiftA = new Array(n);
    var shiftB = new Array(n);
    for (var i = 0; i < n; i++) {
      shiftA[i] = {
        re: aPsi[i].re - expA * psiNorm[i].re,
        im: aPsi[i].im - expA * psiNorm[i].im
      };
      shiftB[i] = {
        re: bPsi[i].re - expB * psiNorm[i].re,
        im: bPsi[i].im - expB * psiNorm[i].im
      };
    }

    var deltaA = vecNorm(shiftA);
    var deltaB = vecNorm(shiftB);
    var product = deltaA * deltaB;

    var comm = matCommutator(A, B);
    var commExp = matExpectation(comm, psiNorm);
    var lowerBound = 0.5 * cAbs(commExp);

    var abInner = vecInner(shiftA, shiftB);
    var covAB = abInner.re;
    var schrodingerBound = Math.hypot(lowerBound, covAB);
    var satisfied = product >= lowerBound - 1e-12 * Math.max(1, lowerBound, product);

    return {
      expA: expA,
      expB: expB,
      deltaA: deltaA,
      deltaB: deltaB,
      product: product,
      lowerBound: lowerBound,
      covAB: covAB,
      schrodingerBound: schrodingerBound,
      satisfied: satisfied
    };
  }

  /* =========================================================================
   * M14: Ehrenfest Theorem & Conservation Laws
   *   1D Unitary Crank-Nicolson (O(N) pre-factored Thomas) vs RK4 Classical
   *   Potential: V(x) = 0.5 * m * omega^2 * x^2 + lambda * x^4
   * ========================================================================= */

  function evolveEhrenfest1D(opts) {
    var cfg = opts || {};
    var m = cfg.m !== undefined ? cfg.m : 1;
    var hbar = cfg.hbar !== undefined ? cfg.hbar : 1;
    var omega = cfg.omega !== undefined ? cfg.omega : 1;
    var lambda = cfg.lambda !== undefined ? cfg.lambda : 0;
    var x0 = cfg.x0 !== undefined ? cfg.x0 : 1.5;
    var p0 = cfg.p0 !== undefined ? cfg.p0 : 0;
    var sigma = cfg.sigma !== undefined ? cfg.sigma : Math.sqrt(hbar / (2 * m * omega));
    var xMax = cfg.xMax !== undefined ? cfg.xMax : 8;
    var xMin = cfg.xMin !== undefined ? cfg.xMin : -xMax;
    var N = cfg.N !== undefined ? cfg.N : 513;
    var dt = cfg.dt !== undefined ? cfg.dt : 0.01;
    var steps = cfg.steps !== undefined
      ? cfg.steps
      : (cfg.tMax !== undefined ? Math.max(1, Math.round(cfg.tMax / dt)) : 300);
    var recordEvery = cfg.recordEvery !== undefined ? Math.max(1, Math.floor(cfg.recordEvery)) : 1;
    var storeSnapshots = Boolean(cfg.storeSnapshots);
    var snapshotEvery = cfg.snapshotEvery !== undefined ? Math.max(1, Math.floor(cfg.snapshotEvery)) : 10;

    if (m <= 0 || hbar <= 0 || omega <= 0 || sigma <= 0 || dt <= 0 || N < 11 || xMax <= xMin) {
      throw new RangeError("Invalid simulation parameters in evolveEhrenfest1D");
    }

    var potentialFn = typeof cfg.potential === "function"
      ? cfg.potential
      : function (x) {
          var x2 = x * x;
          return 0.5 * m * omega * omega * x2 + lambda * x2 * x2;
        };

    var forceFn = typeof cfg.force === "function"
      ? cfg.force
      : function (x) {
          return -m * omega * omega * x - 4 * lambda * x * x * x;
        };

    var dx = (xMax - xMin) / (N - 1);
    var xGrid = new Array(N);
    var V = new Float64Array(N);
    var F = new Float64Array(N);
    for (var i = 0; i < N; i++) {
      var xi = xMin + i * dx;
      xGrid[i] = xi;
      V[i] = potentialFn(xi);
      F[i] = forceFn(xi);
    }

    // Initialize Gaussian wavepacket and normalize strictly on the discrete grid
    var psiRe = new Float64Array(N);
    var psiIm = new Float64Array(N);
    var normSq = 0;
    var invFourSig2 = 1 / (4 * sigma * sigma);
    for (var j = 0; j < N; j++) {
      var d = xGrid[j] - x0;
      var env = Math.exp(-d * d * invFourSig2);
      var ph = (p0 * d) / hbar;
      var rVal = env * Math.cos(ph);
      var iVal = env * Math.sin(ph);
      psiRe[j] = rVal;
      psiIm[j] = iVal;
      normSq += (rVal * rVal + iVal * iVal) * dx;
    }
    var invNorm = 1 / Math.sqrt(normSq);
    for (var jn = 0; jn < N; jn++) {
      psiRe[jn] *= invNorm;
      psiIm[jn] *= invNorm;
    }

    // Pre-factor Crank-Nicolson tridiagonal matrix A = I + (i*dt / (2*hbar)) * H
    //   H_{jj}     = hbar^2 / (m * dx^2) + V_j
    //   H_{j,j+-1} = -hbar^2 / (2 * m * dx^2)
    var alpha = dt / (2 * hbar);
    var kinDiag = (hbar * hbar) / (m * dx * dx);
    var cOff = -(hbar * dt) / (4 * m * dx * dx); // A_{j,j+-1} = i * cOff

    var diagIm = new Float64Array(N); // alpha * H_{jj}
    var invWRe = new Float64Array(N);
    var invWIm = new Float64Array(N);
    var uRe = new Float64Array(N);
    var uIm = new Float64Array(N);

    for (var k = 0; k < N; k++) {
      diagIm[k] = alpha * (kinDiag + V[k]);
    }

    // j = 0: w0 = 1 + i * diagIm[0]
    var wRe = 1;
    var wIm = diagIm[0];
    var wMag2 = wRe * wRe + wIm * wIm;
    invWRe[0] = wRe / wMag2;
    invWIm[0] = -wIm / wMag2;
    // u0 = (i * cOff) * invW0 = (-cOff * invWIm0) + i * (cOff * invWRe0)
    uRe[0] = -cOff * invWIm[0];
    uIm[0] = cOff * invWRe[0];

    for (var jf = 1; jf < N; jf++) {
      // w_j = (1 + i*diagIm[j]) - (i*cOff) * u_{j-1}
      //     = (1 + cOff * uIm[j-1]) + i * (diagIm[j] - cOff * uRe[j-1])
      wRe = 1 + cOff * uIm[jf - 1];
      wIm = diagIm[jf] - cOff * uRe[jf - 1];
      wMag2 = wRe * wRe + wIm * wIm;
      invWRe[jf] = wRe / wMag2;
      invWIm[jf] = -wIm / wMag2;
      if (jf < N - 1) {
        uRe[jf] = -cOff * invWIm[jf];
        uIm[jf] = cOff * invWRe[jf];
      }
    }

    var rhsRe = new Float64Array(N);
    var rhsIm = new Float64Array(N);
    var yRe = new Float64Array(N);
    var yIm = new Float64Array(N);

    function stepCrankNicolson() {
      // Compute RHS b = (I - i*alpha*H) * psi
      for (var idx = 0; idx < N; idx++) {
        var r = psiRe[idx];
        var imVal = psiIm[idx];
        var dIm = diagIm[idx];
        var nbRe = (idx > 0 ? psiRe[idx - 1] : 0) + (idx < N - 1 ? psiRe[idx + 1] : 0);
        var nbIm = (idx > 0 ? psiIm[idx - 1] : 0) + (idx < N - 1 ? psiIm[idx + 1] : 0);
        // (1 - i*dIm)(r + i*im) - i*cOff*(nbRe + i*nbIm)
        rhsRe[idx] = r + dIm * imVal + cOff * nbIm;
        rhsIm[idx] = imVal - dIm * r - cOff * nbRe;
      }

      // Forward sweep: y_0 = rhs_0 * invW_0
      yRe[0] = rhsRe[0] * invWRe[0] - rhsIm[0] * invWIm[0];
      yIm[0] = rhsRe[0] * invWIm[0] + rhsIm[0] * invWRe[0];

      for (var s = 1; s < N; s++) {
        // rhs_s - (i*cOff)*y_{s-1} = (rhsRe + cOff*yIm) + i*(rhsIm - cOff*yRe)
        var tRe = rhsRe[s] + cOff * yIm[s - 1];
        var tIm = rhsIm[s] - cOff * yRe[s - 1];
        yRe[s] = tRe * invWRe[s] - tIm * invWIm[s];
        yIm[s] = tRe * invWIm[s] + tIm * invWRe[s];
      }

      // Back substitution
      psiRe[N - 1] = yRe[N - 1];
      psiIm[N - 1] = yIm[N - 1];
      for (var b = N - 2; b >= 0; b--) {
        var xNextRe = psiRe[b + 1];
        var xNextIm = psiIm[b + 1];
        psiRe[b] = yRe[b] - (uRe[b] * xNextRe - uIm[b] * xNextIm);
        psiIm[b] = yIm[b] - (uRe[b] * xNextIm + uIm[b] * xNextRe);
      }
    }

    var kinFactor = (hbar * hbar) / (2 * m * dx);

    function measureObservables() {
      var nrm = 0;
      var ex = 0;
      var ex2 = 0;
      var ef = 0;
      var ePot = 0;
      var eKin = 0;
      var ep = 0;

      for (var idx = 0; idx < N; idx++) {
        var r = psiRe[idx];
        var imVal = psiIm[idx];
        var pDens = r * r + imVal * imVal;
        var w = pDens * dx;
        var x = xGrid[idx];
        nrm += w;
        ex += x * w;
        ex2 += x * x * w;
        ef += F[idx] * w;
        ePot += V[idx] * w;
      }

      // Kinetic energy via exact discrete summation by parts (matches H_disc strictly)
      eKin += (psiRe[0] * psiRe[0] + psiIm[0] * psiIm[0] +
               psiRe[N - 1] * psiRe[N - 1] + psiIm[N - 1] * psiIm[N - 1]);
      for (var idx2 = 0; idx2 < N - 1; idx2++) {
        var dr = psiRe[idx2 + 1] - psiRe[idx2];
        var di = psiIm[idx2 + 1] - psiIm[idx2];
        eKin += dr * dr + di * di;
        // <p> = hbar * sum Im(conj(psi_j) * psi_{j+1})
        ep += psiRe[idx2] * psiIm[idx2 + 1] - psiIm[idx2] * psiRe[idx2 + 1];
      }
      eKin *= kinFactor;
      ep *= hbar;

      var varX = Math.max(0, ex2 - ex * ex);
      return {
        norm: nrm,
        expX: ex,
        expP: ep,
        expH: eKin + ePot,
        expForce: ef,
        deltaX: Math.sqrt(varX)
      };
    }

    // RK4 integrator for classical particle (x_cl, p_cl)
    var xCl = x0;
    var pCl = p0;
    function stepClassicalRK4() {
      var k1x = pCl / m;
      var k1p = forceFn(xCl);

      var x2 = xCl + 0.5 * dt * k1x;
      var p2 = pCl + 0.5 * dt * k1p;
      var k2x = p2 / m;
      var k2p = forceFn(x2);

      var x3 = xCl + 0.5 * dt * k2x;
      var p3 = pCl + 0.5 * dt * k2p;
      var k3x = p3 / m;
      var k3p = forceFn(x3);

      var x4 = xCl + dt * k3x;
      var p4 = pCl + dt * k3p;
      var k4x = p4 / m;
      var k4p = forceFn(x4);

      xCl += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
      pCl += (dt / 6) * (k1p + 2 * k2p + 2 * k3p + k4p);
    }

    var times = [];
    var expX = [];
    var expP = [];
    var expH = [];
    var expForce = [];
    var deltaX = [];
    var norm = [];
    var classicalX = [];
    var classicalP = [];
    var classicalE = [];
    var classicalForce = [];
    var snapshots = [];

    function recordFrame(stepIdx) {
      var tNow = stepIdx * dt;
      var obs = measureObservables();
      times.push(tNow);
      expX.push(obs.expX);
      expP.push(obs.expP);
      expH.push(obs.expH);
      expForce.push(obs.expForce);
      deltaX.push(obs.deltaX);
      norm.push(obs.norm);
      classicalX.push(xCl);
      classicalP.push(pCl);
      classicalE.push((pCl * pCl) / (2 * m) + potentialFn(xCl));
      classicalForce.push(forceFn(xCl));

      if (storeSnapshots && stepIdx % snapshotEvery === 0) {
        var sRe = new Array(N);
        var sIm = new Array(N);
        var sProb = new Array(N);
        for (var si = 0; si < N; si++) {
          sRe[si] = psiRe[si];
          sIm[si] = psiIm[si];
          sProb[si] = psiRe[si] * psiRe[si] + psiIm[si] * psiIm[si];
        }
        snapshots.push({ t: tNow, re: sRe, im: sIm, prob: sProb });
      }
    }

    recordFrame(0);
    for (var step = 1; step <= steps; step++) {
      stepCrankNicolson();
      stepClassicalRK4();
      if (step % recordEvery === 0 || step === steps) {
        recordFrame(step);
      }
    }

    // Compute real-time numerical derivatives d<x>/dt and d<p>/dt and verify Ehrenfest theorem
    var M = times.length;
    var dxDt = new Array(M);
    var dpDt = new Array(M);
    var ehrenfestXErr = 0;
    var ehrenfestPErr = 0;

    if (M >= 3) {
      for (var ti = 0; ti < M; ti++) {
        var vx, vp;
        if (ti === 0) {
          var h0 = times[1] - times[0];
          vx = (-3 * expX[0] + 4 * expX[1] - expX[2]) / (2 * h0);
          vp = (-3 * expP[0] + 4 * expP[1] - expP[2]) / (2 * h0);
        } else if (ti === M - 1) {
          var hLast = times[M - 1] - times[M - 2];
          vx = (3 * expX[M - 1] - 4 * expX[M - 2] + expX[M - 3]) / (2 * hLast);
          vp = (3 * expP[M - 1] - 4 * expP[M - 2] + expP[M - 3]) / (2 * hLast);
        } else {
          var dtSpan = times[ti + 1] - times[ti - 1];
          vx = (expX[ti + 1] - expX[ti - 1]) / dtSpan;
          vp = (expP[ti + 1] - expP[ti - 1]) / dtSpan;
        }
        dxDt[ti] = vx;
        dpDt[ti] = vp;

        var errX = Math.abs(vx - expP[ti] / m);
        var errP = Math.abs(vp - expForce[ti]);
        if (errX > ehrenfestXErr) ehrenfestXErr = errX;
        if (errP > ehrenfestPErr) ehrenfestPErr = errP;
      }
    } else if (M === 2) {
      var dt2 = times[1] - times[0];
      dxDt[0] = dxDt[1] = (expX[1] - expX[0]) / dt2;
      dpDt[0] = dpDt[1] = (expP[1] - expP[0]) / dt2;
      ehrenfestXErr = Math.abs(dxDt[0] - 0.5 * (expP[0] + expP[1]) / m);
      ehrenfestPErr = Math.abs(dpDt[0] - 0.5 * (expForce[0] + expForce[1]));
    } else {
      dxDt[0] = expP[0] / m;
      dpDt[0] = expForce[0];
    }

    var normDrift = 0;
    var energyDrift = 0;
    var classicalDeviationMax = 0;
    for (var mi = 0; mi < M; mi++) {
      var dn = Math.abs(norm[mi] - norm[0]);
      var de = Math.abs(expH[mi] - expH[0]);
      var dc = Math.abs(expX[mi] - classicalX[mi]);
      if (dn > normDrift) normDrift = dn;
      if (de > energyDrift) energyDrift = de;
      if (dc > classicalDeviationMax) classicalDeviationMax = dc;
    }

    var finalRe = new Array(N);
    var finalIm = new Array(N);
    var finalProb = new Array(N);
    for (var fi = 0; fi < N; fi++) {
      finalRe[fi] = psiRe[fi];
      finalIm[fi] = psiIm[fi];
      finalProb[fi] = psiRe[fi] * psiRe[fi] + psiIm[fi] * psiIm[fi];
    }

    return {
      times: times,
      xGrid: xGrid,
      expX: expX,
      expP: expP,
      expH: expH,
      expForce: expForce,
      deltaX: deltaX,
      norm: norm,
      classicalX: classicalX,
      classicalP: classicalP,
      classicalE: classicalE,
      classicalForce: classicalForce,
      dxDt: dxDt,
      dpDt: dpDt,
      ehrenfestXErr: ehrenfestXErr,
      ehrenfestPErr: ehrenfestPErr,
      normDrift: normDrift,
      energyDrift: energyDrift,
      classicalDeviationMax: classicalDeviationMax,
      finalState: { re: finalRe, im: finalIm, prob: finalProb },
      snapshots: snapshots
    };
  }

  return {
    // Complex & vector helpers
    complex: complex,
    cAdd: cAdd,
    cSub: cSub,
    cMul: cMul,
    cDiv: cDiv,
    cConj: cConj,
    cAbs: cAbs,
    cAbs2: cAbs2,
    matAdd: matAdd,
    matSub: matSub,
    matScale: matScale,
    matVecMul: matVecMul,
    vecInner: vecInner,
    vecNorm: vecNorm,
    vecNormalize: vecNormalize,
    // M12
    matMul: matMul,
    matDag: matDag,
    matCommutator: matCommutator,
    matAntiCommutator: matAntiCommutator,
    isHermitian: isHermitian,
    matTrace: matTrace,
    matExpectation: matExpectation,
    jacobiHermitianEigen: jacobiHermitianEigen,
    angularMomentumMatrices: angularMomentumMatrices,
    commutatorOrderDemo: commutatorOrderDemo,
    // M13
    squeezedGaussianState: squeezedGaussianState,
    robertsonUncertainty: robertsonUncertainty,
    // M14
    evolveEhrenfest1D: evolveEhrenfest1D
  };
});
