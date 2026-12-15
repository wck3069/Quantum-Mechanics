import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CH5 = require('../assets/ch5-central-physics.js');
const P3D = require('../assets/qm-physics3d.js');

/* 16 点 Gauss-Legendre 求积节点与权重（[-1, 1] 上对 <= 31 次多项式精确至机器精度） */
const GL16_X = [
  -0.9894009349916499, -0.9445750230732326, -0.8656312023878318, -0.7554044083550030,
  -0.6178762444026438, -0.4580167776572274, -0.2816035507792589, -0.0950125098376374,
   0.0950125098376374,  0.2816035507792589,  0.4580167776572274,  0.6178762444026438,
   0.7554044083550030,  0.8656312023878318,  0.9445750230732326,  0.9894009349916499
];
const GL16_W = [
  0.0271524594117541, 0.0622535239386479, 0.0951585116824928, 0.1246289712555339,
  0.1495959888165767, 0.1691565193950025, 0.1826034150449236, 0.1894506104550685,
  0.1894506104550685, 0.1826034150449236, 0.1691565193950025, 0.1495959888165767,
  0.1246289712555339, 0.0951585116824928, 0.0622535239386479, 0.0271524594117541
];

function simpsonIntegral(fn, a, b, nEven) {
  const h = (b - a) / nEven;
  let s = fn(a) + fn(b);
  for (let i = 1; i < nEven; i++) {
    s += (i % 2 === 1 ? 4 : 2) * fn(a + i * h);
  }
  return (s * h) / 3;
}

/* 变量代换 r = t^2 (dr = 2t dt)，在原点 r = 0 附近自动加密并消除尖点误差，实现 < 1e-12 径向积分精度 */
function radialIntegral(fn, rMax, nEven = 2000) {
  return simpsonIntegral((t) => 2 * t * fn(t * t), 0, Math.sqrt(rMax), nEven);
}

/* ============================================================================
 * M15: 球谐函数与角动量空间量子化
 * ============================================================================ */

test('M15: assocLegendre matches closed-form polynomials across l = 0..4', () => {
  const xs = [-0.85, -0.3, 0, 0.42, 0.91];
  for (const x of xs) {
    const s = Math.sqrt(1 - x * x);
    const s2 = 1 - x * x;
    assert.ok(Math.abs(CH5.assocLegendre(0, 0, x) - 1) < 1e-14);
    assert.ok(Math.abs(CH5.assocLegendre(1, 0, x) - x) < 1e-14);
    assert.ok(Math.abs(CH5.assocLegendre(1, 1, x) - s) < 1e-14);
    assert.ok(Math.abs(CH5.assocLegendre(2, 0, x) - 0.5 * (3 * x * x - 1)) < 1e-14);
    assert.ok(Math.abs(CH5.assocLegendre(2, 1, x) - 3 * x * s) < 1e-14);
    assert.ok(Math.abs(CH5.assocLegendre(2, 2, x) - 3 * s2) < 1e-14);
    assert.ok(Math.abs(CH5.assocLegendre(3, 0, x) - 0.5 * (5 * x * x * x - 3 * x)) < 1e-14);
    assert.ok(Math.abs(CH5.assocLegendre(3, 1, x) - 1.5 * (5 * x * x - 1) * s) < 1e-13);
    assert.ok(Math.abs(CH5.assocLegendre(3, 2, x) - 15 * x * s2) < 1e-13);
    assert.ok(Math.abs(CH5.assocLegendre(3, 3, x) - 15 * s2 * s) < 1e-13);
    assert.ok(Math.abs(CH5.assocLegendre(4, 0, x) - (35 * Math.pow(x, 4) - 30 * x * x + 3) / 8) < 1e-13);
    assert.ok(Math.abs(CH5.assocLegendre(4, 2, x) - 7.5 * (7 * x * x - 1) * s2) < 1e-12);
    assert.ok(Math.abs(CH5.assocLegendre(4, 4, x) - 105 * s2 * s2) < 1e-12);
  }
});

