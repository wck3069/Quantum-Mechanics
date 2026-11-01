/* Quantum Mechanics · shared hydrogen math and helpers */
window.QM = (function () {
  'use strict';

  var TAU = Math.PI * 2;

  /* 径向波函数 R_nl(r)，a0 = 1，n <= 3 */
  function radial(n, l, r) {
    if (n === 1 && l === 0) return 2 * Math.exp(-r);
    if (n === 2 && l === 0) return (1 / (2 * Math.SQRT2)) * (2 - r) * Math.exp(-r / 2);
    if (n === 2 && l === 1) return (1 / (2 * Math.sqrt(6))) * r * Math.exp(-r / 2);
    if (n === 3 && l === 0) return (2 / (81 * Math.sqrt(3))) * (27 - 18 * r + 2 * r * r) * Math.exp(-r / 3);
    if (n === 3 && l === 1) return (4 / (81 * Math.sqrt(6))) * (6 * r - r * r) * Math.exp(-r / 3);
    if (n === 3 && l === 2) return (4 / (81 * Math.sqrt(30))) * r * r * Math.exp(-r / 3);
    return 0;
  }

  /* 实角向函数（未归一化），l <= 2 */
  function angular(l, m, ct, phi) {
    var st = Math.sqrt(Math.max(0, 1 - ct * ct));
    if (l === 0) return 1;
    if (l === 1) {
      if (m === 0) return ct;
      if (m === 1) return st * Math.cos(phi);
      return st * Math.sin(phi);
    }
    if (l === 2) {
      if (m === 0) return 3 * ct * ct - 1;
      if (m === 1) return st * ct * Math.cos(phi);
      if (m === -1) return st * ct * Math.sin(phi);
      if (m === 2) return st * st * Math.cos(2 * phi);
      return st * st * Math.sin(2 * phi);
    }
    return 0;
  }

  function psi(n, l, m, x, y, z) {
    var r = Math.sqrt(x * x + y * y + z * z);
    if (r < 1e-6) r = 1e-6;
    return radial(n, l, r) * angular(l, m, z / r, Math.atan2(y, x));
  }

  var L_LETTER = ['s', 'p', 'd', 'f'];
  function orbName(n, l, m) {
    var shell = L_LETTER[l] || '';
    if (l === 0) return n + shell;
    if (l === 1) return n + 'p' + (m === 0 ? 'z' : (m === 1 ? 'x' : 'y'));
    if (l === 2) {
      var d = { '-2': 'xy', '-1': 'yz', '0': 'z²', '1': 'xz', '2': 'x²−y²' };
      return n + 'd' + (d[String(m)] || '');
    }
    return n + shell + m;
  }

  /* 与旧版 M9 相同的配色逻辑：n 定主色相，l、m 微调 */
  function orbColor(n, l, m) {
    var base = { 1: 190, 2: 42, 3: 265 }[n] || 200;
    var h = (base + (l || 0) * 22 + (m || 0) * 9 + 360) % 360;
    var s = 76 - Math.abs(m || 0) * 5;
    var light = 64 - (l || 0) * 4;
    return 'hsl(' + h + ',' + s + '%,' + light + '%)';
  }

  function energy(n) { return -13.6 / (n * n); }
  function fmtE(v) { return v.toFixed(2).replace('-', '\u2212'); }

  /* 横轴自适应：所有 l 的 |R| 衰减到峰值 1% 以下的外缘，吸附到整齐刻度 */
  var XMAX_NICE = [6, 8, 10, 12, 16, 20, 24, 28, 32, 40, 48];
  var xmaxCache = {};
  function radialXMax(n) {
    if (xmaxCache[n]) return xmaxCache[n];
    var peak = 0, last = 0, l, i, r, v;
    for (l = 0; l < n; l++) {
      for (i = 0; i <= 400; i++) {
        v = Math.abs(radial(n, l, 80 * i / 400));
        if (v > peak) peak = v;
      }
    }
    var thr = peak * 0.01;
    for (l = 0; l < n; l++) {
      for (i = 1; i <= 800; i++) {
        r = 80 * i / 800;
        if (Math.abs(radial(n, l, r)) >= thr && r > last) last = r;
      }
    }
    var need = Math.max(last * 1.06, 4 * n);
    var pick = XMAX_NICE[XMAX_NICE.length - 1];
    for (i = 0; i < XMAX_NICE.length; i++) {
      if (XMAX_NICE[i] >= need) { pick = XMAX_NICE[i]; break; }
    }
    xmaxCache[n] = pick;
    return pick;
  }

  /* 节点检测：跳过恰好落在节点上的零样本，用最后一个非零符号判翻转 */
  function radialRoots(n, l, xmax) {
    var roots = [], lastSign = 0, lastR = 0;
    for (var i = 1; i <= 1000; i++) {
      var r = xmax * i / 1000, v = radial(n, l, r);
      if (Math.abs(v) <= 1e-13) continue;
      var s = v > 0 ? 1 : -1;
      if (lastSign !== 0 && s !== lastSign) {
        var a = lastR, b = r;
        for (var k = 0; k < 40; k++) {
          var mid = (a + b) / 2, vm = radial(n, l, mid);
          if (Math.abs(vm) <= 1e-15) { a = b = mid; break; }
          if ((vm > 0 ? 1 : -1) === lastSign) a = mid; else b = mid;
        }
        var root = (a + b) / 2;
        if (root > 1e-3 && root < xmax - 1e-3) roots.push(root);
      }
      lastSign = s; lastR = r;
    }
    return roots;
  }

  function radialRootCount(n, l, rmax, steps) {
    var count = 0, lastSign = 0;
    for (var i = 1; i <= steps; i++) {
      var v = radial(n, l, rmax * i / steps);
      if (Math.abs(v) <= 1e-14) continue;
      var s = v > 0 ? 1 : -1;
      if (lastSign !== 0 && s !== lastSign) count++;
      lastSign = s;
    }
    return count;
  }

  function fitCanvas(canvas) {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(80, Math.floor(rect.width));
    var h = Math.max(60, Math.floor(rect.height));
    var pw = Math.floor(w * dpr), ph = Math.floor(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    var g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { g: g, w: w, h: h };
  }

  function queryInt(name, def) {
    var m = new RegExp('[?&]' + name + '=(\\d+)').exec(location.search);
    return m ? parseInt(m[1], 10) : def;
  }

  return {
    TAU: TAU,
    radial: radial,
    angular: angular,
    psi: psi,
    orbName: orbName,
    orbColor: orbColor,
    energy: energy,
    fmtE: fmtE,
    radialXMax: radialXMax,
    radialRoots: radialRoots,
    radialRootCount: radialRootCount,
    fitCanvas: fitCanvas,
    queryInt: queryInt,
    L_LETTER: L_LETTER
  };
})();
