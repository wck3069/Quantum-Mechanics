import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ch2 = require('../assets/ch2-wavefunction-physics.js');

function linspace(min, max, count) {
  const arr = new Array(count);
  const step = (max - min) / (count - 1);
  for (let i = 0; i < count; i++) arr[i] = min + i * step;
  return arr;
}

function trapz(xs, ys) {
  let sum = 0;
  for (let i = 0; i < xs.length - 1; i++) {
    sum += 0.5 * (ys[i] + ys[i + 1]) * (xs[i + 1] - xs[i]);
  }
  return sum;
}

function assertClose(actual, expected, tol, label = '') {
  const err = Math.abs(actual - expected);
  assert.ok(
    err <= tol,
    `${label}: expected ${expected}, got ${actual} (err=${err} > ${tol})`
  );
}

/* ==================== UMD Export ==================== */

test('ch2: UMD export mounts on globalThis.QM_CH2_PHYSICS', () => {
  assert.equal(globalThis.QM_CH2_PHYSICS, ch2);
});

/* ==================== M5: Double-Slit & Complementarity ==================== */

test('ch2 M5: complementarityCheck strictly satisfies V² + D² = 1', () => {
  const Ds = [0, 0.25, 0.5, 0.6, Math.SQRT1_2, 0.8, 0.99, 1];
  for (const D of Ds) {
    const res = ch2.complementarityCheck(D);
    assertClose(res.D, D, 1e-15, `D=${D}`);
    assertClose(res.V, Math.sqrt(1 - D * D), 1e-15, `V at D=${D}`);
    assertClose(res.sumSquares, 1, 1e-15, `V²+D²=1 at D=${D}`);
  }
  assertClose(ch2.complementarityCheck(0.6).V, 0.8, 1e-15, '3-4-5 triangle D=0.6 -> V=0.8');
  assert.strictEqual(ch2.complementarityCheck(0).V, 1);
  assert.strictEqual(ch2.complementarityCheck(1).V, 0);
});

test('ch2 M5: doubleSlitIntensity yields exact envelope, interference fringes, complementarity V, and normalized prob', () => {
  const paramsBase = {
    slitSep: 1.0,
    slitWidth: 0.2,
    wavelength: 0.05,
    screenDist: 100.0
  };
  const yArr = linspace(-50, 50, 4001);

  // 1. Pure coherent double slit (whichWayD = 0 => V = 1)
  const coh = ch2.doubleSlitIntensity(yArr, { ...paramsBase, whichWayD: 0 });
  assertClose(coh.visibility, 1, 1e-15, 'V=1');
  assertClose(coh.whichWayD, 0, 1e-15, 'D=0');
  assertClose(trapz(yArr, coh.prob), 1, 1e-12, 'coherent prob integrates to 1');
  assertClose(trapz(yArr, coh.probClassical), 1, 1e-12, 'classical prob integrates to 1');

  // Central maximum y = 0: envelope = 1, intensity = 1, classical = 0.5
  const midIdx = 2000;
  assertClose(coh.envelope[midIdx], 1, 1e-15, 'envelope(0)=1');
  assertClose(coh.intensity[midIdx], 1, 1e-15, 'coherent intensity(0)=1');
  assertClose(coh.classical[midIdx], 0.5, 1e-15, 'classical(0)=0.5');

  // Exact first dark fringe: sin(θ) = λ/(2d) = 0.025 => y = L * tan(arcsin(0.025))
  const sinDark = paramsBase.wavelength / (2 * paramsBase.slitSep);
  const yDark = paramsBase.screenDist * (sinDark / Math.sqrt(1 - sinDark * sinDark));
  const darkCheck = ch2.doubleSlitIntensity([yDark], { ...paramsBase, whichWayD: 0 });
  assertClose(darkCheck.intensity[0], 0, 1e-14, 'exact first dark fringe is zero');

  // Exact first single-slit diffraction zero: sin(θ) = λ/a = 0.25
  const sinDiffZero = paramsBase.wavelength / paramsBase.slitWidth;
  const yDiffZero = paramsBase.screenDist * (sinDiffZero / Math.sqrt(1 - sinDiffZero * sinDiffZero));
  const diffCheck = ch2.doubleSlitIntensity([yDiffZero], { ...paramsBase, whichWayD: 0 });
  assertClose(diffCheck.envelope[0], 0, 1e-14, 'single-slit diffraction minimum');
  assertClose(diffCheck.intensity[0], 0, 1e-14, 'intensity zero at diffraction minimum');

  // 2. Partial path knowledge (D = 0.6 => V = 0.8): verify fringe contrast (Imax - Imin)/(Imax + Imin) == V
  const sinBright = paramsBase.wavelength / paramsBase.slitSep;
  const yBright = paramsBase.screenDist * (sinBright / Math.sqrt(1 - sinBright * sinBright));
  const partial = ch2.doubleSlitIntensity([0, yDark, yBright], { ...paramsBase, whichWayD: 0.6 });
  assertClose(partial.visibility, 0.8, 1e-15, 'V=0.8 when D=0.6');
  // At yDark, cos(δ) = -1 so fringe = 0.5 * (1 - V); at y = 0, cos(δ) = +1 so fringe = 0.5 * (1 + V)
  const measuredV = (partial.fringe[0] - partial.fringe[1]) / (partial.fringe[0] + partial.fringe[1]);
  assertClose(measuredV, 0.8, 1e-15, 'measured fringe visibility equals sqrt(1 - D²)');

  // 3. Complete which-way knowledge (D = 1 => V = 0): intensity equals classical sum identically
  const watched = ch2.doubleSlitIntensity(yArr, { ...paramsBase, whichWayD: 1 });
  assertClose(watched.visibility, 0, 1e-15, 'V=0 when D=1');
  let maxDiff = 0;
  for (let i = 0; i < yArr.length; i++) {
    maxDiff = Math.max(maxDiff, Math.abs(watched.intensity[i] - watched.classical[i]));
  }
  assertClose(maxDiff, 0, 1e-15, 'D=1 completely destroys interference (intensity === classical)');
});

