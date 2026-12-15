import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ch1 = require('../assets/ch1-birth-physics.js');

function assertRelClose(actual, expected, relTol, label = '') {
  const denom = Math.max(Math.abs(expected), 1e-30);
  const relErr = Math.abs(actual - expected) / denom;
  assert.ok(
    relErr <= relTol,
    `${label}: expected ${expected}, got ${actual} (relErr=${relErr} > ${relTol})`
  );
}

/* ==================== Constants & UMD ==================== */

test('ch1: UMD export and exact physical constants consistency', () => {
  assert.equal(globalThis.QM_CH1_PHYSICS, ch1);
  const { CONST } = ch1;

  assert.equal(CONST.h, 6.62607015e-34);
  assert.equal(CONST.c, 299792458);
  assert.equal(CONST.kB, 1.380649e-23);
  assert.equal(CONST.e, 1.602176634e-19);
  assertRelClose(CONST.hbar, CONST.h / (2 * Math.PI), 1e-15, 'hbar');
  assertRelClose(CONST.lambdaC, CONST.h / (CONST.me * CONST.c), 1e-15, 'lambdaC');
  assertRelClose(CONST.lambdaC, 2.42631023867e-12, 1e-9, 'lambdaC CODATA');
  assertRelClose(CONST.a0, 5.29177210903e-11, 1e-9, 'Bohr radius a0');
  assertRelClose(CONST.E1_eV, -13.605693122994, 1e-9, 'Hydrogen E1_eV');
  assertRelClose(CONST.sigma, 5.670374419e-8, 1e-9, 'Stefan-Boltzmann sigma');
  assertRelClose(CONST.bWien, 2.897771955e-3, 1e-9, 'Wien b constant');
  assert.equal(CONST.RADIANCE_UNIT, 'W·m⁻²·μm⁻¹');
});

/* ==================== M1: Blackbody Radiation ==================== */

test('ch1 M1: Wien displacement peak strictly maximizes Planck radiance', () => {
  const temps = [300, 1800, 3000, 5778, 12000];
  for (const T of temps) {
    const lamPeak = ch1.wienPeakNm(T);
    assertRelClose(lamPeak * 1e-9 * T, ch1.CONST.bWien, 1e-14, `Wien b at T=${T}`);

    const peakVal = ch1.planckRadiance(lamPeak, T);
    assert.ok(peakVal > 0, `positive peak radiance at T=${T}`);

    // Verify local maximum and vanishing numerical derivative at λ_max
    const eps = lamPeak * 1e-5;
    const left = ch1.planckRadiance(lamPeak - eps, T);
    const right = ch1.planckRadiance(lamPeak + eps, T);
    assert.ok(peakVal > left && peakVal > right, `peak dominates neighbors at T=${T}`);
    const relSlope = Math.abs(right - left) / (2 * eps) * (lamPeak / peakVal);
    assert.ok(relSlope < 1e-8, `dimensionless slope at Wien peak should be ~0, got ${relSlope}`);
  }
  assertRelClose(ch1.wienPeakNm(5778), 501.518, 1e-4, 'Solar Wien peak ~501.5 nm');
});

test('ch1 M1: Planck asymptotics match Rayleigh-Jeans (IR) and Wien (UV) with strict ordering', () => {
  const T = 5000;
  // Strict inequality: Wien < Planck < Rayleigh-Jeans across realistic spectrum
  for (const lamNm of [250, 500, 1000, 3000, 10000]) {
    const p = ch1.planckRadiance(lamNm, T);
    const w = ch1.wienRadiance(lamNm, T);
    const rj = ch1.rayleighJeansRadiance(lamNm, T);
    assert.ok(w > 0 && w < p && p < rj, `wien < planck < RJ at λ=${lamNm}nm`);
  }

  // Long wavelength limit (x << 1): Planck / Rayleigh-Jeans -> 1
  const lamIR = 1e6; // 1 mm
  assertRelClose(
    ch1.planckRadiance(lamIR, T),
    ch1.rayleighJeansRadiance(lamIR, T),
    2e-3,
    'IR Rayleigh-Jeans limit'
  );

  // Short wavelength limit (x >> 1): Planck / Wien -> 1 and UV catastrophe (RJ >> Planck)
  const lamUV = 150; // 150 nm
  assertRelClose(
    ch1.planckRadiance(lamUV, T),
    ch1.wienRadiance(lamUV, T),
    1e-7,
    'UV Wien limit'
  );
  assert.ok(
    ch1.rayleighJeansRadiance(lamUV, T) / ch1.planckRadiance(lamUV, T) > 1e6,
    'UV catastrophe ratio >> 1e6 at 150 nm'
  );
});