test('M15: all real & complex spherical harmonics for l <= 3 are strictly orthonormal (∫ Y* Y dΩ = δ)', () => {
  const states = [];
  for (let l = 0; l <= 3; l++) {
    for (let m = -l; m <= l; m++) states.push([l, m]);
  }
  assert.equal(states.length, 16);

  const nPhi = 32;
  const dPhi = (2 * Math.PI) / nPhi;

  // Real spherical harmonics: all 16 x 16 inner products
  for (let a = 0; a < states.length; a++) {
    const [l1, m1] = states[a];
    for (let b = a; b < states.length; b++) {
      const [l2, m2] = states[b];
      let sumReal = 0;
      let sumCRe = 0;
      let sumCIm = 0;
      for (let i = 0; i < GL16_X.length; i++) {
        const theta = Math.acos(GL16_X[i]);
        const w = GL16_W[i] * dPhi;
        for (let j = 0; j < nPhi; j++) {
          const phi = j * dPhi;
          const yr1 = CH5.realSphericalHarmonic(l1, m1, theta, phi);
          const yr2 = CH5.realSphericalHarmonic(l2, m2, theta, phi);
          sumReal += yr1 * yr2 * w;

          const yc1 = CH5.complexSphericalHarmonic(l1, m1, theta, phi);
          const yc2 = CH5.complexSphericalHarmonic(l2, m2, theta, phi);
          // (yc1)^* * yc2
          sumCRe += (yc1.re * yc2.re + yc1.im * yc2.im) * w;
          sumCIm += (yc1.re * yc2.im - yc1.im * yc2.re) * w;
        }
      }
      const expected = a === b ? 1 : 0;
      assert.ok(
        Math.abs(sumReal - expected) < 1e-12,
        `Real <Y_${l1},${m1}|Y_${l2},${m2}> expected ${expected}, got ${sumReal}`
      );
      assert.ok(
        Math.hypot(sumCRe - expected, sumCIm) < 1e-12,
        `Complex <Y_${l1}^${m1}|Y_${l2}^${m2}> expected ${expected}, got (${sumCRe}, ${sumCIm})`
      );
    }
  }

  // Also verify l = 4 normalization, Condon-Shortley conjugation, parity, and Unsöld addition theorem
  for (let m = -4; m <= 4; m++) {
    let normR = 0;
    let normC = 0;
    for (let i = 0; i < GL16_X.length; i++) {
      const theta = Math.acos(GL16_X[i]);
      const w = GL16_W[i] * dPhi;
      for (let j = 0; j < nPhi; j++) {
        const phi = j * dPhi;
        const yr = CH5.realSphericalHarmonic(4, m, theta, phi);
        const yc = CH5.complexSphericalHarmonic(4, m, theta, phi);
        normR += yr * yr * w;
        normC += yc.prob * w;
      }
    }
    assert.ok(Math.abs(normR - 1) < 1e-12, `Real Y_4,${m} norm=${normR}`);
    assert.ok(Math.abs(normC - 1) < 1e-12, `Complex Y_4^${m} norm=${normC}`);
  }

  // Condon-Shortley symmetry (Y_l^m)^* = (-1)^m Y_l^{-m}, parity Y_l^m(π-θ, φ+π) = (-1)^l Y_l^m(θ,φ), Unsöld sum
  const testTheta = 1.13;
  const testPhi = 2.07;
  for (let l = 0; l <= 4; l++) {
    let unsSum = 0;
    for (let m = -l; m <= l; m++) {
      const yPos = CH5.complexSphericalHarmonic(l, m, testTheta, testPhi);
      const yNeg = CH5.complexSphericalHarmonic(l, -m, testTheta, testPhi);
      const signM = (Math.abs(m) % 2 === 1) ? -1 : 1;
      assert.ok(Math.abs(yPos.re - signM * yNeg.re) < 1e-13);
      assert.ok(Math.abs(-yPos.im - signM * yNeg.im) < 1e-13);

      const yInv = CH5.complexSphericalHarmonic(l, m, Math.PI - testTheta, testPhi + Math.PI);
      const signL = (l % 2 === 1) ? -1 : 1;
      assert.ok(Math.hypot(yInv.re - signL * yPos.re, yInv.im - signL * yPos.im) < 1e-13);
      unsSum += yPos.prob;
    }
    assert.ok(Math.abs(unsSum - (2 * l + 1) / (4 * Math.PI)) < 1e-13, `Unsöld theorem l=${l}`);
  }
});

