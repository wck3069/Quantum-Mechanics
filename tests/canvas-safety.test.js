const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function createMockCanvasEnv(width, height, canvasId, bodyClass) {
  let rafCallback = null;
  const gradientCalls = [];

  const mockCtx = {
    clearRect() {},
    setTransform() {},
    save() {},
    restore() {},
    beginPath() {},
    moveTo(x, y) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y), `moveTo received non-finite (${x}, ${y})`);
    },
    lineTo(x, y) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y), `lineTo received non-finite (${x}, ${y})`);
    },
    quadraticCurveTo(qx, qy, x, y) {
      assert.ok(
        Number.isFinite(qx) && Number.isFinite(qy) && Number.isFinite(x) && Number.isFinite(y),
        `quadraticCurveTo received non-finite (${qx}, ${qy}, ${x}, ${y})`
      );
    },
    arc(x, y, r) {
      assert.ok(
        Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(r) && r >= 0,
        `arc received invalid (${x}, ${y}, ${r})`
      );
    },
    ellipse(x, y, rx, ry) {
      assert.ok(
        Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(rx) && Number.isFinite(ry),
        `ellipse received invalid (${x}, ${y}, ${rx}, ${ry})`
      );
    },
    stroke() {},
    fill() {},
    fillText(_t, x, y) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y), `fillText received non-finite (${x}, ${y})`);
    },
    setLineDash() {},
    translate(x, y) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y), `translate received non-finite (${x}, ${y})`);
    },
    rotate(a) {
      assert.ok(Number.isFinite(a), `rotate received non-finite (${a})`);
    },
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
      const args = [x0, y0, r0, x1, y1, r1];
      for (const v of args) {
        if (!Number.isFinite(v)) {
          throw new TypeError("Failed to execute 'createRadialGradient': The provided double value is non-finite.");
        }
      }
      gradientCalls.push(args);
      return { addColorStop() {} };
    }
  };

  const canvasEl = {
    width: 0,
    height: 0,
    style: {},
    parentElement: {
      getBoundingClientRect: () => ({ width, height, left: 0, top: 0 })
    },
    getBoundingClientRect: () => ({ width, height, left: 0, top: 0 }),
    getContext: () => mockCtx,
    addEventListener() {}
  };

  const listeners = {};
  const windowObj = {
    innerWidth: width,
    innerHeight: height,
    devicePixelRatio: 2,
    scrollY: 180,
    pageYOffset: 180,
    location: { pathname: "/index.html", href: "" },
    QM_CHAPTERS: [
      { num: "01", short: "诞生", title: "量子力学的诞生", glyph: "γ", color: "#ffd27a", lectures: 4, href: "chapters/01-birth/index.html" },
      { num: "02", short: "波函数", title: "波函数与波动方程", glyph: "ψ", color: "#7fe0ff", lectures: 3, href: "chapters/02-wavefunction/index.html" }
    ],
    matchMedia: () => ({ matches: false }),
    addEventListener(type, fn) {
      listeners[type] = fn;
    },
    requestAnimationFrame(fn) {
      rafCallback = fn;
      return 1;
    }
  };

  const documentObj = {
    readyState: "complete",
    documentElement: { clientWidth: width, clientHeight: height },
    body: {
      classList: {
        contains: (cls) => cls === bodyClass
      }
    },
    getElementById: (id) => (id === canvasId ? canvasEl : null),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {}
  };

  const sandbox = {
    window: windowObj,
    document: documentObj,
    performance: { now: () => 1000 },
    requestAnimationFrame: windowObj.requestAnimationFrame,
    setTimeout: (fn) => { fn(); return 1; },
    clearTimeout() {},
    Math,
    Number,
    String,
    Array,
    parseInt
  };

  return {
    sandbox,
    windowObj,
    documentObj,
    listeners,
    gradientCalls,
    stepFrame(ts) {
      if (rafCallback) {
        const fn = rafCallback;
        rafCallback = null;
        fn(ts);
      }
    }
  };
}

test("qm-bg.js survives 0x0 initial iframe load and renders cleanly after resize", () => {
  const code = fs.readFileSync(path.join(__dirname, "../assets/qm-bg.js"), "utf8");
  const env = createMockCanvasEnv(0, 0, "qmBg", "home-page");
  vm.runInNewContext(code, env.sandbox);

  // Frame at 0x0 viewport must not throw createRadialGradient non-finite error
  assert.doesNotThrow(() => env.stepFrame(1200));
  assert.equal(env.gradientCalls.length, 0);

  // Resize to 1440x900 and step multiple frames with scroll offset
  env.windowObj.innerWidth = 1440;
  env.windowObj.innerHeight = 900;
  env.documentObj.documentElement.clientWidth = 1440;
  env.documentObj.documentElement.clientHeight = 900;
  env.listeners.resize();
  if (env.listeners.scroll) env.listeners.scroll();

  assert.doesNotThrow(() => {
    env.stepFrame(1500);
    env.stepFrame(1800);
  });
  assert.ok(env.gradientCalls.length > 0, "Expected radial gradients after resize to 1440x900");
});

test("qm-quark-bg.js survives 0x0 initial load and renders quark triplets cleanly at 1440x900", () => {
  const code = fs.readFileSync(path.join(__dirname, "../assets/qm-quark-bg.js"), "utf8");
  const env = createMockCanvasEnv(0, 0, "qmQuarkBg", "ms-hub");
  vm.runInNewContext(code, env.sandbox);

  assert.doesNotThrow(() => env.stepFrame(1200));

  env.windowObj.innerWidth = 1440;
  env.windowObj.innerHeight = 900;
  env.documentObj.documentElement.clientWidth = 1440;
  env.documentObj.documentElement.clientHeight = 900;
  env.listeners.resize();

  assert.doesNotThrow(() => {
    env.stepFrame(1500);
    env.stepFrame(2000);
  });
  assert.ok(env.gradientCalls.length >= 9, "Expected 3 quark triplets x 3 quark radial gradients");
});

test("qm.js orbitCanvas survives 0x0 parent rect and renders collider detector stage", () => {
  const code = fs.readFileSync(path.join(__dirname, "../assets/qm.js"), "utf8");
  const env = createMockCanvasEnv(0, 0, "orbitCanvas", "home-page");
  assert.doesNotThrow(() => vm.runInNewContext(code, env.sandbox));
  assert.doesNotThrow(() => env.stepFrame(1600));
  assert.ok(env.gradientCalls.length > 0, "Expected collider stage radial gradients");
});