test('ch1 M1: Stefan-Boltzmann numerical quadrature matches exact σT⁴ across 5 decades of T', () => {
  const temps = [2.725, 300, 3000, 5778, 50000];
  for (const T of temps) {
    const sb = ch1.stefanBoltzmannTotal(T);
    assertRelClose(sb.exact, ch1.CONST.sigma * Math.pow(T, 4), 1e-15, `exact σT⁴ at T=${T}`);
    assert.ok(sb.relError < 1e-10, `SB quadrature relError at T=${T} was ${sb.relError}`);
    assertRelClose(sb.numerical, sb.exact, 1e-10, `SB numerical vs exact at T=${T}`);
  }
  // Exact T⁴ scaling: doubling T multiplies exitance by 16
  const s1 = ch1.stefanBoltzmannTotal(2500);
  const s2 = ch1.stefanBoltzmannTotal(5000);
  assertRelClose(s2.exact / s1.exact, 16, 1e-14, 'exact T^4 scaling');
  assertRelClose(s2.numerical / s1.numerical, 16, 1e-10, 'numerical T^4 scaling');
});

test('ch1 M1: blackbodyRgb produces physically consistent thermal colors', () => {
  const cool = ch1.blackbodyRgb(1500);
  const warm = ch1.blackbodyRgb(3000);
  const solar = ch1.blackbodyRgb(6500);
  const hot = ch1.blackbodyRgb(20000);

  for (const c of [cool, warm, solar, hot]) {
    assert.ok(c.r >= 0 && c.r <= 255 && c.g >= 0 && c.g <= 255 && c.b >= 0 && c.b <= 255);
    assert.match(c.hex, /^#[0-9a-f]{6}$/);
    assert.ok(c.rf >= 0 && c.rf <= 1 && c.gf >= 0 && c.gf <= 1 && c.bf >= 0 && c.bf <= 1);
  }
  // 1500 K: deep red/orange (r > g > b)
  assert.ok(cool.r === 255 && cool.r > cool.g && cool.g > cool.b);
  // 3000 K: warmer with more green/blue than 1500 K
  assert.ok(warm.r === 255 && warm.g > cool.g && warm.b > cool.b);
  // 6500 K (near D65 white): all channels close to 255
  assert.ok(solar.r > 240 && solar.g > 240 && solar.b > 240);
  // 20000 K: blue-white (b === 255 > r)
  assert.ok(hot.b === 255 && hot.b > hot.r);
});

/* ==================== M2: Photoelectric Effect ==================== */

test('ch1 M2: METALS table and photoelectric thresholds, kinetic energy, turnaround fraction', () => {
  assert.equal(ch1.METALS.Cs.workFunctionEv, 2.14);
  assert.equal(ch1.METALS.Na.workFunctionEv, 2.28);
  assert.equal(ch1.METALS.K.workFunctionEv, 2.30);
  assert.equal(ch1.METALS.Zn.workFunctionEv, 4.31);
  assert.equal(ch1.METALS.Cu.workFunctionEv, 4.65);
  assert.equal(ch1.METALS.Pt.workFunctionEv, 5.65);

  // Below threshold: red light (650 nm, ~1.91 eV) on Sodium (2.28 eV) -> no emission
  const redNa = ch1.photoelectricState(650, ch1.METALS.Na.workFunctionEv, 0);
  assert.equal(redNa.emitted, false);
  assert.equal(redNa.kMaxEv, 0);
  assert.equal(redNa.reachesAnode, false);
  assert.equal(redNa.turnaroundFrac, 0);
  assert.equal(redNa.maxVelMs, 0);
  assertRelClose(redNa.thresholdNm * redNa.thresholdFreqTHz, ch1.CONST.c * 1e-3, 1e-13, 'λ0 * ν0 = c');
  assertRelClose(redNa.thresholdNm, 543.79, 1e-4, 'Na threshold wavelength');

  // Above threshold: UV 250 nm (~4.959 eV) on Sodium (2.28 eV) -> Kmax ≈ 2.679 eV
  const uvNaPass = ch1.photoelectricState(250, 'Na', 1.5);
  assert.equal(uvNaPass.emitted, true);
  assertRelClose(uvNaPass.kMaxEv, uvNaPass.photonEnergyEv - 2.28, 1e-14, 'Einstein Kmax = hν - W0');
  assert.equal(uvNaPass.reachesAnode, true);
  assert.equal(uvNaPass.turnaroundFrac, 1);

  // Verify exact relativistic kinetic energy of maxVelMs
  const beta = uvNaPass.maxVelMs / ch1.CONST.c;
  const gamma = 1 / Math.sqrt(1 - beta * beta);
  const kFromVelEv = ((gamma - 1) * ch1.CONST.me * ch1.CONST.c * ch1.CONST.c) / ch1.CONST.e;
  assertRelClose(kFromVelEv, uvNaPass.kMaxEv, 1e-10, 'relativistic kinetic energy from maxVelMs');

  // Retarding voltage larger than Kmax -> turns around at exact fraction Kmax / Vstop
  const vStop = 4.0;
  const uvNaStop = ch1.photoelectricState(250, 'Na', vStop);
  assert.equal(uvNaStop.emitted, true);
  assert.equal(uvNaStop.reachesAnode, false);
  assertRelClose(uvNaStop.turnaroundFrac, uvNaStop.kMaxEv / vStop, 1e-14, 'turnaroundFrac = Kmax / Vstop');
});

test('ch1 M2: Millikan Vs(ν) line has universal slope h/e across all metals', () => {
  const freqsTHz = [400, 600, 800, 1000, 1500, 2000];
  const expectedSlopeSI = ch1.CONST.h / ch1.CONST.e;

  for (const sym of ['Cs', 'Na', 'Zn', 'Pt']) {
    const W0 = ch1.METALS[sym].workFunctionEv;
    const line = ch1.millikanLine(W0, freqsTHz);

    assertRelClose(line.slopeSI, expectedSlopeSI, 1e-15, `${sym} slopeSI == h/e`);
    assertRelClose(line.slopeVPerTHz, expectedSlopeSI * 1e12, 1e-15, `${sym} slopeVPerTHz`);
    assert.equal(line.interceptV, -W0);

    // Check finite-difference slope between above-threshold points equals h/e exactly
    const active = line.points.filter((pt) => pt.emitted);
    assert.ok(active.length >= 2, `${sym} has at least 2 above-threshold points`);
    const pA = active[0];
    const pB = active[active.length - 1];
    const measuredSlopeSI = (pB.vsV - pA.vsV) / (pB.freqHz - pA.freqHz);
    assertRelClose(measuredSlopeSI, expectedSlopeSI, 1e-14, `${sym} measured Millikan slope == h/e`);

    // Verify threshold intercept: Vs(ν0) = 0
    const atThresh = ch1.millikanLine(W0, [line.thresholdFreqTHz]);
    assert.ok(Math.abs(atThresh.points[0].vsLinearV) < 1e-14, `${sym} threshold zero`);
  }
});

/* ==================== M3: Compton Scattering ==================== */

test('ch1 M3: Compton scattering satisfies exact relativistic 4-momentum & energy conservation', () => {
  const mc2 = ch1.CONST.me_c2_keV;
  const lamCPm = ch1.CONST.lambdaC * 1e12;

  // Classic Mo Kα X-ray (71.07 pm) plus hard gamma rays (1.0 pm, 0.2 pm)
  for (const lam0 of [71.07, 5.0, 1.0, 0.2]) {
    for (const thetaDeg of [0, 30, 45, 90, 135, 180]) {
      const s = ch1.comptonScatter(lam0, thetaDeg);
      const rad = (thetaDeg * Math.PI) / 180;

      // 1. Compton wavelength shift formula
      const expectedShift = lamCPm * (1 - Math.cos(rad));
      assert.ok(Math.abs(s.deltaLambdaPm - expectedShift) < 1e-13, `Δλ at λ0=${lam0}, θ=${thetaDeg}`);
      assertRelClose(s.lambdaPrimePm, lam0 + expectedShift, 1e-15, 'λ\' = λ0 + Δλ');

      // 2. Energy conservation: E_in = E_out + T_e
      assertRelClose(s.eOutKeV + s.recoilKeV, s.eInKeV, 1e-14, `Energy conservation (${lam0}, ${thetaDeg})`);

      // 3. 3-Momentum conservation: p_in = p_out + p_recoil
      assert.ok(Math.abs(s.pOut.x + s.pRecoil.x - s.pIn.x) < 1e-11 * s.eInKeV, 'px conservation');
      assert.ok(Math.abs(s.pOut.y + s.pRecoil.y - s.pIn.y) < 1e-11 * s.eInKeV, 'py conservation');

      // 4. Relativistic dispersion (mass-shell invariant): (m_e c² + T_e)² - (p_e c)² = (m_e c²)²
      const eElecTotal = mc2 + s.recoilKeV;
      const massShellSq = eElecTotal * eElecTotal - s.pRecoil.mag * s.pRecoil.mag;
      assertRelClose(massShellSq, mc2 * mc2, 1e-12, `Mass-shell invariant (${lam0}, ${thetaDeg})`);

      // 5. Recoil angle exact kinematics for interior angles
      if (thetaDeg > 0 && thetaDeg < 180) {
        const phiFromVec = (Math.atan2(-s.pRecoil.y, s.pRecoil.x) * 180) / Math.PI;
        assertRelClose(s.recoilAngleDeg, phiFromVec, 1e-12, `recoil angle vector match (${lam0}, ${thetaDeg})`);

        const cotPhi = 1 / Math.tan((s.recoilAngleDeg * Math.PI) / 180);
        const expectedCot = (1 + s.eInKeV / mc2) * Math.tan(rad / 2);
        assertRelClose(cotPhi, expectedCot, 1e-12, `cot(φ) = (1+α)tan(θ/2)`);
      }
    }
  }

  // Exact special values at 90° and 180°
  const s90 = ch1.comptonScatter(71.07, 90);
  const s180 = ch1.comptonScatter(71.07, 180);
  assertRelClose(s90.deltaLambdaPm, lamCPm, 1e-14, 'Δλ(90°) = λ_C');
  assertRelClose(s180.deltaLambdaPm, 2 * lamCPm, 1e-14, 'Δλ(180°) = 2 λ_C');
  assert.equal(s180.recoilAngleDeg, 0);
});

test('ch1 M3: Klein-Nishina weight reduces to Thomson limit at low E and forward-peaks at high E', () => {
  // Forward scattering θ = 0° is always normalized to 1
  for (const E of [0.001, 10, 511, 5000]) {
    assertRelClose(ch1.kleinNishinaWeight(E, 0), 1, 1e-15, `KN(E=${E}, 0°) = 1`);
  }

  // Low-energy Thomson limit: (1 + cos²θ)/2
  for (const theta of [0, 30, 60, 90, 120, 180]) {
    const rad = (theta * Math.PI) / 180;
    const thomson = 0.5 * (1 + Math.cos(rad) * Math.cos(rad));
    assertRelClose(ch1.kleinNishinaWeight(1e-4, theta), thomson, 1e-6, `Thomson limit at θ=${theta}°`);
  }

  // High-energy gamma (E = 2000 keV): strongly forward-peaked
  assert.ok(ch1.kleinNishinaWeight(2000, 180) < 0.08);
  assert.ok(ch1.kleinNishinaWeight(2000, 30) > ch1.kleinNishinaWeight(2000, 90));
  assert.ok(ch1.kleinNishinaWeight(2000, 90) > ch1.kleinNishinaWeight(2000, 180));
});

/* ==================== M4: Bohr Model & de Broglie Standing Waves ==================== */

test('ch1 M4: Bohr orbits satisfy quantization 2πr = nλ, virial theorem, and hydrogen transitions', () => {
  for (const Z of [1, 2, 3]) {
    for (let n = 1; n <= 5; n++) {
      const orb = ch1.bohrOrbit(n, Z);
      assertRelClose(orb.rNm, (n * n / Z) * ch1.CONST.a0 * 1e9, 1e-14, `r_n (n=${n},Z=${Z})`);
      assertRelClose(orb.energyEv, (Z * Z / (n * n)) * ch1.CONST.E1_eV, 1e-14, `E_n (n=${n},Z=${Z})`);
      assertRelClose(orb.circumOverLambda, n, 1e-14, `2πr/λ == n (n=${n},Z=${Z})`);
      assertRelClose(orb.beta, (Z * ch1.CONST.alpha) / n, 1e-14, `beta = Zα/n`);

      // Virial theorem: E_n = -K_n = -(1/2) m_e v_n²
      const kineticEv = (0.5 * ch1.CONST.me * orb.velocityMs * orb.velocityMs) / ch1.CONST.e;
      assertRelClose(-orb.energyEv, kineticEv, 1e-14, `virial E_n = -K_n (n=${n},Z=${Z})`);
    }
  }

  // Spectral series transitions
  const lymanA = ch1.bohrTransition(2, 1, 1);
  assert.equal(lymanA.series, 'Lyman');
  assertRelClose(lymanA.deltaEEv, 10.20427, 1e-4, 'Lyman-α energy');
  assertRelClose(lymanA.wavelengthNm, 121.502, 1e-4, 'Lyman-α wavelength');

  const balmerA = ch1.bohrTransition(3, 2, 1);
  assert.equal(balmerA.series, 'Balmer');
  assertRelClose(balmerA.wavelengthNm, 656.112, 1e-4, 'Balmer H-α wavelength');

  const paschenA = ch1.bohrTransition(4, 3, 1);
  assert.equal(paschenA.series, 'Paschen');
  assertRelClose(paschenA.wavelengthNm, 1874.61, 1e-4, 'Paschen-α wavelength');

  // Z² scaling for He+ (Z=2)
  const heBalmer = ch1.bohrTransition(3, 2, 2);
  assertRelClose(heBalmer.deltaEEv, 4 * balmerA.deltaEEv, 1e-14, 'Z² transition energy scaling');
});

test('ch1 M4: deBroglieStandingWave has exact zero closureMismatch at integers and peak mismatch at half-integers', () => {
  const thetas = [];
  for (let i = 0; i <= 120; i++) {
    thetas.push((2 * Math.PI * i) / 120);
  }

  for (const n of [1, 2, 3, 4, 5, 6]) {
    const sw = ch1.deBroglieStandingWave(n, thetas, 0.35);
    assert.strictEqual(sw.closureMismatch, 0, `exact 0 closureMismatch at integer n=${n}`);
    assert.equal(sw.isStationary, true);
    assert.equal(sw.amplitudes.length, thetas.length);
    // Start and end of closed 2π loop coincide
    assert.ok(Math.abs(sw.amplitudes[0] - sw.amplitudes[thetas.length - 1]) < 1e-14);
  }

  for (const nHalf of [1.5, 2.5, 3.5]) {
    const sw = ch1.deBroglieStandingWave(nHalf, thetas, 0);
    assertRelClose(sw.closureMismatch, 1, 1e-15, `max closureMismatch=1 at n=${nHalf}`);
    assert.equal(sw.isStationary, false);
  }

  const swNonInt = ch1.deBroglieStandingWave(3.25, thetas, 0);
  assertRelClose(swNonInt.closureMismatch, Math.SQRT1_2, 1e-15, 'closureMismatch at 3.25 == sin(π/4)');
});

test('ch1 M4: matterWaveVelocities verifies relativistic v_p * v_g = c² and non-relativistic v_p = v_g/2', () => {
  const voltages = [1, 100, 1e4, 5e5, 1e7];
  for (const V of voltages) {
    const mv = ch1.matterWaveVelocities(V);
    // Exact relativistic identity: v_p * v_g = c²
    assertRelClose(mv.productOverC2, 1, 1e-14, `v_p*v_g/c² = 1 at V=${V}V`);
    assertRelClose(mv.relativistic.productOverC2, 1, 1e-14, `relativistic subobject at V=${V}V`);
    assert.ok(mv.relativistic.vGroup < ch1.CONST.c, `v_g < c at V=${V}V`);
    assert.ok(mv.relativistic.vPhase > ch1.CONST.c, `v_p > c at V=${V}V`);

    // Non-relativistic dispersion E = p²/(2m) => v_p = v_g / 2
    assertRelClose(mv.nonRelativistic.vPhase, 0.5 * mv.nonRelativistic.vGroup, 1e-15, `NR v_p = v_g/2`);
    assert.ok(mv.relativistic.lambdaNm < mv.nonRelativistic.lambdaNm, 'relativistic λ strictly shorter than NR λ');
  }

  // Low voltage (10 V): relativistic and non-relativistic v_g and λ agree closely; λ ≈ 1.2264/√V nm
  const lowV = ch1.matterWaveVelocities(10);
  assertRelClose(lowV.relativistic.vGroup, lowV.nonRelativistic.vGroup, 1e-4, 'low-V vGroup match');
  assertRelClose(lowV.nonRelativistic.lambdaNm, 1.22642596 / Math.sqrt(10), 1e-6, 'λ = 1.2264/√V nm');

  // Relativistic voltage (1 MV): non-relativistic v_g exceeds c while relativistic stays < c
  const highV = ch1.matterWaveVelocities(1e6);
  assert.ok(highV.nonRelativistic.vGroup > ch1.CONST.c, 'NR v_g unphysically exceeds c at 1 MV');
  assert.ok(highV.relativistic.vGroup < ch1.CONST.c && highV.relativistic.vGroup > 0.9 * ch1.CONST.c);
});