test('M15: angularMomentumCone obeys |L|=√(l(l+1))ħ, L_z=mħ, L_⊥, and exact precession half-angle', () => {
  const c11 = CH5.angularMomentumCone(1, 1);
  assert.ok(Math.abs(c11.Lmag - Math.SQRT2) < 1e-14);
  assert.equal(c11.Lz, 1);
  assert.ok(Math.abs(c11.Lperp - 1) < 1e-14);
  assert.ok(Math.abs(c11.thetaDeg - 45) < 1e-12);

  const c20 = CH5.angularMomentumCone(2, 0);
  assert.ok(Math.abs(c20.Lmag - Math.sqrt(6)) < 1e-14);
  assert.equal(c20.Lz, 0);
  assert.ok(Math.abs(c20.Lperp - Math.sqrt(6)) < 1e-14);
  assert.ok(Math.abs(c20.thetaDeg - 90) < 1e-12);

  const c22 = CH5.angularMomentumCone(2, 2);
  assert.ok(Math.abs(c22.Lmag * c22.Lmag - (c22.Lz * c22.Lz + c22.Lperp * c22.Lperp)) < 1e-13);
  assert.ok(Math.abs(c22.thetaDeg - (Math.acos(2 / Math.sqrt(6)) * 180) / Math.PI) < 1e-12);

  // Spin-1/2 Larmor cone compatibility with qm-physics3d.js (54.73561°)
  const cSpin = CH5.angularMomentumCone(0.5, 0.5);
  assert.ok(Math.abs(cSpin.thetaDeg - 54.735610317245346) < 1e-10);
});

/* ============================================================================
 * M16: 氢原子 3D 解析波函数（n <= 4）与电子云采样
 * ============================================================================ */

test('M16: all 10 hydrogen radial wavefunctions (n <= 4) are normalized, mutually orthogonal, and inherit qm-physics3d', () => {
  // 1. Exact agreement with existing qm-physics3d.js for n <= 3 & l <= 2
  for (const [n, l] of [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [3, 2]]) {
    for (const r of [0, 0.3, 1.7, 4.2, 11.5]) {
      assert.ok(
        Math.abs(CH5.radialR(n, l, r, 1) - P3D.radialR(n, l, r)) < 1e-13,
        `R_${n}${l}(${r}) must match qm-physics3d.js`
      );
    }
  }
  for (let l = 0; l <= 2; l++) {
    for (let m = -l; m <= l; m++) {
      const th = 0.87, ph = 1.93;
      assert.ok(
        Math.abs(CH5.realSphericalHarmonic(l, m, th, ph) - P3D.realSphericalHarmonic(l, m, Math.cos(th), ph)) < 1e-14
      );
    }
  }

  // 2. Normalization ∫_0^∞ r^2 |R_{nl}(r; Z)|^2 dr = 1 for ALL 10 states (n = 1..4)
  const all10 = [
    [1, 0, 28],
    [2, 0, 50], [2, 1, 50],
    [3, 0, 80], [3, 1, 80], [3, 2, 80],
    [4, 0, 120], [4, 1, 120], [4, 2, 120], [4, 3, 120]
  ];
  for (const [n, l, rMax] of all10) {
    const norm = radialIntegral((r) => CH5.radialProbDensity(n, l, r, 1), rMax, 2400);
    assert.ok(
      Math.abs(norm - 1) < 1e-11,
      `R_${n}${l} (Z=1) radial normalization expected 1, got ${norm}`
    );
    // Also verify Z = 2 (He+)
    const normHe = radialIntegral((r) => CH5.radialProbDensity(n, l, r, 2), rMax / 2, 2400);
    assert.ok(
      Math.abs(normHe - 1) < 1e-11,
      `R_${n}${l} (Z=2) radial normalization expected 1, got ${normHe}`
    );
  }

  // 3. Radial orthogonality for same l, different n
  const orthoPairs = [
    [1, 2, 0], [1, 3, 0], [1, 4, 0], [2, 3, 0], [2, 4, 0], [3, 4, 0],
    [2, 3, 1], [2, 4, 1], [3, 4, 1],
    [3, 4, 2]
  ];
  for (const [n1, n2, l] of orthoPairs) {
    const ov = radialIntegral(
      (r) => r * r * CH5.radialR(n1, l, r, 1) * CH5.radialR(n2, l, r, 1),
      130,
      2400
    );
    assert.ok(Math.abs(ov) < 1e-11, `<R_${n1}${l}|R_${n2}${l}> expected 0, got ${ov}`);
  }
});

