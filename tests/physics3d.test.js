const test = require("node:test");
const assert = require("node:assert/strict");
const P3D = require("../assets/qm-physics3d.js");

test("Hydrogen radial wavefunctions R_{nl}(r) satisfy ∫_0^∞ r^2 |R_{nl}(r)|^2 dr = 1", () => {
  const states = [
    [1, 0, 18],
    [2, 0, 36],
    [2, 1, 36],
    [3, 0, 64],
    [3, 1, 64],
    [3, 2, 64]
  ];
  for (const [n, l, rMax] of states) {
    const steps = 4000;
    const dr = rMax / steps;
    let integral = 0;
    for (let i = 0; i < steps; i++) {
      const r = (i + 0.5) * dr;
      const rv = P3D.radialR(n, l, r);
      integral += r * r * rv * rv * dr;
    }
    assert.ok(
      Math.abs(integral - 1) < 0.002,
      `R_${n}${l} radial normalization expected ~1, got ${integral}`
    );
  }
});

test("Real spherical harmonics Y_{lm}(θ, φ) satisfy orthonormal surface integral ∫ |Y_{lm}|^2 dΩ = 1", () => {
  const states = [
    [0, 0],
    [1, 0],
    [1, 1],
    [1, -1],
    [2, 0],
    [2, 1],
    [2, -1],
    [2, 2],
    [2, -2]
  ];
  const nCt = 160;
  const nPhi = 160;
  const dCt = 2 / nCt;
  const dPhi = (2 * Math.PI) / nPhi;

  for (const [l, m] of states) {
    let integral = 0;
    for (let i = 0; i < nCt; i++) {
      const ct = -1 + (i + 0.5) * dCt;
      for (let j = 0; j < nPhi; j++) {
        const phi = (j + 0.5) * dPhi;
        const y = P3D.realSphericalHarmonic(l, m, ct, phi);
        integral += y * y * dCt * dPhi;
      }
    }
    assert.ok(
      Math.abs(integral - 1) < 0.004,
      `Y_${l},${m} angular normalization expected ~1, got ${integral}`
    );
  }
});

test("3D Monte-Carlo orbital cloud strictly obeys radial & angular nodal surfaces and phase signs", () => {
  // 1. 2p_z (2, 1, 0): equatorial nodal plane y = 0, opposite phase sign in upper vs lower lobe
  const cloud2pz = P3D.sampleOrbitalCloud(2, 1, 0, 800, 2026);
  let nearPlane2pz = 0;
  for (const pt of cloud2pz) {
    if (pt.y > 1e-6) assert.equal(pt.sign, 1, "2p_z upper lobe must have +ψ phase");
    if (pt.y < -1e-6) assert.equal(pt.sign, -1, "2p_z lower lobe must have -ψ phase");
    if (Math.abs(pt.cosTheta) < 0.04) nearPlane2pz++;
  }
  assert.ok(nearPlane2pz < 12, `2p_z nodal plane cosθ=0 should deplete probability density (got ${nearPlane2pz}/800)`);

  // 2. 2s (2, 0, 0): spherical radial node at r = 2 a0, inner shell +ψ, outer shell -ψ
  const cloud2s = P3D.sampleOrbitalCloud(2, 0, 0, 800, 2026);
  let innerCount = 0;
  let outerCount = 0;
  for (const pt of cloud2s) {
    if (pt.rBohr < 1.999) {
      assert.equal(pt.sign, 1, "2s inner shell (r < 2a0) must have +ψ phase");
      innerCount++;
    } else if (pt.rBohr > 2.001) {
      assert.equal(pt.sign, -1, "2s outer shell (r > 2a0) must have -ψ phase");
      outerCount++;
    }
  }
  assert.ok(innerCount > 20 && outerCount > 500, "2s cloud must populate both inner and outer radial shells");

  // 3. 3d_z^2 (3, 2, 0): conical nodal surfaces at 3 cos^2(θ) - 1 = 0
  const cloud3dz2 = P3D.sampleOrbitalCloud(3, 2, 0, 900, 2026);
  let polarCount = 0;
  let ringCount = 0;
  for (const pt of cloud3dz2) {
    const val = 3 * pt.cosTheta * pt.cosTheta - 1;
    if (val > 1e-5) {
      assert.equal(pt.sign, 1, "3d_z^2 polar lobes (cos^2θ > 1/3) must have +ψ phase");
      polarCount++;
    } else if (val < -1e-5) {
      assert.equal(pt.sign, -1, "3d_z^2 equatorial torus (cos^2θ < 1/3) must have -ψ phase");
      ringCount++;
    }
  }
  assert.ok(polarCount > 200 && ringCount > 150, "3d_z^2 must populate both polar +ψ lobes and equatorial -ψ torus");
});

