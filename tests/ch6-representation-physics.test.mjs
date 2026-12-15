import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CH6 = require('../assets/ch6-representation-physics.js');

/* 朴素 O(N^2) DFT 参考实现，用于交叉验证基-2 Cooley-Tukey FFT */
function naiveDft(re, im, inverse = false) {
  const N = re.length;
  const outRe = new Float64Array(N);
  const outIm = new Float64Array(N);
  const sign = inverse ? 1 : -1;
  for (let k = 0; k < N; k++) {
    let sr = 0, si = 0;
    for (let n = 0; n < N; n++) {
      const ang = (sign * 2 * Math.PI * k * n) / N;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      sr += re[n] * ca - im[n] * sa;
      si += re[n] * sa + im[n] * ca;
    }
    outRe[k] = inverse ? sr / N : sr;
    outIm[k] = inverse ? si / N : si;
  }
  return { re: outRe, im: outIm };
}

/* ============================================================================
 * M19: 狄拉克符号与幺正表象变换
 * ============================================================================ */

test('M19: innerProduct & outerProduct obey Dirac Hermitian symmetry, projector idempotence, and completeness', () => {
  const { c, innerProduct, outerProduct, matMul, matVec, matTrace, matDag, cAbs, cSub, unitaryRotation3D } = CH6;

  const psi = [c(0.6, 0.2), c(-0.3, 0.7), c(0.1, -0.2)];
  const phi = [c(-0.4, 0.5), c(0.2, -0.1), c(0.8, 0.3)];

  // <phi|psi> = <psi|phi>*
  const ip1 = innerProduct(phi, psi);
  const ip2 = innerProduct(psi, phi);
  assert.ok(Math.abs(ip1.re - ip2.re) < 1e-14);
  assert.ok(Math.abs(ip1.im + ip2.im) < 1e-14);

  // Associativity: (|psi><phi|)|chi> = |psi> <phi|chi>
  const chi = [c(0.5, -0.4), c(0.3, 0.6), c(-0.2, 0.1)];
  const op = outerProduct(psi, phi);
  const lhs = matVec(op, chi);
  const scalar = innerProduct(phi, chi);
  for (let i = 0; i < 3; i++) {
    const rhsI = CH6.cMul(psi[i], scalar);
    assert.ok(cAbs(cSub(lhs[i], rhsI)) < 1e-14);
  }

  // Completeness Σ_k |e_k><e_k| = I_3 & projector idempotence P_k^2 = P_k, P_k† = P_k, Tr(P_k) = 1
  const U3 = unitaryRotation3D(0.73, 1.19, -0.58);
  const sumP = [
    [c(0, 0), c(0, 0), c(0, 0)],
    [c(0, 0), c(0, 0), c(0, 0)],
    [c(0, 0), c(0, 0), c(0, 0)]
  ];
  for (let col = 0; col < 3; col++) {
    const ek = [U3[0][col], U3[1][col], U3[2][col]];
    const Pk = outerProduct(ek, ek);
    const Pk2 = matMul(Pk, Pk);
    const PkDag = matDag(Pk);
    assert.ok(Math.abs(matTrace(Pk).re - 1) < 1e-14);
    assert.ok(Math.abs(matTrace(Pk).im) < 1e-14);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        assert.ok(cAbs(cSub(Pk2[i][j], Pk[i][j])) < 1e-14);
        assert.ok(cAbs(cSub(PkDag[i][j], Pk[i][j])) < 1e-14);
        sumP[i][j] = CH6.cAdd(sumP[i][j], Pk[i][j]);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const id = i === j ? 1 : 0;
      assert.ok(cAbs(cSub(sumP[i][j], c(id, 0))) < 1e-14, 'Completeness Σ|e_k><e_k| = I');
    }
  }
});