test('M16: psi3D supports Three.js y-up default and zUp option; sampleOrbitalCloud obeys nodes, signs & determinism', () => {
  // Default y-up matches qm-physics3d.js
  assert.ok(Math.abs(CH5.psi3D(2, 1, 0, 0.5, 1.8, -0.7, 1) - P3D.psi3D(2, 1, 0, 0.5, 1.8, -0.7)) < 1e-14);
  // 2p_z under y-up vanishes on y=0 plane; under zUp=true vanishes on z=0 plane
  assert.ok(Math.abs(CH5.psi3D(2, 1, 0, 1.5, 0, 0.8, 1)) < 1e-15);
  assert.ok(Math.abs(CH5.psi3D(2, 1, 0, 1.5, 0.8, 0, 1, { zUp: true })) < 1e-15);
  assert.ok(CH5.psi3D(2, 1, 0, 0, 0, 2.0, 1, { zUp: true }) > 0);

  // Determinism & nodal metadata
  const cA = CH5.sampleOrbitalCloud(4, 2, 1, 400, 777);
  const cB = CH5.sampleOrbitalCloud(4, 2, 1, 400, 777);
  assert.deepEqual(cA, cB);
  assert.equal(cA.radialNodes, 1);
  assert.equal(cA.angularNodes, 2);
  assert.equal(cA.totalNodes, 3);
  assert.equal(cA.points.length, 400);

  // 2p_z: y = 0 nodal plane, +ψ in y > 0, -ψ in y < 0
  const cloud2pz = CH5.sampleOrbitalCloud(2, 1, 0, 900, 2026);
  assert.equal(cloud2pz.radialNodes, 0);
  assert.equal(cloud2pz.angularNodes, 1);
  let nearEq = 0;
  for (const pt of cloud2pz.points) {
    assert.ok(pt.bright >= 0.12 && pt.bright <= 1);
    if (pt.y > 1e-6) assert.equal(pt.sign, 1);
    if (pt.y < -1e-6) assert.equal(pt.sign, -1);
    if (Math.abs(pt.cosTheta) < 0.04) nearEq++;
  }
  assert.ok(nearEq < 14, `2p_z equatorial node depletion failed (${nearEq}/900)`);

  // 2s: spherical radial node at r = 2 a0, +ψ inside, -ψ outside
  const cloud2s = CH5.sampleOrbitalCloud(2, 0, 0, 1000, 2026);
  assert.equal(cloud2s.radialNodes, 1);
  assert.equal(cloud2s.angularNodes, 0);
  let inner = 0, outer = 0, rSum = 0;
  for (const pt of cloud2s.points) {
    const r = Math.hypot(pt.x, pt.y, pt.z);
    rSum += r;
    if (r < 1.999) { assert.equal(pt.sign, 1); inner++; }
    else if (r > 2.001) { assert.equal(pt.sign, -1); outer++; }
  }
  assert.ok(inner > 25 && outer > 650);
  // Statistical mean radius close to analytical <r>_{2s} = 6 a_0
  assert.ok(Math.abs(rSum / cloud2s.points.length - 6.0) < 0.35);

  // 3d_z^2: conical nodal surfaces at 3 cos^2θ - 1 = 0
  const cloud3dz2 = CH5.sampleOrbitalCloud(3, 2, 0, 900, 2026);
  for (const pt of cloud3dz2.points) {
    const val = 3 * pt.cosTheta * pt.cosTheta - 1;
    if (val > 1e-5) assert.equal(pt.sign, 1);
    else if (val < -1e-5) assert.equal(pt.sign, -1);
  }

  // 4f_z^3 (4, 3, 0): sign of every sampled point matches psi3D
  const cloud4f = CH5.sampleOrbitalCloud(4, 3, 0, 600, 2026);
  assert.equal(cloud4f.radialNodes, 0);
  assert.equal(cloud4f.angularNodes, 3);
  for (const pt of cloud4f.points) {
    const psiVal = CH5.psi3D(4, 3, 0, pt.x, pt.y, pt.z, 1);
    if (Math.abs(psiVal) > 1e-10) {
      assert.equal(pt.sign, psiVal > 0 ? 1 : -1);
    }
  }

  // Right-handed chirality check: phys (X, Y, Z) -> world (X, Z, -Y) => xHat × yHat = +zHat
  // For 2p_y (l=1, m=-1, proportional to sin(theta)*sin(phi) = Y_phys/r), +Y_phys lies at world (0, 0, -2)
  assert.ok(CH5.psi3D(2, 1, -1, 0, 0, -2.0, 1) > 0, '2p_y must be positive along phys +Y (world -z)');
  assert.ok(CH5.psi3D(2, 1, -1, 0, 0, 2.0, 1) < 0, '2p_y must be negative along phys -Y (world +z)');
  // Complex |2,1,+1> mode carries azimuthal phase & is consistent with right-handed coords
  const cComp = CH5.sampleOrbitalCloud(2, 1, 1, 300, 2026, { complex: true });
  assert.equal(cComp.points.length, 300);
  assert.ok(cComp.points.every((p) => typeof p.phase === 'number' && Number.isFinite(p.phase)));
});

