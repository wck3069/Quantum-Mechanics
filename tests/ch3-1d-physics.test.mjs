import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const CH3 = require('../assets/ch3-1d-physics.js');

function linspace(min, max, n) {
  const arr = new Array(n);
  const step = (max - min) / (n - 1);
  for (let i = 0; i < n; i++) arr[i] = min + i * step;
  return arr;
}

function trapz(yArr, xArr) {
  let sum = 0;
  for (let i = 0; i < xArr.length - 1; i++) {
    sum += 0.5 * (yArr[i] + yArr[i + 1]) * (xArr[i + 1] - xArr[i]);
  }
  return sum;
}

function assertClose(actual, expected, tol, msg) {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg || 'assertClose'}: expected ${expected} ± ${tol}, got ${actual} (diff=${Math.abs(actual - expected)})`
  );
}

/* =========================================================================
 * UMD Export Check
 * ========================================================================= */
test('ch3-1d-physics: UMD export mounts on globalThis/window.QM_CH3_PHYSICS and module.exports', () => {
  assert.equal(globalThis.QM_CH3_PHYSICS, CH3);
  assert.equal(CH3.INFINITE_WELL_DEFAULT_DOMAIN, 'symmetric');

  // Verify pure browser <script> execution with window and without module.exports
  const src = fs.readFileSync(new URL('../assets/ch3-1d-physics.js', import.meta.url), 'utf8');
  const sandbox = {};
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(src, sandbox);
  assert.equal(typeof sandbox.window.QM_CH3_PHYSICS.solveFiniteWellBoundStates, 'function');
  assert.equal(typeof sandbox.window.QM_CH3_PHYSICS.coherentState, 'function');
});

/* =========================================================================
 * M8: Infinite Square Well
 * ========================================================================= */
test('M8 infiniteWellEnergy: exact E_n = n^2 pi^2 hbar^2 / (2 m L^2) and scaling', () => {
  const L = 2.5;
  const m = 1.7;
  const hbar = 1.2;
  for (let n = 1; n <= 6; n++) {
    const expected = (n * n * Math.PI * Math.PI * hbar * hbar) / (2 * m * L * L);
    assertClose(CH3.infiniteWellEnergy(n, L, m, hbar), expected, 1e-14, `E_${n}`);
  }
  // E_n / E_1 = n^2
  const e1 = CH3.infiniteWellEnergy(1, L, m, hbar);
  assertClose(CH3.infiniteWellEnergy(4, L, m, hbar) / e1, 16, 1e-13, 'E_4 / E_1 = 16');
});

test('M8 infiniteWellPsi: symmetric [-L/2, L/2] default domain parity, walls & orthonormality', () => {
  const L = 4.0;
  const a = L / 2;
  const xArr = linspace(-a, a, 2001);

  for (let n = 1; n <= 5; n++) {
    // Wall & exterior zeros
    assert.equal(CH3.infiniteWellPsi(n, -a, L), 0);
    assert.equal(CH3.infiniteWellPsi(n, a, L), 0);
    assert.equal(CH3.infiniteWellPsi(n, a + 0.5, L), 0);
    assert.equal(CH3.infiniteWellPsi(n, -a - 0.5, L), 0);

    // Parity: odd n -> even parity, even n -> odd parity
    const paritySign = n % 2 === 1 ? 1 : -1;
    for (const xt of [0.23, 0.77, 1.41]) {
      assertClose(
        CH3.infiniteWellPsi(n, -xt, L),
        paritySign * CH3.infiniteWellPsi(n, xt, L),
        1e-14,
        `parity n=${n} at x=${xt}`
      );
    }
  }

  // Orthonormality on [-a, a]
  const waves = [1, 2, 3, 4, 5].map((n) => CH3.infiniteWellPsi(n, xArr, L));
  for (let i = 0; i < waves.length; i++) {
    for (let j = i; j < waves.length; j++) {
      const prod = waves[i].map((v, k) => v * waves[j][k]);
      const overlap = trapz(prod, xArr);
      assertClose(overlap, i === j ? 1 : 0, 1e-5, `<psi_${i + 1}|psi_${j + 1}> symmetric`);
    }
  }
});

test('M8 infiniteWellPsi: shifted [0, L] domain boundary conditions & orthonormality', () => {
  const L = 3.0;
  const xArr = linspace(0, L, 1501);

  assert.equal(CH3.infiniteWellPsi(1, 0, L, 'zeroToL'), 0);
  assert.equal(CH3.infiniteWellPsi(1, L, L, 'zeroToL'), 0);
  assert.equal(CH3.infiniteWellPsi(1, -0.1, L, '[0,L]'), 0);
  assert.equal(CH3.infiniteWellPsi(1, L + 0.1, L, { domain: 'zeroToL' }), 0);

  const waves = [1, 2, 3, 4].map((n) => CH3.infiniteWellPsi(n, xArr, L, 'zeroToL'));
  for (let i = 0; i < waves.length; i++) {
    for (let j = i; j < waves.length; j++) {
      const prod = waves[i].map((v, k) => v * waves[j][k]);
      assertClose(trapz(prod, xArr), i === j ? 1 : 0, 1e-5, `<psi_${i + 1}|psi_${j + 1}> [0,L]`);
    }
  }
});

/* =========================================================================
 * M8: Finite Symmetric Square Well
 * ========================================================================= */
test('M8 solveFiniteWellBoundStates: exact transcendental roots, state counts & parity alternation', () => {
  const a = 1.5;
  const m = 1.2;
  const hbar = 0.9;

  // Test across multiple z0 regimes: shallow (< pi/2), medium, deep
  const z0Targets = [0.25, 1.2, 2.1, 4.0, 7.5, 12.0];
  for (const z0 of z0Targets) {
    const V0 = (z0 * z0 * hbar * hbar) / (2 * m * a * a);
    const states = CH3.solveFiniteWellBoundStates(V0, a, m, hbar);
    const expectedCount = Math.ceil((2 * z0) / Math.PI);
    assert.equal(states.length, expectedCount, `bound state count for z0=${z0}`);

    for (let i = 0; i < states.length; i++) {
      const st = states[i];
      assert.equal(st.n, i + 1);
      assert.equal(st.parity, i % 2 === 0 ? 'even' : 'odd');
      assert.ok(st.energy > 0 && st.energy < V0, '0 < E < V0');
      assertClose(st.xi * st.xi + st.eta * st.eta, z0 * z0, 1e-11, 'xi^2 + eta^2 = z0^2');
      assertClose(st.k, Math.sqrt(2 * m * st.energy) / hbar, 1e-12, 'k = sqrt(2mE)/hbar');
      assertClose(st.kappa, Math.sqrt(2 * m * (V0 - st.energy)) / hbar, 1e-12, 'kappa = sqrt(2m(V0-E))/hbar');
      assertClose(st.turningRatio, st.energy / V0, 1e-14, 'turningRatio = E/V0');

      // Check exact transcendental equation residual
      if (st.parity === 'even') {
        const lhs = st.xi * Math.tan(st.xi);
        assertClose(lhs, st.eta, 1e-11, `even root xi*tan(xi)=eta (z0=${z0}, n=${st.n})`);
      } else {
        const lhs = -st.xi / Math.tan(st.xi);
        assertClose(lhs, st.eta, 1e-11, `odd root -xi*cot(xi)=eta (z0=${z0}, n=${st.n})`);
      }

      if (i > 0) {
        assert.ok(st.energy > states[i - 1].energy, 'energies strictly ascending');
        assert.ok(st.turningRatio > states[i - 1].turningRatio, 'turningRatio strictly ascending');
        assert.ok(st.tailProb > states[i - 1].tailProb, 'tailProb increases for higher excited states');
      }
    }
  }
});

test('M8 finiteWellWavefunction: exact normalization, insideProb+tailProb=1, orthogonality & C^1 continuity', () => {
  const V0 = 18;
  const a = 1.0;
  const m = 1.0;
  const hbar = 1.0;
  const states = CH3.solveFiniteWellBoundStates(V0, a, m, hbar);
  assert.ok(states.length >= 4, 'should have at least 4 bound states');

  const xArr = linspace(-10 * a, 10 * a, 8001);
  const wfs = states.map((st) => CH3.finiteWellWavefunction(st, xArr, V0, a, m, hbar));

  for (let i = 0; i < states.length; i++) {
    const wf = wfs[i];
    // Exact identity insideProb + tailProb = 1
    assertClose(wf.insideProb + wf.tailProb, 1, 1e-15, `insideProb + tailProb = 1 (n=${i + 1})`);
    assert.ok(wf.insideProb > 0 && wf.insideProb < 1);
    assert.ok(wf.tailProb > 0 && wf.tailProb < 1);

    // Numerical total normalization integral = 1
    const totalNorm = trapz(wf.prob, xArr);
    assertClose(totalNorm, 1, 2e-4, `numerical norm n=${i + 1}`);

    // Numerical inside vs tail probability match exact analytical values
    const insideArr = xArr.map((x, idx) => (Math.abs(x) <= a ? wf.prob[idx] : 0));
    const tailArr = xArr.map((x, idx) => (Math.abs(x) > a ? wf.prob[idx] : 0));
    assertClose(trapz(insideArr, xArr), wf.insideProb, 2e-3, `insideProb numerical match n=${i + 1}`);
    assertClose(trapz(tailArr, xArr), wf.tailProb, 2e-3, `tailProb numerical match n=${i + 1}`);

    // Verify C^1 continuity (psi and psi' continuous at x = +a and x = -a)
    const eps = 1e-6;
    const probe = [-a - 2 * eps, -a - eps, -a, -a + eps, -a + 2 * eps, a - 2 * eps, a - eps, a, a + eps, a + 2 * eps];
    const pWf = CH3.finiteWellWavefunction(states[i], probe, V0, a, m, hbar).psi;
    // Left wall x = -a
    const dLeftMinus = (3 * pWf[2] - 4 * pWf[1] + pWf[0]) / (2 * eps);
    const dLeftPlus = (-3 * pWf[2] + 4 * pWf[3] - pWf[4]) / (2 * eps);
    assertClose(dLeftMinus, dLeftPlus, 1e-5, `psi' continuity at x=-a (n=${i + 1})`);
    // Right wall x = +a
    const dRightMinus = (3 * pWf[7] - 4 * pWf[6] + pWf[5]) / (2 * eps);
    const dRightPlus = (-3 * pWf[7] + 4 * pWf[8] - pWf[9]) / (2 * eps);
    assertClose(dRightMinus, dRightPlus, 1e-5, `psi' continuity at x=+a (n=${i + 1})`);
  }

  // Mutual orthogonality between distinct bound states
  for (let i = 0; i < wfs.length; i++) {
    for (let j = i + 1; j < wfs.length; j++) {
      const prod = wfs[i].psi.map((v, k) => v * wfs[j].psi[k]);
      assertClose(trapz(prod, xArr), 0, 5e-4, `<psi_${i + 1}|psi_${j + 1}> = 0`);
    }
  }
});