test('M19: 2D and 3D unitary representation transformations strictly preserve inner products, trace, eigenvalues & expectation', () => {
  const { c, unitaryRotation2D, unitaryRotation3D, transformRepresentation, innerProduct, matVec, normalizeKet } = CH6;

  // --- 2D complex Hermitian observable under U(2) ---
  const U2 = unitaryRotation2D(1.27, -0.83, 2.14);
  const ket2 = normalizeKet([c(0.5, -0.3), c(0.4, 0.7)]);
  const phi2 = normalizeKet([c(-0.2, 0.6), c(0.7, -0.1)]);
  // Hermitian A2 = 2 I + 1.5 σ_x - 0.8 σ_y + 1.1 σ_z (exact eigenvalues 2 ± √(1.5^2 + 0.8^2 + 1.1^2) = 2 ± √4.1)
  const A2 = [
    [c(3.1, 0), c(1.5, 0.8)],
    [c(1.5, -0.8), c(0.9, 0)]
  ];
  const res2 = transformRepresentation(U2, ket2, A2);
  assert.ok(res2.unitarityErr < 1e-14, `2D unitarityErr=${res2.unitarityErr}`);
  assert.ok(Math.abs(res2.normBefore - 1) < 1e-14);
  assert.ok(Math.abs(res2.normAfter - 1) < 1e-14);
  assert.ok(res2.traceDiff < 1e-14, `2D traceDiff=${res2.traceDiff}`);
  assert.ok(res2.expDiff < 1e-14, `2D expDiff=${res2.expDiff}`);
  assert.ok(Math.abs(res2.expBefore.im) < 1e-14 && Math.abs(res2.expAfter.im) < 1e-14);
  assert.ok(res2.maxEigDiff < 1e-14, `2D maxEigDiff=${res2.maxEigDiff}`);
  assert.ok(Math.abs(res2.eigsBefore[0] - (2 - Math.sqrt(4.1))) < 1e-13);
  assert.ok(Math.abs(res2.eigsBefore[1] - (2 + Math.sqrt(4.1))) < 1e-13);

  // Two-state inner product invariance <phi'|psi'> = <phi|psi>
  const ip2Before = innerProduct(phi2, ket2);
  const ip2After = innerProduct(matVec(U2, phi2), res2.ketPrime);
  assert.ok(CH6.cAbs(CH6.cSub(ip2Before, ip2After)) < 1e-14);

  // --- 3D complex Hermitian observable under Wigner D^(1)(α, β, γ) ---
  const U3 = unitaryRotation3D(0.91, 1.43, -1.77);
  const ket3 = normalizeKet([c(0.4, 0.3), c(-0.5, 0.2), c(0.3, -0.6)]);
  const phi3 = normalizeKet([c(0.2, -0.5), c(0.6, 0.1), c(-0.3, 0.4)]);
  const A3 = [
    [c(2.5, 0), c(0.7, -0.4), c(-0.3, 0.8)],
    [c(0.7, 0.4), c(-1.0, 0), c(0.9, -0.5)],
    [c(-0.3, -0.8), c(0.9, 0.5), c(0.5, 0)]
  ];
  const res3 = transformRepresentation(U3, ket3, A3);
  assert.ok(res3.unitarityErr < 1e-14, `3D unitarityErr=${res3.unitarityErr}`);
  assert.ok(Math.abs(res3.normBefore - res3.normAfter) < 1e-14);
  assert.ok(res3.traceDiff < 1e-14, `3D traceDiff=${res3.traceDiff}`);
  assert.ok(res3.expDiff < 1e-14, `3D expDiff=${res3.expDiff}`);
  assert.ok(res3.maxEigDiff < 1e-13, `3D maxEigDiff=${res3.maxEigDiff}`);
  // Sum of eigenvalues equals trace
  const eigSum = res3.eigsAfter.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(eigSum - res3.traceBefore.re) < 1e-13);
  const ip3Before = innerProduct(phi3, ket3);
  const ip3After = innerProduct(matVec(U3, phi3), res3.ketPrime);
  assert.ok(CH6.cAbs(CH6.cSub(ip3Before, ip3After)) < 1e-14);
});

/* ============================================================================
 * M20: 坐标表象与动量表象傅里叶对偶（基-2 FFT）
 * ============================================================================ */