/* ============================================================================
 * M17: 有效势、径向期望与三维球方势阱
 * ============================================================================ */

test('M17: hydrogenExpectations matches analytical formulas, numerical quadrature, and exact rMostProb', () => {
  // Circular states: rMostProb = n^2 / Z (1s=1, 2p=4, 3d=9, 4f=16)
  assert.equal(CH5.hydrogenExpectations(1, 0, 1).rMostProb, 1);
  assert.equal(CH5.hydrogenExpectations(2, 1, 1).rMostProb, 4);
  assert.equal(CH5.hydrogenExpectations(3, 2, 1).rMostProb, 9);
  assert.equal(CH5.hydrogenExpectations(4, 3, 1).rMostProb, 16);

  // 2s exact most probable radius 3 + √5 and radial node at r = 2
  const exp2s = CH5.hydrogenExpectations(2, 0, 1);
  assert.ok(Math.abs(exp2s.rMostProb - (3 + Math.sqrt(5))) < 1e-11);
  assert.equal(exp2s.radialNodeRadii.length, 1);
  assert.ok(Math.abs(exp2s.radialNodeRadii[0] - 2) < 1e-12);

  // 3s radial nodes at (9 ± 3√3)/2
  const exp3s = CH5.hydrogenExpectations(3, 0, 1);
  assert.equal(exp3s.radialNodeRadii.length, 2);
  assert.ok(Math.abs(exp3s.radialNodeRadii[0] - (9 - 3 * Math.sqrt(3)) / 2) < 1e-11);
  assert.ok(Math.abs(exp3s.radialNodeRadii[1] - (9 + 3 * Math.sqrt(3)) / 2) < 1e-11);

  // Cross-check analytical <r>, <r^2>, <1/r>, <1/r^2> against numerical integration for all 10 states
  for (let n = 1; n <= 4; n++) {
    for (let l = 0; l < n; l++) {
      const e = CH5.hydrogenExpectations(n, l, 1);
      const rMax = 130;
      const numR = radialIntegral((r) => r * CH5.radialProbDensity(n, l, r, 1), rMax, 2400);
      const numR2 = radialIntegral((r) => r * r * CH5.radialProbDensity(n, l, r, 1), rMax, 2400);
      const numInvR = radialIntegral(
        (r) => (r > 0 ? CH5.radialProbDensity(n, l, r, 1) / r : 0),
        rMax, 2400
      );
      const numInvR2 = radialIntegral(
        (r) => { const rv = CH5.radialR(n, l, r, 1); return rv * rv; },
        rMax, 2400
      );
      assert.ok(Math.abs(numR - e.rMean) < 1e-9, `<r> for (${n},${l}): ${numR} vs ${e.rMean}`);
      assert.ok(Math.abs(numR2 - e.r2Mean) < 1e-8, `<r^2> for (${n},${l}): ${numR2} vs ${e.r2Mean}`);
      assert.ok(Math.abs(numInvR - e.invRMean) < 1e-9, `<1/r> for (${n},${l}): ${numInvR} vs ${e.invRMean}`);
      assert.ok(Math.abs(numInvR2 - e.invR2Mean) < 1e-9, `<1/r^2> for (${n},${l}): ${numInvR2} vs ${e.invR2Mean}`);
    }
  }
});

