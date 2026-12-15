import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const CH7 = require('../assets/ch7-perturbation-physics.js');

function approx(actual, expected, tol = 1e-12, msg = '') {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg ? msg + ': ' : ''}expected ${expected} (±${tol}), got ${actual} (diff=${Math.abs(actual - expected)})`
  );
}

test('ch7 UMD export attaches window/globalThis.QM_CH7_PHYSICS and module.exports', () => {
  assert.equal(globalThis.QM_CH7_PHYSICS, CH7);
  for (const fn of [
    'twoLevelSystem',
    'avoidedCrossingSweep',
    'nonDegeneratePerturbation',
    'starkOscillator',
    'hydrogenN2Stark',
    'sampleHybridN2Orbital'
  ]) {
    assert.equal(typeof CH7[fn], 'function', `expected function export ${fn}`);
  }
});

/* ============================================================================
 * M22: Two-Level System & Avoided Crossing
 * ========================================================================== */
test('M22 twoLevelSystem: exact eigenproblem H|±> = E_±|±> and orthonormality across all quadrants', () => {
  const cases = [
    [0, 1.5],
    [0, -2.0],
    [0, 0],
    [3.0, 1.2],
    [-3.0, 1.2],
    [4.5, -0.8],
    [-4.5, -0.8],
    [5.0, 0],
    [-5.0, 0]
  ];
  for (const [delta, V] of cases) {
    const res = CH7.twoLevelSystem(delta, V);
    const H = [
      [0.5 * delta, V],
      [V, -0.5 * delta]
    ];
    const [p0, p1] = res.eigenstatePlus;
    const [m0, m1] = res.eigenstateMinus;

    // Orthonormality
    approx(p0 * p0 + p1 * p1, 1, 1e-14, `|+> norm (${delta},${V})`);
    approx(m0 * m0 + m1 * m1, 1, 1e-14, `|-> norm (${delta},${V})`);
    approx(p0 * m0 + p1 * m1, 0, 1e-14, `<+|-> ortho (${delta},${V})`);

    // Eigenvalue equations H|+> = ePlus|+>, H|-> = eMinus|->
    approx(H[0][0] * p0 + H[0][1] * p1, res.ePlus * p0, 1e-13);
    approx(H[1][0] * p0 + H[1][1] * p1, res.ePlus * p1, 1e-13);
    approx(H[0][0] * m0 + H[0][1] * m1, res.eMinus * m0, 1e-13);
    approx(H[1][0] * m0 + H[1][1] * m1, res.eMinus * m1, 1e-13);

    // Gap and weight conservation
    approx(res.gap, res.ePlus - res.eMinus, 1e-14);
    approx(res.weightsPlus[0] + res.weightsPlus[1], 1, 1e-14);
    approx(res.weightsMinus[0] + res.weightsMinus[1], 1, 1e-14);
  }
});

test('M22 twoLevelSystem: avoided crossing at delta=0 gives min gap 2|V| and exact 50/50 mixing', () => {
  const res = CH7.twoLevelSystem(0, 1.75);
  approx(res.ePlus, 1.75, 1e-14);
  approx(res.eMinus, -1.75, 1e-14);
  approx(res.gap, 3.5, 1e-14);
  approx(res.mixingAngleRad, Math.PI / 4, 1e-14);
  approx(res.weightsPlus[0], 0.5, 1e-14);
  approx(res.weightsPlus[1], 0.5, 1e-14);
  approx(res.weightsMinus[0], 0.5, 1e-14);
  approx(res.weightsMinus[1], 0.5, 1e-14);
  assert.equal(res.ePertPlus, Infinity);
  assert.equal(res.ePertMinus, -Infinity);

  // Zero coupling limit V = 0 at delta = 0 must not produce NaN
  const zero = CH7.twoLevelSystem(0, 0);
  assert.equal(zero.gap, 0);
  assert.equal(zero.ePertPlus, 0);
  assert.equal(zero.ePertMinus, 0);
});

test('M22 twoLevelSystem: 2nd-order perturbation matches exact solution to O(V^4/|delta|^3) at large detuning', () => {
  const V = 0.25;
  for (const delta of [10, -10, 25, -25]) {
    const res = CH7.twoLevelSystem(delta, V);
    const fourthOrderBound = 2 * Math.pow(V, 4) / Math.pow(Math.abs(delta), 3);
    assert.ok(Math.abs(res.ePlus - res.ePertPlus) <= fourthOrderBound);
    assert.ok(Math.abs(res.eMinus - res.ePertMinus) <= fourthOrderBound);
    // 2nd-order perturbation always overestimates level repulsion compared to exact
    assert.ok(res.ePertPlus > res.ePlus);
    assert.ok(res.ePertMinus < res.eMinus);
  }
});

test('M22 avoidedCrossingSweep: captures exact minimum gap 2|V| at resonance and smooth adiabatic character swap', () => {
  const sweep = CH7.avoidedCrossingSweep(-10, 10, 200, 0.8);
  assert.equal(sweep.points.length, 201);
  approx(sweep.minGapObserved, 1.6, 1e-14);
  approx(sweep.minGapDelta, 0, 1e-14);
  approx(sweep.theoreticalMinGap, 1.6, 1e-14);

  const first = sweep.points[0];      // delta = -10: upper branch mostly |2>
  const mid = sweep.points[100];      // delta = 0:   50/50
  const last = sweep.points[200];     // delta = +10: upper branch mostly |1>

  assert.ok(first.weightsPlus[1] > 0.99);
  approx(mid.weightsPlus[0], 0.5, 1e-14);
  approx(mid.weightsPlus[1], 0.5, 1e-14);
  assert.ok(last.weightsPlus[0] > 0.99);
});

/* ============================================================================
 * M23: General Non-Degenerate Perturbation Theory & Charged Harmonic Oscillator
 * ========================================================================== */
test('M23 nonDegeneratePerturbation: matches exact diagonalization to O(lambda^3) and enforces ground-state E_0^(2) <= 0', () => {
  const E0 = [0.0, 1.5, 3.2, 6.1];
  const Vbase = [
    [0.4, 0.7, -0.3, 0.2],
    [0.7, -0.2, 0.5, 0.1],
    [-0.3, 0.5, 0.1, -0.6],
    [0.2, 0.1, -0.6, 0.3]
  ];
  const lam = 1e-3;
  const Hprime = Vbase.map((row) => row.map((v) => lam * v));
  const Htot = Hprime.map((row, i) => row.map((v, j) => (i === j ? E0[i] + v : v)));
  const exact = CH7.jacobiEigenSymmetric(Htot);

  for (let n = 0; n < E0.length; n++) {
    const p = CH7.nonDegeneratePerturbation(E0, Hprime, n);
    approx(p.eTotal, exact.eigenvalues[n], 1e-8, `level ${n} matches exact to O(lambda^3)`);
    assert.equal(p.psi1Coeffs[n], 0, 'intermediate normalization <n^(0)|psi_n^(1)> = 0');
    const normSq = p.psiNormalized.reduce((acc, c) => acc + c * c, 0);
    approx(normSq, 1, 1e-14, 'normalized perturbed wavefunction norm');
  }

  // Deterministic pseudo-random verification of ground state E_0^(2) <= 0 for 40 Hermitian (real & complex) perturbations
  let state = 42;
  const nextRand = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296 - 0.5;
  };
  for (let trial = 0; trial < 40; trial++) {
    const dim = 5;
    const e0Trial = [-2.5, -0.4, 1.1, 2.9, 5.0];
    const Hc = Array.from({ length: dim }, () => Array(dim).fill(null));
    for (let i = 0; i < dim; i++) {
      Hc[i][i] = { re: 2 * nextRand(), im: 0 };
      for (let j = i + 1; j < dim; j++) {
        const re = 2 * nextRand();
        const im = trial % 2 === 0 ? 0 : 2 * nextRand();
        Hc[i][j] = { re, im };
        Hc[j][i] = { re, im: -im };
      }
    }
    const res = CH7.nonDegeneratePerturbation(e0Trial, Hc, 0);
    assert.equal(res.isGroundState, true);
    assert.ok(res.e2 <= 0, `ground state E_0^(2) must be <= 0, got ${res.e2}`);
    assert.equal(res.groundStateE2NonPositive, true);
  }

  // Degenerate level error handling
  assert.throws(() => {
    CH7.nonDegeneratePerturbation([1, 1, 3], [[0, 1, 0], [1, 0, 0], [0, 0, 0]], 0);
  }, /Degenerate/);
});

test('M23 starkOscillator: exact shift equals 2nd-order perturbation identically and matches truncated diagonalization', () => {
  const cases = [
    { E: 0.6, nMax: 6, q: 1, m: 1, omega: 1, hbar: 1 },
    { E: -1.1, nMax: 5, q: 1.5, m: 2.0, omega: 1.25, hbar: 1.0 },
    { E: 0.0, nMax: 4, q: 1, m: 1, omega: 2, hbar: 1 },
    { E: 0.8, nMax: 6, q: 2, m: 0.5, omega: 3, hbar: 0.5 }
  ];

  for (const cfg of cases) {
    const res = CH7.starkOscillator(cfg.E, cfg.nMax, cfg.q, cfg.m, cfg.omega, cfg.hbar);
    const expectedAlpha = (cfg.q * cfg.q) / (cfg.m * cfg.omega * cfg.omega);
    const expectedX0 = (cfg.q * cfg.E) / (cfg.m * cfg.omega * cfg.omega);
    const expectedShift = -0.5 * expectedAlpha * cfg.E * cfg.E;

    approx(res.polarizability, expectedAlpha, 1e-14, 'polarizability');
    approx(res.x0, expectedX0, 1e-14, 'equilibrium shift x0');
    approx(res.inducedDipole, expectedAlpha * cfg.E, 1e-14, 'induced dipole q*x0 = alpha*E');
    approx(res.energyShiftExact, expectedShift, 1e-14, 'exact energy shift');
    approx(res.energyShiftPert2, expectedShift, 1e-14, '2nd-order energy shift');

    assert.equal(res.levels.length, cfg.nMax + 1);
    for (const lv of res.levels) {
      approx(lv.e0, (lv.n + 0.5) * cfg.hbar * cfg.omega, 1e-14);
      approx(lv.e1, 0, 1e-15, `E_${lv.n}^(1) === 0 by parity`);
      approx(lv.e2, expectedShift, 1e-13, `E_${lv.n}^(2) equals exact shift`);
      approx(lv.ePert, lv.eExact, 1e-13, `E_${lv.n}^pert === E_${lv.n}^exact`);
      approx(lv.eNumerical, lv.eExact, 1e-10, `truncated matrix diagonalization matches exact for n=${lv.n}`);
    }

    // Verify shifted parabolic potential minimum sits at x = x0 with V(x0) = expectedShift
    const vMin = CH7.starkOscillatorPotential(res.x0, cfg.E, cfg.q, cfg.m, cfg.omega);
    approx(vMin.vTotal, expectedShift, 1e-14, 'V(x0) equals energy shift');
  }
});

/* ============================================================================
 * M24: Degenerate Perturbation Theory & Hydrogen n=2 Linear Stark Effect
 * ========================================================================== */
test('M24 hydrogenN2Stark: exact 4x4 dipole matrix, eigenvalues ±3ea0E, 0, 0, hybrid eigenstates and eV conversion', () => {
  for (const fieldAtomic of [0.002, -0.002, 0]) {
    const res = CH7.hydrogenN2Stark(fieldAtomic);

    // Check exact perturbation matrix H'_{ij} = e * E * <i|z|j>, <2s|z|2p0> = -3 a0
    approx(res.matrix[0][1], -3 * fieldAtomic, 1e-15);
    approx(res.matrix[1][0], -3 * fieldAtomic, 1e-15);
    approx(res.matrix[0][0], 0, 1e-15);
    approx(res.matrix[2][2], 0, 1e-15);
    approx(res.matrix[3][3], 0, 1e-15);

    const expectedSplit = 3 * Math.abs(fieldAtomic);
    approx(res.eigenvalues[0], expectedSplit, 1e-15);
    approx(res.eigenvalues[1], 0, 1e-15);
    approx(res.eigenvalues[2], 0, 1e-15);
    approx(res.eigenvalues[3], -expectedSplit, 1e-15);

    // Verify H' * v_k = lambda_k * v_k, U = -d_z * E = +E * <z>, and orthonormality
    for (let k = 0; k < 4; k++) {
      const v = res.eigenstates[k];
      for (let i = 0; i < 4; i++) {
        let hv = 0;
        for (let j = 0; j < 4; j++) hv += res.matrix[i][j] * v[j];
        approx(hv, res.eigenvalues[k] * v[i], 1e-15, `eigenvalue eq k=${k}, i=${i}`);
      }
      approx(res.eigenvalues[k], -res.dipoleMoments[k] * fieldAtomic, 1e-15, 'dE = -d_z * E');
      approx(res.eigenvalues[k], res.zExpectations[k] * fieldAtomic, 1e-15, 'dE = +e E <z>');
      approx(res.energyShiftEv[k], res.eigenvalues[k] * CH7.CONSTANTS.HARTREE_TO_EV, 1e-14);

      for (let k2 = 0; k2 < 4; k2++) {
        let dot = 0;
        for (let i = 0; i < 4; i++) dot += res.eigenstates[k][i] * res.eigenstates[k2][i];
        approx(dot, k === k2 ? 1 : 0, 1e-14, `orthonormality (${k},${k2})`);
      }
    }

    // Cross-check analytical eigenvalues against numerical Jacobi eigensolver
    const num = CH7.jacobiEigenSymmetric(res.matrix);
    const sortedExact = res.eigenvalues.slice().sort((a, b) => a - b);
    for (let k = 0; k < 4; k++) {
      approx(num.eigenvalues[k], sortedExact[k], 1e-14, `Jacobi matches analytical k=${k}`);
    }
  }

  // Positive field specific hybrid sign check: +3E -> (|2s> - |2p0>)/sqrt(2), -3E -> (|2s> + |2p0>)/sqrt(2)
  const pos = CH7.hydrogenN2Stark(0.01);
  approx(pos.eigenstates[0][0], Math.SQRT1_2, 1e-15);
  approx(pos.eigenstates[0][1], -Math.SQRT1_2, 1e-15);
  approx(pos.eigenstates[3][0], Math.SQRT1_2, 1e-15);
  approx(pos.eigenstates[3][1], Math.SQRT1_2, 1e-15);
});

test('M24 hydrogenN2Psi direct 2D quadrature verifies <2s|z|2p_0> = -3 a_0 and normalization = 1', () => {
  const nR = 800;
  const rMax = 44;
  const dr = rMax / nR;
  // 3-point Gauss-Legendre on [-1, 1] is exact for polynomials up to degree 5
  const glNodes = [-Math.sqrt(3 / 5), 0, Math.sqrt(3 / 5)];
  const glWeights = [5 / 9, 8 / 9, 5 / 9];

  let norm2s = 0;
  let norm2p0 = 0;
  let zCross = 0;

  for (let ir = 0; ir < nR; ir++) {
    const r = (ir + 0.5) * dr;
    for (let im = 0; im < glNodes.length; im++) {
      const mu = glNodes[im];
      const dV = 2 * Math.PI * r * r * dr * glWeights[im];
      const p2s = CH7.hydrogenN2Psi(1, 0, r, mu).re;
      const p2p = CH7.hydrogenN2Psi(0, 1, r, mu).re;
      norm2s += p2s * p2s * dV;
      norm2p0 += p2p * p2p * dV;
      zCross += p2s * (r * mu) * p2p * dV;
    }
  }

  approx(norm2s, 1, 1e-7, '2s normalization');
  approx(norm2p0, 1, 1e-7, '2p_0 normalization');
  approx(zCross, -3, 1e-6, '<2s|z|2p_0> = -3 a_0');
});

test('M24 sampleHybridN2Orbital: deterministic 3D sampling reproduces exact <z> = -6 a_0 Re(c2s* c2p0) and <r>', () => {
  // Deterministic check
  const run1 = CH7.sampleHybridN2Orbital(Math.SQRT1_2, -Math.SQRT1_2, 128, 777);
  const run2 = CH7.sampleHybridN2Orbital(Math.SQRT1_2, -Math.SQRT1_2, 128, 777);
  assert.deepEqual(run1.points, run2.points);

  // Exact analytic formula checks across real, complex, and unnormalized states
  const upper = CH7.sampleHybridN2Orbital(1, -1, 25000, 101);       // (|2s> - |2p0>)/sqrt(2) -> <z> = +3
  const lower = CH7.sampleHybridN2Orbital(1, 1, 25000, 202);        // (|2s> + |2p0>)/sqrt(2) -> <z> = -3
  const pure2s = CH7.sampleHybridN2Orbital(1, 0, 15000, 303);       // |2s> -> <z> = 0, <r> = 6
  const pure2p = CH7.sampleHybridN2Orbital(0, 1, 15000, 404);       // |2p0> -> <z> = 0, <r> = 5
  const imaginary = CH7.sampleHybridN2Orbital({ re: 1, im: 0 }, { re: 0, im: 1 }, 15000, 505); // Re(c2s* c2p0) = 0

  approx(upper.exactZExpectation, 3, 1e-14);
  approx(upper.exactDipoleMoment, -3, 1e-14);
  approx(upper.exactRExpectation, 5.5, 1e-14);
  approx(upper.sampledMeanZ, 3, 0.08, 'upper hybrid Monte Carlo <z>');
  approx(upper.sampledMeanX, 0, 0.08, 'upper hybrid Monte Carlo <x>');
  approx(upper.sampledMeanY, 0, 0.08, 'upper hybrid Monte Carlo <y>');
  approx(upper.sampledMeanR, 5.5, 0.08, 'upper hybrid Monte Carlo <r>');

  approx(lower.exactZExpectation, -3, 1e-14);
  approx(lower.exactDipoleMoment, 3, 1e-14);
  approx(lower.sampledMeanZ, -3, 0.08, 'lower hybrid Monte Carlo <z>');

  approx(pure2s.exactZExpectation, 0, 1e-14);
  approx(pure2s.exactRExpectation, 6, 1e-14);
  approx(pure2s.sampledMeanZ, 0, 0.08, 'pure 2s <z>');
  approx(pure2s.sampledMeanR, 6, 0.08, 'pure 2s <r>');

  approx(pure2p.exactZExpectation, 0, 1e-14);
  approx(pure2p.exactRExpectation, 5, 1e-14);
  approx(pure2p.sampledMeanZ, 0, 0.08, 'pure 2p0 <z>');
  approx(pure2p.sampledMeanR, 5, 0.08, 'pure 2p0 <r>');

  approx(imaginary.exactZExpectation, 0, 1e-14);
  approx(imaginary.sampledMeanZ, 0, 0.08, 'quadrature-phase hybrid has <z>=0');
});