test('M20: fft1D matches naive DFT and achieves < 1e-14 round-trip precision for 256 and 512 points', () => {
  // Cross-check against O(N^2) DFT on N = 64
  const nRef = 64;
  const r64 = new Float64Array(nRef);
  const i64 = new Float64Array(nRef);
  for (let k = 0; k < nRef; k++) {
    r64[k] = Math.cos(0.37 * k) + 0.5 * Math.sin(1.91 * k);
    i64[k] = Math.sin(0.63 * k) - 0.3 * Math.cos(2.41 * k);
  }
  const fastF = CH6.fft1D(r64, i64, false);
  const slowF = naiveDft(r64, i64, false);
  for (let k = 0; k < nRef; k++) {
    assert.ok(Math.hypot(fastF.re[k] - slowF.re[k], fastF.im[k] - slowF.im[k]) < 1e-12);
  }

  // Round-trip for N = 256 and N = 512
  for (const N of [256, 512]) {
    const re = new Float64Array(N);
    const im = new Float64Array(N);
    for (let k = 0; k < N; k++) {
      re[k] = Math.exp(-0.0005 * (k - N / 2) * (k - N / 2)) * Math.cos(0.29 * k);
      im[k] = Math.exp(-0.0008 * (k - N / 3) * (k - N / 3)) * Math.sin(0.53 * k);
    }
    const fwd = CH6.fft1D(re, im, false);
    const bwd = CH6.fft1D(fwd.re, fwd.im, true);
    let maxErr = 0;
    for (let k = 0; k < N; k++) {
      const e = Math.hypot(bwd.re[k] - re[k], bwd.im[k] - im[k]);
      if (e > maxErr) maxErr = e;
    }
    assert.ok(maxErr < 1e-14, `fft1D round-trip N=${N} maxErr=${maxErr}`);
  }

  // Non-power-of-2 guard
  assert.throws(() => CH6.fft1D([1, 2, 3], [0, 0, 0]), /power-of-2/);
});

test('M20: positionToMomentum <-> momentumToPosition exact round-trip (< 1e-12), Parseval, analytical Gaussian & uncertainty', () => {
  const N = 512;
  const L = 40;
  const xArr = CH6.makeCenteredGrid(N, L);

  // 1. Analytical displaced & boosted Gaussian benchmark (both magnitude AND complex phase!)
  const sigma = 0.85, x0 = 1.3, p0 = -2.1, hbar = 1.5;
  const gWave = CH6.presetWavefunction('gaussian', xArr, { sigma, x0, p0, hbar });
  const gMom = CH6.positionToMomentum(xArr, gWave.re, gWave.im, hbar);

  assert.ok(Math.abs(gMom.normX - 1) < 1e-13);
  assert.ok(Math.abs(gMom.normP - 1) < 1e-13);
  assert.ok(gMom.parsevalErr < 1e-14, `Gaussian parsevalErr=${gMom.parsevalErr}`);
  assert.ok(Math.abs(gMom.deltaX - sigma) < 1e-10);
  assert.ok(Math.abs(gMom.deltaP - hbar / (2 * sigma)) < 1e-10);
  assert.ok(Math.abs(gMom.uncertaintyProduct - 0.5 * hbar) < 1e-10, 'Gaussian saturates Δx Δp = ħ/2');
  assert.ok(Math.abs(gMom.meanX - x0) < 1e-10);
  assert.ok(Math.abs(gMom.meanP - p0) < 1e-10);

  // Compare numerical φ(p) pointwise against exact analytical complex Fourier transform
  const pre = Math.pow((2 * sigma * sigma) / (Math.PI * hbar * hbar), 0.25);
  let maxAnalyticErr = 0;
  for (let k = 0; k < N; k++) {
    const p = gMom.pArr[k];
    const dp = p - p0;
    const env = pre * Math.exp(-(sigma * sigma * dp * dp) / (hbar * hbar));
    const phase = -(dp * x0) / hbar;
    const exRe = env * Math.cos(phase);
    const exIm = env * Math.sin(phase);
    const err = Math.hypot(gMom.re[k] - exRe, gMom.im[k] - exIm);
    if (err > maxAnalyticErr) maxAnalyticErr = err;
  }
  assert.ok(maxAnalyticErr < 1e-11, `Gaussian analytical φ(p) maxErr=${maxAnalyticErr}`);

  // 2. Round-trip (< 1e-12), Parseval (< 1e-14), and Heisenberg Δx Δp >= ħ/2 across all 4 presets (N = 256 & 512)
  const presets = [
    ['gaussian', { sigma: 1.1, x0: -0.8, p0: 1.4, hbar: 1.0 }],
    ['square', { width: 3.2, x0: 0.5, p0: -1.0, hbar: 1.0 }],
    ['doublePeak', { sigma: 0.65, separation: 4.0, phase: 0.7, p0: 0.6, hbar: 1.0 }],
    ['well', { n: 3, width: 6.0, x0: 0.0, p0: 0.0, hbar: 1.0 }]
  ];

  for (const gridN of [256, 512]) {
    const xg = CH6.makeCenteredGrid(gridN, 32);
    for (const [kind, params] of presets) {
      const wf = CH6.presetWavefunction(kind, xg, params);
      const mom = CH6.positionToMomentum(xg, wf.re, wf.im, params.hbar);
      const rec = CH6.momentumToPosition(mom.pArr, mom.re, mom.im, params.hbar);

      assert.ok(mom.parsevalErr < 1e-14, `${kind} (N=${gridN}) forward parsevalErr=${mom.parsevalErr}`);
      assert.ok(rec.parsevalErr < 1e-14, `${kind} (N=${gridN}) inverse parsevalErr=${rec.parsevalErr}`);
      assert.ok(
        mom.uncertaintyProduct >= 0.5 * params.hbar - 1e-9,
        `${kind} (N=${gridN}) Heisenberg ΔxΔp=${mom.uncertaintyProduct}`
      );

      let maxRoundTripErr = 0;
      for (let j = 0; j < gridN; j++) {
        assert.ok(Math.abs(rec.xArr[j] - xg[j]) < 1e-12);
        const e = Math.hypot(rec.re[j] - wf.re[j], rec.im[j] - wf.im[j]);
        if (e > maxRoundTripErr) maxRoundTripErr = e;
      }
      assert.ok(
        maxRoundTripErr < 1e-12,
        `${kind} (N=${gridN}) FFT round-trip error expected < 1e-12, got ${maxRoundTripErr}`
      );
    }
  }

  // 3. Physical momentum signature of infinite well n = 3 state: twin peaks at p ≈ ±3πħ/L
  const Lwell = 6.0;
  const well3 = CH6.presetWavefunction('well', xArr, { n: 3, width: Lwell, hbar: 1 });
  const wellMom = CH6.positionToMomentum(xArr, well3.re, well3.im, 1);
  let peakPosP = 0, peakPosVal = -1;
  let peakNegP = 0, peakNegVal = -1;
  for (let k = 0; k < N; k++) {
    if (wellMom.pArr[k] > 0 && wellMom.prob[k] > peakPosVal) {
      peakPosVal = wellMom.prob[k];
      peakPosP = wellMom.pArr[k];
    }
    if (wellMom.pArr[k] < 0 && wellMom.prob[k] > peakNegVal) {
      peakNegVal = wellMom.prob[k];
      peakNegP = wellMom.pArr[k];
    }
  }
  const pTarget = (3 * Math.PI) / Lwell;
  assert.ok(Math.abs(peakPosP - pTarget) < 0.25, `Well n=3 +p peak ${peakPosP} vs ${pTarget}`);
  assert.ok(Math.abs(peakNegP + pTarget) < 0.25, `Well n=3 -p peak ${peakNegP} vs ${-pTarget}`);
});