test('M8 deep finite well converges cleanly to symmetric infinite square well (energy & wavefunction)', () => {
  const a = 1.0;
  const L = 2 * a;
  const V0 = 1e6; // z0 = sqrt(2e6) ~ 1414.2
  const z0 = a * Math.sqrt(2 * V0);
  const states = CH3.solveFiniteWellBoundStates(V0, a, 1, 1);
  const xProbe = linspace(-0.95 * a, 0.95 * a, 41);

  for (let n = 1; n <= 4; n++) {
    const st = states[n - 1];
    const eInf = CH3.infiniteWellEnergy(n, L, 1, 1);
    assert.ok(st.energy < eInf, 'finite well energy is strictly below infinite well energy');
    assertClose(st.energy / eInf, 1, 2e-3, `deep well E_${n} -> E_${n}^inf`);

    // Exact leading-order asymptotic correction: xi_n / (n*pi/2) = 1 - 1/z0 + O(1/z0^2)
    assertClose(st.xi / ((n * Math.PI) / 2), 1 - 1 / z0, 1e-5, `asymptotic 1/z0 correction n=${n}`);

    const psiFinite = CH3.finiteWellWavefunction(st, xProbe, V0, a, 1, 1).psi;
    const psiInf = CH3.infiniteWellPsi(n, xProbe, L, 'symmetric');
    const asympTol = (n * Math.PI) / z0 + 1e-3;
    for (let k = 0; k < xProbe.length; k++) {
      assertClose(psiFinite[k], psiInf[k], asympTol, `deep well psi_${n} matches symmetric infinite well`);
    }
  }
});