test('ch2 M5: sampleDoubleSlitHit rejection sampling reproduces theoretical probability density', () => {
  const params = {
    slitSep: 1.0,
    slitWidth: 0.25,
    wavelength: 0.05,
    screenDist: 20.0,
    yMax: 4.0,
    whichWayD: 0
  };
  const rng = ch2.createRng(20261215);
  const N = 30000;
  const bins = 40;
  const binWidth = (2 * params.yMax) / bins;
  const counts = new Array(bins).fill(0);

  for (let i = 0; i < N; i++) {
    const hit = ch2.sampleDoubleSlitHit(params, rng);
    assert.ok(hit.y >= -params.yMax && hit.y <= params.yMax);
    assert.equal(hit.detectedSlit, 0, 'no which-way detection at D=0');
    const bi = Math.min(bins - 1, Math.max(0, Math.floor((hit.y + params.yMax) / binWidth)));
    counts[bi] += 1;
  }

  // Compare empirical bin densities against fine-grid integral of theoretical prob
  const fineY = linspace(-params.yMax, params.yMax, 4001);
  const theo = ch2.doubleSlitIntensity(fineY, params);
  let l1Error = 0;
  for (let b = 0; b < bins; b++) {
    const yLo = -params.yMax + b * binWidth;
    const yHi = yLo + binWidth;
    const subY = linspace(yLo, yHi, 101);
    const subTheo = ch2.doubleSlitIntensity(subY, params);
    // Use global area from fineY
    const globalArea = trapz(fineY, theo.intensity);
    const expectedProb = trapz(subY, subTheo.intensity) / globalArea;
    const empiricalProb = counts[b] / N;
    l1Error += Math.abs(empiricalProb - expectedProb);
  }
  assert.ok(l1Error < 0.03, `rejection-sampled histogram L1 error should be < 0.03, got ${l1Error}`);

  // When D = 1, every hit has detectedSlit ∈ {1, 2}
  const rng2 = ch2.createRng(99);
  let slit1Count = 0;
  for (let i = 0; i < 400; i++) {
    const hit = ch2.sampleDoubleSlitHit({ ...params, whichWayD: 1 }, rng2);
    assert.ok(hit.detectedSlit === 1 || hit.detectedSlit === 2);
    if (hit.detectedSlit === 1) slit1Count++;
  }
  assert.ok(slit1Count > 150 && slit1Count < 250, 'roughly 50/50 slit detections at D=1');
});

/* ==================== M6: Hilbert Space & State Superposition ==================== */