test("Lattice QCD 3D Fermat-Torricelli / Steiner Y-junction forms exact 120° color-flux tubes and minimizes string length", () => {
  // Acute 3D triangle of valence quarks (u, u, d)
  const p1 = { x: 0.72, y: 0.28, z: -0.15 };
  const p2 = { x: -0.45, y: -0.36, z: 0.64 };
  const p3 = { x: -0.32, y: 0.51, z: -0.58 };

  const y = P3D.computeSteinerPoint3D(p1, p2, p3);
  const v1 = { x: p1.x - y.x, y: p1.y - y.y, z: p1.z - y.z };
  const v2 = { x: p2.x - y.x, y: p2.y - y.y, z: p2.z - y.z };
  const v3 = { x: p3.x - y.x, y: p3.y - y.y, z: p3.z - y.z };

  const len = (v) => Math.hypot(v.x, v.y, v.z);
  const cosAngle = (a, b) => (a.x * b.x + a.y * b.y + a.z * b.z) / (len(a) * len(b));

  // All three pairwise gluon flux-tube angles must be 120° (cos 120° = -0.5)
  assert.ok(Math.abs(cosAngle(v1, v2) + 0.5) < 1e-6, `Expected 120° between tube 1 & 2, cos=${cosAngle(v1, v2)}`);
  assert.ok(Math.abs(cosAngle(v2, v3) + 0.5) < 1e-6, `Expected 120° between tube 2 & 3, cos=${cosAngle(v2, v3)}`);
  assert.ok(Math.abs(cosAngle(v3, v1) + 0.5) < 1e-6, `Expected 120° between tube 3 & 1, cos=${cosAngle(v3, v1)}`);

  // Total flux-tube length must be strictly smaller than centroid string length
  const totalSteiner = len(v1) + len(v2) + len(v3);
  const centroid = {
    x: (p1.x + p2.x + p3.x) / 3,
    y: (p1.y + p2.y + p3.y) / 3,
    z: (p1.z + p2.z + p3.z) / 3
  };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const totalCentroid = dist(p1, centroid) + dist(p2, centroid) + dist(p3, centroid);
  assert.ok(totalSteiner < totalCentroid, "Steiner Y-junction must minimize total QCD linear confinement potential");

  // Obtuse triangle (>= 120° at p2): Y-junction must collapse onto obtuse quark p2
  const o1 = { x: 1, y: 0, z: 0 };
  const o2 = { x: 0, y: 0, z: 0 };
  const o3 = { x: -0.7, y: 0.5, z: 0 }; // angle at o2 > 120°
  const yObtuse = P3D.computeSteinerPoint3D(o1, o2, o3);
  assert.ok(dist(yObtuse, o2) < 1e-9, "Obtuse >=120° quark configuration must collapse Y-junction onto obtuse vertex");
});

test("Quantum spin-1/2 uncertainty cone and 3D perspective projection obey physical & geometric invariants", () => {
  const halfAngleDeg = (P3D.spinConeHalfAngle(0.5, 0.5) * 180) / Math.PI;
  assert.ok(Math.abs(halfAngleDeg - 54.73561) < 1e-3, `Expected 54.7356° Larmor cone, got ${halfAngleDeg}`);

  // Foreground (z < 0 at yaw=0, pitch=0) vs background (z > 0)
  const near = P3D.projectPoint3D({ x: 0.2, y: 0.1, z: -0.6 }, 0, 0, 600, 720, 450, 220);
  const far = P3D.projectPoint3D({ x: 0.2, y: 0.1, z: 0.6 }, 0, 0, 600, 720, 450, 220);
  assert.ok(near.scale > far.scale, "Foreground 3D point must have larger perspective scale than background point");
  assert.ok(near.fog > far.fog, "Foreground 3D point must have higher luminance/fog factor than background point");

  // Extreme camera proximity guard must never emit NaN or Infinity
  const extreme = P3D.projectPoint3D({ x: 5, y: -5, z: -50 }, 1.1, -0.7, 500, 720, 450, 300);
  assert.ok(
    Number.isFinite(extreme.sx) && Number.isFinite(extreme.sy) && Number.isFinite(extreme.scale) && extreme.scale > 0,
    "Extreme near-camera coordinates must remain strictly finite and positive"
  );
});