/* =========================================================================
 * M9: Rectangular Potential Barrier Tunneling & Resonant Transmission
 * ========================================================================= */
test('M9 barrierTransmission: E<V0 tunneling, E=V0 threshold limit, E>V0 resonances & overflow safety', () => {
  const V0 = 10;
  const width = 1.2;
  const m = 1.3;
  const hbar = 0.85;

  // 1. E < V0 tunneling
  const E1 = 4.0;
  const t1 = CH3.barrierTransmission(E1, V0, width, m, hbar);
  const kappa1 = Math.sqrt(2 * m * (V0 - E1)) / hbar;
  const expectedT1 = 1 / (1 + ((V0 * V0) / (4 * E1 * (V0 - E1))) * Math.sinh(kappa1 * width) ** 2);
  assertClose(t1.T, expectedT1, 1e-14, 'E < V0 exact T');
  assertClose(t1.sumRT, 1, 1e-15, 'T + R = 1 (E < V0)');
  assertClose(t1.kappa, kappa1, 1e-14, 'kappa');
  assert.equal(t1.isResonant, false);

  // 2. E = V0 exact threshold limit 1 / (1 + m*V0*width^2 / (2*hbar^2))
  const tEq = CH3.barrierTransmission(V0, V0, width, m, hbar);
  const expectedTEq = 1 / (1 + (m * V0 * width * width) / (2 * hbar * hbar));
  assertClose(tEq.T, expectedTEq, 1e-14, 'E = V0 threshold limit');
  assertClose(tEq.sumRT, 1, 1e-15, 'T + R = 1 (E = V0)');
  assert.equal(tEq.kappa, 0);
  assert.equal(tEq.isResonant, false);

  // Smooth continuity across E = V0
  const tBelow = CH3.barrierTransmission(V0 - 1e-8, V0, width, m, hbar);
  const tAbove = CH3.barrierTransmission(V0 + 1e-8, V0, width, m, hbar);
  assertClose(tBelow.T, tEq.T, 1e-6, 'smooth continuity from below V0');
  assertClose(tAbove.T, tEq.T, 1e-6, 'smooth continuity from above V0');

  // 3. E > V0 resonant transmission peaks: k2 * width = n * pi => T = 1, R = 0
  for (let n = 1; n <= 3; n++) {
    const eRes = V0 + (n * n * Math.PI * Math.PI * hbar * hbar) / (2 * m * width * width);
    const tRes = CH3.barrierTransmission(eRes, V0, width, m, hbar);
    assertClose(tRes.T, 1, 1e-13, `resonance n=${n} T=1`);
    assertClose(tRes.R, 0, 1e-13, `resonance n=${n} R=0`);
    assert.equal(tRes.isResonant, true, `resonance n=${n} isResonant`);
  }

  // Non-resonant E > V0 still has reflection R > 0
  const eMid = V0 + (0.5 * 0.5 * Math.PI * Math.PI * hbar * hbar) / (2 * m * width * width);
  const tMid = CH3.barrierTransmission(eMid, V0, width, m, hbar);
  assert.ok(tMid.T < 1 && tMid.R > 0, 'above-barrier off-resonance reflects');
  assertClose(tMid.sumRT, 1, 1e-15, 'T + R = 1 (E > V0)');
  assert.equal(tMid.isResonant, false);

  // 4. Extreme wide barrier overflow safety (kappa*width > 400)
  const tThick = CH3.barrierTransmission(1, 100, 40, 1, 1);
  assert.ok(Number.isFinite(tThick.T) && Number.isFinite(tThick.R), 'no NaN/Infinity for huge kappa*width');
  assert.ok(tThick.T >= 0 && tThick.T < 1e-100);
  assertClose(tThick.sumRT, 1, 1e-15, 'T + R = 1 for opaque barrier');
});