test('ch2 M6: wellEigenstate forms an exact orthonormal basis on [0, L]', () => {
  const L = 2.5;
  const xs = linspace(0, L, 1001);

  // Boundary and outside-domain checks
  for (const n of [1, 2, 3, 4]) {
    assertClose(ch2.wellEigenstate(n, 0, L), 0, 1e-15, `ψ_${n}(0)=0`);
    assertClose(ch2.wellEigenstate(n, L, L), 0, 1e-14, `ψ_${n}(L)=0`);
    assert.equal(ch2.wellEigenstate(n, -0.1, L), 0);
    assert.equal(ch2.wellEigenstate(n, L + 0.1, L), 0);
  }

  // Orthonormality matrix ∫_0^L ψ_n(x) ψ_m(x) dx = δ_{nm}
  for (let n = 1; n <= 4; n++) {
    for (let m = 1; m <= 4; m++) {
      const prod = xs.map((x) => ch2.wellEigenstate(n, x, L) * ch2.wellEigenstate(m, x, L));
      const inner = trapz(xs, prod);
      const expected = n === m ? 1 : 0;
      assertClose(inner, expected, 1e-12, `<ψ_${n}|ψ_${m}>`);
    }
  }
});

test('ch2 M6: superpositionState verifies normalization, cross-term identity, and exact <x>(t) oscillation', () => {
  const L = 2.0;
  const omega0 = 1.5;
  const xs = linspace(0, L, 801);
  const c1 = 3.0;
  const c2 = 4.0;
  const relPhase = 0.7;

  for (const t of [0, 0.35, 1.1, 2.4]) {
    const st = ch2.superpositionState(xs, t, { n1: 1, n2: 2, c1, c2, relPhase, L, omega0 });

    // 1. Exact normalization ∫ |Ψ|² dx = 1
    assertClose(st.norm, 1, 1e-12, `norm at t=${t}`);
    assertClose(st.c1Norm, 0.6, 1e-15, 'c1 normalized (3/5)');
    assertClose(st.c2Norm, 0.8, 1e-15, 'c2 normalized (4/5)');

    // 2. Exact pointwise decomposition: prob = probClassical + interference
    let maxIdentityErr = 0;
    for (let i = 0; i < xs.length; i++) {
      const rhs = st.probClassical[i] + st.interference[i];
      maxIdentityErr = Math.max(maxIdentityErr, Math.abs(st.prob[i] - rhs));
      assertClose(st.re[i] * st.re[i] + st.im[i] * st.im[i], st.prob[i], 1e-15, 'prob == |re+i*im|²');
    }
    assertClose(maxIdentityErr, 0, 1e-14, `prob == probClassical + interference at t=${t}`);

    // 3. Interference cross-term integrates to 0 for orthogonal eigenstates
    const intCross = trapz(xs, st.interference);
    assertClose(intCross, 0, 1e-12, `∫ interference dx == 0 at t=${t}`);

    // 4. Exact analytical expectation value <x>(t) for n1=1, n2=2:
    //    <1|x|2> = -16 L / (9 π²), so <x>(t) = L/2 - (32 L / (9 π²)) * c1Norm * c2Norm * cos(relPhase - 3 ω0 t)
    const expectedExpX =
      0.5 * L - ((32 * L) / (9 * Math.PI * Math.PI)) * st.c1Norm * st.c2Norm * Math.cos(relPhase - 3 * omega0 * t);
    assertClose(st.expX, expectedExpX, 1e-5, `<x>(t) exact match at t=${t}`);
  }

  // Same-parity superposition (n1=1, n2=3): <1|x|3> = 0 => <x>(t) == L/2 identically
  const sym = ch2.superpositionState(xs, 0.9, { n1: 1, n2: 3, c1: 1, c2: 1, relPhase: 0.4, L, omega0 });
  assertClose(sym.norm, 1, 1e-12, 'n1=1,n2=3 norm');
  assertClose(sym.expX, 0.5 * L, 1e-12, 'same-parity <x> == L/2');

  // Degenerate / same-state superposition (n1 = n2 = 2) still normalizes cleanly to 1
  const same = ch2.superpositionState(xs, 0.5, { n1: 2, n2: 2, c1: 1, c2: 1, relPhase: 0.6, L, omega0 });
  assertClose(same.norm, 1, 1e-12, 'same-state n1=n2 norm == 1');
});

/* ==================== M7: Free Gaussian Wave Packet & Crank–Nicolson ==================== */