test('M17: effectivePotential minimum and 3D spherical well s-state π/2 critical threshold & roots', () => {
  // Effective potential minimum at r_min = l(l+1)/Z, V_min = -Z^2 / (2 l(l+1))
  for (const [l, Z] of [[1, 1], [2, 1], [2, 3], [3, 2]]) {
    const rMin = (l * (l + 1)) / Z;
    const vMin = -(Z * Z) / (2 * l * (l + 1));
    assert.ok(Math.abs(CH5.effectivePotential(rMin, l, Z) - vMin) < 1e-14);
    assert.ok(CH5.effectivePotential(rMin * 0.9, l, Z) > vMin);
    assert.ok(CH5.effectivePotential(rMin * 1.1, l, Z) > vMin);
  }

  // 3D spherical square well: critical threshold z0_c = π/2, V0 a^2 = π^2 ħ^2 / (8 m)
  const m = 1.5, hbar = 1.2, a = 2.0;
  const V0Crit = (Math.PI * Math.PI * hbar * hbar) / (8 * m * a * a);

  const sub = CH5.solveSphericalWellSStates(V0Crit * 0.98, a, m, hbar);
  assert.ok(Math.abs(sub.z0Critical - Math.PI / 2) < 1e-15);
  assert.ok(Math.abs(sub.V0a2Critical - (Math.PI * Math.PI * hbar * hbar) / (8 * m)) < 1e-14);
  assert.equal(sub.hasBoundState, false);
  assert.equal(sub.boundCount, 0);

  const exactCrit = CH5.solveSphericalWellSStates(V0Crit, a, m, hbar);
  assert.equal(exactCrit.boundCount, 0);

  const justAbove = CH5.solveSphericalWellSStates(V0Crit * 1.02, a, m, hbar);
  assert.equal(justAbove.hasBoundState, true);
  assert.equal(justAbove.boundCount, 1);
  assert.ok(justAbove.levels[0].energy < 0 && justAbove.levels[0].energy > -justAbove.V0);
  assert.ok(justAbove.levels[0].residual < 1e-12);

  // Exact bound-state count transitions at z0 = (k - 1/2) π
  const makeV0ForZ0 = (z0) => (z0 * z0 * hbar * hbar) / (2 * m * a * a);
  assert.equal(CH5.solveSphericalWellSStates(makeV0ForZ0(Math.PI), a, m, hbar).boundCount, 1);
  assert.equal(CH5.solveSphericalWellSStates(makeV0ForZ0(1.49 * Math.PI), a, m, hbar).boundCount, 1);
  assert.equal(CH5.solveSphericalWellSStates(makeV0ForZ0(1.51 * Math.PI), a, m, hbar).boundCount, 2);
  assert.equal(CH5.solveSphericalWellSStates(makeV0ForZ0(3.7 * Math.PI), a, m, hbar).boundCount, 4);

  // Verify transcendental equation & strict energy ordering
  const multi = CH5.solveSphericalWellSStates(makeV0ForZ0(3.7 * Math.PI), a, m, hbar);
  for (let i = 0; i < multi.levels.length; i++) {
    const lv = multi.levels[i];
    const lhs = lv.xi * (Math.cos(lv.xi) / Math.sin(lv.xi));
    const rhs = -Math.sqrt(multi.z0 * multi.z0 - lv.xi * lv.xi);
    assert.ok(Math.abs(lhs - rhs) < 1e-12, `Root ${i + 1} residual ${Math.abs(lhs - rhs)}`);
    assert.ok(lv.residual < 1e-12);
    if (i > 0) assert.ok(lv.energy > multi.levels[i - 1].energy);
  }

  // Deep well limit z0 = 200 approaches infinite spherical well E_k + V0 -> k^2 π^2 ħ^2 / (2 m a^2)
  const deep = CH5.solveSphericalWellSStates(makeV0ForZ0(200), a, m, hbar);
  const infGround = (Math.PI * Math.PI * hbar * hbar) / (2 * m * a * a);
  assert.ok(Math.abs(deep.levels[0].energyAboveBottom / infGround - 1) < 0.011);
});