test('M9 barrierStationaryWave: C^1 continuity at x=0 and x=width & probability current conservation in all 3 regimes', () => {
  const V0 = 8.0;
  const width = 1.5;
  const m = 1.1;
  const hbar = 0.95;
  const t = 0.7;
  const energies = [3.5, V0, 13.0]; // tunnel, critical, over-barrier

  for (const E of energies) {
    const tr = CH3.barrierTransmission(E, V0, width, m, hbar);
    const eps = 1e-6;
    // Probe points around x=0 and x=width plus interior points of each region for current check
    const probe = [
      -2 * eps, -eps, 0, eps, 2 * eps,
      width - 2 * eps, width - eps, width, width + eps, width + 2 * eps,
      -1.0 - eps, -1.0, -1.0 + eps,
      0.5 * width - eps, 0.5 * width, 0.5 * width + eps,
      width + 1.0 - eps, width + 1.0, width + 1.0 + eps
    ];
    const w = CH3.barrierStationaryWave(probe, E, V0, width, t, m, hbar);

    // T, R match barrierTransmission and current conservation jIn + jRef = jTrans
    assertClose(w.T, tr.T, 1e-12, `wave T matches analytic (E=${E})`);
    assertClose(w.R, tr.R, 1e-12, `wave R matches analytic (E=${E})`);
    assertClose(w.T + w.R, 1, 1e-14, `T + R = 1 (E=${E})`);
    assertClose(w.jIn + w.jRef, w.jTrans, 1e-14, `jIn + jRef = jTrans (E=${E})`);
    assert.ok(w.jRef <= 1e-15, 'reflected current flows left (<= 0)');

    // Check continuity of Re/Im and their first derivatives at x = 0 and x = width
    function checkC1(idxCenter, label) {
      // Value continuity: left limit vs center
      assertClose(w.re[idxCenter - 1], w.re[idxCenter], 1e-4, `${label} Re cont`);
      assertClose(w.im[idxCenter - 1], w.im[idxCenter], 1e-4, `${label} Im cont`);
      const dLeftRe = (3 * w.re[idxCenter] - 4 * w.re[idxCenter - 1] + w.re[idxCenter - 2]) / (2 * eps);
      const dRightRe = (-3 * w.re[idxCenter] + 4 * w.re[idxCenter + 1] - w.re[idxCenter + 2]) / (2 * eps);
      const dLeftIm = (3 * w.im[idxCenter] - 4 * w.im[idxCenter - 1] + w.im[idxCenter - 2]) / (2 * eps);
      const dRightIm = (-3 * w.im[idxCenter] + 4 * w.im[idxCenter + 1] - w.im[idxCenter + 2]) / (2 * eps);
      assertClose(dLeftRe, dRightRe, 1e-4, `${label} Re' cont`);
      assertClose(dLeftIm, dRightIm, 1e-4, `${label} Im' cont`);
    }
    checkC1(2, `E=${E} x=0`);
    checkC1(7, `E=${E} x=width`);

    // Check numerical local probability current j(x) = (hbar/m) * Im(psi* dpsi/dx) in all 3 regions
    for (const [baseIdx, region] of [[10, 'Region I'], [13, 'Region II'], [16, 'Region III']]) {
      const pRe = w.re[baseIdx + 1];
      const pIm = w.im[baseIdx + 1];
      const dpRe = (w.re[baseIdx + 2] - w.re[baseIdx]) / (2 * eps);
      const dpIm = (w.im[baseIdx + 2] - w.im[baseIdx]) / (2 * eps);
      const jLocal = (hbar / m) * (pRe * dpIm - pIm * dpRe);
      assertClose(jLocal, w.jTrans, 1e-5, `local current in ${region} equals jTrans (E=${E})`);
    }

    // Time stationarity: |Psi(x, t)|^2 === |Psi(x, 0)|^2
    const w0 = CH3.barrierStationaryWave(probe, E, V0, width, 0, m, hbar);
    for (let i = 0; i < probe.length; i++) {
      assertClose(w.prob[i], w0.prob[i], 1e-14, `stationary |Psi|^2 (E=${E})`);
    }
  }
});