test("computeAnchorFrontPose rotates every 3D chapter anchor into unoccluded front-left foreground hemisphere", () => {
  const cx = 560;
  const cy = 420;
  const focal = 620;
  const radius = 240;
  const keys = Object.keys(P3D.CHAPTER_CONFIGS);
  assert.equal(keys.length, 8, "Expected all 8 chapters in CHAPTER_CONFIGS");

  for (const num of keys) {
    const cfg = P3D.CHAPTER_CONFIGS[num];
    const pose = P3D.computeAnchorFrontPose(cfg.pos3D);
    const proj = P3D.projectPoint3D(cfg.pos3D, pose.yaw, pose.pitch, focal, cx, cy, radius);
    assert.ok(
      proj.zCam < -0.45 * radius,
      `Chapter ${num} locked pose must bring orb cleanly into foreground (zCam=${proj.zCam})`
    );
    assert.ok(proj.scale > 1.15, `Chapter ${num} locked orb must receive foreground perspective magnification`);
    assert.ok(proj.sx < cx, `Chapter ${num} locked orb should bias slightly left of center away from catalog`);
    assert.ok(
      proj.sy > 130 && proj.sy < 680,
      `Chapter ${num} locked orb vertical screen position should stay clear of top bar and bottom HUD (sy=${proj.sy})`
    );
  }

  // Pairwise 3D separation & left/right wing spread across all 8 chapters
  let minChord = Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  for (let i = 0; i < keys.length; i++) {
    const a = P3D.CHAPTER_CONFIGS[keys[i]].pos3D;
    if (a.x < minX) minX = a.x;
    if (a.x > maxX) maxX = a.x;
    for (let j = i + 1; j < keys.length; j++) {
      const b = P3D.CHAPTER_CONFIGS[keys[j]].pos3D;
      const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      if (d < minChord) minChord = d;
    }
  }
  assert.ok(minChord >= 0.85, `Expected wide 3D pairwise chord separation >= 0.85, got ${minChord}`);
  assert.ok(minX <= -0.80 && maxX >= 0.80, `Expected 3D chapter anchors to utilize both left (${minX}) and right (${maxX}) wings`);

  // Full 360° yaw rotation sweep on 1440x836 widescreen shell: no two modules may ever cluster
  let worst2DDist = Infinity;
  const wCx = 715, wCy = 405, wFocal = 720, wWorldR = 222, wStretchX = 374 / 222, wStretchY = 288 / 222;
  for (let deg = 0; deg < 360; deg += 3) {
    const yaw = (deg * Math.PI) / 180;
    const pts = keys.map((k) => {
      const pr = P3D.projectPoint3D(P3D.CHAPTER_CONFIGS[k].pos3D, yaw, 0.24, wFocal, wCx, wCy, wWorldR);
      return {
        sx: wCx + (pr.sx - wCx) * wStretchX,
        sy: wCy + (pr.sy - wCy) * wStretchY
      };
    });
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d2 = Math.hypot(pts[i].sx - pts[j].sx, pts[i].sy - pts[j].sy);
        if (d2 < worst2DDist) worst2DDist = d2;
      }
    }
  }
  assert.ok(
    worst2DDist >= 75,
    `Expected minimum 2D pairwise separation >= 75px across all 360° yaw angles, got ${worst2DDist}`
  );
});

test("normalizeAngle and shortestAngleDelta wrap cleanly across ±π branch cut", () => {
  const d1 = P3D.shortestAngleDelta(3.0, -3.0);
  // From +3.0 rad to -3.0 rad (+3.283 rad) is +0.283185 rad across π, not -6.0 rad
  assert.ok(Math.abs(d1 - (2 * Math.PI - 6.0)) < 1e-9, `Expected shortest positive arc across π, got ${d1}`);
  const d2 = P3D.shortestAngleDelta(-3.0, 3.0);
  assert.ok(Math.abs(d2 + (2 * Math.PI - 6.0)) < 1e-9, `Expected shortest negative arc across -π, got ${d2}`);
  assert.equal(P3D.normalizeAngle(NaN), 0);
});

test("computeProximityBrake decelerates smoothly near 3D anchors and halts immediately when hovered/locked/dragging", () => {
  assert.equal(P3D.computeProximityBrake(140, {}), 1);
  assert.equal(P3D.computeProximityBrake(92, {}), 1);
  assert.equal(P3D.computeProximityBrake(36, {}), 0);
  assert.equal(P3D.computeProximityBrake(12, {}), 0);

  const bFar = P3D.computeProximityBrake(80, {});
  const bMid = P3D.computeProximityBrake(64, {});
  const bNear = P3D.computeProximityBrake(46, {});
  assert.ok(1 > bFar && bFar > bMid && bMid > bNear && bNear > 0, "Proximity brake must decrease monotonically");

  assert.equal(P3D.computeProximityBrake(200, { isHovered: true }), 0);
  assert.equal(P3D.computeProximityBrake(200, { isLocked: true }), 0);
  assert.equal(P3D.computeProximityBrake(200, { isDragging: true }), 0);
  assert.equal(P3D.computeProximityBrake(200, { isCatalogHover: true }), 0);
});

