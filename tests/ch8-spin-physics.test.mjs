import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const CH8 = require('../assets/ch8-spin-physics.js');

function approx(actual, expected, tol = 1e-12, msg = '') {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg ? msg + ': ' : ''}expected ${expected} (±${tol}), got ${actual} (diff=${Math.abs(actual - expected)})`
  );
}

function approxMat2(M, expected, tol = 1e-14, msg = '') {
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      approx(M[r][c].re, expected[r][c].re, tol, `${msg} [${r}][${c}].re`);
      approx(M[r][c].im, expected[r][c].im, tol, `${msg} [${r}][${c}].im`);
    }
  }
}

test('ch8 UMD export attaches window/globalThis.QM_CH8_PHYSICS and module.exports', () => {
  assert.equal(globalThis.QM_CH8_PHYSICS, CH8);
  assert.equal(typeof CH8.PAULI, 'object');
  for (const fn of [
    'pauliProduct',
    'spinorFromBloch',
    'blochFromSpinor',
    'sternGerlachProb',
    'cascadedSternGerlach',
    'larmorPrecession',
    'clebschGordan',
    'cgTable',
    'vectorCouplingGeometry',
    'landeG',
    'magneticMomentGeometry',
    'zeemanPaschenBackSpectrum'
  ]) {
    assert.equal(typeof CH8[fn], 'function', `expected function export ${fn}`);
  }
});

/* ============================================================================
 * M25: Pauli Algebra, Bloch Sphere, Stern-Gerlach & Larmor Precession
 * ========================================================================== */
test('M25 PAULI & pauliProduct: satisfies sigma_i sigma_j = delta_ij I + i eps_ijk sigma_k', () => {
  const zero2 = [
    [{ re: 0, im: 0 }, { re: 0, im: 0 }],
    [{ re: 0, im: 0 }, { re: 0, im: 0 }]
  ];

  // Squares equal I, anticommutators equal 2I, commutators equal 0
  for (const k of ['x', 'y', 'z']) {
    const sq = CH8.pauliProduct(k, k);
    assert.equal(sq.resultKey, 'I');
    assert.deepEqual(sq.coeff, { re: 1, im: 0 });
    approxMat2(sq.matrix, CH8.PAULI.I, 1e-14, `sigma_${k}^2 = I`);
    approxMat2(sq.commutator, zero2, 1e-14, `[sigma_${k}, sigma_${k}] = 0`);

    // Check Tr(sigma_k) = 0, det(sigma_k) = -1 via I * sigma_k
    const idProd = CH8.pauliProduct('I', k);
    approx(idProd.trace.re, 0, 1e-14);
    approx(idProd.trace.im, 0, 1e-14);
    approx(idProd.determinant.re, -1, 1e-14);
  }

  // Cyclic and anticyclic products (testing both string and numeric indices)
  const cyclic = [
    ['x', 'y', 'z', 1],
    ['y', 'z', 'x', 1],
    ['z', 'x', 'y', 1],
    ['y', 'x', 'z', -1],
    ['z', 'y', 'x', -1],
    ['x', 'z', 'y', -1],
    [1, 2, 'z', 1],
    [2, 3, 'x', 1],
    [3, 1, 'y', 1]
  ];
  for (const [a, b, resKey, sign] of cyclic) {
    const p = CH8.pauliProduct(a, b);
    assert.equal(p.resultKey, resKey);
    assert.deepEqual(p.coeff, { re: 0, im: sign });
    approxMat2(p.anticommutator, zero2, 1e-14, `{sigma_${a}, sigma_${b}} = 0`);
  }
});

test('M25 spinorFromBloch & blochFromSpinor: exact cardinal states, round-trip and global phase invariance', () => {
  const cardinals = [
    { name: '|+z>', theta: 0, phi: 0, vec: [0, 0, 1] },
    { name: '|-z>', theta: Math.PI, phi: 0, vec: [0, 0, -1] },
    { name: '|+x>', theta: Math.PI / 2, phi: 0, vec: [1, 0, 0] },
    { name: '|-x>', theta: Math.PI / 2, phi: Math.PI, vec: [-1, 0, 0] },
    { name: '|+y>', theta: Math.PI / 2, phi: Math.PI / 2, vec: [0, 1, 0] },
    { name: '|-y>', theta: Math.PI / 2, phi: 1.5 * Math.PI, vec: [0, -1, 0] }
  ];

  for (const c of cardinals) {
    const sp = CH8.spinorFromBloch(c.theta, c.phi);
    const bl = CH8.blochFromSpinor(sp.alphaRe, sp.alphaIm, sp.betaRe, sp.betaIm);
    approx(bl.x, c.vec[0], 1e-14, `${c.name} x`);
    approx(bl.y, c.vec[1], 1e-14, `${c.name} y`);
    approx(bl.z, c.vec[2], 1e-14, `${c.name} z`);
    approx(bl.purity, 1, 1e-14, `${c.name} pure state`);
  }

  // Generic angle round-trip + arbitrary global phase e^{i*gamma} & unnormalized scaling
  const theta = 1.13;
  const phi = 2.47;
  const sp = CH8.spinorFromBloch(theta, phi);
  const gamma = 0.89;
  const scale = 3.5;
  const cg = Math.cos(gamma);
  const sg = Math.sin(gamma);
  const aRe = scale * (sp.alphaRe * cg - sp.alphaIm * sg);
  const aIm = scale * (sp.alphaRe * sg + sp.alphaIm * cg);
  const bRe = scale * (sp.betaRe * cg - sp.betaIm * sg);
  const bIm = scale * (sp.betaRe * sg + sp.betaIm * cg);
  const recovered = CH8.blochFromSpinor(aRe, aIm, bRe, bIm);

  approx(recovered.theta, theta, 1e-13);
  approx(recovered.phi, phi, 1e-13);
  approx(recovered.x, sp.bloch.x, 1e-13);
  approx(recovered.y, sp.bloch.y, 1e-13);
  approx(recovered.z, sp.bloch.z, 1e-13);
  approx(recovered.norm, scale, 1e-13);

  assert.throws(() => CH8.blochFromSpinor(0, 0, 0, 0), /Zero spinor/);
});

test('M25 sternGerlachProb & cascadedSternGerlach: cos^2(gamma/2) law and canonical Z+ -> X+ -> Z- = 1/4', () => {
  // |+z> measured at arbitrary polar angle gamma from +z
  const stateZUp = { x: 0, y: 0, z: 1 };
  for (const gamma of [0, Math.PI / 6, Math.PI / 3, Math.PI / 2, (2 * Math.PI) / 3, Math.PI]) {
    const res = CH8.sternGerlachProb(stateZUp, gamma, 0.7);
    const c = Math.cos(0.5 * gamma);
    const s = Math.sin(0.5 * gamma);
    approx(res.pUp, c * c, 1e-14, `cos^2(gamma/2) at gamma=${gamma}`);
    approx(res.pDown, s * s, 1e-14, `sin^2(gamma/2) at gamma=${gamma}`);
    approx(res.pUp + res.pDown, 1, 1e-15);

    // Collapsed eigenstates are antipodal on Bloch sphere
    approx(
      res.collapsedUp.bloch.x * res.collapsedDown.bloch.x +
      res.collapsedUp.bloch.y * res.collapsedDown.bloch.y +
      res.collapsedUp.bloch.z * res.collapsedDown.bloch.z,
      -1,
      1e-14,
      'collapsed up/down antipodal'
    );
  }

  // Canonical cascaded Stern-Gerlach experiments
  const zToZMinus = CH8.cascadedSternGerlach(['Z+', 'Z-']);
  approx(zToZMinus.totalTransmission, 0, 1e-15, 'Z+ -> Z- transmission = 0');

  const zToZPlus = CH8.cascadedSternGerlach(['Z+', 'Z+']);
  approx(zToZPlus.totalTransmission, 1, 1e-15, 'Z+ -> Z+ transmission = 1');

  const zxz = CH8.cascadedSternGerlach(['Z+', 'X+', 'Z-']);
  approx(zxz.totalTransmission, 0.25, 1e-15, 'Z+ -> X+ -> Z- transmission = 1/4');
  approx(zxz.ovenTransmission, 0.125, 1e-15, 'from unpolarized oven = 1/8');
  approx(zxz.stages[0].stepTransmission, 1, 1e-15);
  approx(zxz.stages[1].stepTransmission, 0.5, 1e-15);
  approx(zxz.stages[2].stepTransmission, 0.5, 1e-15);
  approx(zxz.finalState.bloch.z, -1, 1e-14, 'final collapsed state is |-z>');

  // Quantum Zeno rotation: N=4 intermediate steps of 45 deg from Z+ (theta=0) to Z- (theta=pi)
  const zenoStages = [
    { theta: 0, phi: 0, select: 1 },
    { theta: Math.PI / 4, phi: 0, select: 1 },
    { theta: Math.PI / 2, phi: 0, select: 1 },
    { theta: (3 * Math.PI) / 4, phi: 0, select: 1 },
    { theta: Math.PI, phi: 0, select: 1 }
  ];
  const zeno = CH8.cascadedSternGerlach(zenoStages);
  approx(zeno.totalTransmission, Math.pow(Math.cos(Math.PI / 8), 8), 1e-14, '4-step Zeno filter');
  assert.ok(zeno.totalTransmission > 0.5, '4 intermediate filters boost Z+->Z- from 0 to >50%');

  // Explicit initialState = 'unpolarized'
  const fromOven = CH8.cascadedSternGerlach(['Z+', 'X+', 'Z-'], 'unpolarized');
  approx(fromOven.totalTransmission, 0.125, 1e-15, 'explicit unpolarized initial state gives 1/8');
});

test('M25 larmorPrecession: exact precession, Ehrenfest equation and 4*pi spinor double-cover sign flip', () => {
  const theta0 = 1.05;
  const phi0 = 0.4;
  const omegaL = 2.5;
  const T = (2 * Math.PI) / omegaL;

  const at0 = CH8.larmorPrecession(theta0, phi0, omegaL, 0);
  const atT = CH8.larmorPrecession(theta0, phi0, omegaL, T);
  const at2T = CH8.larmorPrecession(theta0, phi0, omegaL, 2 * T);

  // At t = T (2*pi rotation): Bloch vector returns, spinor flips sign (-1)
  approx(atT.bloch.x, at0.bloch.x, 1e-13);
  approx(atT.bloch.y, at0.bloch.y, 1e-13);
  approx(atT.bloch.z, at0.bloch.z, 1e-13);
  approx(atT.spinor.alpha.re, -at0.spinor.alpha.re, 1e-13, '2*pi spinor sign flip alpha.re');
  approx(atT.spinor.alpha.im, -at0.spinor.alpha.im, 1e-13, '2*pi spinor sign flip alpha.im');
  approx(atT.spinor.beta.re, -at0.spinor.beta.re, 1e-13, '2*pi spinor sign flip beta.re');
  approx(atT.spinor.beta.im, -at0.spinor.beta.im, 1e-13, '2*pi spinor sign flip beta.im');

  // At t = 2T (4*pi rotation): spinor returns to +|chi(0)>
  approx(at2T.spinor.alpha.re, at0.spinor.alpha.re, 1e-13, '4*pi spinor return');
  approx(at2T.spinor.beta.re, at0.spinor.beta.re, 1e-13, '4*pi spinor return');

  // Spinor -> Bloch consistency and Ehrenfest ds/dt = omegaL * z_hat x s
  const tMid = 0.37;
  const mid = CH8.larmorPrecession(theta0, phi0, omegaL, tMid);
  const fromSp = CH8.blochFromSpinor(mid.spinor.alpha, mid.spinor.beta);
  approx(fromSp.x, mid.bloch.x, 1e-14);
  approx(fromSp.y, mid.bloch.y, 1e-14);
  approx(fromSp.z, mid.bloch.z, 1e-14);

  const dt = 1e-6;
  const plus = CH8.larmorPrecession(theta0, phi0, omegaL, tMid + dt).bloch;
  const minus = CH8.larmorPrecession(theta0, phi0, omegaL, tMid - dt).bloch;
  approx((plus.x - minus.x) / (2 * dt), -omegaL * mid.bloch.y, 1e-7, 'ds_x/dt = -omegaL s_y');
  approx((plus.y - minus.y) / (2 * dt), omegaL * mid.bloch.x, 1e-7, 'ds_y/dt = +omegaL s_x');
  approx((plus.z - minus.z) / (2 * dt), 0, 1e-12, 'ds_z/dt = 0');
});

/* ============================================================================
 * M26: Clebsch-Gordan Coefficients, Vector Coupling Cone & Na 3p D1/D2
 * ========================================================================== */
test('M26 clebschGordan: exact Condon-Shortley values, selection rules and exchange symmetry', () => {
  // 1/2 x 1/2 = 1 (+) 0
  approx(CH8.clebschGordan(0.5, 0.5, 0.5, 0.5, 1, 1), 1, 1e-15);
  approx(CH8.clebschGordan(0.5, 0.5, 0.5, -0.5, 1, 0), Math.SQRT1_2, 1e-15);
  approx(CH8.clebschGordan(0.5, -0.5, 0.5, 0.5, 1, 0), Math.SQRT1_2, 1e-15);
  approx(CH8.clebschGordan(0.5, 0.5, 0.5, -0.5, 0, 0), Math.SQRT1_2, 1e-15);
  approx(CH8.clebschGordan(0.5, -0.5, 0.5, 0.5, 0, 0), -Math.SQRT1_2, 1e-15);

  // 1 x 1/2 = 3/2 (+) 1/2
  approx(CH8.clebschGordan(1, 1, 0.5, 0.5, 1.5, 1.5), 1, 1e-15);
  approx(CH8.clebschGordan(1, 1, 0.5, -0.5, 1.5, 0.5), Math.sqrt(1 / 3), 1e-15);
  approx(CH8.clebschGordan(1, 0, 0.5, 0.5, 1.5, 0.5), Math.sqrt(2 / 3), 1e-15);
  approx(CH8.clebschGordan(1, 1, 0.5, -0.5, 0.5, 0.5), Math.sqrt(2 / 3), 1e-15);
  approx(CH8.clebschGordan(1, 0, 0.5, 0.5, 0.5, 0.5), -Math.sqrt(1 / 3), 1e-15);
  approx(CH8.clebschGordan(1, 0, 0.5, -0.5, 0.5, -0.5), Math.sqrt(1 / 3), 1e-15);
  approx(CH8.clebschGordan(1, -1, 0.5, 0.5, 0.5, -0.5), -Math.sqrt(2 / 3), 1e-15);

  // 1 x 1 = 2 (+) 1 (+) 0
  approx(CH8.clebschGordan(1, 1, 1, -1, 0, 0), Math.sqrt(1 / 3), 1e-15);
  approx(CH8.clebschGordan(1, 0, 1, 0, 0, 0), -Math.sqrt(1 / 3), 1e-15);
  approx(CH8.clebschGordan(1, -1, 1, 1, 0, 0), Math.sqrt(1 / 3), 1e-15);
  approx(CH8.clebschGordan(1, 0, 1, 0, 2, 0), Math.sqrt(2 / 3), 1e-15);
  approx(CH8.clebschGordan(1, 0, 1, 0, 1, 0), 0, 1e-15);

  // Selection rule violations must return exact 0
  assert.equal(CH8.clebschGordan(1, 1, 0.5, 0.5, 1.5, 0.5), 0); // m1+m2 != M
  assert.equal(CH8.clebschGordan(1, 0, 0.5, 0.5, 2.5, 0.5), 0); // triangle rule violated
  assert.equal(CH8.clebschGordan(1, 2, 0.5, 0.5, 1.5, 1.5), 0); // |m1| > j1
  assert.equal(CH8.clebschGordan(1, 0.5, 0.5, 0.5, 1.5, 1), 0); // half-integer parity mismatch

  // Symmetry C(j2,m2; j1,m1 | J,M) = (-1)^{j1+j2-J} C(j1,m1; j2,m2 | J,M)
  const j1 = 1.5, j2 = 1;
  for (let J = 0.5; J <= 2.5; J += 1) {
    const sign = Math.round(j1 + j2 - J) % 2 === 0 ? 1 : -1;
    for (let m1 = -j1; m1 <= j1; m1 += 1) {
      for (let m2 = -j2; m2 <= j2; m2 += 1) {
        const M = m1 + m2;
        if (Math.abs(M) > J) continue;
        approx(
          CH8.clebschGordan(j2, m2, j1, m1, J, M),
          sign * CH8.clebschGordan(j1, m1, j2, m2, J, M),
          1e-14
        );
      }
    }
  }
});

test('M26 cgTable: exact row/column orthonormality and completeness across multiple angular momentum spaces', () => {
  const pairs = [
    [0.5, 0.5, [1, 0], 4],
    [1, 0.5, [1.5, 0.5], 6],
    [1, 1, [2, 1, 0], 9],
    [1.5, 1, [2.5, 1.5, 0.5], 12],
    [2, 1.5, [3.5, 2.5, 1.5, 0.5], 20],
    // Exercises overflow-safe log-factorial path (j1 + j2 + J + 1 > 18)
    [6, 5, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], 143]
  ];

  for (const [j1, j2, expectedJs, expectedDim] of pairs) {
    const tbl = CH8.cgTable(j1, j2);
    assert.equal(tbl.dimension, expectedDim);
    assert.deepEqual(tbl.jValues, expectedJs);
    assert.equal(tbl.verification.dimensionMatches, true);
    assert.equal(tbl.verification.isOrthogonal, true);
    assert.ok(tbl.verification.rowOrthonormalityMaxError < 1e-12, `row ortho err for ${j1}x${j2}`);
    assert.ok(tbl.verification.colOrthonormalityMaxError < 1e-12, `col ortho err for ${j1}x${j2}`);
    for (const st of tbl.coupledBasis) {
      approx(st.normSq, 1, 1e-13, `state ${st.label} norm^2`);
    }
  }
});

test('M26 vectorCouplingGeometry & Sodium 3p D1/D2 fine structure', () => {
  const p32 = CH8.vectorCouplingGeometry(1, 0.5, 1.5, 1.5);
  const p12 = CH8.vectorCouplingGeometry(1, 0.5, 0.5, 0.5);

  // Exact <L.S> in hbar^2
  approx(p32.lsExpectation, 0.5, 1e-15);
  approx(p12.lsExpectation, -1.0, 1e-15);

  // Exact vector coupling cosine identities
  approx(p32.cosThetaLS, 1 / Math.sqrt(6), 1e-14);
  approx(p32.cosThetaLJ, Math.sqrt(5 / 6), 1e-14);
  approx(p32.cosThetaSJ, Math.sqrt(5) / 3, 1e-14);
  approx(p32.thetaLJRad + p32.thetaSJRad, p32.thetaLSRad, 1e-14, 'theta_LJ + theta_SJ = theta_LS');
  approx(p32.Lmag * Math.sin(p32.thetaLJRad), p32.Smag * Math.sin(p32.thetaSJRad), 1e-14, 'equal precession radii');
  approx(p32.precessionRadiusAroundJ, 1 / Math.sqrt(3), 1e-14);

  // Law of cosines J^2 = L^2 + S^2 + 2 L S cos(theta_LS)
  for (const g of [p32, p12, CH8.vectorCouplingGeometry(2, 0.5, 2.5, 1.5), CH8.vectorCouplingGeometry(2, 0.5, 1.5, -0.5)]) {
    approx(
      g.Lmag * g.Lmag + g.Smag * g.Smag + 2 * g.Lmag * g.Smag * g.cosThetaLS,
      g.Jmag * g.Jmag,
      1e-13,
      'law of cosines'
    );
    approx(g.thetaLJRad + g.thetaSJRad, g.thetaLSRad, 1e-13, 'angle sum');
    approx(g.Lmag * Math.sin(g.thetaLJRad), g.Smag * Math.sin(g.thetaSJRad), 1e-13, 'L_perp = S_perp');
  }

  // Sodium 3p doublet D1/D2 fine structure check
  const na = p32.sodiumDExample;
  approx(na.lambdaD2AirNm, 588.995, 1e-3);
  approx(na.lambdaD1AirNm, 589.5924, 1e-3);
  approx(na.splittingMeV, 2.132, 0.005, 'Na 3p doublet splitting ~2.132 meV');
  approx(na.D2.shiftFromCentroidMeV - na.D1.shiftFromCentroidMeV, na.splittingMeV, 1e-12);
  approx(1.5 * na.xi3pMeV, na.splittingMeV, 1e-12, 'Delta E = (3/2) xi_3p');
  approx(na.centroidShiftMeV, 0, 1e-14, 'statistical-weight centroid conserved');
});

/* ============================================================================
 * M27: Lande g_J Factor, g_s = 2 Magnetic Moment Geometry & Zeeman/Paschen-Back
 * ========================================================================== */
test('M27 landeG: exact spectroscopic values for S, P, D, pure orbital and J=0 states', () => {
  approx(CH8.landeG(0, 0.5, 0.5), 2, 1e-15, '2S_{1/2} -> 2');
  approx(CH8.landeG(1, 0.5, 1.5), 4 / 3, 1e-15, '2P_{3/2} -> 4/3');
  approx(CH8.landeG(1, 0.5, 0.5), 2 / 3, 1e-15, '2P_{1/2} -> 2/3');
  approx(CH8.landeG(2, 0.5, 2.5), 6 / 5, 1e-15, '2D_{5/2} -> 6/5');
  approx(CH8.landeG(2, 0.5, 1.5), 4 / 5, 1e-15, '2D_{3/2} -> 4/5');
  approx(CH8.landeG(2, 0, 2), 1, 1e-15, 'pure orbital -> 1');
  approx(CH8.landeG(1, 1, 0), 0, 1e-15, '3P_0 (j=0) -> 0');

  assert.throws(() => CH8.landeG(1, 0.5, 2.5), /triangle/);
});

test('M27 magneticMomentGeometry: g_s=2 tilts mu away from -J while projection onto J equals -g_J mu_B J/hbar', () => {
  const p32 = CH8.magneticMomentGeometry(1, 0.5, 1.5);
  const p12 = CH8.magneticMomentGeometry(1, 0.5, 0.5);
  const s12 = CH8.magneticMomentGeometry(0, 0.5, 0.5);
  const classical = CH8.magneticMomentGeometry(1, 0.5, 1.5, 1, 1); // if g_s were equal to g_l = 1

  // Exact projection along J: -g_J * sqrt(j(j+1))
  approx(p32.muParallelJ, -(4 / 3) * Math.sqrt(15 / 4), 1e-14);
  approx(p32.muMag, Math.sqrt(7), 1e-14);
  approx(p32.muPerpJ, Math.sqrt(1 / 3), 1e-14);
  approx(p32.cosAngleNegMuJ, Math.sqrt(20 / 21), 1e-14);
  assert.equal(p32.isCollinear, false);
  assert.ok(p32.tiltAngleDeg > 12 && p32.tiltAngleDeg < 13);

  approx(p12.muParallelJ, -(2 / 3) * Math.sqrt(3 / 4), 1e-14);
  approx(p12.muMag, 1, 1e-14);
  approx(p12.muPerpJ, Math.sqrt(2 / 3), 1e-14);
  approx(p12.cosAngleNegMuJ, Math.sqrt(1 / 3), 1e-14);
  assert.equal(p12.isCollinear, false);

  // Pythagorean decomposition |mu|^2 = mu_parallel^2 + mu_perp^2
  for (const m of [p32, p12, s12, classical]) {
    approx(m.muParallelJ * m.muParallelJ + m.muPerpJ * m.muPerpJ, m.muMag * m.muMag, 1e-14);
  }

  // Pure spin (l=0) and hypothetical g_s = g_l = 1 are strictly collinear with -J
  assert.equal(s12.isCollinear, true);
  approx(s12.tiltAngleRad, 0, 1e-14);
  assert.equal(classical.isCollinear, true);
  approx(classical.tiltAngleRad, 0, 1e-14);
});

test('M27 zeemanPaschenBackSpectrum: exact full-matrix eigenproblem, trace=0, weak Zeeman & strong Paschen-Back limits', () => {
  // 1. Exact H * v = E * v and eigenvector orthonormality for l = 0, 1, 2, 3 across all field regimes
  const testConfigs = [
    [0, 1.0, 0.5],
    [1, 1.0, 0.0],
    [1, 1.0, 0.01],
    [1, 1.0, 0.5],
    [1, 1.0, 10.0],
    [1, 1.0, -2.0],
    [1, -1.0, 0.7],
    [2, 1.5, 1.2],
    [3, 0.8, 2.4]
  ];

  for (const [l, xi, B] of testConfigs) {
    const spec = CH8.zeemanPaschenBackSpectrum(l, xi, B);
    const dim = 2 * (2 * l + 1);
    assert.equal(spec.dimension, dim);
    assert.equal(spec.levels.length, dim);
    approx(spec.traceSum, 0, 1e-13, `Tr(H)=0 for l=${l}, xi=${xi}, B=${B}`);

    const H = spec.hamiltonianMatrix;
    for (let k = 0; k < dim; k++) {
      const lv = spec.levels[k];
      const v = lv.fullEigenvector;
      // Verify H * v = E * v
      for (let i = 0; i < dim; i++) {
        let hv = 0;
        for (let j = 0; j < dim; j++) hv += H[i][j] * v[j];
        approx(hv, lv.energy * v[i], 1e-13, `H*v=E*v l=${l}, k=${k}, i=${i}`);
      }
      // Verify orthonormality
      for (let k2 = 0; k2 < dim; k2++) {
        const v2 = spec.levels[k2].fullEigenvector;
        let dot = 0;
        for (let i = 0; i < dim; i++) dot += v[i] * v2[i];
        approx(dot, k === k2 ? 1 : 0, 1e-13, `ortho l=${l}, (${k},${k2})`);
      }
    }
  }

  // 2. Weak-field Anomalous Zeeman limit for l=1 (p-orbital): dE ≈ m_J * g_J * mu_B * B
  const weak = CH8.zeemanPaschenBackSpectrum(1, 1.0, 1e-4);
  assert.equal(weak.regime, 'zeeman');
  for (const lv of weak.levels) {
    approx(lv.energy, lv.weakFieldApprox, 1e-7, `weak Zeeman ${lv.id}`);
    if (lv.jWeak === 1.5) approx(lv.gJWeak, 4 / 3, 1e-15);
    if (lv.jWeak === 0.5) approx(lv.gJWeak, 2 / 3, 1e-15);
  }

  // 3. Strong-field Paschen-Back limit for l=1: E ≈ (m_l + 2 m_s) mu_B B + xi * m_l * m_s
  const strong = CH8.zeemanPaschenBackSpectrum(1, 1.0, 1e4);
  assert.equal(strong.regime, 'paschen-back');
  for (const lv of strong.levels) {
    approx(lv.energy, lv.strongFieldApprox, 1e-3, `strong Paschen-Back ${lv.id}`);
    // Uncoupled basis state purity approaches 1 in strong field
    const maxProb = Math.max(...lv.uncoupledWeights.map((w) => w.probability));
    assert.ok(maxProb > 0.999999, `strong-field state ${lv.id} decoupled, maxProb=${maxProb}`);
  }

  // 4. Zero-field eigenvectors recover exact Clebsch-Gordan weights for l=1 (1 x 1/2)
  const zeroB = CH8.zeemanPaschenBackSpectrum(1, 1.0, 0);
  const blockHalf = zeroB.blocks.find((b) => b.mJ === 0.5);
  const upState = blockHalf.levels[0]; // |J=3/2, M=+1/2>
  approx(upState.energy, 0.5, 1e-15);
  approx(upState.uncoupledWeights[0].probability, 2 / 3, 1e-14); // |0, +1/2> weight = 2/3
  approx(upState.uncoupledWeights[1].probability, 1 / 3, 1e-14); // |+1, -1/2> weight = 1/3

  // 5. Intermediate coupling avoided crossing: for l=1, m_J=-1/2, min gap = sqrt(2)*xi at mu_B*B = xi/2
  const sweep = CH8.zeemanPaschenBackSweep(1, 1.0, 0, 3.0, 300);
  assert.equal(sweep.branches.length, 6);
  const bUp = sweep.branches.find((b) => b.id === 'mJ=-1/2:upper');
  const bLo = sweep.branches.find((b) => b.id === 'mJ=-1/2:lower');
  let minGap = Infinity;
  let minGapB = 0;
  for (let i = 0; i < sweep.fields.length; i++) {
    const gap = bUp.energies[i] - bLo.energies[i];
    if (gap < minGap) {
      minGap = gap;
      minGapB = sweep.fields[i];
    }
  }
  approx(minGapB, 0.5, 1e-12, 'm_J=-1/2 avoided crossing at mu_B B = xi/2');
  approx(minGap, Math.SQRT2, 1e-12, 'm_J=-1/2 minimum gap = sqrt(2) xi');
});