/* =========================================================================
 * M10: 1D Dirac Delta Potential
 * ========================================================================= */
test('M10 deltaBoundState: attractive well energy, normalization & slope jump = -2*kappa*psi(0)', () => {
  const alpha = 2.4;
  const m = 1.5;
  const hbar = 0.8;
  const xArr = linspace(-10, 10, 8001);
  const res = CH3.deltaBoundState(alpha, xArr, m, hbar);

  const expectedKappa = (m * alpha) / (hbar * hbar);
  const expectedE = -(m * alpha * alpha) / (2 * hbar * hbar);

  assert.equal(res.hasBoundState, true);
  assertClose(res.kappa, expectedKappa, 1e-14, 'kappa');
  assertClose(res.energy, expectedE, 1e-14, 'bound energy');
  assertClose(res.slopeJump, -2 * expectedKappa * Math.sqrt(expectedKappa), 1e-13, 'exact slope jump');
  assert.ok(res.slopeJumpErr < 1e-8, `slopeJumpErr=${res.slopeJumpErr}`);
  assertClose(trapz(res.prob, xArr), 1, 2e-4, 'bound state normalization');

  // Repulsive delta barrier has no bound state
  const rep = CH3.deltaBoundState(-2.0, xArr, m, hbar);
  assert.equal(rep.hasBoundState, false);
  assert.equal(rep.energy, null);
});