test('ch2 M7: gaussianPacketAnalytic verifies exact width spreading law, group velocity, momentum invariance, and TDSE', () => {
  const params = { x0: -2.0, p0: 2.5, sigma0: 0.9, mass: 1.2, hbar: 1.0 };
  const xs = linspace(-24, 30, 2701);
  const ps = linspace(-8, 13, 2101);

  const p0Spec = ch2.gaussianPacketAnalytic(xs, 0, params).momentumProb(ps);
  assertClose(trapz(ps, p0Spec), 1, 1e-10, 'momentum prob integrates to 1');

  // Verify momentum mean, variance, and Heisenberg minimum uncertainty σ_x(0) * σ_p = ℏ/2
  const meanP = trapz(ps, ps.map((p, i) => p * p0Spec[i]));
  const varP = trapz(ps, ps.map((p, i) => (p - meanP) * (p - meanP) * p0Spec[i]));
  const sigmaPNum = Math.sqrt(varP);
  assertClose(meanP, params.p0, 1e-10, '<p> == p0');
  assertClose(sigmaPNum, params.hbar / (2 * params.sigma0), 1e-10, 'σ_p == ℏ/(2 σ0)');
  assertClose(params.sigma0 * sigmaPNum, 0.5 * params.hbar, 1e-10, 'Heisenberg σ_x(0) σ_p == ℏ/2');

  for (const t of [0, 0.8, 2.0, 3.5]) {
    const pkt = ch2.gaussianPacketAnalytic(xs, t, params);
    const tau = (params.hbar * t) / (2 * params.mass * params.sigma0 * params.sigma0);
    const expectedSigma = params.sigma0 * Math.sqrt(1 + tau * tau);
    const expectedXc = params.x0 + (params.p0 / params.mass) * t;

    assertClose(pkt.sigmaT, expectedSigma, 1e-15, `sigmaT formula at t=${t}`);
    assertClose(pkt.xCenter, expectedXc, 1e-15, `xCenter formula at t=${t}`);
    assertClose(pkt.norm, 1, 1e-10, `packet norm at t=${t}`);

    // Compute empirical <x> and σ_x directly from prob(x, t)
    const meanX = trapz(xs, xs.map((x, i) => x * pkt.prob[i]));
    const varX = trapz(xs, xs.map((x, i) => (x - meanX) * (x - meanX) * pkt.prob[i]));
    assertClose(meanX, expectedXc, 1e-9, `numerical <x> at t=${t}`);
    assertClose(Math.sqrt(varX), expectedSigma, 1e-9, `numerical σ(t) matches analytical width law at t=${t}`);

    // Momentum spectrum strictly invariant in time
    const ptSpec = pkt.momentumProb(ps);
    let maxPShift = 0;
    for (let i = 0; i < ps.length; i++) {
      maxPShift = Math.max(maxPShift, Math.abs(ptSpec[i] - p0Spec[i]));
    }
    assertClose(maxPShift, 0, 1e-15, `momentum spectrum invariant at t=${t}`);
  }
});

