import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const CH4 = require('../assets/ch4-operators-physics.js');
const { complex } = CH4;

function linspace(min, max, n) {
  const arr = new Array(n);
  const step = (max - min) / (n - 1);
  for (let i = 0; i < n; i++) arr[i] = min + i * step;
  return arr;
}

function assertClose(actual, expected, tol, msg) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg || 'assertClose'}: expected ${expected} ± ${tol}, got ${actual} (diff=${Math.abs(actual - expected)})`
  );
}

function assertMatrixClose(A, B, tol, msg) {
  assert.equal(A.length, B.length, `${msg} row count`);
  assert.equal(A[0].length, B[0].length, `${msg} col count`);
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[0].length; j++) {
      const a = typeof A[i][j] === 'number' ? { re: A[i][j], im: 0 } : A[i][j];
      const b = typeof B[i][j] === 'number' ? { re: B[i][j], im: 0 } : B[i][j];
      const err = Math.hypot(a.re - b.re, a.im - b.im);
      assert.ok(
        err <= tol,
        `${msg}[${i}][${j}]: expected (${b.re}, ${b.im}) ± ${tol}, got (${a.re}, ${a.im}) (err=${err})`
      );
    }
  }
}

/* =========================================================================
 * UMD Export Check
 * ========================================================================= */
test('ch4-operators-physics: UMD export mounts on globalThis/window.QM_CH4_PHYSICS and module.exports', () => {
  assert.equal(globalThis.QM_CH4_PHYSICS, CH4);

  // Verify pure browser <script> execution with window and without module.exports
  const src = fs.readFileSync(new URL('../assets/ch4-operators-physics.js', import.meta.url), 'utf8');
  const sandbox = {};
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(src, sandbox);
  assert.equal(typeof sandbox.window.QM_CH4_PHYSICS.jacobiHermitianEigen, 'function');
  assert.equal(typeof sandbox.window.QM_CH4_PHYSICS.evolveEhrenfest1D, 'function');
});

/* =========================================================================
 * M12: Complex Matrix Algebra, Hermitian Operators & Commutators
 * ========================================================================= */
test('M12 matrix algebra: matMul, matDag, commutator, anticommutator, trace, expectation & isHermitian', () => {
  const A = [
    [complex(2, 0), complex(1, -2)],
    [complex(1, 2), complex(-1, 0)]
  ];
  const B = [
    [complex(0, 0), complex(0, -1)],
    [complex(0, 1), complex(3, 0)]
  ];
  const nonHerm = [
    [complex(1, 0), complex(2, 1)],
    [complex(2, 1), complex(0, 0)]
  ];

  assert.equal(CH4.isHermitian(A), true);
  assert.equal(CH4.isHermitian(B), true);
  assert.equal(CH4.isHermitian(nonHerm), false);

  // (AB)^\dagger = B^\dagger A^\dagger
  assertMatrixClose(CH4.matDag(CH4.matMul(A, B)), CH4.matMul(CH4.matDag(B), CH4.matDag(A)), 1e-14, '(AB)^dag = B^dag A^dag');

  // Tr([A, B]) = 0 and Tr(AB) = Tr(BA)
  const comm = CH4.matCommutator(A, B);
  const trComm = CH4.matTrace(comm);
  assertClose(trComm.re, 0, 1e-14, 'Re Tr([A,B]) = 0');
  assertClose(trComm.im, 0, 1e-14, 'Im Tr([A,B]) = 0');

  const trAB = CH4.matTrace(CH4.matMul(A, B));
  const trBA = CH4.matTrace(CH4.matMul(B, A));
  assertClose(trAB.re, trBA.re, 1e-14, 'Re Tr(AB)=Tr(BA)');
  assertClose(trAB.im, trBA.im, 1e-14, 'Im Tr(AB)=Tr(BA)');

  // {A, B} of two Hermitian matrices is Hermitian; i*[A, B] is Hermitian
  const anti = CH4.matAntiCommutator(A, B);
  assert.equal(CH4.isHermitian(anti), true, '{A, B} is Hermitian');
  assert.equal(CH4.isHermitian(CH4.matScale(complex(0, 1), comm)), true, 'i[A, B] is Hermitian');

  // Expectation value of Hermitian operator is strictly real (even on unnormalized complex state)
  const psi = [complex(1, 2), complex(-0.5, 1.5)];
  const expA = CH4.matExpectation(A, psi);
  assertClose(expA.im, 0, 1e-14, 'Hermitian expectation value is real');
});

test('M12 jacobiHermitianEigen: 2x2 & 3x3 real-symmetric, complex-Hermitian & degenerate matrices', () => {
  // 1. 2x2 general complex Hermitian: H = a*I + bx*sx + by*sy + bz*sz
  // Exact eigenvalues: a +- sqrt(bx^2 + by^2 + bz^2)
  const a = 1.5, bx = 2.0, by = -1.5, bz = 1.0;
  const H2 = [
    [complex(a + bz, 0), complex(bx, -by)],
    [complex(bx, by), complex(a - bz, 0)]
  ];
  const r2 = Math.hypot(bx, by, bz);

  // 2. 3x3 real symmetric tridiagonal (exact eigenvalues 2 - sqrt(2), 2, 2 + sqrt(2))
  const H3Real = [
    [2, -1, 0],
    [-1, 2, -1],
    [0, -1, 2]
  ];

  // 3. 3x3 general complex Hermitian
  const H3Complex = [
    [complex(3, 0), complex(1, -2), complex(0.5, 1.5)],
    [complex(1, 2), complex(-1, 0), complex(-2, 0.5)],
    [complex(0.5, -1.5), complex(-2, -0.5), complex(2, 0)]
  ];

  // 4. 3x3 degenerate Hermitian matrix (eigenvalues: 1, 1, 4)
  // H = I + 3 * |u><u| with |u> = (1, i, 1)/sqrt(3)
  const H3Deg = [
    [complex(2, 0), complex(0, -1), complex(1, 0)],
    [complex(0, 1), complex(2, 0), complex(0, 1)],
    [complex(1, 0), complex(0, -1), complex(2, 0)]
  ];

  const cases = [
    { name: '2x2 complex Hermitian', H: H2, expectedEigs: [a - r2, a + r2] },
    { name: '3x3 real symmetric', H: H3Real, expectedEigs: [2 - Math.SQRT2, 2, 2 + Math.SQRT2] },
    { name: '3x3 complex Hermitian', H: H3Complex, expectedEigs: null },
    { name: '3x3 degenerate Hermitian', H: H3Deg, expectedEigs: [1, 1, 4] }
  ];

  for (const tc of cases) {
    const res = CH4.jacobiHermitianEigen(tc.H);
    const n = tc.H.length;
    assert.equal(res.converged, true, `${tc.name} converged`);
    assert.ok(res.maxResidual < 1e-12, `${tc.name} residual=${res.maxResidual}`);

    // Ascending real eigenvalues & trace sum check
    let sumEigs = 0;
    for (let k = 0; k < n; k++) {
      assert.equal(typeof res.eigenvalues[k], 'number');
      sumEigs += res.eigenvalues[k];
      if (k > 0) assert.ok(res.eigenvalues[k] >= res.eigenvalues[k - 1] - 1e-14);
      if (tc.expectedEigs) {
        assertClose(res.eigenvalues[k], tc.expectedEigs[k], 1e-12, `${tc.name} eig[${k}]`);
      }
    }
    assertClose(sumEigs, CH4.matTrace(tc.H).re, 1e-12, `${tc.name} sum(eigs) = Tr(H)`);

    // Orthonormality <v_j | v_k> = delta_{jk}
    for (let j = 0; j < n; j++) {
      for (let k = 0; k < n; k++) {
        const ip = CH4.vecInner(res.eigenvectors[j], res.eigenvectors[k]);
        assertClose(ip.re, j === k ? 1 : 0, 1e-12, `${tc.name} <v_${j}|v_${k}> Re`);
        assertClose(ip.im, 0, 1e-12, `${tc.name} <v_${j}|v_${k}> Im`);
      }
    }

    // Completeness sum_k |v_k><v_k| = I and spectral reconstruction sum_k lambda_k |v_k><v_k| = H
    const identityRecon = Array.from({ length: n }, () => Array.from({ length: n }, () => complex(0, 0)));
    const hRecon = Array.from({ length: n }, () => Array.from({ length: n }, () => complex(0, 0)));
    const I = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => complex(r === c ? 1 : 0, 0)));
    for (let k = 0; k < n; k++) {
      const v = res.eigenvectors[k];
      const lam = res.eigenvalues[k];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const outerRe = v[r].re * v[c].re + v[r].im * v[c].im;
          const outerIm = v[r].im * v[c].re - v[r].re * v[c].im;
          identityRecon[r][c].re += outerRe;
          identityRecon[r][c].im += outerIm;
          hRecon[r][c].re += lam * outerRe;
          hRecon[r][c].im += lam * outerIm;
        }
      }
    }
    assertMatrixClose(identityRecon, I, 1e-12, `${tc.name} completeness`);
    assertMatrixClose(hRecon, tc.H, 1e-12, `${tc.name} spectral reconstruction`);
  }

  // Non-Hermitian matrix should throw
  assert.throws(() => CH4.jacobiHermitianEigen([[1, 2], [0, 1]]), /Hermitian/);
});

test('M12 angularMomentumMatrices: l=1/2, l=1, l=3/2 exact commutation & Casimir algebra', () => {
  for (const [l, hbar] of [[0.5, 1.0], [1, 1.0], [1, 1.3], [1.5, 0.8]]) {
    const am = CH4.angularMomentumMatrices(l, hbar);
    assert.equal(am.dim, Math.round(2 * l) + 1);
    assert.equal(CH4.isHermitian(am.Jx), true);
    assert.equal(CH4.isHermitian(am.Jy), true);
    assert.equal(CH4.isHermitian(am.Jz), true);
    assert.equal(CH4.isHermitian(am.J2), true);

    // Cyclic commutators: [Jx, Jy] = i*hbar*Jz, [Jy, Jz] = i*hbar*Jx, [Jz, Jx] = i*hbar*Jy
    const iHbar = complex(0, hbar);
    assertMatrixClose(CH4.matCommutator(am.Jx, am.Jy), CH4.matScale(iHbar, am.Jz), 1e-13, `l=${l} [Jx,Jy]=ihJz`);
    assertMatrixClose(CH4.matCommutator(am.Jy, am.Jz), CH4.matScale(iHbar, am.Jx), 1e-13, `l=${l} [Jy,Jz]=ihJx`);
    assertMatrixClose(CH4.matCommutator(am.Jz, am.Jx), CH4.matScale(iHbar, am.Jy), 1e-13, `l=${l} [Jz,Jx]=ihJy`);

    // Casimir J^2 = Jx^2 + Jy^2 + Jz^2 and [J^2, Jz] = 0
    const j2Sum = CH4.matAdd(
      CH4.matAdd(CH4.matMul(am.Jx, am.Jx), CH4.matMul(am.Jy, am.Jy)),
      CH4.matMul(am.Jz, am.Jz)
    );
    assertMatrixClose(j2Sum, am.J2, 1e-13, `l=${l} Jx^2+Jy^2+Jz^2 = J^2`);

    const zero = Array.from({ length: am.dim }, () => Array.from({ length: am.dim }, () => complex(0, 0)));
    assertMatrixClose(CH4.matCommutator(am.J2, am.Jz), zero, 1e-14, `l=${l} [J^2, Jz] = 0`);
    assertMatrixClose(CH4.matCommutator(am.J2, am.Jx), zero, 1e-14, `l=${l} [J^2, Jx] = 0`);

    // Eigenvalues of Jx and Jy must match {-l*hbar, ..., +l*hbar}
    const expectedM = Array.from({ length: am.dim }, (_, k) => (-l + k) * hbar);
    const eigX = CH4.jacobiHermitianEigen(am.Jx);
    const eigY = CH4.jacobiHermitianEigen(am.Jy);
    for (let k = 0; k < am.dim; k++) {
      assertClose(eigX.eigenvalues[k], expectedM[k], 1e-12, `l=${l} Jx eig[${k}]`);
      assertClose(eigY.eigenvalues[k], expectedM[k], 1e-12, `l=${l} Jy eig[${k}]`);
    }
  }
});

test('M12 commutatorOrderDemo: AB|psi> vs BA|psi>, diff norm & overlap for commuting vs non-commuting pairs', () => {
  const spin = CH4.angularMomentumMatrices(0.5, 1.0);
  const up = [complex(1, 0), complex(0, 0)];

  // Non-commuting: Jx, Jy on |+z>
  // Jx Jy |+z> = (i/4)|+z>, Jy Jx |+z> = (-i/4)|+z>, [Jx, Jy]|+z> = (i/2)|+z>
  const nc = CH4.commutatorOrderDemo(spin.Jx, spin.Jy, up);
  assertClose(nc.abNorm, 0.25, 1e-14, '||Jx Jy |+z>|| = 1/4');
  assertClose(nc.baNorm, 0.25, 1e-14, '||Jy Jx |+z>|| = 1/4');
  assertClose(nc.diffNorm, 0.5, 1e-14, '||[Jx, Jy]|+z>|| = 1/2');
  assert.equal(nc.commutesOnState, false);

  // Check spin-1 non-collinear difference on a general superposition
  const l1 = CH4.angularMomentumMatrices(1, 1.0);
  const psi1 = [complex(0.6, 0), complex(0, 0.5), complex(0.4, -0.4)];
  const nc1 = CH4.commutatorOrderDemo(l1.Jx, l1.Jy, psi1);
  const directCommPsi = CH4.matVecMul(CH4.matCommutator(l1.Jx, l1.Jy), psi1);
  assertClose(nc1.diffNorm, CH4.vecNorm(directCommPsi), 1e-14, 'diffNorm === ||[A,B]|psi>||');
  assert.ok(nc1.overlap >= 0 && nc1.overlap <= 1 + 1e-12, 'overlap in [0, 1]');

  // Commuting pair: J^2 and Jz
  const cm = CH4.commutatorOrderDemo(l1.J2, l1.Jz, psi1);
  assertClose(cm.diffNorm, 0, 1e-14, 'commuting diffNorm = 0');
  assertClose(cm.overlap, 1, 1e-14, 'commuting overlap = 1');
  assert.equal(cm.commutesOnState, true);
});

/* =========================================================================
 * M13: Squeezed Coherent State & Robertson-Schrodinger Uncertainty
 * ========================================================================= */
test('M13 squeezedGaussianState: squeezing tradeoff, Schrodinger saturation, numerical moments & Wigner grid', () => {
  const m = 1.2;
  const omega = 1.5;
  const hbar = 0.8;
  const sigX0 = Math.sqrt(hbar / (2 * m * omega));
  const sigP0 = Math.sqrt((m * hbar * omega) / 2);
  const xArr = linspace(-10, 10, 4001);
  const dx = xArr[1] - xArr[0];

  // 1. Position squeezing (r > 0, phi = 0): deltaX shrinks by e^{-r}, deltaP grows by e^{+r}
  const rPos = 0.8;
  const sq0 = CH4.squeezedGaussianState(xArr, rPos, 0, 0, 0, m, omega, hbar);
  assertClose(sq0.deltaX, sigX0 * Math.exp(-rPos), 1e-14, 'position squeezed deltaX');
  assertClose(sq0.deltaP, sigP0 * Math.exp(+rPos), 1e-14, 'momentum anti-squeezed deltaP');
  assertClose(sq0.covXP, 0, 1e-14, 'covXP = 0 at phi=0');
  assertClose(sq0.product, hbar / 2, 1e-14, 'deltaX * deltaP = hbar/2 at phi=0');
  assert.equal(sq0.schrodingerSaturated, true);

  // Cancellation-free check at large squeezing r = 8
  const sqLarge = CH4.squeezedGaussianState([0], 8.0, 0, 0, 0, m, omega, hbar);
  assertClose(sqLarge.deltaX, sigX0 * Math.exp(-8.0), 1e-14, 'no cancellation at r=8');
  assertClose(sqLarge.product, hbar / 2, 1e-12, 'product = hbar/2 at r=8');

  // 2. Rotated squeezed displaced state: r = 0.65, phi = pi/3, x0 = 0.9, p0 = -0.7
  const r = 0.65;
  const phi = Math.PI / 3;
  const x0 = 0.9;
  const p0 = -0.7;
  const sq = CH4.squeezedGaussianState(xArr, r, phi, x0, p0, m, omega, hbar);

  assert.ok(sq.deltaX * sq.deltaP > sq.robertsonBound, 'rotated squeezed state strictly exceeds Robertson bound');
  assert.equal(sq.robertsonSatisfied, true);
  assertClose(sq.schrodingerBound, Math.hypot(hbar / 2, sq.covXP), 1e-15, 'schrodingerBound formula');
  assertClose(sq.product, sq.schrodingerBound, 1e-14, 'Schrodinger inequality identically saturated');
  assert.equal(sq.schrodingerSaturated, true);

  // Verify wavefunction normalization & numerical <x>, <p>, deltaX, deltaP, Cov(x,p) directly from psi(x)
  let norm = 0, ex = 0, ex2 = 0, ep = 0, ep2 = 0, covNum = 0;
  for (let i = 1; i < xArr.length - 1; i++) {
    const x = xArr[i];
    const pr = sq.re[i];
    const pi = sq.im[i];
    const pDens = pr * pr + pi * pi;
    norm += pDens * dx;
    ex += x * pDens * dx;
    ex2 += x * x * pDens * dx;

    const dRe = (sq.re[i + 1] - sq.re[i - 1]) / (2 * dx);
    const dIm = (sq.im[i + 1] - sq.im[i - 1]) / (2 * dx);
    // p|psi> = -i hbar (dRe + i dIm) = (hbar * dIm) + i*(-hbar * dRe)
    const pPsiRe = hbar * dIm;
    const pPsiIm = -hbar * dRe;

    ep += (pr * pPsiRe + pi * pPsiIm) * dx;
    ep2 += (pPsiRe * pPsiRe + pPsiIm * pPsiIm) * dx;
    // Re( (x - x0) * conj(psi) * (p - p0) psi )
    covNum += (x - x0) * (pr * (pPsiRe - p0 * pr) + pi * (pPsiIm - p0 * pi)) * dx;
  }
  const numDeltaX = Math.sqrt(Math.max(0, ex2 - ex * ex));
  const numDeltaP = Math.sqrt(Math.max(0, ep2 - ep * ep));

  assertClose(norm, 1, 1e-5, 'squeezed psi normalization');
  assertClose(ex, x0, 1e-4, 'squeezed <x> = x0');
  assertClose(ep, p0, 1e-3, 'squeezed <p> = p0');
  assertClose(numDeltaX, sq.deltaX, 1e-4, 'numerical deltaX matches analytical');
  assertClose(numDeltaP, sq.deltaP, 2e-3, 'numerical deltaP matches analytical');
  assertClose(covNum, sq.covXP, 2e-3, 'numerical Cov(x,p) matches analytical');

  // 3. Wigner phase-space grid checks
  const wg = sq.wignerGrid(81, 81, 6.0, 6.0);
  assert.equal(wg.xAxis.length, 81);
  assert.equal(wg.pAxis.length, 81);
  assert.equal(wg.values.length, 81);
  assert.equal(wg.values[0].length, 81);
  assertClose(sq.wignerAt(x0, p0), 1 / (Math.PI * hbar), 1e-14, 'Wigner peak = 1/(pi*hbar)');
  assertClose(wg.integral, 1, 5e-3, '2D Wigner integral = 1');

  // Check marginal integral int W(x, p) dp = |psi(x)|^2 at several x grid points
  for (const ix of [35, 45, 50]) {
    let marginal = 0;
    for (let ip = 0; ip < wg.pAxis.length; ip++) {
      const wp = ip === 0 || ip === wg.pAxis.length - 1 ? 0.5 : 1;
      marginal += wp * wg.values[ip][ix] * wg.dp;
    }
    const xTest = wg.xAxis[ix];
    const psiAtX = CH4.squeezedGaussianState([xTest], r, phi, x0, p0, m, omega, hbar).prob[0];
    assertClose(marginal, psiAtX, 5e-3, `Wigner x-marginal matches |psi(x)|^2 at x=${xTest}`);
  }
});

test('M13 robertsonUncertainty: spin-1/2 saturation, eigenstate limit & spin-1 general states', () => {
  // 1. Spin-1/2 on |+z>: Delta Jx = Delta Jy = hbar/2, <[Jx, Jy]> = i*hbar^2/2 => saturated!
  const hbar = 1.4;
  const s = CH4.angularMomentumMatrices(0.5, hbar);
  const up = [complex(1, 0), complex(0, 0)];
  const r1 = CH4.robertsonUncertainty(s.Jx, s.Jy, up);
  assertClose(r1.expA, 0, 1e-14);
  assertClose(r1.expB, 0, 1e-14);
  assertClose(r1.deltaA, 0.5 * hbar, 1e-14);
  assertClose(r1.deltaB, 0.5 * hbar, 1e-14);
  assertClose(r1.lowerBound, 0.25 * hbar * hbar, 1e-14);
  assertClose(r1.product, r1.lowerBound, 1e-14, 'spin-1/2 |+z> saturates Robertson');
  assert.equal(r1.satisfied, true);

  // 2. Eigenstate of Jx: |+x> = (1, 1)/sqrt(2) => deltaA = 0, lowerBound = 0
  const plusX = [1, 1];
  const r2 = CH4.robertsonUncertainty(s.Jx, s.Jy, plusX);
  assertClose(r2.expA, 0.5 * hbar, 1e-14);
  assertClose(r2.deltaA, 0, 1e-14);
  assertClose(r2.lowerBound, 0, 1e-14);
  assert.equal(r2.satisfied, true);

  // 3. Spin-1 on general complex superposition state
  const l1 = CH4.angularMomentumMatrices(1, 1.0);
  const psiGen = [complex(0.5, -0.3), complex(0.7, 0.2), complex(-0.2, 0.6)];
  const r3 = CH4.robertsonUncertainty(l1.Jx, l1.Jy, psiGen);
  assert.equal(r3.satisfied, true);
  assert.ok(r3.product >= r3.schrodingerBound - 1e-12);
  assert.ok(r3.schrodingerBound >= r3.lowerBound - 1e-12);

  // 4. Commuting pair (J^2, Jz)
  const r4 = CH4.robertsonUncertainty(l1.J2, l1.Jz, psiGen);
  assertClose(r4.lowerBound, 0, 1e-14);
  assert.equal(r4.satisfied, true);
});

/* =========================================================================
 * M14: Ehrenfest Theorem & Conservation Laws (Crank-Nicolson vs RK4)
 * ========================================================================= */
test('M14 evolveEhrenfest1D: harmonic potential exact classical correspondence, unitarity & energy conservation', () => {
  const sim = CH4.evolveEhrenfest1D({
    m: 1.0,
    hbar: 1.0,
    omega: 1.0,
    lambda: 0,
    x0: 1.6,
    p0: 0,
    xMax: 9,
    N: 513,
    dt: 0.01,
    steps: 400
  });

  // Unitary Crank-Nicolson conserves norm & energy to machine precision
  assert.ok(sim.normDrift < 1e-12, `harmonic normDrift=${sim.normDrift}`);
  assert.ok(sim.energyDrift < 1e-12, `harmonic energyDrift=${sim.energyDrift}`);

  // Real-time Ehrenfest theorem: d<x>/dt = <p>/m, d<p>/dt = <-V'(x)>
  assert.ok(sim.ehrenfestXErr < 2e-3, `harmonic ehrenfestXErr=${sim.ehrenfestXErr}`);
  assert.ok(sim.ehrenfestPErr < 2e-3, `harmonic ehrenfestPErr=${sim.ehrenfestPErr}`);

  // In a quadratic potential, <x>(t) tracks classical x_cl(t) = x0*cos(omega*t) tightly!
  assert.ok(sim.classicalDeviationMax < 5e-3, `harmonic classicalDeviationMax=${sim.classicalDeviationMax}`);
  const lastIdx = sim.times.length - 1;
  const tEnd = sim.times[lastIdx];
  assertClose(sim.expX[lastIdx], 1.6 * Math.cos(tEnd), 5e-3, '<x>(tEnd) = x0 cos(omega t)');
  assertClose(sim.classicalX[lastIdx], 1.6 * Math.cos(tEnd), 1e-5, 'RK4 x_cl(tEnd) = x0 cos(omega t)');

  // Coherent initial packet maintains constant width deltaX(t) = sqrt(hbar / (2*m*omega))
  const expectedSig = Math.SQRT1_2;
  for (let i = 0; i < sim.deltaX.length; i += 40) {
    assertClose(sim.deltaX[i], expectedSig, 5e-3, `coherent width constant at idx=${i}`);
  }
});

test('M14 evolveEhrenfest1D: anharmonic quartic potential satisfies Ehrenfest while diverging from classical trajectory', () => {
  const sim = CH4.evolveEhrenfest1D({
    m: 1.0,
    hbar: 1.0,
    omega: 1.0,
    lambda: 0.25,
    x0: 1.5,
    p0: 0,
    xMax: 7,
    N: 701,
    dt: 0.004,
    steps: 750,
    storeSnapshots: true,
    snapshotEvery: 250
  });

  // Unitary norm & energy conservation STILL hold to machine precision!
  assert.ok(sim.normDrift < 1e-12, `anharmonic normDrift=${sim.normDrift}`);
  assert.ok(sim.energyDrift < 1e-12, `anharmonic energyDrift=${sim.energyDrift}`);

  // Ehrenfest theorem d<x>/dt = <p>/m and d<p>/dt = <-V'(x)> STILL holds!
  assert.ok(sim.ehrenfestXErr < 2e-3, `anharmonic ehrenfestXErr=${sim.ehrenfestXErr}`);
  assert.ok(sim.ehrenfestPErr < 1.5e-2, `anharmonic ehrenfestPErr=${sim.ehrenfestPErr}`);

  // YET <x>(t) measurably diverges from RK4 classical trajectory x_cl(t) because <-V'(x)> != -V'(<x>)!
  assert.ok(
    sim.classicalDeviationMax > 0.5,
    `anharmonic quantum <x>(t) should diverge from classical x_cl(t), got max dev ${sim.classicalDeviationMax}`
  );

  // Verify 2nd-order O(dt^2) convergence of d<x>/dt = <p>/m
  const simCoarse = CH4.evolveEhrenfest1D({
    m: 1.0, hbar: 1.0, omega: 1.0, lambda: 0.25, x0: 1.5, p0: 0,
    xMax: 7, N: 351, dt: 0.008, steps: 200
  });
  const simFine = CH4.evolveEhrenfest1D({
    m: 1.0, hbar: 1.0, omega: 1.0, lambda: 0.25, x0: 1.5, p0: 0,
    xMax: 7, N: 351, dt: 0.004, steps: 400
  });
  const ratio = simCoarse.ehrenfestXErr / simFine.ehrenfestXErr;
  assert.ok(ratio > 3.5 && ratio < 4.5, `expected ~4x O(dt^2) convergence, got ${ratio}`);

  // Verify snapshots were captured properly and remain normalized
  assert.equal(sim.snapshots.length, 4); // steps 0, 250, 500, 750
  const dx = sim.xGrid[1] - sim.xGrid[0];
  for (const snap of sim.snapshots) {
    const snapNorm = snap.prob.reduce((acc, p) => acc + p * dx, 0);
    assertClose(snapNorm, 1, 1e-11, `snapshot norm at t=${snap.t}`);
  }
});