test('M10 deltaScattering: attractive & repulsive T, R, kink jump condition & current conservation', () => {
  const E = 3.2;
  const m = 1.2;
  const hbar = 0.9;
  const xArr = linspace(-4, 4, 801);

  const att = CH3.deltaScattering(E, +2.0, xArr, 0.5, m, hbar);
  const rep = CH3.deltaScattering(E, -2.0, xArr, 0.5, m, hbar);

  const expectedT = 1 / (1 + (m * 4.0) / (2 * hbar * hbar * E));
  assertClose(att.T, expectedT, 1e-14, 'attractive T');
  assertClose(rep.T, expectedT, 1e-14, 'repulsive T matches attractive T');
  assertClose(att.T + att.R, 1, 1e-15, 'attractive T+R=1');
  assertClose(rep.T + rep.R, 1, 1e-15, 'repulsive T+R=1');
  assert.ok(att.slopeJumpErr < 1e-8, `attractive slopeJumpErr=${att.slopeJumpErr}`);
  assert.ok(rep.slopeJumpErr < 1e-8, `repulsive slopeJumpErr=${rep.slopeJumpErr}`);

  // Phase shift sign differs between attractive (+alpha) and repulsive (-alpha)
  assert.ok(att.transmissionAmp.im > 0, 'attractive delta has positive phase shift');
  assert.ok(rep.transmissionAmp.im < 0, 'repulsive delta has negative phase shift');

  // Continuity at x = 0 and current conservation on both sides
  const eps = 1e-6;
  const probe = [-1 - eps, -1, -1 + eps, -eps, 0, eps, 1 - eps, 1, 1 + eps];
  for (const alpha of [2.0, -2.0]) {
    const s = CH3.deltaScattering(E, alpha, probe, 0.3, m, hbar);
    assertClose(s.re[3], s.re[4], 1e-4, 'psi Re continuous at 0');
    assertClose(s.im[3], s.im[4], 1e-4, 'psi Im continuous at 0');
    assertClose(s.re[5], s.re[4], 1e-4, 'psi Re continuous at 0+');
    assertClose(s.im[5], s.im[4], 1e-4, 'psi Im continuous at 0+');

    const jTarget = ((hbar * s.k) / m) * s.T;
    for (const base of [0, 6]) {
      const pRe = s.re[base + 1];
      const pIm = s.im[base + 1];
      const dpRe = (s.re[base + 2] - s.re[base]) / (2 * eps);
      const dpIm = (s.im[base + 2] - s.im[base]) / (2 * eps);
      const jLoc = (hbar / m) * (pRe * dpIm - pIm * dpRe);
      assertClose(jLoc, jTarget, 1e-5, `delta local current (alpha=${alpha})`);
    }
  }

  // Free particle alpha = 0
  const free = CH3.deltaScattering(E, 0, xArr, 0, m, hbar);
  assertClose(free.T, 1, 1e-15);
  assertClose(free.R, 0, 1e-15);
});

/* =========================================================================
 * M11: Linear Harmonic Oscillator & Glauber Coherent State
 * ========================================================================= */
test('M11 hermitePoly: exact polynomials, parity, and Hermite ODE for n=0..12', () => {
  const xi = 1.37;
  assertClose(CH3.hermitePoly(0, xi), 1, 1e-15);
  assertClose(CH3.hermitePoly(1, xi), 2 * xi, 1e-15);
  assertClose(CH3.hermitePoly(2, xi), 4 * xi * xi - 2, 1e-14);
  assertClose(CH3.hermitePoly(3, xi), 8 * xi ** 3 - 12 * xi, 1e-13);
  assertClose(CH3.hermitePoly(4, xi), 16 * xi ** 4 - 48 * xi ** 2 + 12, 1e-12);
  assertClose(CH3.hermitePoly(5, xi), 32 * xi ** 5 - 160 * xi ** 3 + 120 * xi, 1e-11);

  for (let n = 0; n <= 12; n++) {
    const valPos = CH3.hermitePoly(n, xi);
    const valNeg = CH3.hermitePoly(n, -xi);
    const parity = n % 2 === 0 ? 1 : -1;
    assertClose(valNeg, parity * valPos, 1e-9 * Math.max(1, Math.abs(valPos)), `H_${n} parity`);

    // Exact differential equation via analytical identity H'_n = 2n H_{n-1}, H''_n = 4n(n-1) H_{n-2}:
    // H''_n - 2 xi H'_n + 2 n H_n = 0
    const d1 = n >= 1 ? 2 * n * CH3.hermitePoly(n - 1, xi) : 0;
    const d2 = n >= 2 ? 4 * n * (n - 1) * CH3.hermitePoly(n - 2, xi) : 0;
    const odeResidual = d2 - 2 * xi * d1 + 2 * n * valPos;
    assertClose(odeResidual, 0, 1e-10 * Math.max(1, Math.abs(valPos)), `H_${n} ODE`);
  }
});