/* ============================================================================
 * M21: 薛定谔绘景 vs 海森堡绘景
 * ============================================================================ */

test('M21: twoLevelPictureComparison verifies Schrödinger and Heisenberg expectation values match to < 1e-13', () => {
  const cases = [
    [0.0, 2.0, 1.1, 0.4, 1.0],
    [1.37, 3.1, 0.82, -1.25, 1.0],
    [7.85, 1.7, Math.PI / 2, 0.3, 2.5],
    [-4.2, 5.4, 2.31, 2.8, 0.5],
    [37.4, 2.9, 0.45, -2.1, 1.0],
    [2.1, 4.0, 0.0, 0.9, 1.0],          // north pole eigenstate
    [2.1, 4.0, Math.PI, 0.9, 1.0]       // south pole eigenstate
  ];

  for (const [t, omega0, theta0, phi0, hbar] of cases) {
    const res = CH6.twoLevelPictureComparison(t, omega0, theta0, phi0, hbar);

    // Core identity: Schrödinger and Heisenberg predictions match identically
    assert.ok(res.maxDiff < 1e-13, `maxDiff=${res.maxDiff} at t=${t}`);

    // Bloch sphere unit norm
    const normS = Math.hypot(res.blochS.x, res.blochS.y, res.blochS.z);
    assert.ok(Math.abs(normS - 1) < 1e-14);

    // Analytical Schrödinger precession: (sin θ0 cos(φ0 + ω0 t), sin θ0 sin(φ0 + ω0 t), cos θ0)
    const exX = Math.sin(theta0) * Math.cos(phi0 + omega0 * t);
    const exY = Math.sin(theta0) * Math.sin(phi0 + omega0 * t);
    const exZ = Math.cos(theta0);
    assert.ok(Math.abs(res.expS.x - exX) < 1e-13);
    assert.ok(Math.abs(res.expS.y - exY) < 1e-13);
    assert.ok(Math.abs(res.expS.z - exZ) < 1e-13);

    // Heisenberg triad axesH is right-handed orthonormal and rotates opposite (-ω0 t)
    const { x: ax, y: ay, z: az } = res.axesH;
    const dot = (u, v) => u.x * v.x + u.y * v.y + u.z * v.z;
    assert.ok(Math.abs(dot(ax, ax) - 1) < 1e-14);
    assert.ok(Math.abs(dot(ay, ay) - 1) < 1e-14);
    assert.ok(Math.abs(dot(az, az) - 1) < 1e-14);
    assert.ok(Math.abs(dot(ax, ay)) < 1e-14);
    assert.ok(Math.abs(dot(ax, az)) < 1e-14);
    assert.ok(Math.abs(dot(ay, az)) < 1e-14);
    // Cross product ax × ay == az
    assert.ok(Math.abs((ax.y * ay.z - ax.z * ay.y) - az.x) < 1e-14);
    assert.ok(Math.abs((ax.z * ay.x - ax.x * ay.z) - az.y) < 1e-14);
    assert.ok(Math.abs((ax.x * ay.y - ax.y * ay.x) - az.z) < 1e-14);
    // Exact opposite rotation angle -ω0 t for Heisenberg axes
    assert.ok(Math.abs(ax.x - Math.cos(omega0 * t)) < 1e-13);
    assert.ok(Math.abs(ax.y + Math.sin(omega0 * t)) < 1e-13);

    // Projection of frozen bloch0 onto rotating Heisenberg triad equals expH == expS
    assert.ok(Math.abs(dot(res.bloch0, ax) - res.expH.x) < 1e-14);
    assert.ok(Math.abs(dot(res.bloch0, ay) - res.expH.y) < 1e-14);
    assert.ok(Math.abs(dot(res.bloch0, az) - res.expH.z) < 1e-14);
  }

  // Numerical Heisenberg equation of motion check: dσ_x^(H)/dt = (i/ħ)[H, σ_x^(H)] = -ω0 σ_y^(H)
  const t0 = 1.23, dt = 1e-7, w0 = 2.7;
  const rP = CH6.twoLevelPictureComparison(t0 + dt, w0, 1.0, 0.5, 1.0);
  const rM = CH6.twoLevelPictureComparison(t0 - dt, w0, 1.0, 0.5, 1.0);
  const r0 = CH6.twoLevelPictureComparison(t0, w0, 1.0, 0.5, 1.0);
  const dExpXdt = (rP.expH.x - rM.expH.x) / (2 * dt);
  const dExpYdt = (rP.expH.y - rM.expH.y) / (2 * dt);
  assert.ok(Math.abs(dExpXdt - (-w0 * r0.expH.y)) < 1e-7);
  assert.ok(Math.abs(dExpYdt - (w0 * r0.expH.x)) < 1e-7);
});

