/* Quantum Mechanics · Chapter 3 (1D Stationary & Time-Dependent States) Physics Engine
 * Modules:
 *   M8  — Infinite & Finite Symmetric Square Well ([-a, a], L = 2a)
 *   M9  — Rectangular Potential Barrier Tunneling & Resonant Transmission
 *   M10 — 1D Dirac Delta Potential (Bound State & Scattering, Attractive/Repulsive)
 *   M11 — 1D Quantum Harmonic Oscillator & Glauber Coherent States
 *
 * Pure zero-dependency JavaScript. UMD export:
 *   Browser: window.QM_CH3_PHYSICS
 *   Node:    module.exports
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.QM_CH3_PHYSICS = api;
  }
  if (typeof window !== "undefined") {
    window.QM_CH3_PHYSICS = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this), function () {
  "use strict";

  var PI = Math.PI;
  var HALF_PI = PI * 0.5;
  var INV_PI_FOURTH = Math.pow(PI, -0.25);

  /**
   * Default spatial domain for infiniteWellPsi:
   * 'symmetric' => x in [-a, a] = [-L/2, L/2], matching the symmetric finite square well [-a, a].
   * Pass 'zeroToL' (or '[0,L]') for the shifted interval [0, L].
   */
  var INFINITE_WELL_DEFAULT_DOMAIN = "symmetric";

  function assertPositive(value, name) {
    if (typeof value !== "number" || !isFinite(value) || value <= 0) {
      throw new RangeError(name + " must be a positive finite number, got " + value);
    }
  }

  function assertNonNegative(value, name) {
    if (typeof value !== "number" || !isFinite(value) || value < 0) {
      throw new RangeError(name + " must be a non-negative finite number, got " + value);
    }
  }

  function assertPositiveInt(value, name) {
    if (typeof value !== "number" || !isFinite(value) || value < 1 || Math.floor(value) !== value) {
      throw new RangeError(name + " must be a positive integer (>= 1), got " + value);
    }
  }

  function assertNonNegativeInt(value, name) {
    if (typeof value !== "number" || !isFinite(value) || value < 0 || Math.floor(value) !== value) {
      throw new RangeError(name + " must be a non-negative integer (>= 0), got " + value);
    }
  }

  function isArrayLike(val) {
    return Array.isArray(val) || ArrayBuffer.isView(val);
  }

  /* =========================================================================
   * Gauss-Legendre Quadrature (16-point nodes/weights generated to full fp64)
   * ========================================================================= */
  var GL16 = (function buildGaussLegendre(order) {
    var nodes = new Array(order);
    var weights = new Array(order);
    var half = Math.floor((order + 1) / 2);
    for (var i = 0; i < half; i++) {
      var x = Math.cos(PI * (i + 0.75) / (order + 0.5));
      var p1 = 1;
      var p2 = 0;
      var pp = 0;
      for (var iter = 0; iter < 30; iter++) {
        p1 = 1;
        p2 = 0;
        for (var j = 1; j <= order; j++) {
          var p3 = p2;
          p2 = p1;
          p1 = ((2 * j - 1) * x * p2 - (j - 1) * p3) / j;
        }
        pp = order * (x * p1 - p2) / (x * x - 1);
        var dx = p1 / pp;
        x -= dx;
        if (Math.abs(dx) < 1e-16) break;
      }
      var w = 2 / ((1 - x * x) * pp * pp);
      nodes[i] = -x;
      nodes[order - 1 - i] = x;
      weights[i] = w;
      weights[order - 1 - i] = w;
    }
    return { nodes: nodes, weights: weights };
  })(16);

  function integrateGLComposite(fn, a, b, panels) {
    var total = 0;
    var h = (b - a) / panels;
    var nodes = GL16.nodes;
    var weights = GL16.weights;
    var order = nodes.length;
    for (var p = 0; p < panels; p++) {
      var left = a + p * h;
      var mid = left + 0.5 * h;
      var halfH = 0.5 * h;
      var sum = 0;
      for (var i = 0; i < order; i++) {
        sum += weights[i] * fn(mid + halfH * nodes[i]);
      }
      total += halfH * sum;
    }
    return total;
  }

  /* =========================================================================
   * M8: Infinite & Finite Symmetric Square Well ([-a, a], L = 2a)
   * ========================================================================= */

  /**
   * Energy eigenvalue of the n-th stationary state (n = 1, 2, 3, ...) in a 1D
   * infinite square well of total width L (whether placed on [-L/2, L/2] or [0, L]).
   * E_n = n^2 * pi^2 * hbar^2 / (2 * m * L^2).
   */
  function infiniteWellEnergy(n, L, m, hbar) {
    if (m === undefined) m = 1;
    if (hbar === undefined) hbar = 1;
    assertPositiveInt(n, "n");
    assertPositive(L, "L");
    assertPositive(m, "m");
    assertPositive(hbar, "hbar");
    return (n * n * PI * PI * hbar * hbar) / (2 * m * L * L);
  }

  function normalizeWellDomain(domainOrOpts) {
    var d = domainOrOpts;
    if (d && typeof d === "object") {
      d = d.domain;
    }
    if (!d || d === "symmetric" || d === "[-a,a]" || d === "[-L/2,L/2]") {
      return "symmetric";
    }
    if (d === "zeroToL" || d === "0toL" || d === "[0,L]" || d === "0-L") {
      return "zeroToL";
    }
    throw new RangeError("Unsupported infiniteWellPsi domain: " + d);
  }

  function evalInfiniteWellScalar(n, x, L, domain) {
    var norm = Math.sqrt(2 / L);
    if (domain === "zeroToL") {
      if (x <= 0 || x >= L) return 0;
      return norm * Math.sin((n * PI * x) / L);
    }
    // Symmetric interval [-a, a] = [-L/2, L/2] (unified with symmetric finite square well)
    var a = L * 0.5;
    if (Math.abs(x) >= a) return 0;
    if (n % 2 === 1) {
      // Odd n -> even parity: sqrt(2/L) cos(n pi x / L)
      return norm * Math.cos((n * PI * x) / L);
    }
    // Even n -> odd parity: sqrt(2/L) sin(n pi x / L)
    return norm * Math.sin((n * PI * x) / L);
  }

  /**
   * Normalized eigenfunction psi_n(x) of the 1D infinite square well of width L.
   * Default domain is the symmetric interval [-a, a] = [-L/2, L/2] (a = L/2),
   * matching the symmetric finite square well parity convention:
   *   n = 1, 3, 5, ... (even parity): sqrt(2/L) cos(n*pi*x/L)
   *   n = 2, 4, 6, ... (odd parity):  sqrt(2/L) sin(n*pi*x/L)
   * Pass domainOrOpts = 'zeroToL' (or '[0,L]') for [0, L]: sqrt(2/L) sin(n*pi*x/L).
   * Accepts either a scalar number x or an array/TypedArray xArr.
   */
  function infiniteWellPsi(n, x, L, domainOrOpts) {
    assertPositiveInt(n, "n");
    assertPositive(L, "L");
    var domain = normalizeWellDomain(domainOrOpts);
    if (isArrayLike(x)) {
      var out = new Array(x.length);
      for (var i = 0; i < x.length; i++) {
        out[i] = evalInfiniteWellScalar(n, x[i], L, domain);
      }
      return out;
    }
    return evalInfiniteWellScalar(n, x, L, domain);
  }

  /**
   * Safeguarded bisection + Newton-Raphson solver for a strictly increasing
   * continuous function f(x) on [lo, hi] with f(lo) < 0 < f(hi).
   */
  function solveBracketedRoot(f, df, lo, hi, tol) {
    var a = lo;
    var b = hi;
    var fa = f(a);
    var fb = f(b);
    if (Math.abs(fa) <= tol) return a;
    if (Math.abs(fb) <= tol) return b;

    // Initial bisection narrowing (6 steps) to move cleanly away from endpoint singularities
    var x = 0.5 * (a + b);
    for (var pre = 0; pre < 6; pre++) {
      x = 0.5 * (a + b);
      var fm = f(x);
      if (fm === 0) return x;
      if (fm < 0) a = x;
      else b = x;
    }

    x = 0.5 * (a + b);
    for (var iter = 0; iter < 80; iter++) {
      var fx = f(x);
      if (Math.abs(fx) <= tol || (b - a) <= tol * Math.max(1, Math.abs(x))) {
        return x;
      }
      if (fx < 0) a = x;
      else b = x;

      var dfx = df(x);
      var xNext;
      if (isFinite(dfx) && Math.abs(dfx) > 1e-15) {
        xNext = x - fx / dfx;
        // Accept Newton step only if it remains strictly inside the bracket
        if (!(xNext > a && xNext < b)) {
          xNext = 0.5 * (a + b);
        }
      } else {
        xNext = 0.5 * (a + b);
      }

      if (Math.abs(xNext - x) <= tol * Math.max(1, Math.abs(x))) {
        return xNext;
      }
      x = xNext;
    }
    return 0.5 * (a + b);
  }

  /**
   * Solve all bound states of the symmetric finite square well:
   *   V(x) = 0   for |x| <= a   (total width L = 2a)
   *   V(x) = V0  for |x| >  a
   * Dimensionless strength parameter: z0 = a * sqrt(2*m*V0) / hbar.
   * Energies are measured from the well bottom (0 < E < V0), directly comparable
   * with infiniteWellEnergy(n, 2*a, m, hbar) in the V0 -> infinity limit.
   *
   * Transcendental equations (regularized to eliminate tan/cot poles):
   *   Even parity (n = 1, 3, 5, ...): xi * tan(xi) = sqrt(z0^2 - xi^2)
   *     <=> (-1)^p * [ xi*sin(xi) - sqrt(z0^2 - xi^2)*cos(xi) ] = 0
   *   Odd parity  (n = 2, 4, 6, ...): -xi * cot(xi) = sqrt(z0^2 - xi^2)
   *     <=> (-1)^q * [ -xi*cos(xi) - sqrt(z0^2 - xi^2)*sin(xi) ] = 0
   *
   * Returns ascending-energy array:
   *   [{ n, parity, xi, eta, energy, bindingEnergy, kappa, k, turningRatio, tailProb, insideProb, z0 }]
   * where turningRatio = E / V0 = (xi / z0)^2 = |psi(a)|^2 / A^2.
   */
  function solveFiniteWellBoundStates(V0, a, m, hbar) {
    if (m === undefined) m = 1;
    if (hbar === undefined) hbar = 1;
    assertPositive(V0, "V0");
    assertPositive(a, "a");
    assertPositive(m, "m");
    assertPositive(hbar, "hbar");

    var z0 = (a * Math.sqrt(2 * m * V0)) / hbar;
    var z0Sq = z0 * z0;
    var tol = 1e-14;
    var states = [];

    // 1. Even-parity branches: xi in (p*pi, min((p + 0.5)*pi, z0))
    for (var p = 0; p * PI < z0 - 1e-14; p++) {
      var signEven = (p % 2 === 0) ? 1 : -1;
      var loEven = p * PI;
      var hiEven = Math.min((p + 0.5) * PI, z0);
      if (hiEven - loEven <= 1e-15 * Math.max(1, loEven)) break;

      var fEven = (function (sgn) {
        return function (xi) {
          var eta = Math.sqrt(Math.max(0, z0Sq - xi * xi));
          return sgn * (xi * Math.sin(xi) - eta * Math.cos(xi));
        };
      })(signEven);

      var dfEven = (function (sgn) {
        return function (xi) {
          var rem = z0Sq - xi * xi;
          if (rem <= 1e-28) return Infinity;
          var eta = Math.sqrt(rem);
          var s = Math.sin(xi);
          var c = Math.cos(xi);
          return sgn * (s + xi * c + (xi * c) / eta + eta * s);
        };
      })(signEven);

      var xiEven = solveBracketedRoot(fEven, dfEven, loEven, hiEven, tol);
      var etaEven = Math.sqrt(Math.max(0, z0Sq - xiEven * xiEven));
      if (etaEven > 0) {
        states.push({ parity: "even", xi: xiEven, eta: etaEven });
      }
    }

    // 2. Odd-parity branches: xi in ((q + 0.5)*pi, min((q + 1)*pi, z0))
    for (var q = 0; (q + 0.5) * PI < z0 - 1e-14; q++) {
      var signOdd = (q % 2 === 0) ? 1 : -1;
      var loOdd = (q + 0.5) * PI;
      var hiOdd = Math.min((q + 1) * PI, z0);
      if (hiOdd - loOdd <= 1e-15 * Math.max(1, loOdd)) break;

      var fOdd = (function (sgn) {
        return function (xi) {
          var eta = Math.sqrt(Math.max(0, z0Sq - xi * xi));
          return sgn * (-xi * Math.cos(xi) - eta * Math.sin(xi));
        };
      })(signOdd);

      var dfOdd = (function (sgn) {
        return function (xi) {
          var rem = z0Sq - xi * xi;
          if (rem <= 1e-28) return Infinity;
          var eta = Math.sqrt(rem);
          var s = Math.sin(xi);
          var c = Math.cos(xi);
          return sgn * (-c + xi * s + (xi * s) / eta - eta * c);
        };
      })(signOdd);

      var xiOdd = solveBracketedRoot(fOdd, dfOdd, loOdd, hiOdd, tol);
      var etaOdd = Math.sqrt(Math.max(0, z0Sq - xiOdd * xiOdd));
      if (etaOdd > 0) {
        states.push({ parity: "odd", xi: xiOdd, eta: etaOdd });
      }
    }

    states.sort(function (s1, s2) { return s1.xi - s2.xi; });

    var result = new Array(states.length);
    for (var idx = 0; idx < states.length; idx++) {
      var st = states[idx];
      var xi = st.xi;
      var eta = st.eta;
      var k = xi / a;
      var kappa = eta / a;
      var energy = (hbar * hbar * k * k) / (2 * m);
      var turningRatio = (xi * xi) / z0Sq; // equals E / V0 = |psi(a)|^2 / A^2
      var tailProb = turningRatio / (eta + 1);
      var insideProb = 1 - tailProb;

      result[idx] = {
        n: idx + 1,
        parity: st.parity,
        xi: xi,
        eta: eta,
        energy: energy,
        bindingEnergy: V0 - energy,
        kappa: kappa,
        k: k,
        turningRatio: turningRatio,
        tailProb: tailProb,
        insideProb: insideProb,
        z0: z0
      };
    }
    return result;
  }

  /**
   * Exact normalized bound-state wavefunction for the symmetric finite square well [-a, a].
   * Exact analytical norm: A = 1 / sqrt(a + 1/kappa) = 1 / sqrt(a * (1 + 1/eta))
   * guarantees integral_{-inf}^{inf} |psi(x)|^2 dx = 1 and insideProb + tailProb === 1.
   */
  function finiteWellWavefunction(state, xArr, V0, a, m, hbar) {
    if (m === undefined) m = 1;
    if (hbar === undefined) hbar = 1;
    if (!state || typeof state !== "object") {
      throw new TypeError("state must be a bound-state object from solveFiniteWellBoundStates");
    }
    assertPositive(V0, "V0");
    assertPositive(a, "a");
    assertPositive(m, "m");
    assertPositive(hbar, "hbar");

    var k = typeof state.k === "number" ? state.k : Math.sqrt(2 * m * state.energy) / hbar;
    var kappa = typeof state.kappa === "number" ? state.kappa : Math.sqrt(2 * m * (V0 - state.energy)) / hbar;
    var xi = typeof state.xi === "number" ? state.xi : k * a;
    var eta = typeof state.eta === "number" ? state.eta : kappa * a;
    var z0Sq = (2 * m * V0 * a * a) / (hbar * hbar);

    var A = 1 / Math.sqrt(a + 1 / kappa);
    var isEven = state.parity === "even" || (state.parity === undefined && state.n % 2 === 1);
    var edgeVal = isEven ? A * Math.cos(xi) : A * Math.sin(xi);

    var len = xArr.length;
    var psi = new Array(len);
    var prob = new Array(len);

    for (var i = 0; i < len; i++) {
      var x = xArr[i];
      var val;
      if (Math.abs(x) <= a) {
        val = isEven ? A * Math.cos(k * x) : A * Math.sin(k * x);
      } else {
        var decay = Math.exp(-kappa * (Math.abs(x) - a));
        if (isEven) {
          val = edgeVal * decay;
        } else {
          val = (x >= 0 ? edgeVal : -edgeVal) * decay;
        }
      }
      psi[i] = val;
      prob[i] = val * val;
    }

    var tailProb = (xi * xi) / (z0Sq * (eta + 1));
    var insideProb = 1 - tailProb;

    return {
      psi: psi,
      prob: prob,
      insideProb: insideProb,
      tailProb: tailProb,
      amplitude: A
    };
  }

  /* =========================================================================
   * M9: Rectangular Potential Barrier (V = V0 on [0, width], 0 elsewhere)
   * ========================================================================= */

  /**
   * Exact transmission & reflection coefficients for a 1D rectangular barrier
   * of height V0 (>= 0) and width a > 0.
   * Handles all three regimes smoothly without cancellation or sinh overflow:
   *   E < V0: tunneling (sinh)
   *   E = V0: exact threshold limit 1 / (1 + m*V0*width^2 / (2*hbar^2))
   *   E > V0: above-barrier scattering with Ramsauer-Townsend resonances (k2*width = n*pi)
   */
  function barrierTransmission(E, V0, width, m, hbar) {
    if (m === undefined) m = 1;
    if (hbar === undefined) hbar = 1;
    assertPositive(E, "E");
    assertNonNegative(V0, "V0");
    assertPositive(width, "width");
    assertPositive(m, "m");
    assertPositive(hbar, "hbar");

    var k = Math.sqrt(2 * m * E) / hbar;
    if (V0 === 0) {
      return {
        T: 1,
        R: 0,
        sumRT: 1,
        k: k,
        kappa: 0,
        k2: k,
        isResonant: false
      };
    }

    // Dimensionless parameter u = 2*m*(V0 - E)*width^2 / hbar^2
    // u > 0 => tunneling (u = (kappa*width)^2); u < 0 => above-barrier (-u = (k2*width)^2)
    var u = (2 * m * (V0 - E) * width * width) / (hbar * hbar);
    var prefactorThreshold = (m * V0 * V0 * width * width) / (2 * hbar * hbar * E);

    var T, R, kappa = 0, k2 = 0, isResonant = false;

    if (Math.abs(u) < 1e-4) {
      // Exact Taylor expansion of (sinh(sqrt(u))/sqrt(u))^2 valid for u > 0, u = 0, and u < 0
      var series = 1 + u / 3 + (2 * u * u) / 45 + (u * u * u) / 315;
      var X0 = prefactorThreshold * series;
      T = 1 / (1 + X0);
      R = X0 / (1 + X0);
      if (V0 > E) kappa = Math.sqrt(2 * m * (V0 - E)) / hbar;
      else if (E > V0) k2 = Math.sqrt(2 * m * (E - V0)) / hbar;
    } else if (E < V0) {
      kappa = Math.sqrt(2 * m * (V0 - E)) / hbar;
      var ka = kappa * width;
      if (ka > 350) {
        // Asymptotic exact form avoiding sinh overflow
        var pre = (16 * E * (V0 - E)) / (V0 * V0);
        T = pre * Math.exp(-2 * ka);
        R = 1 - T;
      } else {
        var sh = Math.sinh(ka);
        var Xt = ((V0 * V0) / (4 * E * (V0 - E))) * sh * sh;
        T = 1 / (1 + Xt);
        R = Xt / (1 + Xt);
      }
    } else {
      k2 = Math.sqrt(2 * m * (E - V0)) / hbar;
      var phase = k2 * width;
      var sn = Math.sin(phase);
      var Xo = ((V0 * V0) / (4 * E * (E - V0))) * sn * sn;
      T = 1 / (1 + Xo);
      R = Xo / (1 + Xo);
      var nNearest = Math.round(phase / PI);
      isResonant = nNearest >= 1 && Math.abs(phase - nNearest * PI) < 1e-4;
    }

    return {
      T: T,
      R: R,
      sumRT: T + R,
      k: k,
      kappa: kappa,
      k2: k2,
      isResonant: isResonant
    };
  }

  /**
   * Exact piecewise complex stationary scattering wave Psi(x, t) = psi(x) * exp(-i*E*t/hbar)
   * for a barrier V(x) = V0 on [0, width] with unit-amplitude incident wave exp(i*k*x) from x < 0.
   * Guarantees exact continuity of psi and psi' at x = 0 and x = width, and probability current
   * conservation jIn + jRef === jTrans (with jRef <= 0 flowing left).
   */
  function barrierStationaryWave(xArr, E, V0, width, t, m, hbar) {
    if (t === undefined) t = 0;
    if (m === undefined) m = 1;
    if (hbar === undefined) hbar = 1;
    assertPositive(E, "E");
    assertNonNegative(V0, "V0");
    assertPositive(width, "width");
    assertPositive(m, "m");
    assertPositive(hbar, "hbar");

    var k = Math.sqrt(2 * m * E) / hbar;
    var rRe = 0, rIm = 0;     // reflection amplitude in Region I: exp(ikx) + r exp(-ikx)
    var fRe = 1, fIm = 0;     // transmitted amplitude at x = width+: F exp(ik(x - width))
    var mode;                 // 'free' | 'tunnel' | 'critical' | 'over'

    // Auxiliary interior amplitudes
    var cRe = 0, cIm = 0;
    var dRe = 0, dIm = 0;
    var kappa = 0;
    var k2 = 0;

    var relDiff = Math.abs(E - V0) / Math.max(1, E, V0);

    if (V0 === 0) {
      mode = "free";
      rRe = 0; rIm = 0;
      fRe = Math.cos(k * width);
      fIm = Math.sin(k * width);
    } else if (relDiff <= 1e-11) {
      // Exact E = V0 linear interior solution: psi_II(x) = F * [1 + i*k*(x - width)]
      mode = "critical";
      var halfKa = 0.5 * k * width;
      var denomC = 1 + halfKa * halfKa;
      // F = 1 / (1 - i*k*width/2)
      fRe = 1 / denomC;
      fIm = halfKa / denomC;
      // r = 1 - F
      rRe = 1 - fRe;
      rIm = -fIm;
    } else if (E < V0) {
      // Overflow-free parameterization: psi_II(x) = C * exp(-kappa*x) + D * exp(-kappa*(width - x))
      mode = "tunnel";
      kappa = Math.sqrt(2 * m * (V0 - E)) / hbar;
      var Ea = Math.exp(-kappa * width);
      var Ea2 = Ea * Ea;
      var oneMinusEa2 = -Math.expm1(-2 * kappa * width);

      // (kappa - i*k)^2 = (kappa^2 - k^2) - 2*i*k*kappa
      // (kappa + i*k)^2 = (kappa^2 - k^2) + 2*i*k*kappa
      // Delta = (kappa - i*k)^2 - (kappa + i*k)^2 * Ea^2
      var diffSq = kappa * kappa - k * k;
      var cross2 = 2 * k * kappa;
      var delRe = diffSq * oneMinusEa2;
      var delIm = -cross2 * (1 + Ea2);
      var delAbs2 = delRe * delRe + delIm * delIm;

      // C = -2*i*k*(kappa - i*k) / Delta = (-2*k^2 - 2*i*k*kappa) / Delta
      var cNumRe = -2 * k * k;
      var cNumIm = -cross2;
      cRe = (cNumRe * delRe + cNumIm * delIm) / delAbs2;
      cIm = (cNumIm * delRe - cNumRe * delIm) / delAbs2;

      // gamma = (kappa + i*k) / (kappa - i*k) = (diffSq + i*cross2) / (kappa^2 + k^2)
      var sumSq = kappa * kappa + k * k;
      var gRe = diffSq / sumSq;
      var gIm = cross2 / sumSq;

      // D = gamma * Ea * C
      dRe = Ea * (gRe * cRe - gIm * cIm);
      dIm = Ea * (gRe * cIm + gIm * cRe);

      // F = Ea * C + D
      fRe = Ea * cRe + dRe;
      fIm = Ea * cIm + dIm;

      // r = C + D * Ea - 1
      rRe = cRe + dRe * Ea - 1;
      rIm = cIm + dIm * Ea;
    } else {
      // E > V0: psi_II(x) = F * [cos(k2*(x - width)) + (i*k/k2)*sin(k2*(x - width))]
      mode = "over";
      k2 = Math.sqrt(2 * m * (E - V0)) / hbar;
      var phi = k2 * width;
      var cosPhi = Math.cos(phi);
      var sinPhi = Math.sin(phi);
      var coeff = (k * k + k2 * k2) / (2 * k * k2);
      // F = 1 / (cosPhi - i * coeff * sinPhi)
      var fDenRe = cosPhi;
      var fDenIm = -coeff * sinPhi;
      var fDenAbs2 = fDenRe * fDenRe + fDenIm * fDenIm;
      fRe = fDenRe / fDenAbs2;
      fIm = -fDenIm / fDenAbs2;

      // r = i * ((k2^2 - k^2) / (2*k*k2)) * sinPhi * F
      var rFac = ((k2 * k2 - k * k) / (2 * k * k2)) * sinPhi;
      rRe = -rFac * fIm;
      rIm = rFac * fRe;
    }

    var T = fRe * fRe + fIm * fIm;
    var R = rRe * rRe + rIm * rIm;
    var v = (hbar * k) / m;
    var jIn = v;
    var jRef = -v * R;
    var jTrans = v * T;

    // Global time phase exp(-i*E*t/hbar)
    var phaseT = -(E * t) / hbar;
    var ct = Math.cos(phaseT);
    var st = Math.sin(phaseT);

    var len = xArr.length;
    var re = new Array(len);
    var im = new Array(len);
    var prob = new Array(len);

    for (var i = 0; i < len; i++) {
      var x = xArr[i];
      var pRe, pIm;
      if (mode === "free") {
        pRe = Math.cos(k * x);
        pIm = Math.sin(k * x);
      } else if (x < 0) {
        var ckx = Math.cos(k * x);
        var skx = Math.sin(k * x);
        // exp(ikx) + r * exp(-ikx)
        pRe = ckx + (rRe * ckx + rIm * skx);
        pIm = skx + (rIm * ckx - rRe * skx);
      } else if (x <= width) {
        if (mode === "critical") {
          var sLin = k * (x - width);
          // F * (1 + i * sLin)
          pRe = fRe - fIm * sLin;
          pIm = fIm + fRe * sLin;
        } else if (mode === "tunnel") {
          var eLeft = Math.exp(-kappa * x);
          var eRight = Math.exp(-kappa * (width - x));
          pRe = cRe * eLeft + dRe * eRight;
          pIm = cIm * eLeft + dIm * eRight;
        } else {
          var arg = k2 * (x - width);
          var qRe = Math.cos(arg);
          var qIm = (k / k2) * Math.sin(arg);
          pRe = fRe * qRe - fIm * qIm;
          pIm = fRe * qIm + fIm * qRe;
        }
      } else {
        var arg3 = k * (x - width);
        var c3 = Math.cos(arg3);
        var s3 = Math.sin(arg3);
        pRe = fRe * c3 - fIm * s3;
        pIm = fRe * s3 + fIm * c3;
      }

      // Multiply by exp(-i*E*t/hbar) = ct + i*st
      var wRe = pRe * ct - pIm * st;
      var wIm = pRe * st + pIm * ct;
      re[i] = wRe;
      im[i] = wIm;
      prob[i] = wRe * wRe + wIm * wIm;
    }

    return {
      re: re,
      im: im,
      prob: prob,
      T: T,
      R: R,
      jIn: jIn,
      jRef: jRef,
      jTrans: jTrans,
      reflectionAmp: { re: rRe, im: rIm },
      transmissionAmp: { re: fRe, im: fIm }
    };
  }

  /* =========================================================================
   * M10: 1D Dirac Delta Potential V(x) = -alpha * delta(x)
   *   alpha > 0: attractive delta well (unique bound state + scattering)
   *   alpha < 0: repulsive delta barrier (no bound state, scattering only)
   * ========================================================================= */

  /**
   * Unique bound state of the attractive delta potential V(x) = -alpha * delta(x) (alpha > 0):
   *   kappa = m*alpha / hbar^2
   *   E     = -m*alpha^2 / (2*hbar^2)
   *   psi(x) = sqrt(kappa) * exp(-kappa * |x|)
   *   slopeJump = psi'(0+) - psi'(0-) = -2*kappa*psi(0).
   */
  function deltaBoundState(alpha, xArr, m, hbar) {
    if (m === undefined) m = 1;
    if (hbar === undefined) hbar = 1;
    if (typeof alpha !== "number" || !isFinite(alpha)) {
      throw new RangeError("alpha must be a finite number, got " + alpha);
    }
    assertPositive(m, "m");
    assertPositive(hbar, "hbar");

    var len = xArr.length;
    var psi = new Array(len);
    var prob = new Array(len);

    if (alpha <= 0) {
      for (var z = 0; z < len; z++) {
        psi[z] = 0;
        prob[z] = 0;
      }
      return {
        hasBoundState: false,
        energy: null,
        kappa: 0,
        psi0: 0,
        psi: psi,
        prob: prob,
        slopeJump: 0,
        expectedSlopeJump: 0,
        slopeJumpErr: 0
      };
    }

    var kappa = (m * alpha) / (hbar * hbar);
    var energy = -(m * alpha * alpha) / (2 * hbar * hbar);
    var psi0 = Math.sqrt(kappa);

    function evalPsi(x) {
      return psi0 * Math.exp(-kappa * Math.abs(x));
    }

    for (var i = 0; i < len; i++) {
      var v = evalPsi(xArr[i]);
      psi[i] = v;
      prob[i] = v * v;
    }

    // Verify derivative jump numerically with 2nd-order one-sided differences around x = 0
    var h = 1e-5 / Math.max(1, kappa);
    var dRight = (-3 * evalPsi(0) + 4 * evalPsi(h) - evalPsi(2 * h)) / (2 * h);
    var dLeft = (3 * evalPsi(0) - 4 * evalPsi(-h) + evalPsi(-2 * h)) / (2 * h);
    var numericJump = dRight - dLeft;
    var expectedJump = -2 * kappa * psi0;

    return {
      hasBoundState: true,
      energy: energy,
      kappa: kappa,
      psi0: psi0,
      psi: psi,
      prob: prob,
      slopeJump: expectedJump,
      numericSlopeJump: numericJump,
      expectedSlopeJump: expectedJump,
      slopeJumpErr: Math.abs(numericJump - expectedJump)
    };
  }

  /**
   * Exact scattering wave for V(x) = -alpha * delta(x), supporting both
   * attractive (alpha > 0) and repulsive (alpha < 0) delta potentials.
   *   beta = m * alpha / (hbar^2 * k)
   *   tau  = 1 / (1 - i * beta),  r = i * beta / (1 - i * beta)
   *   T = 1 / (1 + m*alpha^2 / (2*hbar^2*E)),  R = 1 - T
   * Verifies derivative jump: psi'(0+) - psi'(0-) = -(2*m*alpha / hbar^2) * psi(0).
   */
  function deltaScattering(E, alpha, xArr, t, m, hbar) {
    if (t === undefined) t = 0;
    if (m === undefined) m = 1;
    if (hbar === undefined) hbar = 1;
    assertPositive(E, "E");
    if (typeof alpha !== "number" || !isFinite(alpha)) {
      throw new RangeError("alpha must be a finite number, got " + alpha);
    }
    assertPositive(m, "m");
    assertPositive(hbar, "hbar");

    var k = Math.sqrt(2 * m * E) / hbar;
    var beta = (m * alpha) / (hbar * hbar * k);
    var beta2 = beta * beta;
    var denom = 1 + beta2;

    // tau = (1 + i*beta) / (1 + beta^2)
    var tauRe = 1 / denom;
    var tauIm = beta / denom;
    // r = (-beta^2 + i*beta) / (1 + beta^2)
    var rRe = -beta2 / denom;
    var rIm = beta / denom;

    var T = 1 / denom;
    var R = beta2 / denom;

    var phaseT = -(E * t) / hbar;
    var ct = Math.cos(phaseT);
    var st = Math.sin(phaseT);

    function evalSpace(x) {
      var ckx = Math.cos(k * x);
      var skx = Math.sin(k * x);
      if (x < 0) {
        return {
          re: ckx + (rRe * ckx + rIm * skx),
          im: skx + (rIm * ckx - rRe * skx)
        };
      }
      return {
        re: tauRe * ckx - tauIm * skx,
        im: tauRe * skx + tauIm * ckx
      };
    }

    var len = xArr.length;
    var re = new Array(len);
    var im = new Array(len);
    var prob = new Array(len);

    for (var i = 0; i < len; i++) {
      var sp = evalSpace(xArr[i]);
      var wRe = sp.re * ct - sp.im * st;
      var wIm = sp.re * st + sp.im * ct;
      re[i] = wRe;
      im[i] = wIm;
      prob[i] = wRe * wRe + wIm * wIm;
    }

    // Verify complex derivative jump at x = 0 using 2nd-order one-sided differences
    var h = 1e-5 / Math.max(1, k);
    var p0 = evalSpace(0);
    var pP1 = evalSpace(h);
    var pP2 = evalSpace(2 * h);
    var pM1 = evalSpace(-h);
    var pM2 = evalSpace(-2 * h);

    var dRightRe = (-3 * p0.re + 4 * pP1.re - pP2.re) / (2 * h);
    var dRightIm = (-3 * p0.im + 4 * pP1.im - pP2.im) / (2 * h);
    var dLeftRe = (3 * p0.re - 4 * pM1.re + pM2.re) / (2 * h);
    var dLeftIm = (3 * p0.im - 4 * pM1.im + pM2.im) / (2 * h);

    var jumpFactor = -(2 * m * alpha) / (hbar * hbar);
    var expJumpRe = jumpFactor * p0.re;
    var expJumpIm = jumpFactor * p0.im;

    var errRe = (dRightRe - dLeftRe) - expJumpRe;
    var errIm = (dRightIm - dLeftIm) - expJumpIm;
    var slopeJumpErr = Math.hypot(errRe, errIm);

    return {
      re: re,
      im: im,
      prob: prob,
      T: T,
      R: R,
      slopeJumpErr: slopeJumpErr,
      k: k,
      beta: beta,
      reflectionAmp: { re: rRe, im: rIm },
      transmissionAmp: { re: tauRe, im: tauIm }
    };
  }

  /* =========================================================================
   * M11: 1D Quantum Harmonic Oscillator & Glauber Coherent State
   * ========================================================================= */

  /**
   * Physicists' Hermite polynomial H_n(xi) via exact three-term recurrence:
   *   H_0(xi) = 1, H_1(xi) = 2*xi, H_{k+1}(xi) = 2*xi*H_k(xi) - 2*k*H_{k-1}(xi).
   */
  function hermitePoly(n, xi) {
    assertNonNegativeInt(n, "n");
    if (n === 0) return 1;
    if (n === 1) return 2 * xi;
    var hPrev2 = 1;
    var hPrev1 = 2 * xi;
    for (var k = 1; k < n; k++) {
      var hCurr = 2 * xi * hPrev1 - 2 * k * hPrev2;
      hPrev2 = hPrev1;
      hPrev1 = hCurr;
    }
    return hPrev1;
  }

  /**
   * Orthonormal dimensionless Hermite-Gaussian function phi_n(xi)
   * satisfying integral_{-inf}^{inf} |phi_n(xi)|^2 dxi = 1, computed via
   * overflow-free normalized recurrence.
   */
  function hermiteGaussianDimless(n, xi) {
    var env = INV_PI_FOURTH * Math.exp(-0.5 * xi * xi);
    if (n === 0) return env;
    var p0 = env;
    var p1 = Math.SQRT2 * xi * env;
    if (n === 1) return p1;
    for (var k = 1; k < n; k++) {
      var pNext = Math.sqrt(2 / (k + 1)) * xi * p1 - Math.sqrt(k / (k + 1)) * p0;
      p0 = p1;
      p1 = pNext;
    }
    return p1;
  }

  /**
   * Energy eigenvalue of the 1D harmonic oscillator: E_n = (n + 1/2) * hbar * omega.
   */
  function harmonicEnergy(n, omega, hbar) {
    if (omega === undefined) omega = 1;
    if (hbar === undefined) hbar = 1;
    assertNonNegativeInt(n, "n");
    assertPositive(omega, "omega");
    assertPositive(hbar, "hbar");
    return (n + 0.5) * hbar * omega;
  }

  /**
   * Normalized eigenfunction psi_n(x) of the 1D harmonic oscillator, plus exact
   * classical turning point x_c = sqrt((2n + 1) * hbar / (m * omega)) and exact
   * classically forbidden tunneling probability P(|x| > x_c).
   */
  function harmonicPsi(n, xArr, m, omega, hbar) {
    if (m === undefined) m = 1;
    if (omega === undefined) omega = 1;
    if (hbar === undefined) hbar = 1;
    assertNonNegativeInt(n, "n");
    assertPositive(m, "m");
    assertPositive(omega, "omega");
    assertPositive(hbar, "hbar");

    var alpha = Math.sqrt((m * omega) / hbar);
    var sqrtAlpha = Math.sqrt(alpha);
    var len = xArr.length;
    var psi = new Array(len);
    var prob = new Array(len);

    for (var i = 0; i < len; i++) {
      var val = sqrtAlpha * hermiteGaussianDimless(n, alpha * xArr[i]);
      psi[i] = val;
      prob[i] = val * val;
    }

    var xiTurn = Math.sqrt(2 * n + 1);
    var classicalTurningX = xiTurn / alpha;

    // Exact inside probability 2 * integral_0^{xiTurn} |phi_n(xi)|^2 dxi via composite GL16
    var panels = Math.max(4, Math.ceil(xiTurn * 2));
    var insideProb = 2 * integrateGLComposite(function (xi) {
      var v = hermiteGaussianDimless(n, xi);
      return v * v;
    }, 0, xiTurn, panels);
    var tunnelProb = Math.max(0, 1 - insideProb);

    return {
      psi: psi,
      prob: prob,
      classicalTurningX: classicalTurningX,
      tunnelProb: tunnelProb,
      energy: harmonicEnergy(n, omega, hbar)
    };
  }

  /**
   * Exact time-evolving Glauber coherent state wavefunction Psi(x, t) = <x | alpha, t>
   * satisfying the full TDSE i*hbar*dPsi/dt = H*Psi with alpha(t) = alpha0 * exp(-i*omega*t).
   * Accepts alpha0 as either a real number or a complex object { re, im }.
   * Maintains constant minimal uncertainty deltaX * deltaP === hbar / 2 at all times.
   */
  function coherentState(xArr, t, alpha0, m, omega, hbar) {
    if (m === undefined) m = 1;
    if (omega === undefined) omega = 1;
    if (hbar === undefined) hbar = 1;
    assertPositive(m, "m");
    assertPositive(omega, "omega");
    assertPositive(hbar, "hbar");

    var a0Re = 0;
    var a0Im = 0;
    if (typeof alpha0 === "number") {
      a0Re = alpha0;
    } else if (alpha0 && typeof alpha0 === "object") {
      a0Re = typeof alpha0.re === "number" ? alpha0.re : 0;
      a0Im = typeof alpha0.im === "number" ? alpha0.im : 0;
    } else {
      throw new TypeError("alpha0 must be a number or { re, im }");
    }

    var cosWt = Math.cos(omega * t);
    var sinWt = Math.sin(omega * t);
    // alpha(t) = alpha0 * exp(-i*omega*t)
    var aRe = a0Re * cosWt + a0Im * sinWt;
    var aIm = a0Im * cosWt - a0Re * sinWt;

    var expX = Math.sqrt((2 * hbar) / (m * omega)) * aRe;
    var expP = Math.sqrt(2 * m * hbar * omega) * aIm;
    var deltaX = Math.sqrt(hbar / (2 * m * omega));
    var deltaP = Math.sqrt((m * hbar * omega) / 2);
    var product = deltaX * deltaP;

    var alphaScale = (m * omega) / hbar;
    var norm = Math.pow(alphaScale / PI, 0.25);
    var globalPhase = -(expP * expX) / (2 * hbar) - 0.5 * omega * t;

    var len = xArr.length;
    var re = new Array(len);
    var im = new Array(len);
    var prob = new Array(len);

    for (var i = 0; i < len; i++) {
      var x = xArr[i];
      var dx = x - expX;
      var env = norm * Math.exp(-0.5 * alphaScale * dx * dx);
      var phase = (expP * x) / hbar + globalPhase;
      var wRe = env * Math.cos(phase);
      var wIm = env * Math.sin(phase);
      re[i] = wRe;
      im[i] = wIm;
      prob[i] = env * env;
    }

    return {
      re: re,
      im: im,
      prob: prob,
      expX: expX,
      expP: expP,
      deltaX: deltaX,
      deltaP: deltaP,
      product: product,
      alphaRe: aRe,
      alphaIm: aIm,
      energy: hbar * omega * (a0Re * a0Re + a0Im * a0Im + 0.5)
    };
  }

  return {
    INFINITE_WELL_DEFAULT_DOMAIN: INFINITE_WELL_DEFAULT_DOMAIN,
    // M8
    infiniteWellEnergy: infiniteWellEnergy,
    infiniteWellPsi: infiniteWellPsi,
    solveFiniteWellBoundStates: solveFiniteWellBoundStates,
    finiteWellWavefunction: finiteWellWavefunction,
    // M9
    barrierTransmission: barrierTransmission,
    barrierStationaryWave: barrierStationaryWave,
    // M10
    deltaBoundState: deltaBoundState,
    deltaScattering: deltaScattering,
    // M11
    hermitePoly: hermitePoly,
    harmonicEnergy: harmonicEnergy,
    harmonicPsi: harmonicPsi,
    coherentState: coherentState
  };
});