test('M11 harmonicEnergy & harmonicPsi: orthonormality, turning points, exact tunnelProb & TISE', () => {
  const m = 1.25;
  const omega = 1.6;
  const hbar = 0.9;
  const xArr = linspace(-10, 10, 4001);

  // Zero-point energy & equal spacing
  assertClose(CH3.harmonicEnergy(0, omega, hbar), 0.5 * hbar * omega, 1e-15);
  for (let n = 0; n <= 12; n++) {
    assertClose(CH3.harmonicEnergy(n, omega, hbar), (n + 0.5) * hbar * omega, 1e-14);
  }

  // Exact analytical tunneling probabilities for n = 0 and n = 1
  // P_tunnel(0) = erfc(1) = 0.15729920705028513
  // P_tunnel(1) = erfc(sqrt(3)) + 2*sqrt(3/pi)*exp(-3) = 0.11161022509471268
  const wf0 = CH3.harmonicPsi(0, xArr, m, omega, hbar);
  const wf1 = CH3.harmonicPsi(1, xArr, m, omega, hbar);
  assertClose(wf0.tunnelProb, 0.15729920705028513, 1e-12, 'exact n=0 tunnelProb = erfc(1)');
  assertClose(wf1.tunnelProb, 0.11161022509471268, 1e-12, 'exact n=1 tunnelProb');

  const waves = [];
  let prevTunnel = 1;
  for (let n = 0; n <= 12; n++) {
    const res = CH3.harmonicPsi(n, xArr, m, omega, hbar);
    waves.push(res.psi);
    const expectedTurn = Math.sqrt(((2 * n + 1) * hbar) / (m * omega));
    assertClose(res.classicalTurningX, expectedTurn, 1e-14, `turningX n=${n}`);
    assertClose(trapz(res.prob, xArr), 1, 1e-4, `norm n=${n}`);
    assert.ok(res.tunnelProb < prevTunnel, `tunnelProb decreases with n (${n})`);
    prevTunnel = res.tunnelProb;

    // Cross-check tunnelProb with numerical grid integration beyond |x| > x_c
    const outArr = xArr.map((x, idx) => (Math.abs(x) > res.classicalTurningX ? res.prob[idx] : 0));
    assertClose(trapz(outArr, xArr), res.tunnelProb, 3e-3, `numerical tunnelProb match n=${n}`);
  }

  // Orthogonality across n = 0..6
  for (let i = 0; i <= 6; i++) {
    for (let j = i + 1; j <= 6; j++) {
      const prod = waves[i].map((v, k) => v * waves[j][k]);
      assertClose(trapz(prod, xArr), 0, 2e-4, `<phi_${i}|phi_${j}> = 0`);
    }
  }

  // Verify TISE -hbar^2/(2m) psi'' + 0.5 m omega^2 x^2 psi = E_n psi at interior point
  const h = 1e-4;
  const x0 = 0.73;
  for (const n of [0, 3, 8]) {
    const p = CH3.harmonicPsi(n, [x0 - h, x0, x0 + h], m, omega, hbar).psi;
    const d2 = (p[0] - 2 * p[1] + p[2]) / (h * h);
    const lhs = -((hbar * hbar) / (2 * m)) * d2 + 0.5 * m * omega * omega * x0 * x0 * p[1];
    const rhs = CH3.harmonicEnergy(n, omega, hbar) * p[1];
    assertClose(lhs, rhs, 1e-4, `TISE n=${n}`);
  }
});