/* ============================================================================
 * M18: 氢原子光谱与正常塞曼效应
 * ============================================================================ */

test('M18: hydrogenEnergyEv and spectralTransition cover Lyman/Balmer/Paschen/Brackett with exact wavelengths & RGB', () => {
  assert.ok(Math.abs(CH5.hydrogenEnergyEv(1, 1) - (-13.605693122994)) < 1e-10);
  assert.ok(Math.abs(CH5.hydrogenEnergyEv(2, 1) - (-13.605693122994 / 4)) < 1e-10);
  assert.ok(Math.abs(CH5.hydrogenEnergyEv(2, 2) - (-13.605693122994)) < 1e-10);

  const lyA = CH5.spectralTransition(2, 1);
  assert.equal(lyA.series, 'Lyman');
  assert.equal(lyA.visible, false);
  assert.equal(lyA.band, 'UV');
  assert.ok(Math.abs(lyA.wavelengthNm - 121.502) < 0.01);

  const hA = CH5.spectralTransition(3, 2);
  assert.equal(hA.series, 'Balmer');
  assert.equal(hA.visible, true);
  assert.equal(hA.band, 'Visible');
  assert.ok(Math.abs(hA.wavelengthNm - 656.112) < 0.02);
  assert.ok(hA.rgb.r > 200 && hA.rgb.g === 0 && hA.rgb.b === 0, 'Hα should be bright red');

  const hB = CH5.spectralTransition(4, 2);
  assert.equal(hB.series, 'Balmer');
  assert.equal(hB.visible, true);
  assert.ok(Math.abs(hB.wavelengthNm - 486.009) < 0.02);
  assert.ok(hB.rgb.b > 200 && hB.rgb.g > 180, 'Hβ should be cyan-blue');

  const paA = CH5.spectralTransition(4, 3);
  assert.equal(paA.series, 'Paschen');
  assert.equal(paA.visible, false);
  assert.equal(paA.band, 'IR');
  assert.ok(Math.abs(paA.wavelengthNm - 1874.606) < 0.05);

  const brA = CH5.spectralTransition(5, 4);
  assert.equal(brA.series, 'Brackett');
  assert.equal(brA.visible, false);
  assert.ok(Math.abs(brA.wavelengthNm - 4050.076) < 0.1);

  // Exact Rydberg identity: ν~ = 1/λ = ΔE / hc
  assert.ok(Math.abs(hA.wavenumberCmInv - 1e7 / hA.wavelengthNm) < 1e-9);
});

