(function () {
  "use strict";
  var canvas = document.getElementById("qmBg");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, DPR = 1;
  var glyphs = ["e⁻", "γ", "ν", "q", "g", "p", "n", "μ", "τ", "W", "Z", "H"];
  var colors = ["#7fe0ff", "#b79bff", "#ffd27a", "#7ff0cf", "#ff9fc4", "#9fd8ff"];
  var dust = [], pairs = [], rings = [];
  var t0 = performance.now();

  function rand(a, b) { return a + Math.random() * (b - a); }
  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    seed();
  }

  function seed() {
    dust = [];
    var n = Math.max(36, Math.min(90, Math.round(W * H / 26000)));
    for (var i = 0; i < n; i++) {
      dust.push({
        x: rand(0, W), y: rand(0, H), r: rand(0.6, 2.1),
        vx: rand(-0.07, 0.07), vy: rand(-0.06, 0.06),
        a: rand(0.12, 0.5), c: colors[i % colors.length],
        g: Math.random() < 0.18 ? glyphs[Math.floor(rand(0, glyphs.length))] : "",
        ph: rand(0, Math.PI * 2)
      });
    }
    pairs = [];
    for (var j = 0; j < 5; j++) pairs.push(newPair(true));
    rings = [];
    for (var k = 0; k < 4; k++) rings.push({ x: rand(0, W), y: rand(0, H), r: rand(0, 60), sp: rand(0.15, 0.4), life: rand(0, 1) });
  }

  function newPair(init) {
    return {
      x: rand(W * 0.08, W * 0.92), y: rand(H * 0.1, H * 0.9),
      ang: rand(0, Math.PI * 2), sep: init ? rand(8, 40) : 0,
      sp: rand(0.09, 0.3), life: init ? rand(0.2, 0.9) : 0,
      c: colors[Math.floor(rand(0, colors.length))]
    };
  }

  function draw(now) {
    var time = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);

    rings.forEach(function (rg) {
      rg.r += rg.sp;
      if (rg.r > 260) { rg.r = 0; rg.x = rand(0, W); rg.y = rand(0, H); }
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(127,224,255," + (0.055 * (1 - rg.r / 260)).toFixed(3) + ")";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    dust.forEach(function (p) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
      var tw = 0.65 + 0.35 * Math.sin(time * 0.9 + p.ph);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = hexA(p.c, p.a * tw);
      ctx.fill();
      if (p.g) {
        ctx.font = "500 9px 'JetBrains Mono', monospace";
        ctx.fillStyle = hexA(p.c, p.a * 0.9);
        ctx.fillText(p.g, p.x + 5, p.y - 4);
      }
    });

    pairs.forEach(function (pr, idx) {
      pr.life += 0.004;
      pr.sep = Math.min(46, pr.sep + pr.sp);
      if (pr.life > 1) { pairs[idx] = newPair(false); return; }
      var dx = Math.cos(pr.ang) * pr.sep, dy = Math.sin(pr.ang) * pr.sep;
      var fade = Math.sin(pr.life * Math.PI);
      ctx.beginPath();
      ctx.moveTo(pr.x - dx, pr.y - dy);
      ctx.lineTo(pr.x + dx, pr.y + dy);
      ctx.strokeStyle = hexA(pr.c, 0.18 * fade);
      ctx.lineWidth = 1;
      ctx.stroke();
      [1, -1].forEach(function (s) {
        ctx.beginPath();
        ctx.arc(pr.x + s * dx, pr.y + s * dy, 1.7, 0, Math.PI * 2);
        ctx.fillStyle = hexA(pr.c, 0.6 * fade);
        ctx.fill();
      });
    });

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a.toFixed(3) + ")";
  }

  var rt = null;
  window.addEventListener("resize", function () {
    clearTimeout(rt); rt = setTimeout(resize, 120);
  });
  resize();
  draw(performance.now());
})();