test('M11 coherentState: exact TDSE, constant minimal uncertainty deltaX*deltaP = hbar/2 & classical oscillation', () => {
  const m = 1.4;
  const omega = 1.8;
  const hbar = 0.75;
  const alpha0 = { re: 1.6, im: -0.9 };
  const xArr = linspace(-10, 10, 4001);
  const dx = xArr[1] - xArr[0];

  for (const t of [0, 0.45, 1.3, 2.7]) {
    const cs = CH3.coherentState(xArr, t, alpha0, m, omega, hbar);

    // Exact constant Heisenberg minimum uncertainty
    assertClose(cs.product, hbar / 2, 1e-14, `deltaX*deltaP = hbar/2 at t=${t}`);

    // Numerical normalization, <x>, <p>, Delta x from grid
    const norm = trapz(cs.prob, xArr);
    const numX = trapz(xArr.map((x, i) => x * cs.prob[i]), xArr);
    const numX2 = trapz(xArr.map((x, i) => x * x * cs.prob[i]), xArr);
    const numDeltaX = Math.sqrt(Math.max(0, numX2 - numX * numX));

    // Numerical <p> = integral psi* (-i hbar d/dx) psi dx
    let numP = 0;
    for (let i = 1; i < xArr.length - 1; i++) {
      const dRe = (cs.re[i + 1] - cs.re[i - 1]) / (2 * dx);
      const dIm = (cs.im[i + 1] - cs.im[i - 1]) / (2 * dx);
      // Re(conj(psi) * (-i hbar) * dpsi) = hbar * (re * dIm - im * dRe)
      numP += hbar * (cs.re[i] * dIm - cs.im[i] * dRe) * dx;
    }

    assertClose(norm, 1, 1e-5, `coherent norm at t=${t}`);
    assertClose(numX, cs.expX, 1e-4, `coherent <x> at t=${t}`);
    assertClose(numP, cs.expP, 1e-3, `coherent <p> at t=${t}`);
    assertClose(numDeltaX, cs.deltaX, 1e-4, `coherent deltaX at t=${t}`);
  }

  // Direct TDSE verification: i*hbar*dPsi/dt = (-hbar^2/(2m)*d^2/dx^2 + 0.5*m*omega^2*x^2) Psi
  const t0 = 0.65;
  const x0 = 0.85;
  const ht = 1e-5;
  const hx = 1e-4;
  const c0 = CH3.coherentState([x0 - hx, x0, x0 + hx], t0, alpha0, m, omega, hbar);
  const cPlus = CH3.coherentState([x0], t0 + ht, alpha0, m, omega, hbar);
  const cMinus = CH3.coherentState([x0], t0 - ht, alpha0, m, omega, hbar);

  const dtRe = (cPlus.re[0] - cMinus.re[0]) / (2 * ht);
  const dtIm = (cPlus.im[0] - cMinus.im[0]) / (2 * ht);
  // i * hbar * (dtRe + i dtIm) = (-hbar * dtIm) + i*(hbar * dtRe)
  const lhsRe = -hbar * dtIm;
  const lhsIm = hbar * dtRe;

  const d2Re = (c0.re[0] - 2 * c0.re[1] + c0.re[2]) / (hx * hx);
  const d2Im = (c0.im[0] - 2 * c0.im[1] + c0.im[2]) / (hx * hx);
  const V = 0.5 * m * omega * omega * x0 * x0;
  const rhsRe = -((hbar * hbar) / (2 * m)) * d2Re + V * c0.re[1];
  const rhsIm = -((hbar * hbar) / (2 * m)) * d2Im + V * c0.im[1];

  assertClose(lhsRe, rhsRe, 1e-4, 'coherent state TDSE Re');
  assertClose(lhsIm, rhsIm, 1e-4, 'coherent state TDSE Im');

  // Scalar real alpha0 shorthand works identically to { re: alpha0, im: 0 }
  const csReal = CH3.coherentState([0, 1], 0.5, 2.0, 1, 1, 1);
  const csObj = CH3.coherentState([0, 1], 0.5, { re: 2.0, im: 0 }, 1, 1, 1);
  assertClose(csReal.expX, csObj.expX, 1e-15);
  assertClose(csReal.expP, csObj.expP, 1e-15);
  assertClose(csReal.re[1], csObj.re[1], 1e-15);
  assertClose(csReal.im[1], csObj.im[1], 1e-15);
});