test('UMD: ch6-representation-physics mounts cleanly on browser window.QM_CH6_PHYSICS and handles non-centered grids', () => {
  const src = fs.readFileSync(path.join(__dirname, '../assets/ch6-representation-physics.js'), 'utf8');
  const sandbox = { Math, Number, Array, Float64Array, Object, String, Error };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(src, sandbox);
  const api = sandbox.window.QM_CH6_PHYSICS;
  assert.ok(api);
  assert.equal(typeof api.transformRepresentation, 'function');
  assert.equal(typeof api.twoLevelPictureComparison, 'function');

  // Non-centered x-grid round-trip < 1e-13
  const xOff = new Float64Array(256);
  for (let i = 0; i < 256; i++) xOff[i] = -10 + i * 0.125;
  const wf = api.presetWavefunction('gaussian', xOff, { sigma: 1.0, x0: 2.3, p0: -1.7, hbar: 1.0 });
  const mom = api.positionToMomentum(xOff, wf.re, wf.im, 1.0);
  const rec = api.momentumToPosition(mom.pArr, mom.re, mom.im, 1.0, mom.x0);
  let maxErr = 0;
  for (let i = 0; i < 256; i++) {
    maxErr = Math.max(maxErr, Math.hypot(rec.re[i] - wf.re[i], rec.im[i] - wf.im[i]));
  }
  assert.ok(maxErr < 1e-13, `Non-centered FFT round-trip maxErr=${maxErr}`);
});