test('M18: normalZeemanSplitting ALWAYS splits into strictly 3 equally spaced lines independent of l', () => {
  const B = 2.5; // Tesla
  const expectedLarmor = (CH5.CONSTANTS.MU_B_J_T * B) / CH5.CONSTANTS.H_J_S;

  const cases = [
    [2, 1, 1, 0, 3],   // 2p -> 1s (3 components)
    [3, 0, 2, 1, 3],   // 3s -> 2p (3 components)
    [3, 2, 2, 1, 9],   // 3d -> 2p (9 components)
    [4, 3, 3, 2, 15],  // 4f -> 3d (15 components)
    [4, 1, 3, 2, 9]    // 4p -> 3d (9 components)
  ];

  for (const [nHi, lHi, nLo, lLo, expectedTransitions] of cases) {
    const z = CH5.normalZeemanSplitting(nHi, lHi, nLo, lLo, B);
    assert.equal(z.dipoleAllowed, true);
    assert.equal(z.transitions.length, expectedTransitions);
    assert.equal(z.lineCount, 3, `Normal Zeeman for (${nHi},${lHi})->(${nLo},${lLo}) must produce exactly 3 lines`);
    assert.equal(z.distinctLines.length, 3);

    // Every single component satisfies Δm ∈ {-1, 0, +1}
    for (const tr of z.transitions) {
      assert.ok(tr.deltaM === -1 || tr.deltaM === 0 || tr.deltaM === 1);
    }

    // Strict equidistant triplet Δν = -μ_B B/h, 0, +μ_B B/h regardless of l
    const [lineMinus, lineZero, linePlus] = z.distinctLines;
    assert.ok(Math.abs(lineMinus.deltaFreqHz + expectedLarmor) < 1e-3);
    assert.ok(Math.abs(lineZero.deltaFreqHz) < 1e-9);
    assert.ok(Math.abs(linePlus.deltaFreqHz - expectedLarmor) < 1e-3);
    const gap1 = lineZero.deltaFreqHz - lineMinus.deltaFreqHz;
    const gap2 = linePlus.deltaFreqHz - lineZero.deltaFreqHz;
    assert.ok(Math.abs(gap1 - gap2) < 1e-3);
    assert.ok(Math.abs(gap1 - expectedLarmor) < 1e-3);
  }

  // Zero field collapses to 1 line; dipole-forbidden Δl = 0 returns dipoleAllowed = false
  const z0 = CH5.normalZeemanSplitting(3, 2, 2, 1, 0);
  assert.equal(z0.lineCount, 1);
  const zForb = CH5.normalZeemanSplitting(3, 1, 2, 1, B);
  assert.equal(zForb.dipoleAllowed, false);
  assert.equal(zForb.transitions.length, 0);
});

test('UMD: ch5-central-physics mounts cleanly on browser window.QM_CH5_PHYSICS', () => {
  const src = fs.readFileSync(path.join(__dirname, '../assets/ch5-central-physics.js'), 'utf8');
  const sandbox = { Math, Number, Array, Float64Array, Object, String, Error };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(src, sandbox);
  assert.ok(sandbox.window.QM_CH5_PHYSICS);
  assert.equal(typeof sandbox.window.QM_CH5_PHYSICS.radialR, 'function');
  assert.equal(typeof sandbox.window.QM_CH5_PHYSICS.normalZeemanSplitting, 'function');
  assert.ok(Math.abs(sandbox.window.QM_CH5_PHYSICS.radialR(1, 0, 0) - 2) < 1e-14);
});