test('ch2 M7: crankNicolsonStep1D preserves strict unitarity (<1e-10) over 200 steps and matches analytic Gaussian packet', () => {
  const params = { x0: -3.0, p0: 2.0, sigma0: 1.0, mass: 1.0, hbar: 1.0 };
  const xMin = -25;
  const xMax = 25;
  const N = 2001;
  const dx = (xMax - xMin) / (N - 1);
  const xs = linspace(xMin, xMax, N);
  const VZero = new Float64Array(N); // Free particle V(x) = 0

  const dt = 0.01;
  const steps = 200;
  const T = steps * dt; // t = 2.0

  const init = ch2.gaussianPacketAnalytic(xs, 0, params);
  let re = Float64Array.from(init.re);
  let im = Float64Array.from(init.im);

  let maxNormDrift = 0;
  let lastState = null;

  for (let s = 1; s <= steps; s++) {
    lastState = ch2.crankNicolsonStep1D(re, im, VZero, dx, dt, params.mass, params.hbar);
    re = lastState.re;
    im = lastState.im;
    const drift = Math.abs(lastState.norm - 1);
    if (drift > maxNormDrift) maxNormDrift = drift;
  }

  // Strict unitarity across all 200 steps: |‖ψ‖² - 1| < 1e-10
  assert.ok(
    maxNormDrift < 1e-10,
    `Crank-Nicolson 200-step max norm drift should be < 1e-10, got ${maxNormDrift}`
  );

  // Compare numerical state at t = 2.0 against exact analytic solution
  const exactT = ch2.gaussianPacketAnalytic(xs, T, params);
  let l2PsiErrSq = 0;
  let l2ProbErrSq = 0;
  let numMeanX = 0;
  for (let i = 0; i < N; i++) {
    const dR = re[i] - exactT.re[i];
    const dI = im[i] - exactT.im[i];
    const dP = lastState.prob[i] - exactT.prob[i];
    l2PsiErrSq += (dR * dR + dI * dI) * dx;
    l2ProbErrSq += dP * dP * dx;
    numMeanX += xs[i] * lastState.prob[i] * dx;
  }
  let numVarX = 0;
  for (let i = 0; i < N; i++) {
    const d = xs[i] - numMeanX;
    numVarX += d * d * lastState.prob[i] * dx;
  }
  const l2PsiErr = Math.sqrt(l2PsiErrSq);
  const l2ProbErr = Math.sqrt(l2ProbErrSq);
  const numSigmaT = Math.sqrt(numVarX);

  assert.ok(l2PsiErr < 3e-3, `CN vs analytic complex ψ L2 error should be < 3e-3, got ${l2PsiErr}`);
  assert.ok(l2ProbErr < 1e-3, `CN vs analytic |ψ|² L2 error should be < 1e-3, got ${l2ProbErr}`);
  assertClose(numMeanX, exactT.xCenter, 3e-3, 'CN packet center matches x0 + (p0/m)T');
  assertClose(numSigmaT, exactT.sigmaT, 2e-3, 'CN packet width matches σ0*sqrt(1 + (ℏT/2mσ0²)²)');
});

test('ch2 M7/M14: crankNicolsonStep1D in harmonic potential obeys Ehrenfest theorem and time-reversibility', () => {
  // Coherent state in V(x) = 0.5 * m * ω² * x² with σ0 = sqrt(ℏ/(2 m ω)) oscillates without spreading
  const mass = 1.0;
  const hbar = 1.0;
  const omega = 1.0;
  const sigma0 = Math.sqrt(hbar / (2 * mass * omega)); // 1/sqrt(2)
  const x0 = 2.0;

  const xMin = -12;
  const xMax = 12;
  const N = 601;
  const dx = (xMax - xMin) / (N - 1);
  const xs = linspace(xMin, xMax, N);
  const VHarm = Float64Array.from(xs, (x) => 0.5 * mass * omega * omega * x * x);

  const init = ch2.gaussianPacketAnalytic(xs, 0, { x0, p0: 0, sigma0, mass, hbar });
  let re = Float64Array.from(init.re);
  let im = Float64Array.from(init.im);

  const dt = 0.01;
  const steps = 157; // ~ π/2 quarter period
  let last = null;
  for (let s = 0; s < steps; s++) {
    last = ch2.crankNicolsonStep1D(re, im, VHarm, dx, dt, mass, hbar);
    re = last.re;
    im = last.im;
    assert.ok(Math.abs(last.norm - 1) < 1e-10, `harmonic CN unitarity at step ${s}`);
  }

  const T = steps * dt;
  let meanX = 0;
  for (let i = 0; i < N; i++) meanX += xs[i] * last.prob[i] * dx;
  let varX = 0;
  for (let i = 0; i < N; i++) varX += (xs[i] - meanX) * (xs[i] - meanX) * last.prob[i] * dx;

  // Ehrenfest: <x>(t) = x0 * cos(ω t), coherent state width stays constant at σ0
  assertClose(meanX, x0 * Math.cos(omega * T), 5e-3, 'Ehrenfest <x>(t) == x0 cos(ωt)');
  assertClose(Math.sqrt(varX), sigma0, 5e-3, 'coherent state width remains σ0');

  // Exact time-reversibility: step backward with -dt for `steps` steps recovers initial ψ to < 1e-12
  for (let s = 0; s < steps; s++) {
    last = ch2.crankNicolsonStep1D(re, im, VHarm, dx, -dt, mass, hbar);
    re = last.re;
    im = last.im;
  }
  let maxRevErr = 0;
  for (let i = 0; i < N; i++) {
    maxRevErr = Math.max(maxRevErr, Math.hypot(re[i] - init.re[i], im[i] - init.im[i]));
  }
  assert.ok(maxRevErr < 1e-11, `time-reversibility max error should be < 1e-11, got ${maxRevErr}`);
});
