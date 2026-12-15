/* Quantum Mechanics · Chapter 1 (Birth of Quantum Mechanics: M1–M4) Physics Engine
 * Pure JS, zero dependencies.
 * UMD export: window.QM_CH1_PHYSICS (browser) / module.exports (Node.js).
 *
 * Units & Conventions:
 * - Physical constants in CONST follow exact 2019 SI / CODATA 2018 values.
 * - Blackbody spectral radiant exitance M_λ(λ, T) is in W·m⁻²·μm⁻¹ (also documented in CONST.RADIANCE_UNIT).
 * - Total blackbody exitance stefanBoltzmannTotal(T) is in W·m⁻².
 * - Photoelectric energies in eV, wavelengths in nm, frequencies in THz (10¹² Hz), voltages in V.
 * - Compton scattering wavelengths in pm (10⁻¹² m), energies in keV, momenta in keV/c.
 * - Bohr orbit radii & de Broglie wavelengths in nm, energies in eV, periods in fs (10⁻¹⁵ s).
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QM_CH1_PHYSICS = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  var PI = Math.PI;
  var TWO_PI = 2 * PI;
  var DEG2RAD = PI / 180;
  var RAD2DEG = 180 / PI;

  /* ==================== Physical Constants (SI + Atomic/eV) ==================== */
  var H = 6.62607015e-34;              /* Planck constant [J·s], exact SI */
  var HBAR = H / TWO_PI;               /* Reduced Planck constant [J·s] */
  var C = 299792458;                   /* Speed of light [m/s], exact SI */
  var KB = 1.380649e-23;               /* Boltzmann constant [J/K], exact SI */
  var E_CHARGE = 1.602176634e-19;      /* Elementary charge [C] and [J/eV], exact SI */
  var ME = 9.1093837015e-31;           /* Electron mass [kg], CODATA 2018 */
  var EPSILON0 = 8.8541878128e-12;     /* Vacuum electric permittivity [F/m], CODATA 2018 */

  var ALPHA = (E_CHARGE * E_CHARGE) / (4 * PI * EPSILON0 * HBAR * C); /* Fine-structure constant */
  var A0 = (4 * PI * EPSILON0 * HBAR * HBAR) / (ME * E_CHARGE * E_CHARGE); /* Bohr radius [m] */
  var LAMBDA_C = H / (ME * C);         /* Electron Compton wavelength [m] */
  var RY_EV = (ALPHA * ALPHA * ME * C * C) / (2 * E_CHARGE); /* Rydberg energy [eV] ≈ +13.605693 */
  var E1_EV = -RY_EV;                  /* Hydrogen n=1 ground-state energy [eV] ≈ -13.605693 */

  var SIGMA_SB = (2 * Math.pow(PI, 5) * Math.pow(KB, 4)) / (15 * Math.pow(H, 3) * C * C); /* W·m⁻²·K⁻⁴ */
  /* Exact root x5 of (5 - x) * exp(x) = 5: x5 = 5 + W0(-5 * exp(-5)) */
  var WIEN_X5 = 4.9651142317442763;
  var B_WIEN = (H * C) / (KB * WIEN_X5); /* Wien displacement constant [m·K] ≈ 2.897771955e-3 */
  var C1_RAD = TWO_PI * H * C * C;       /* First radiation constant 2πhc² [W·m²] */
  var C2_RAD = (H * C) / KB;             /* Second radiation constant hc/kB [m·K] */
  var HC_EV_NM = (H * C / E_CHARGE) * 1e9; /* hc [eV·nm] == [keV·pm] ≈ 1239.841984332 */
  var ME_C2_KEV = (ME * C * C) / (1000 * E_CHARGE); /* Electron rest energy [keV] ≈ 510.99895 */
  var H_OVER_E = H / E_CHARGE;           /* h/e [V·s] ≈ 4.1356676969e-15 */

  var CONST = Object.freeze({
    h: H,
    hbar: HBAR,
    c: C,
    kB: KB,
    e: E_CHARGE,
    me: ME,
    epsilon0: EPSILON0,
    alpha: ALPHA,
    a0: A0,
    a0_nm: A0 * 1e9,
    lambdaC: LAMBDA_C,
    lambdaC_pm: LAMBDA_C * 1e12,
    E1_eV: E1_EV,
    Ry_eV: RY_EV,
    sigma: SIGMA_SB,
    bWien: B_WIEN,
    c1: C1_RAD,
    c2: C2_RAD,
    hc_eV_nm: HC_EV_NM,
    me_c2_keV: ME_C2_KEV,
    h_over_e: H_OVER_E,
    RADIANCE_UNIT: 'W·m⁻²·μm⁻¹'
  });

  /* ==================== M1: Blackbody Radiation ==================== */

  /**
   * Planck spectral radiant exitance M_λ(λ, T) in W·m⁻²·μm⁻¹.
   * M_λ = (2πhc² / λ⁵) / (exp(hc / (λ kB T)) - 1) × 10⁻⁶.
   */
  function planckRadiance(lambdaNm, T) {
    if (!(lambdaNm > 0) || !(T > 0) || !Number.isFinite(lambdaNm) || !Number.isFinite(T)) {
      return 0;
    }
    var lamM = lambdaNm * 1e-9;
    var x = C2_RAD / (lamM * T);
    if (x > 700) return 0;
    var denom = Math.expm1(x);
    if (!(denom > 0)) return 0;
    var lam5 = lamM * lamM * lamM * lamM * lamM;
    return (C1_RAD / (lam5 * denom)) * 1e-6;
  }

  /**
   * Rayleigh–Jeans classical spectral radiant exitance in W·m⁻²·μm⁻¹.
   * M_λ^RJ = (2π c kB T / λ⁴) × 10⁻⁶.
   */
  function rayleighJeansRadiance(lambdaNm, T) {
    if (!(lambdaNm > 0) || !(T > 0) || !Number.isFinite(lambdaNm) || !Number.isFinite(T)) {
      return 0;
    }
    var lamM = lambdaNm * 1e-9;
    var lam4 = lamM * lamM * lamM * lamM;
    return ((TWO_PI * C * KB * T) / lam4) * 1e-6;
  }

  /**
   * Wien high-frequency (short-wavelength) spectral radiant exitance in W·m⁻²·μm⁻¹.
   * M_λ^Wien = (2πhc² / λ⁵) exp(-hc / (λ kB T)) × 10⁻⁶.
   */
  function wienRadiance(lambdaNm, T) {
    if (!(lambdaNm > 0) || !(T > 0) || !Number.isFinite(lambdaNm) || !Number.isFinite(T)) {
      return 0;
    }
    var lamM = lambdaNm * 1e-9;
    var x = C2_RAD / (lamM * T);
    if (x > 700) return 0;
    var lam5 = lamM * lamM * lamM * lamM * lamM;
    return (C1_RAD / lam5) * Math.exp(-x) * 1e-6;
  }

  /**
   * Wien displacement peak wavelength λ_max = b / T in nm.
   */
  function wienPeakNm(T) {
    if (!(T > 0) || !Number.isFinite(T)) return 0;
    return (B_WIEN / T) * 1e9;
  }

  /**
   * Stefan–Boltzmann total radiant exitance [W·m⁻²]:
   * returns both exact σT⁴ and high-precision log-grid numerical quadrature of planckRadiance.
   */
  function stefanBoltzmannTotal(T) {
    if (!(T > 0) || !Number.isFinite(T)) {
      return { exact: 0, numerical: 0, relError: 0, unit: 'W·m⁻²' };
    }
    var T2 = T * T;
    var exact = SIGMA_SB * T2 * T2;

    /* Change of variable λ_nm = λ_peak * exp(s), s ∈ [-4, 12]:
     * dλ_μm = (λ_nm * 1e-3) ds. Integrand decays super-exponentially at s=-4 and ~exp(-3s) at s=12. */
    var lamPeak = wienPeakNm(T);
    var sMin = -4.0;
    var sMax = 12.0;
    var steps = 800;
    var ds = (sMax - sMin) / steps;
    var sum = 0;
    for (var i = 0; i <= steps; i++) {
      var s = sMin + i * ds;
      var lamNm = lamPeak * Math.exp(s);
      var f = planckRadiance(lamNm, T) * (lamNm * 1e-3);
      var weight = (i === 0 || i === steps) ? 0.5 : 1.0;
      sum += weight * f;
    }
    var numerical = sum * ds;
    var relError = exact > 0 ? Math.abs(numerical - exact) / exact : 0;

    return {
      exact: exact,
      numerical: numerical,
      relError: relError,
      unit: 'W·m⁻²'
    };
  }

  /* Piecewise-Gaussian CIE 1931 2° color matching functions (Wyman, Sloan, Shirley 2013) */
  function ciePiecewiseGauss(lamNm, mu, tau1, tau2) {
    var t = (lamNm - mu) * (lamNm < mu ? tau1 : tau2);
    return Math.exp(-0.5 * t * t);
  }

  function cieXBar(lamNm) {
    return 1.056 * ciePiecewiseGauss(lamNm, 599.8, 0.0264, 0.0323)
      + 0.362 * ciePiecewiseGauss(lamNm, 442.0, 0.0624, 0.0374)
      - 0.065 * ciePiecewiseGauss(lamNm, 501.1, 0.0490, 0.0382);
  }

  function cieYBar(lamNm) {
    return 0.821 * ciePiecewiseGauss(lamNm, 568.8, 0.0213, 0.0247)
      + 0.286 * ciePiecewiseGauss(lamNm, 530.9, 0.0613, 0.0322);
  }

  function cieZBar(lamNm) {
    return 1.217 * ciePiecewiseGauss(lamNm, 437.0, 0.0845, 0.0278)
      + 0.681 * ciePiecewiseGauss(lamNm, 459.0, 0.0385, 0.0725);
  }

  function linearToSrgb(u) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    return u <= 0.0031308 ? 12.92 * u : 1.055 * Math.pow(u, 1 / 2.4) - 0.055;
  }

  function toHexByte(n) {
    var s = Math.max(0, Math.min(255, Math.round(n))).toString(16);
    return s.length < 2 ? '0' + s : s;
  }

  /**
   * Physically grounded blackbody thermal sRGB chromaticity from Planck spectrum + CIE 1931 XYZ.
   * Returns { r, g, b, rf, gf, bf, hex, css } normalized to peak sRGB channel = 1.
   */
  function blackbodyRgb(T) {
    var temp = (Number.isFinite(T) && T > 0) ? Math.max(500, Math.min(100000, T)) : 500;
    var X = 0, Y = 0, Z = 0;
    var lamStart = 380, lamEnd = 780, step = 5;
    for (var lam = lamStart; lam <= lamEnd; lam += step) {
      var w = (lam === lamStart || lam === lamEnd) ? 0.5 : 1.0;
      var m = planckRadiance(lam, temp) * w;
      X += m * cieXBar(lam);
      Y += m * cieYBar(lam);
      Z += m * cieZBar(lam);
    }

    /* IEC 61966-2-1 XYZ -> linear sRGB (D65 white point) */
    var rLin =  3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z;
    var gLin = -0.9692660 * X + 1.8760108 * Y + 0.0415560 * Z;
    var bLin =  0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z;

    rLin = Math.max(0, rLin);
    gLin = Math.max(0, gLin);
    bLin = Math.max(0, bLin);

    var maxLin = Math.max(rLin, gLin, bLin);
    if (maxLin > 0) {
      rLin /= maxLin;
      gLin /= maxLin;
      bLin /= maxLin;
    } else {
      rLin = 1; gLin = 0; bLin = 0;
    }

    var rf = linearToSrgb(rLin);
    var gf = linearToSrgb(gLin);
    var bf = linearToSrgb(bLin);

    var r = Math.round(rf * 255);
    var g = Math.round(gf * 255);
    var b = Math.round(bf * 255);

    return {
      r: r,
      g: g,
      b: b,
      rf: rf,
      gf: gf,
      bf: bf,
      hex: '#' + toHexByte(r) + toHexByte(g) + toHexByte(b),
      css: 'rgb(' + r + ', ' + g + ', ' + b + ')'
    };
  }

  /* ==================== M2: Photoelectric Effect ==================== */

  var METALS = Object.freeze({
    Cs: Object.freeze({ symbol: 'Cs', name: '铯', nameEn: 'Cesium',    workFunctionEv: 2.14 }),
    Na: Object.freeze({ symbol: 'Na', name: '钠', nameEn: 'Sodium',    workFunctionEv: 2.28 }),
    K:  Object.freeze({ symbol: 'K',  name: '钾', nameEn: 'Potassium', workFunctionEv: 2.30 }),
    Zn: Object.freeze({ symbol: 'Zn', name: '锌', nameEn: 'Zinc',      workFunctionEv: 4.31 }),
    Cu: Object.freeze({ symbol: 'Cu', name: '铜', nameEn: 'Copper',    workFunctionEv: 4.65 }),
    Pt: Object.freeze({ symbol: 'Pt', name: '铂', nameEn: 'Platinum',  workFunctionEv: 5.65 })
  });

  function resolveWorkFunction(workFunctionEv) {
    if (typeof workFunctionEv === 'string' && METALS[workFunctionEv]) {
      return METALS[workFunctionEv].workFunctionEv;
    }
    if (workFunctionEv && typeof workFunctionEv === 'object' && typeof workFunctionEv.workFunctionEv === 'number') {
      return workFunctionEv.workFunctionEv;
    }
    return Number(workFunctionEv);
  }

  /**
   * Photoelectric tube state for incident wavelength lambdaNm [nm], metal workFunctionEv [eV],
   * and retarding/stopping voltage stoppingVoltageV [V] (>0 opposes electrons, <=0 accelerates).
   */
  function photoelectricState(lambdaNm, workFunctionEv, stoppingVoltageV) {
    var W0 = resolveWorkFunction(workFunctionEv);
    var vStop = stoppingVoltageV === undefined ? 0 : Number(stoppingVoltageV);

    if (!(lambdaNm > 0) || !(W0 > 0) || !Number.isFinite(lambdaNm) || !Number.isFinite(W0)) {
      return {
        photonEnergyEv: 0,
        freqTHz: 0,
        thresholdNm: 0,
        thresholdFreqTHz: 0,
        kMaxEv: 0,
        stoppingPotentialV: 0,
        emitted: false,
        reachesAnode: false,
        turnaroundFrac: 0,
        maxVelMs: 0
      };
    }

    var photonEnergyEv = HC_EV_NM / lambdaNm;
    var freqTHz = (C / lambdaNm) * 1e-3; /* c / (lambdaNm * 1e-9) * 1e-12 */
    var thresholdNm = HC_EV_NM / W0;
    var thresholdFreqTHz = (W0 / H_OVER_E) * 1e-12;

    var excessEv = photonEnergyEv - W0;
    var emitted = excessEv > 0;
    var kMaxEv = emitted ? excessEv : 0;
    var stoppingPotentialV = kMaxEv; /* e * Vs = Kmax => Vs [V] == Kmax [eV] */

    var reachesAnode = false;
    var turnaroundFrac = 0;
    var maxVelMs = 0;

    if (emitted) {
      /* Exact relativistic speed from kinetic energy K = (gamma - 1) m_e c^2 */
      var kappa = (kMaxEv * E_CHARGE) / (ME * C * C);
      maxVelMs = (C * Math.sqrt(kappa * (2 + kappa))) / (1 + kappa);

      if (vStop <= 0 || vStop <= kMaxEv) {
        reachesAnode = true;
        turnaroundFrac = 1;
      } else {
        reachesAnode = false;
        turnaroundFrac = kMaxEv / vStop;
      }
    }

    return {
      photonEnergyEv: photonEnergyEv,
      freqTHz: freqTHz,
      thresholdNm: thresholdNm,
      thresholdFreqTHz: thresholdFreqTHz,
      kMaxEv: kMaxEv,
      stoppingPotentialV: stoppingPotentialV,
      emitted: emitted,
      reachesAnode: reachesAnode,
      turnaroundFrac: turnaroundFrac,
      maxVelMs: maxVelMs
    };
  }

  /**
   * Millikan stopping-potential straight line Vs(ν) = (h/e)ν - W0/e.
   * freqsTHz: array of frequencies in THz (10¹² Hz).
   */
  function millikanLine(workFunctionEv, freqsTHz) {
    var W0 = resolveWorkFunction(workFunctionEv);
    var slopeSI = H_OVER_E;             /* V / Hz = V·s */
    var slopeVPerTHz = H_OVER_E * 1e12; /* V / THz */
    var thresholdFreqTHz = W0 > 0 ? (W0 / slopeVPerTHz) : 0;

    var freqs = (freqsTHz && freqsTHz.length)
      ? freqsTHz
      : [400, 500, 600, 700, 800, 900, 1000, 1200, 1400, 1600];

    var points = new Array(freqs.length);
    for (var i = 0; i < freqs.length; i++) {
      var fTHz = Number(freqs[i]);
      var vsLinearV = slopeVPerTHz * fTHz - W0;
      points[i] = {
        freqTHz: fTHz,
        freqHz: fTHz * 1e12,
        vsV: vsLinearV > 0 ? vsLinearV : 0,
        vsLinearV: vsLinearV,
        emitted: vsLinearV > 0
      };
    }

    return {
      workFunctionEv: W0,
      slopeSI: slopeSI,
      slopeVPerTHz: slopeVPerTHz,
      interceptV: -W0,
      thresholdFreqTHz: thresholdFreqTHz,
      points: points
    };
  }

  /* ==================== M3: Compton Scattering ==================== */

  /**
   * Exact relativistic Compton scattering kinematics.
   * lambda0Pm: incident photon wavelength [pm]; thetaDeg: photon scattering angle [deg].
   * Momenta pIn, pOut, pRecoil are 2D/3D vectors in keV/c (so |p_photon| == E_photon [keV]).
   */
  function comptonScatter(lambda0Pm, thetaDeg) {
    var lam0 = Number(lambda0Pm);
    var theta = Number(thetaDeg);
    var rad = theta * DEG2RAD;
    var halfRad = 0.5 * rad;
    var sinHalf = Math.sin(halfRad);
    var cosT = Math.cos(rad);
    var sinT = Math.sin(rad);

    /* Δλ = λ_C (1 - cos θ) = 2 λ_C sin²(θ/2) avoids cancellation at small θ */
    var lamCPm = CONST.lambdaC_pm;
    var deltaLambdaPm = 2 * lamCPm * sinHalf * sinHalf;
    var lambdaPrimePm = lam0 + deltaLambdaPm;

    var eInKeV = HC_EV_NM / lam0;
    var eOutKeV = HC_EV_NM / lambdaPrimePm;
    /* Exact algebraic identity: E_in - E_out = E_in * Δλ / λ' */
    var recoilKeV = eInKeV * (deltaLambdaPm / lambdaPrimePm);

    /* Exact 3-momentum conservation in scattering plane (unit: keV/c) */
    var pInX = eInKeV;
    var pInY = 0;

    var pOutX = eOutKeV * cosT;
    var pOutY = eOutKeV * sinT;

    var pRecX = pInX - pOutX;
    var pRecY = pInY - pOutY;
    var pRecMag = Math.hypot(pRecX, pRecY);

    /* Exact relativistic recoil angle φ: cot(φ) = (1 + E_in / (m_e c²)) tan(|θ|/2) */
    var alphaG = eInKeV / ME_C2_KEV;
    var absHalf = Math.abs(halfRad);
    var recoilAngleDeg;
    if (Math.abs(Math.sin(rad)) < 1e-15 && cosT < 0) {
      /* Exact backscattering θ = ±180°: electron recoils straight forward φ = 0° */
      recoilAngleDeg = 0;
    } else {
      var phiRad = Math.atan2(Math.cos(absHalf), (1 + alphaG) * Math.sin(absHalf));
      recoilAngleDeg = phiRad * RAD2DEG;
    }

    return {
      lambda0Pm: lam0,
      thetaDeg: theta,
      deltaLambdaPm: deltaLambdaPm,
      lambdaPrimePm: lambdaPrimePm,
      eInKeV: eInKeV,
      eOutKeV: eOutKeV,
      recoilKeV: recoilKeV,
      recoilAngleDeg: recoilAngleDeg,
      pIn: { x: pInX, y: pInY, z: 0, mag: eInKeV, unit: 'keV/c' },
      pOut: { x: pOutX, y: pOutY, z: 0, mag: eOutKeV, unit: 'keV/c' },
      pRecoil: { x: pRecX, y: pRecY, z: 0, mag: pRecMag, unit: 'keV/c' }
    };
  }

  /**
   * Unpolarized Klein–Nishina relative differential scattering cross-section
   * normalized to 1 at forward scattering θ = 0°:
   * W_KN(E, θ) = 0.5 * P² * (P + 1/P - sin²θ),  P = 1 / (1 + (E / m_e c²)(1 - cosθ)).
   * Reduces to exact Thomson distribution (1 + cos²θ)/2 as E -> 0.
   */
  function kleinNishinaWeight(eInKeV, thetaDeg) {
    var alphaG = Math.max(0, Number(eInKeV)) / ME_C2_KEV;
    var rad = Number(thetaDeg) * DEG2RAD;
    var sinHalf = Math.sin(0.5 * rad);
    var oneMinusCos = 2 * sinHalf * sinHalf;
    var sinT = Math.sin(rad);
    var P = 1 / (1 + alphaG * oneMinusCos);
    return 0.5 * P * P * (P + 1 / P - sinT * sinT);
  }

  /* ==================== M4: Bohr Model & de Broglie Standing Waves ==================== */

  /**
   * Bohr circular orbit properties for principal quantum number n and nuclear charge Z.
   */
  function bohrOrbit(n, Z) {
    var z = (Z === undefined) ? 1 : Number(Z);
    var nn = Number(n);
    var rM = (nn * nn / z) * A0;
    var rNm = rM * 1e9;
    var energyEv = (z * z / (nn * nn)) * E1_EV;
    var beta = (z * ALPHA) / nn;
    var velocityMs = beta * C;
    var periodS = (TWO_PI * rM) / velocityMs;
    var periodFs = periodS * 1e15;
    var deBroglieM = H / (ME * velocityMs);
    var deBroglieNm = deBroglieM * 1e9;
    var circumOverLambda = (TWO_PI * rNm) / deBroglieNm;

    return {
      n: nn,
      Z: z,
      rNm: rNm,
      energyEv: energyEv,
      velocityMs: velocityMs,
      beta: beta,
      periodFs: periodFs,
      deBroglieNm: deBroglieNm,
      circumOverLambda: circumOverLambda
    };
  }

  var SERIES_NAMES = {
    1: { en: 'Lyman',     zh: '赖曼系' },
    2: { en: 'Balmer',    zh: '巴尔末系' },
    3: { en: 'Paschen',   zh: '帕邢系' },
    4: { en: 'Brackett',  zh: '布拉克系' },
    5: { en: 'Pfund',     zh: '普丰德系' },
    6: { en: 'Humphreys', zh: '汉弗莱系' }
  };

  /**
   * Bohr radiative transition between nHi and nLo for hydrogenic ion of charge Z.
   */
  function bohrTransition(nHi, nLo, Z) {
    var z = (Z === undefined) ? 1 : Number(Z);
    var hi = Number(nHi);
    var lo = Number(nLo);
    var eHi = (z * z / (hi * hi)) * E1_EV;
    var eLo = (z * z / (lo * lo)) * E1_EV;
    var deltaEEv = eHi - eLo;
    var absDE = Math.abs(deltaEEv);
    var wavelengthNm = absDE > 0 ? (HC_EV_NM / absDE) : Infinity;
    var freqTHz = absDE > 0 ? (absDE / H_OVER_E) * 1e-12 : 0;

    var lower = Math.min(hi, lo);
    var meta = SERIES_NAMES[lower];
    var series = absDE === 0 ? 'None' : (meta ? meta.en : ('n=' + lower));
    var seriesZh = absDE === 0 ? '无跃迁' : (meta ? meta.zh : ('n=' + lower + ' 系'));

    return {
      nHi: hi,
      nLo: lo,
      Z: z,
      deltaEEv: deltaEEv,
      wavelengthNm: wavelengthNm,
      freqTHz: freqTHz,
      series: series,
      seriesZh: seriesZh
    };
  }

  /**
   * Circular de Broglie standing wave along a Bohr ring of azimuthal angles thetaArr.
   * closureMismatch = |sin(π * (n - round(n)))| ∈ [0, 1], guaranteed strictly 0 for integer waveNumber.
   */
  function deBroglieStandingWave(waveNumber, thetaArr, phase) {
    var n = Number(waveNumber);
    var phi = (phase === undefined) ? 0 : Number(phase);
    var nearest = Math.round(n);
    var frac = n - nearest; /* Strictly 0 for every integer n */
    var closureMismatch = Math.abs(Math.sin(PI * frac));
    var phaseGapRad = TWO_PI * Math.abs(frac);
    var cosPhi = Math.cos(phi);

    var len = thetaArr ? thetaArr.length : 0;
    var amplitudes = new Array(len);
    for (var i = 0; i < len; i++) {
      amplitudes[i] = Math.sin(n * thetaArr[i]) * cosPhi;
    }

    return {
      waveNumber: n,
      phase: phi,
      amplitudes: amplitudes,
      closureMismatch: closureMismatch,
      phaseGapRad: phaseGapRad,
      isStationary: closureMismatch < 1e-9,
      nearestN: nearest
    };
  }

  /**
   * Non-relativistic and relativistic electron matter-wave group & phase velocities
   * after acceleration through electrostatic potential voltageV [V].
   * Verifies exact relativistic relation v_p * v_g = c² (productOverC2 === 1).
   */
  function matterWaveVelocities(voltageV) {
    var V = Number(voltageV);
    if (!(V > 0) || !Number.isFinite(V)) {
      var zero = { vGroup: 0, vPhase: Infinity, lambdaNm: Infinity, productOverC2: NaN };
      return {
        voltageV: V,
        vGroup: 0,
        vPhase: Infinity,
        lambdaNm: Infinity,
        productOverC2: NaN,
        gamma: 1,
        beta: 0,
        relativistic: { vGroup: 0, vPhase: Infinity, lambdaNm: Infinity, productOverC2: NaN, gamma: 1, beta: 0 },
        nonRelativistic: zero
      };
    }

    var K = E_CHARGE * V; /* Kinetic energy [J] */
    var mc2 = ME * C * C;
    var kappa = K / mc2;
    var gamma = 1 + kappa;

    /* Relativistic: E = gamma m c², p = m c sqrt(kappa (2 + kappa)) */
    var pRel = ME * C * Math.sqrt(kappa * (2 + kappa));
    var beta = Math.sqrt(kappa * (2 + kappa)) / gamma;
    var vGroupRel = beta * C;
    var vPhaseRel = C / beta; /* E / p = (gamma m c²) / (gamma m v) = c² / v */
    var lambdaRelNm = (H / pRel) * 1e9;
    var prodRelOverC2 = (vPhaseRel * vGroupRel) / (C * C);

    /* Non-relativistic: E_nr = p² / (2m), v_g = p/m, v_p = E_nr/p = v_g / 2 */
    var pNR = Math.sqrt(2 * ME * K);
    var vGroupNR = pNR / ME;
    var vPhaseNR = 0.5 * vGroupNR;
    var lambdaNRNm = (H / pNR) * 1e9;
    var prodNROverC2 = (vPhaseNR * vGroupNR) / (C * C);

    return {
      voltageV: V,
      vGroup: vGroupRel,
      vPhase: vPhaseRel,
      lambdaNm: lambdaRelNm,
      productOverC2: prodRelOverC2,
      gamma: gamma,
      beta: beta,
      relativistic: {
        vGroup: vGroupRel,
        vPhase: vPhaseRel,
        lambdaNm: lambdaRelNm,
        productOverC2: prodRelOverC2,
        gamma: gamma,
        beta: beta
      },
      nonRelativistic: {
        vGroup: vGroupNR,
        vPhase: vPhaseNR,
        lambdaNm: lambdaNRNm,
        productOverC2: prodNROverC2
      }
    };
  }

  return Object.freeze({
    CONST: CONST,
    METALS: METALS,
    planckRadiance: planckRadiance,
    rayleighJeansRadiance: rayleighJeansRadiance,
    wienRadiance: wienRadiance,
    wienPeakNm: wienPeakNm,
    stefanBoltzmannTotal: stefanBoltzmannTotal,
    blackbodyRgb: blackbodyRgb,
    photoelectricState: photoelectricState,
    millikanLine: millikanLine,
    comptonScatter: comptonScatter,
    kleinNishinaWeight: kleinNishinaWeight,
    bohrOrbit: bohrOrbit,
    bohrTransition: bohrTransition,
    deBroglieStandingWave: deBroglieStandingWave,
    matterWaveVelocities: matterWaveVelocities
  });
});