test("createStageController enforces symmetric two-step lock-then-navigate and 5px drag guard", () => {
  const ctrl = P3D.createStageController();
  assert.equal(ctrl.getState().scaleMode, "auto");
  assert.equal(ctrl.getState().lockedChapter, null);

  // First click locks without navigating
  const first = ctrl.selectChapter("02");
  assert.deepEqual(first, { action: "lock", chapter: "02" });
  assert.equal(ctrl.getState().lockedChapter, "02");

  // Clicking a different chapter switches lock directly without navigating away
  const switchLock = ctrl.selectChapter("08");
  assert.deepEqual(switchLock, { action: "lock", chapter: "08" });
  assert.equal(ctrl.getState().lockedChapter, "08");

  // Second click on already-locked chapter triggers navigation
  const second = ctrl.selectChapter("08");
  assert.deepEqual(second, { action: "navigate", chapter: "08" });

  // Drag >= 5px suppresses accidental click selection on pointer release
  ctrl.beginDrag();
  ctrl.addDragDelta(12, 9);
  assert.equal(ctrl.endDrag(), true);
  assert.equal(ctrl.wasRecentDrag(), true);
  assert.equal(ctrl.selectChapter("08").action, "ignored-drag");
  ctrl.clearDragTravel();
  assert.equal(ctrl.wasRecentDrag(), false);

  // Unlock, scale mode, and collapsible catalog drawer transitions
  assert.equal(ctrl.getState().catalogExpanded, false, "Catalog drawer must default to collapsed on load");
  assert.equal(ctrl.toggleCatalogExpanded(), true);
  assert.equal(ctrl.getState().catalogExpanded, true);
  assert.equal(ctrl.setCatalogExpanded(false), false);
  assert.equal(ctrl.getState().catalogExpanded, false);

  assert.equal(ctrl.unlock(), "08");
  assert.equal(ctrl.getState().lockedChapter, null);
  assert.equal(ctrl.setScaleMode("qcd"), "qcd");
  assert.equal(ctrl.setScaleMode("invalid-mode"), "qcd");
});

test("filterChapters and extractConceptTags coordinate command-dock C1–C8, tag filter, and keyword search", () => {
  const sampleChapters = [
    { num: "01", short: "诞生", title: "量子力学的诞生", pages: "P1–P77", tags: ["黑体辐射", "光电效应"], summary: "普朗克能量子与物质波" },
    { num: "02", short: "波函数", title: "波函数与薛定谔方程", pages: "P78–P132", tags: ["双缝干涉", "薛定谔方程"], summary: "玻恩统计解释与态叠加" },
    { num: "03", short: "一维定态", title: "一维定态问题", pages: "P133–P190", tags: ["无限深势阱", "势垒贯穿", "隧道效应"], summary: "方势阱与线性谐振子" }
  ];

  const tags = P3D.extractConceptTags(sampleChapters);
  assert.ok(tags.includes("黑体辐射") && tags.includes("势垒贯穿") && tags.length === 7);

  // Default unfiltered returns all chapters
  const allRes = P3D.filterChapters(sampleChapters, { chapterFilter: "all", tagFilter: "", query: "" });
  assert.equal(allRes.matchCount, 3);
  assert.equal(allRes.isFiltered, false);

  // Command dock "C3" or "03" filters to chapter 03
  const c3Res = P3D.filterChapters(sampleChapters, { chapterFilter: "C3" });
  assert.deepEqual(c3Res.matchedNums, ["03"]);
  assert.equal(c3Res.isFiltered, true);

  // Concept tag filter
  const tagRes = P3D.filterChapters(sampleChapters, { tagFilter: "双缝干涉" });
  assert.deepEqual(tagRes.matchedNums, ["02"]);

  // Keyword query matches C-code, title, tags, or page range
  const kwRes = P3D.filterChapters(sampleChapters, { query: "p133" });
  assert.deepEqual(kwRes.matchedNums, ["03"]);

  // Disjoint combination yields clean empty state (0 matches)
  const emptyRes = P3D.filterChapters(sampleChapters, { chapterFilter: "01", tagFilter: "势垒贯穿" });
  assert.equal(emptyRes.matchCount, 0);
  assert.deepEqual(emptyRes.matchedNums, []);
});


