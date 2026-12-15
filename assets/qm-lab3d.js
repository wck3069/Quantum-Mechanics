/* ============================================================================
   qm-lab3d.js · 量子力学统一 Three.js 3D 空间物理实验室核心引擎
   对标理论力学 ch2-lab3d.js，提供 6 套量子专属 3D 舞台主题、复波函数螺旋波带、
   半透明势垒玻璃、体积电子云点阵、3D 矢量、投影标注、2D 实时示波器、直接拖拽与自检面板。
   ============================================================================ */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Custom "Optical Darkroom" PMREM Environment (replaces flat grey RoomEnvironment).
 * Zero per-frame cost (baked once at init): crisp cyan left laser lightstrip + warm-white
 * overhead softbox + subtle violet rim over pitch black -> museum-grade specular highlights.
 */
function createQuantumDarkroomEnv(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x02040a);

  const addStrip = (w, h, color, intensity, pos, lookAt = [0, 0, 0]) => {
    const c = new THREE.Color(color).multiplyScalar(intensity);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // Overhead warm-white optical softbox strip
  addStrip(14, 2.8, 0xfff4e2, 5.2, [0, 10, 1.5]);
  // Left coherent cyan laser strip
  addStrip(10, 2.4, 0x5ce1ff, 3.8, [-10, 4.5, 3]);
  // Back-right delicate violet rim strip
  addStrip(9, 2.0, 0xb79bff, 2.4, [9, 5.5, -8]);
  // Subtle emerald floor bounce
  addStrip(12, 12, 0x0b1f2e, 0.7, [0, -8, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(envScene, 0.035).texture;
  pmrem.dispose();
  return envTex;
}

/**
 * Vertical deep-space optical sky gradient texture (gives infinite horizon depth).
 */
function createQuantumSkyTexture(topHex, horizonHex, bottomHex) {
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.00, topHex);
  g.addColorStop(0.46, horizonHex);
  g.addColorStop(0.60, horizonHex);
  g.addColorStop(1.00, bottomHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 512);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRadialAlphaFadeTexture(size = 256) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const c = size / 2;
  const g = ctx.createRadialGradient(c, c, c * 0.14, c, c, c * 0.96);
  g.addColorStop(0.0, '#ffffff');
  g.addColorStop(0.45, '#b8b8b8');
  g.addColorStop(0.74, '#242424');
  g.addColorStop(1.0, '#000000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(cv);
}

export function detectSoftwareGl() {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createBrushedMetalTexture(size = 256) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y++) {
    const v = 110 + Math.floor((Math.sin(y * 1.7) * 0.5 + 0.5) * 28 + (Math.sin(y * 13.3) * 0.5 + 0.5) * 14);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function createBenchGridTexture(renderer, opts = {}) {
  const cellsX = opts.cellsX || 16;
  const cellsZ = opts.cellsZ || 10;
  const bg0 = opts.bg0 || '#0c162c';
  const bg1 = opts.bg1 || '#070d1d';
  const lineColor = opts.lineColor || 'rgba(130, 186, 255, 0.16)';
  const accentColor = opts.accentColor || 'rgba(127, 224, 255, 0.30)';

  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 640;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 1024, 640);
  g.addColorStop(0, bg0);
  g.addColorStop(1, bg1);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 640);

  const dx = 1024 / cellsX;
  const dz = 640 / cellsZ;
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= cellsX; i++) {
    ctx.moveTo(i * dx, 0); ctx.lineTo(i * dx, 640);
  }
  for (let j = 0; j <= cellsZ; j++) {
    ctx.moveTo(0, j * dz); ctx.lineTo(1024, j * dz);
  }
  ctx.stroke();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 320); ctx.lineTo(1024, 320);
  ctx.moveTo(512, 0); ctx.lineTo(512, 640);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer ? renderer.capabilities.getMaxAnisotropy() : 4;
  return tex;
}

export function createPolarArenaTexture(renderer, rings = 6, sectors = 12, lineRgba = 'rgba(127,224,255,0.20)') {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 1024;
  const ctx = cv.getContext('2d');
  const cx = 512, cy = 512, maxR = 492;

  const rad = ctx.createRadialGradient(cx, cy, 12, cx, cy, maxR);
  rad.addColorStop(0, '#101d39');
  rad.addColorStop(0.55, '#091124');
  rad.addColorStop(1, '#050812');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = lineRgba;
  ctx.lineWidth = 1.4;
  for (let r = 1; r <= rings; r++) {
    ctx.beginPath();
    ctx.arc(cx, cy, (maxR * r) / rings, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let s = 0; s < sectors; s++) {
    const a = (s * Math.PI * 2) / sectors;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer ? renderer.capabilities.getMaxAnisotropy() : 4;
  return tex;
}

export function createGlowSpriteTexture(innerHex = '#ffffff', outerRgba = 'rgba(127,224,255,0)') {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, innerHex);
  g.addColorStop(0.32, innerHex);
  g.addColorStop(0.72, outerRgba.replace(/0\)$/, '0.28)'));
  g.addColorStop(1, outerRgba);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowDisc(radiusX = 1.0, radiusZ = 1.0, opacity = 0.44) {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, `rgba(0,0,0,${opacity})`);
  g.addColorStop(0.65, `rgba(0,0,0,${(opacity * 0.42).toFixed(2)})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

/**
 * Perceptually bright cyclic quantum phase -> RGB color mapping (HSL hue = (0.54 + arg/2π) mod 1).
 * arg = 0 -> cyan, π/2 -> violet, π -> coral-red, 3π/2 -> lime-chartreuse
 */
export function phaseToColor(argRad, outColor = new THREE.Color()) {
  const a = ((argRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const t = a / (Math.PI * 2);
  const hue = (0.54 + t) % 1.0;
  return outColor.setHSL(hue, 0.86, 0.66);
}

/**
 * Wavelength (nm, 380..760) -> approximate sRGB Three.js Color for spectral / photoelectric / blackbody visuals.
 */
export function wavelengthToColor(nm, outColor = new THREE.Color()) {
  let r = 0, g = 0, b = 0;
  if (nm < 380) { r = 0.56; g = 0.34; b = 1.0; }
  else if (nm < 440) { r = -(nm - 440) / 60; g = 0; b = 1; }
  else if (nm < 490) { r = 0; g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { r = 0; g = 1; b = -(nm - 510) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; b = 0; }
  else if (nm < 645) { r = 1; g = -(nm - 645) / 65; b = 0; }
  else if (nm <= 780) { r = 1; g = 0; b = 0; }
  else { r = 0.85; g = 0.22; b = 0.16; }
  return outColor.setRGB(
    Math.min(1, Math.max(0.12, r)),
    Math.min(1, Math.max(0.12, g)),
    Math.min(1, Math.max(0.12, b))
  );
}

export function createLabMaterials(renderer, isSoftwareGl) {
  const brushed = createBrushedMetalTexture(256);
  const std = (p) => new THREE.MeshStandardMaterial(p);
  const phys = (p) => isSoftwareGl ? new THREE.MeshStandardMaterial({
    color: p.color,
    emissive: p.attenuationColor ?? p.color,
    emissiveIntensity: 0.14,
    roughness: p.roughness ?? 0.14,
    metalness: p.metalness ?? 0.08,
    transparent: true,
    opacity: p.swOpacity ?? 0.20,
    side: p.side ?? THREE.FrontSide,
    depthWrite: false
  }) : new THREE.MeshPhysicalMaterial(p);

  return {
    darkSteel: std({ color: 0x161f33, roughness: 0.36, metalness: 0.84, bumpMap: brushed, bumpScale: 0.014, envMapIntensity: 0.95 }),
    brushedAlum: std({ color: 0x8ea4c8, roughness: 0.28, metalness: 0.88, bumpMap: brushed, bumpScale: 0.012, envMapIntensity: 1.0 }),
    brass: phys({ color: 0xd9a857, roughness: 0.26, metalness: 0.94, clearcoat: 0.28, clearcoatRoughness: 0.38, bumpMap: brushed, bumpScale: 0.011, swOpacity: 1.0 }),
    copper: std({ color: 0xc9744d, roughness: 0.28, metalness: 0.88, bumpMap: brushed, bumpScale: 0.012 }),
    obsidian: isSoftwareGl
      ? std({ color: 0x0b1020, roughness: 0.24, metalness: 0.38 })
      : new THREE.MeshPhysicalMaterial({ color: 0x0b1020, roughness: 0.18, metalness: 0.28, clearcoat: 1.0, clearcoatRoughness: 0.14 }),
    glassCyan: phys({
      color: 0x72e0ff, roughness: 0.06, metalness: 0.02, transmission: 0.88,
      transparent: true, opacity: 1.0, swOpacity: 0.22, ior: 1.48, thickness: 1.1,
      attenuationColor: new THREE.Color(0x4fd8ff), attenuationDistance: 2.6,
      iridescence: 0.55, iridescenceIOR: 1.32, side: THREE.DoubleSide
    }),
    glassViolet: phys({
      color: 0xb79bff, roughness: 0.06, metalness: 0.02, transmission: 0.90,
      transparent: true, opacity: 1.0, swOpacity: 0.19, ior: 1.48, thickness: 1.2,
      attenuationColor: new THREE.Color(0xb79bff), attenuationDistance: 2.4,
      iridescence: 0.65, iridescenceIOR: 1.32, side: THREE.DoubleSide
    }),
    glassGold: phys({
      color: 0xffd27a, roughness: 0.09, metalness: 0.04, transmission: 0.84,
      transparent: true, opacity: 1.0, swOpacity: 0.22, ior: 1.46, thickness: 0.9,
      attenuationColor: new THREE.Color(0xffc966), attenuationDistance: 2.6,
      iridescence: 0.45, iridescenceIOR: 1.30, side: THREE.DoubleSide
    }),
    glowCyan: std({ color: 0x7fe0ff, emissive: 0x35c8fa, emissiveIntensity: 1.42, roughness: 0.20, metalness: 0.10 }),
    glowGold: std({ color: 0xffd27a, emissive: 0xeba428, emissiveIntensity: 1.38, roughness: 0.22, metalness: 0.16 }),
    glowCoral: std({ color: 0xff857a, emissive: 0xe64d42, emissiveIntensity: 1.40, roughness: 0.22, metalness: 0.10 }),
    glowEmerald: std({ color: 0x6ef0c8, emissive: 0x26cf9b, emissiveIntensity: 1.38, roughness: 0.20, metalness: 0.10 }),
    glowViolet: std({ color: 0xb9a7ff, emissive: 0x8665ff, emissiveIntensity: 1.38, roughness: 0.20, metalness: 0.12 }),
    glowRose: std({ color: 0xff9fc4, emissive: 0xe84d8d, emissiveIntensity: 1.38, roughness: 0.20, metalness: 0.12 }),
    magnetNorth: std({ color: 0x82242c, roughness: 0.26, metalness: 0.78, bumpMap: brushed, bumpScale: 0.01 }),
    magnetSouth: std({ color: 0x1e4282, roughness: 0.26, metalness: 0.78, bumpMap: brushed, bumpScale: 0.01 }),
    glowTex: createGlowSpriteTexture('#ffffff', 'rgba(127,224,255,0)')
  };
}

export function createStarfield(count = 360, radiusMin = 28, radiusMax = 68) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const palette = [new THREE.Color(0x9ed8ff), new THREE.Color(0xd2c4ff), new THREE.Color(0xffe4ad), new THREE.Color(0x88f5d6)];
  let seed = 20261215;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const r = radiusMin + rand() * (radiusMax - radiusMin);
    pos[i * 3] = r * s * Math.cos(phi);
    pos[i * 3 + 1] = r * u;
    pos[i * 3 + 2] = r * s * Math.sin(phi);
    const c = palette[i % palette.length];
    // 3-tier star luminosity distribution (mostly subtle background dust + occasional bright beacons)
    const roll = rand();
    const br = roll > 0.90 ? 1.0 : (roll > 0.55 ? 0.62 : 0.34);
    col[i * 3] = c.r * br;
    col[i * 3 + 1] = c.g * br;
    col[i * 3 + 2] = c.b * br;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const starSprite = createGlowSpriteTexture('#ffffff', 'rgba(180,220,255,0)');
  const mat = new THREE.PointsMaterial({
    size: 0.42, map: starSprite, vertexColors: true, transparent: true, opacity: 0.85,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
  });
  return new THREE.Points(geo, mat);
}

/**
 * Six bespoke Quantum Mechanics 3D stages with infinite horizon fading apron.
 */
export function createQuantumStage(engine, theme = 'well', opts = {}) {
  const { scene, renderer, materials } = engine;
  const group = new THREE.Group();
  const w = opts.width ?? 13.5;
  const d = opts.depth ?? 7.8;
  const y0 = opts.floorY ?? 0;

  // Infinite radial-fading darkroom horizon floor (eliminates hard slab cut-off against void)
  if (theme !== 'atomic' && theme !== 'hilbert') {
    const horizonAlpha = createRadialAlphaFadeTexture(256);
    const horizonCol = theme === 'optics' ? 'rgba(255,210,122,0.10)'
      : theme === 'magnetic' ? 'rgba(230,201,140,0.10)'
      : theme === 'spectrum' ? 'rgba(255,181,107,0.10)'
      : 'rgba(127,224,255,0.11)';
    const horizonTex = createPolarArenaTexture(renderer, 10, 16, horizonCol);
    const horizonDisc = new THREE.Mesh(
      new THREE.CircleGeometry(46, 72),
      new THREE.MeshStandardMaterial({
        map: horizonTex,
        alphaMap: horizonAlpha,
        roughness: 0.34,
        metalness: 0.58,
        transparent: true,
        opacity: 0.88,
        depthWrite: false
      })
    );
    horizonDisc.rotation.x = -Math.PI / 2;
    horizonDisc.position.y = y0 - 0.38;
    horizonDisc.receiveShadow = true;
    group.add(horizonDisc);
  }

  if (theme === 'optics') {
    const gridTex = createBenchGridTexture(renderer, {
      bg0: '#0d1322', bg1: '#050811',
      lineColor: 'rgba(255,210,122,0.11)', accentColor: 'rgba(127,224,255,0.28)'
    });
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.34, d),
      new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.38, metalness: 0.54 })
    );
    slab.position.set(0, y0 - 0.17, 0);
    slab.receiveShadow = true;
    group.add(slab);

    // Twin precision anodized optical rails
    for (const rz of [-d * 0.42, d * 0.42]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, 0.10, 0.18), materials.darkSteel);
      rail.position.set(0, y0 + 0.05, rz);
      group.add(rail);
    }
    const rim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.02, 0.35, d + 0.02)),
      new THREE.LineBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.46, blending: THREE.AdditiveBlending })
    );
    rim.position.set(0, y0 - 0.17, 0);
    group.add(rim);
  } else if (theme === 'well') {
    const gridTex = createBenchGridTexture(renderer, {
      bg0: '#0f1330', bg1: '#060818',
      lineColor: 'rgba(183,155,255,0.13)', accentColor: 'rgba(127,224,255,0.34)'
    });
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.26, d),
      new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.42, metalness: 0.40 })
    );
    floor.position.set(0, y0 - 0.13, 0);
    floor.receiveShadow = true;
    group.add(floor);

    const border = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.02, 0.27, d + 0.02)),
      new THREE.LineBasicMaterial({ color: 0xb79bff, transparent: true, opacity: 0.50, blending: THREE.AdditiveBlending })
    );
    border.position.set(0, y0 - 0.13, 0);
    group.add(border);
  } else if (theme === 'hilbert') {
    const radius = opts.radius ?? 6.4;
    const polarTex = createPolarArenaTexture(renderer, 6, 12, 'rgba(255,159,196,0.18)');
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.03, 0.18, 64),
      new THREE.MeshStandardMaterial({ map: polarTex, roughness: 0.44, metalness: 0.36 })
    );
    disc.position.set(0, y0 - 0.09, 0);
    disc.receiveShadow = true;
    group.add(disc);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.028, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0xff9fc4, transparent: true, opacity: 0.54, blending: THREE.AdditiveBlending })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = y0 + 0.01;
    group.add(halo);
  } else if (theme === 'atomic') {
    const radius = opts.radius ?? 6.8;
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x7ff0cf, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending });
    const eqRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.018, 8, 96), ringMat);
    eqRing.rotation.x = Math.PI / 2;
    eqRing.position.y = y0;
    group.add(eqRing);

    if (opts.showFloor !== false) {
      const polarTex = createPolarArenaTexture(renderer, 6, 12, 'rgba(127,240,207,0.16)');
      const alphaTex = createRadialAlphaFadeTexture(256);
      const base = new THREE.Mesh(
        new THREE.CircleGeometry(radius * 1.45, 64),
        new THREE.MeshBasicMaterial({ map: polarTex, alphaMap: alphaTex, transparent: true, opacity: 0.62, depthWrite: false })
      );
      base.rotation.x = -Math.PI / 2;
      base.position.y = y0 - 2.6;
      group.add(base);
    }
  } else if (theme === 'magnetic') {
    const gridTex = createBenchGridTexture(renderer, {
      bg0: '#131624', bg1: '#080a12',
      lineColor: 'rgba(230,201,140,0.13)', accentColor: 'rgba(127,224,255,0.28)'
    });
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.32, d),
      new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.38, metalness: 0.56 })
    );
    slab.position.set(0, y0 - 0.16, 0);
    slab.receiveShadow = true;
    group.add(slab);

    const brassTrim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.03, 0.33, d + 0.03)),
      new THREE.LineBasicMaterial({ color: 0xe6c98c, transparent: true, opacity: 0.52, blending: THREE.AdditiveBlending })
    );
    brassTrim.position.set(0, y0 - 0.16, 0);
    group.add(brassTrim);
  } else {
    // spectrum
    const gridTex = createBenchGridTexture(renderer, {
      bg0: '#10122c', bg1: '#050715',
      lineColor: 'rgba(255,181,107,0.13)', accentColor: 'rgba(127,224,255,0.30)'
    });
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.26, d),
      new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.42, metalness: 0.40 })
    );
    slab.position.set(0, y0 - 0.13, 0);
    slab.receiveShadow = true;
    group.add(slab);

    const specRim = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.02, 0.27, d + 0.02)),
      new THREE.LineBasicMaterial({ color: 0xffb56b, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending })
    );
    specRim.position.set(0, y0 - 0.13, 0);
    group.add(specRim);
  }

  scene.add(group);
  return group;
}

/**
 * 3D Vector Arrow (shaft + cone head) with zero-allocation setVector(origin, vec).
 */
export function createVectorArrow3D(colorOrOpts = 0x7fe0ff, shaftRadiusArg = 0.042) {
  const opts = typeof colorOrOpts === 'object' ? colorOrOpts : { color: colorOrOpts, shaftRadius: shaftRadiusArg };
  const color = opts.color ?? 0x7fe0ff;
  const shaftR = opts.shaftRadius ?? 0.042;
  const headR = opts.headRadius ?? shaftR * 2.55;
  const headLen = opts.headLength ?? shaftR * 6.8;

  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color, emissive: color, emissiveIntensity: opts.emissiveIntensity ?? 0.42,
    roughness: 0.28, metalness: 0.25
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(shaftR, shaftR, 1, 12), mat);
  shaft.position.y = 0.5;
  const head = new THREE.Mesh(new THREE.ConeGeometry(headR, headLen, 16), mat);
  group.add(shaft, head);

  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  function setVector(origin, vec) {
    const len = vec.length();
    if (len < 1e-4) {
      group.visible = false;
      return;
    }
    group.visible = true;
    group.position.copy(origin);
    dir.copy(vec).divideScalar(len);
    quat.setFromUnitVectors(up, dir);
    group.quaternion.copy(quat);
    const hl = Math.min(headLen, len * 0.45);
    const sl = Math.max(0.001, len - hl);
    shaft.scale.set(1, sl, 1);
    shaft.position.y = sl * 0.5;
    head.scale.set(1, hl / headLen, 1);
    head.position.y = sl + hl * 0.5;
  }

  function setColor(hex) {
    mat.color.set(hex);
    mat.emissive.set(hex);
  }

  return { group, setVector, setColor, material: mat };
}

/**
 * Quantum-native 3D Complex Wavefunction Ribbon & Probability Curtain.
 * Renders a 3D complex helix (x, Re ψ, Im ψ) plus a translucent |ψ|² curtain colored by phase arg(ψ).
 */
export function createWaveRibbon3D(nPts, opts = {}) {
  const group = new THREE.Group();
  const curvePos = new Float32Array(nPts * 3);
  const curveCol = new Float32Array(nPts * 3);
  const curveGeo = new THREE.BufferGeometry();
  curveGeo.setAttribute('position', new THREE.BufferAttribute(curvePos, 3));
  curveGeo.setAttribute('color', new THREE.BufferAttribute(curveCol, 3));
  const curveLine = new THREE.Line(
    curveGeo,
    new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: opts.lineOpacity ?? 0.96 })
  );
  group.add(curveLine);

  // Ribbon / density curtain (2 vertices per x sample -> triangle strip indexed)
  const ribPos = new Float32Array(nPts * 2 * 3);
  const ribCol = new Float32Array(nPts * 2 * 3);
  const indices = [];
  for (let i = 0; i < nPts - 1; i++) {
    const a = i * 2, b = i * 2 + 1, c = (i + 1) * 2, d = (i + 1) * 2 + 1;
    indices.push(a, b, c, b, d, c);
  }
  const ribGeo = new THREE.BufferGeometry();
  ribGeo.setAttribute('position', new THREE.BufferAttribute(ribPos, 3));
  ribGeo.setAttribute('color', new THREE.BufferAttribute(ribCol, 3));
  ribGeo.setIndex(indices);
  const ribMesh = new THREE.Mesh(
    ribGeo,
    new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, opacity: opts.curtainOpacity ?? 0.34,
      side: THREE.DoubleSide, depthWrite: false
    })
  );
  group.add(ribMesh);

  const tmpColor = new THREE.Color();

  /**
   * mode: 'helix' -> 3D (x, yBase + scale*Re, zBase + scale*Im)
   *       'prob'  -> 2D vertical curtain (x, yBase + scale*(Re^2+Im^2), zBase)
   *       'real'  -> 2D vertical curtain (x, yBase + scale*Re, zBase)
   */
  function update(xs, reArr, imArr, cfg = {}) {
    const mode = cfg.mode || 'helix';
    const yBase = cfg.yBase ?? 0;
    const zBase = cfg.zBase ?? 0;
    const ampScale = cfg.ampScale ?? 1.6;
    const fixedColor = cfg.color !== undefined ? new THREE.Color(cfg.color) : null;
    const count = Math.min(nPts, xs.length);

    for (let i = 0; i < count; i++) {
      const x = xs[i];
      const re = reArr[i] || 0;
      const im = imArr ? (imArr[i] || 0) : 0;
      const arg = Math.atan2(im, re);
      const col = fixedColor || phaseToColor(arg, tmpColor);

      let y = yBase, z = zBase;
      if (mode === 'helix') {
        y = yBase + re * ampScale;
        z = zBase + im * ampScale;
      } else if (mode === 'prob') {
        y = yBase + (re * re + im * im) * ampScale;
        z = zBase;
      } else {
        y = yBase + re * ampScale;
        z = zBase;
      }

      curvePos[i * 3] = x;
      curvePos[i * 3 + 1] = y;
      curvePos[i * 3 + 2] = z;
      curveCol[i * 3] = col.r;
      curveCol[i * 3 + 1] = col.g;
      curveCol[i * 3 + 2] = col.b;

      const bi = i * 6;
      ribPos[bi] = x; ribPos[bi + 1] = yBase; ribPos[bi + 2] = zBase;
      ribPos[bi + 3] = x; ribPos[bi + 4] = y; ribPos[bi + 5] = z;

      ribCol[bi] = col.r * 0.45; ribCol[bi + 1] = col.g * 0.45; ribCol[bi + 2] = col.b * 0.45;
      ribCol[bi + 3] = col.r; ribCol[bi + 4] = col.g; ribCol[bi + 5] = col.b;
    }
    curveGeo.setDrawRange(0, count);
    ribGeo.setDrawRange(0, Math.max(0, (count - 1) * 6));
    curveGeo.attributes.position.needsUpdate = true;
    curveGeo.attributes.color.needsUpdate = true;
    ribGeo.attributes.position.needsUpdate = true;
    ribGeo.attributes.color.needsUpdate = true;
  }

  return { group, curveLine, ribMesh, update };
}

/**
 * 3D Volumetric Orbital Point Cloud with soft glow sprite & live cross-section slicing.
 */
export function createOrbitalCloud3D(maxPoints = 6000, opts = {}) {
  const pos = new Float32Array(maxPoints * 3);
  const col = new Float32Array(maxPoints * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

  const sprite = createGlowSpriteTexture('#ffffff', 'rgba(255,255,255,0)');
  const mat = new THREE.PointsMaterial({
    size: opts.size ?? 0.13,
    map: sprite,
    vertexColors: true,
    transparent: true,
    opacity: opts.opacity ?? 0.54,
    blending: opts.blending ?? THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
  });
  const points = new THREE.Points(geo, mat);

  // Volumetric quantum probability mist layer (same geometry, wide low-alpha glow)
  const mistMat = new THREE.PointsMaterial({
    size: (opts.size ?? 0.13) * 3.8,
    map: sprite,
    vertexColors: true,
    transparent: true,
    opacity: opts.mistOpacity ?? 0.062,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
  });
  const mistPoints = new THREE.Points(geo, mistMat);
  points.add(mistPoints);

  const cPos = new THREE.Color(opts.posColor ?? 0x4fd8ff);
  const cNeg = new THREE.Color(opts.negColor ?? 0xffae5c);
  const cTmp = new THREE.Color();
  const colorGain = opts.colorGain ?? 0.62;

  function setSamples(samples, sliceMode = 'none') {
    let n = 0;
    for (let i = 0; i < samples.length && n < maxPoints; i++) {
      const s = samples[i];
      if (sliceMode === 'xoz' && s.z > 0.02) continue;
      if (sliceMode === 'octant' && s.x > 0 && s.y > 0 && s.z > 0) continue;
      pos[n * 3] = s.x;
      pos[n * 3 + 1] = s.y;
      pos[n * 3 + 2] = s.z;
      const bright = (s.bright !== undefined ? s.bright : 0.88) * colorGain;
      let base;
      if (s.color) base = cTmp.set(s.color);
      else if (typeof s.phase === 'number') base = phaseToColor(s.phase, cTmp);
      else base = s.sign >= 0 ? cPos : cNeg;
      col[n * 3] = base.r * bright;
      col[n * 3 + 1] = base.g * bright;
      col[n * 3 + 2] = base.b * bright;
      n++;
    }
    geo.setDrawRange(0, n);
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    return n;
  }

  return { points, geometry: geo, material: mat, setSamples };
}

/**
 * 3D-to-2D DOM projection label manager.
 */
export function createLabelManager(layerEl) {
  const entries = new Map();
  const _proj = new THREE.Vector3();
  let autoId = 0;

  function ensure(key, text, cls) {
    let el = entries.get(key);
    if (!el) {
      el = document.createElement('div');
      el.className = 'lbl3d' + (cls ? ' ' + cls : '');
      if (layerEl) layerEl.appendChild(el);
      entries.set(key, el);
    }
    if (text !== undefined && el.textContent !== text) el.textContent = text;
    if (cls !== undefined) {
      const targetClass = 'lbl3d' + (cls ? ' ' + cls : '');
      if (el.className !== targetClass) el.className = targetClass;
    }
    return el;
  }

  function add(text, opts = {}) {
    const key = `lbl_${++autoId}`;
    const el = ensure(key, text, opts.cls);
    if (opts.color) el.style.color = opts.color;
    return key;
  }

  function update(key, worldPos, camera, width, height, text, cls, visible = true) {
    const el = ensure(key, text, cls);
    if (!visible) { el.style.display = 'none'; return; }
    _proj.copy(worldPos).project(camera);
    if (_proj.z < -1 || _proj.z > 1) { el.style.display = 'none'; return; }
    const sx = (_proj.x * 0.5 + 0.5) * width;
    const sy = (-_proj.y * 0.5 + 0.5) * height;
    if (sx < -40 || sx > width + 40 || sy < -30 || sy > height + 30) {
      el.style.display = 'none';
      return;
    }
    const clampedX = Math.max(72, Math.min(Math.max(72, width - 72), sx));
    el.style.display = 'block';
    el.style.transform = `translate(${clampedX.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -108%)`;
  }

  function hide(key) {
    const el = entries.get(key);
    if (el) el.style.display = 'none';
  }

  return { add, ensure, update, hide };
}

/**
 * Collapsible 2D Mini Scope & Segmented Probability/Energy Conservation Bar HUD.
 */
export function createMiniScope(arg1 = {}, arg2 = null) {
  const opts = (arg2 && typeof arg2 === 'object')
    ? Object.assign({}, arg2, { stageEl: arg1 || arg2.stageEl })
    : (arg1 || {});
  const stageEl = opts.stageEl || document.querySelector('.stage');
  const toolsEl = opts.toolsEl || opts.toolsContainer || document.querySelector('.stage-tools');
  const isMobileInit = typeof window !== 'undefined' && window.innerWidth <= 960;
  const initialOpen = opts.defaultOpen !== undefined ? Boolean(opts.defaultOpen) : !isMobileInit;
  let userToggled = false;

  const root = document.createElement('aside');
  root.className = 'mini-scope';
  root.hidden = !initialOpen;

  const head = document.createElement('div');
  head.className = 'mini-scope-head';
  const titleEl = document.createElement('span');
  titleEl.className = 'mini-scope-title';
  titleEl.textContent = opts.title || '实时示波器';
  const metaEl = document.createElement('span');
  metaEl.className = 'mini-scope-meta';
  metaEl.textContent = opts.meta || '';
  head.append(titleEl, metaEl);

  const cv = document.createElement('canvas');
  const cssW = opts.width || 286;
  const cssH = opts.height || 136;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(cssW * dpr);
  cv.height = Math.round(cssH * dpr);
  cv.style.height = `${cssH}px`;
  const ctx = cv.getContext('2d');
  ctx.scale(dpr, dpr);

  const energyBox = document.createElement('div');
  energyBox.className = 'mini-energy';
  energyBox.hidden = true;
  const track = document.createElement('div');
  track.className = 'mini-energy-track';
  const legend = document.createElement('div');
  legend.className = 'mini-energy-legend';
  energyBox.append(track, legend);

  root.append(head, cv, energyBox);
  if (stageEl) stageEl.appendChild(root);

  let toggleBtn = null;
  if (toolsEl) {
    const seg = document.createElement('div');
    seg.className = 'seg seg-cyan';
    toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.textContent = opts.buttonLabel || '示波 (G)';
    toggleBtn.setAttribute('aria-pressed', String(initialOpen));
    seg.appendChild(toggleBtn);
    toolsEl.appendChild(seg);
  }

  function setOpen(open, fromUser = false) {
    if (fromUser) userToggled = true;
    root.hidden = !open;
    if (toggleBtn) toggleBtn.setAttribute('aria-pressed', String(open));
    if (open && typeof opts.onOpen === 'function') opts.onOpen();
  }

  if (toggleBtn) toggleBtn.addEventListener('click', () => setOpen(root.hidden, true));
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'g' || e.key === 'G') setOpen(root.hidden, true);
  });
  if (opts.defaultOpen === undefined) {
    window.addEventListener('resize', () => {
      if (!userToggled) setOpen(window.innerWidth > 960, false);
    });
  }

  const segEls = [];
  const itemTextEls = [];

  function setEnergyBars(items, totalOverride) {
    if (!items || !items.length) { energyBox.hidden = true; return; }
    energyBox.hidden = false;
    while (segEls.length < items.length) {
      const s = document.createElement('div');
      s.className = 'mini-energy-seg';
      track.appendChild(s);
      segEls.push(s);

      const it = document.createElement('span');
      it.className = 'mini-energy-item';
      const sw = document.createElement('span');
      sw.className = 'mini-energy-swatch';
      const tx = document.createElement('span');
      it.append(sw, tx);
      legend.appendChild(it);
      itemTextEls.push({ it, sw, tx });
    }
    let sum = 0;
    for (let i = 0; i < items.length; i++) sum += Math.max(0, items[i].value || 0);
    const denom = Math.max(1e-6, totalOverride !== undefined ? totalOverride : sum);
    for (let i = 0; i < segEls.length; i++) {
      if (i >= items.length) {
        segEls[i].style.width = '0%';
        itemTextEls[i].it.style.display = 'none';
        continue;
      }
      const item = items[i];
      const pct = Math.min(100, Math.max(0, (Math.max(0, item.value || 0) / denom) * 100));
      segEls[i].style.width = `${pct.toFixed(1)}%`;
      segEls[i].style.background = item.color;
      itemTextEls[i].it.style.display = 'inline-flex';
      itemTextEls[i].sw.style.background = item.color;
      itemTextEls[i].tx.textContent = item.text || `${item.label} ${pct.toFixed(0)}%`;
    }
  }

  return {
    root, canvas: cv, ctx, width: cssW, height: cssH,
    isOpen: () => !root.hidden,
    setOpen,
    setTitle: (t) => { if (titleEl.textContent !== t) titleEl.textContent = t; },
    setMeta: (m) => { if (metaEl.textContent !== m) metaEl.textContent = m; },
    setEnergyBars
  };
}

/**
 * Zero-allocation Raycaster 3D Direct Manipulator.
 */
export function createDirectManipulator(engine, opts = {}) {
  const { camera, controls, requestRender } = engine;
  const canvas = opts.canvas || engine.canvas || (engine.renderer && engine.renderer.domElement);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const dragPlane = new THREE.Plane();
  const hitPoint = new THREE.Vector3();
  const planeNormal = new THREE.Vector3();
  const camDir = new THREE.Vector3();

  let tipEl = null;
  if (opts.tipText && canvas) {
    const stageEl = canvas.parentElement;
    const hostEl = (stageEl && stageEl.querySelector('.brand')) || stageEl;
    if (hostEl) {
      tipEl = document.createElement('div');
      tipEl.className = 'drag-tip';
      tipEl.textContent = '✦ ' + opts.tipText;
      hostEl.appendChild(tipEl);
    }
  }

  let hovered = null, active = null, activeId = null, lastHoverCheck = 0;

  function updatePointer(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
  }

  function resolveTarget(hitObj, targets) {
    let cur = hitObj;
    while (cur) {
      for (let i = 0; i < targets.length; i++) {
        if (targets[i].mesh === cur) return targets[i];
      }
      cur = cur.parent;
    }
    return null;
  }

  function pickTarget(e) {
    const targets = typeof opts.getTargets === 'function' ? opts.getTargets() : (opts.targets || []);
    if (!targets.length) return null;
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const meshes = [];
    for (let i = 0; i < targets.length; i++) {
      if (targets[i].mesh && targets[i].mesh.visible !== false) meshes.push(targets[i].mesh);
    }
    const hits = raycaster.intersectObjects(meshes, true);
    if (!hits.length) return null;
    const t = resolveTarget(hits[0].object, targets);
    return t ? { target: t, point: hits[0].point } : null;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const picked = pickTarget(e);
    if (!picked) return;
    e.stopImmediatePropagation();
    active = picked.target;
    activeId = e.pointerId;
    controls.enabled = false;
    canvas.classList.add('is-dragging');
    if (tipEl) tipEl.classList.add('is-active');
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    if (typeof active.getPlane === 'function') {
      active.getPlane(dragPlane, picked.point, camera);
    } else if (active.planeNormal) {
      planeNormal.copy(active.planeNormal).normalize();
      dragPlane.setFromNormalAndCoplanarPoint(planeNormal, active.planeOrigin || picked.point);
    } else {
      camera.getWorldDirection(camDir);
      dragPlane.setFromNormalAndCoplanarPoint(camDir.negate(), picked.point);
    }
    if (typeof active.onDragStart === 'function') active.onDragStart(picked.point, active, e);
    if (typeof opts.onDragStart === 'function') opts.onDragStart(picked.point, active, e);
    requestRender();
  }, { capture: true });

  canvas.addEventListener('pointermove', (e) => {
    if (active) {
      if (activeId !== null && e.pointerId !== activeId) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.ray.intersectPlane(dragPlane, hitPoint)) {
        if (typeof active.onDrag === 'function') active.onDrag(hitPoint, active, e);
        if (typeof opts.onDrag === 'function') opts.onDrag(hitPoint, active, e);
        requestRender();
      }
      return;
    }
    const now = performance.now();
    if (now - lastHoverCheck < 36) return;
    lastHoverCheck = now;
    const picked = pickTarget(e);
    const nextHover = picked ? picked.target : null;
    if (nextHover !== hovered) {
      hovered = nextHover;
      canvas.classList.toggle('is-drag-hover', Boolean(hovered));
      if (tipEl) {
        tipEl.classList.toggle('is-active', Boolean(hovered));
        if (hovered && hovered.hint) tipEl.textContent = '✦ ' + hovered.hint;
        else if (opts.tipText) tipEl.textContent = '✦ ' + opts.tipText;
      }
      if (typeof opts.onHover === 'function') opts.onHover(hovered);
    }
  });

  function finishDrag(e) {
    if (!active) return;
    if (activeId !== null && e && e.pointerId !== undefined && e.pointerId !== activeId) return;
    const ended = active;
    active = null;
    controls.enabled = true;
    canvas.classList.remove('is-dragging');
    if (tipEl && !hovered) tipEl.classList.remove('is-active');
    if (activeId !== null) {
      try { canvas.releasePointerCapture(activeId); } catch {}
      activeId = null;
    }
    if (typeof ended.onDragEnd === 'function') ended.onDragEnd(ended, e);
    if (typeof opts.onDragEnd === 'function') opts.onDragEnd(ended, e);
    requestRender();
  }

  canvas.addEventListener('pointerup', finishDrag);
  canvas.addEventListener('pointercancel', finishDrag);

  return {
    isDragging: () => Boolean(active),
    setTip: (txt) => { if (tipEl) tipEl.textContent = txt; }
  };
}

const THEME_LIGHTING = {
  optics: {
    bg: 0x050914, skyTop: '#02040a', skyHorizon: '#0b1632', skyBottom: '#03050c',
    fogCol: 0x09132b, fog: 0.017, exposure: 1.08, stars: true,
    hemiSky: 0x8cc2ff, hemiGround: 0x070a14, hemiInt: 0.36,
    keyCol: 0xfff0d4, keyInt: 2.85, keyPos: [8, 14, 9],
    rimCol: 0x5ce1ff, rimInt: 2.15, rimPos: [-10, 8, -10]
  },
  well: {
    bg: 0x06081a, skyTop: '#030510', skyHorizon: '#101438', skyBottom: '#03040d',
    fogCol: 0x0d1230, fog: 0.017, exposure: 1.08, stars: true,
    hemiSky: 0xb9a7ff, hemiGround: 0x0a0d22, hemiInt: 0.38,
    keyCol: 0xf4f0ff, keyInt: 2.75, keyPos: [8, 14, 10],
    rimCol: 0x4fd8ff, rimInt: 2.10, rimPos: [-11, 8, -10]
  },
  hilbert: {
    bg: 0x070418, skyTop: '#040210', skyHorizon: '#1a0e38', skyBottom: '#04020c',
    fogCol: 0x150b2e, fog: 0.016, exposure: 1.08, stars: true,
    hemiSky: 0xf0b8d8, hemiGround: 0x0c071c, hemiInt: 0.38,
    keyCol: 0xfff0fa, keyInt: 2.75, keyPos: [9, 14, 11],
    rimCol: 0x6fe3ff, rimInt: 2.10, rimPos: [-11, 8, -10]
  },
  atomic: {
    bg: 0x030a14, skyTop: '#02060e', skyHorizon: '#081d32', skyBottom: '#02050c',
    fogCol: 0x07182a, fog: 0.014, exposure: 1.08, stars: true,
    hemiSky: 0x99f6e4, hemiGround: 0x06101c, hemiInt: 0.38,
    keyCol: 0xecfeff, keyInt: 2.75, keyPos: [9, 13, 11],
    rimCol: 0x4fd8ff, rimInt: 2.05, rimPos: [-11, 8, -10]
  },
  magnetic: {
    bg: 0x080a12, skyTop: '#04060c', skyHorizon: '#141826', skyBottom: '#05060b',
    fogCol: 0x101422, fog: 0.017, exposure: 1.08, stars: true,
    hemiSky: 0xdccbb5, hemiGround: 0x10121a, hemiInt: 0.36,
    keyCol: 0xffe4bc, keyInt: 2.95, keyPos: [9, 15, 9],
    rimCol: 0x6fd4ff, rimInt: 2.05, rimPos: [-10, 8, -10]
  },
  spectrum: {
    bg: 0x050818, skyTop: '#030510', skyHorizon: '#141336', skyBottom: '#03050e',
    fogCol: 0x10102d, fog: 0.017, exposure: 1.08, stars: true,
    hemiSky: 0xffd7a8, hemiGround: 0x0c0e22, hemiInt: 0.38,
    keyCol: 0xfff2dc, keyInt: 2.85, keyPos: [9, 14, 10],
    rimCol: 0x818cf8, rimInt: 2.10, rimPos: [-11, 8, -10]
  }
};

/**
 * Core 3D Quantum Laboratory Engine.
 */
export function createLabEngine(canvas, opts = {}) {
  const isSoftwareGl = detectSoftwareGl();
  const isMobileViewport = typeof window !== 'undefined' && window.innerWidth <= 768;
  const lowPower = isSoftwareGl || isMobileViewport;
  const themeKey = opts.theme && THEME_LIGHTING[opts.theme] ? opts.theme : 'well';
  const preset = THEME_LIGHTING[themeKey];
  if (typeof document !== 'undefined' && document.body) {
    document.body.dataset.labTheme = themeKey;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !lowPower,
      powerPreference: isMobileViewport ? 'default' : 'high-performance'
    });
  } catch (err) {
    const fb = document.getElementById('webglFallback');
    if (fb) fb.hidden = false;
    throw err;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping ?? THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = opts.exposure ?? preset.exposure;
  const dprCap = isSoftwareGl ? 1 : (isMobileViewport ? 1.5 : 2);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
  renderer.shadowMap.enabled = !lowPower;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  if (opts.bgColor !== undefined) {
    scene.background = new THREE.Color(opts.bgColor);
  } else {
    scene.background = createQuantumSkyTexture(preset.skyTop, preset.skyHorizon, preset.skyBottom);
  }
  scene.fog = new THREE.FogExp2(opts.bgColor ?? preset.fogCol ?? preset.bg, opts.fogDensity ?? preset.fog);

  if (!isSoftwareGl) {
    scene.environment = createQuantumDarkroomEnv(renderer);
    scene.environmentIntensity = 0.92;
  }

  const camera = new THREE.PerspectiveCamera(
    opts.fov ?? 42,
    Math.max(1, canvas.clientWidth) / Math.max(1, canvas.clientHeight),
    0.1,
    180
  );
  const initPos = opts.cameraPos ?? [0, 5.8, 13.0];
  const initTarget = opts.cameraTarget ?? [0, 0.8, 0];
  camera.position.set(initPos[0], initPos[1], initPos[2]);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(initTarget[0], initTarget[1], initTarget[2]);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.075;
  const isFreeSpace = themeKey === 'atomic' || themeKey === 'hilbert' || themeKey === 'spectrum';
  controls.minDistance = opts.minDistance ?? 2.8;
  controls.maxDistance = opts.maxDistance ?? 36;
  controls.maxPolarAngle = opts.maxPolarAngle ?? (isFreeSpace ? Math.PI * 0.94 : Math.PI * 0.58);
  controls.update();

  scene.add(new THREE.HemisphereLight(preset.hemiSky, preset.hemiGround, preset.hemiInt));

  const key = new THREE.DirectionalLight(preset.keyCol, preset.keyInt);
  key.position.set(preset.keyPos[0], preset.keyPos[1], preset.keyPos[2]);
  if (!isSoftwareGl) {
    key.castShadow = true;
    const d = opts.shadowExtent ?? 10;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 38;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
  }
  scene.add(key);

  const rim = new THREE.DirectionalLight(preset.rimCol, preset.rimInt);
  rim.position.set(preset.rimPos[0], preset.rimPos[1], preset.rimPos[2]);
  scene.add(rim);

  if (opts.showStars ?? preset.stars) {
    scene.add(createStarfield(320, 32, 72));
  }

  const materials = createLabMaterials(renderer, lowPower);

  let camGoalPos = null, camGoalTarget = null;
  controls.addEventListener('start', () => { camGoalPos = null; camGoalTarget = null; });

  function setCameraPreset(posArr, targetArr, instant = false) {
    if (instant || isSoftwareGl) {
      camera.position.set(posArr[0], posArr[1], posArr[2]);
      controls.target.set(targetArr[0], targetArr[1], targetArr[2]);
      camGoalPos = null; camGoalTarget = null;
      controls.update();
      requestRender();
      return;
    }
    camGoalPos = new THREE.Vector3(posArr[0], posArr[1], posArr[2]);
    camGoalTarget = new THREE.Vector3(targetArr[0], targetArr[1], targetArr[2]);
    requestRender();
  }

  function stepCameraTransition(dt) {
    if (!camGoalPos || !camGoalTarget) return false;
    const k = 1 - Math.exp(-6.5 * dt);
    camera.position.lerp(camGoalPos, k);
    controls.target.lerp(camGoalTarget, k);
    if (camera.position.distanceToSquared(camGoalPos) < 0.0004 &&
        controls.target.distanceToSquared(camGoalTarget) < 0.0004) {
      camera.position.copy(camGoalPos);
      controls.target.copy(camGoalTarget);
      camGoalPos = null; camGoalTarget = null;
    }
    return Boolean(camGoalPos);
  }

  let viewW = 1, viewH = 1;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    viewW = Math.max(120, Math.floor(rect.width));
    viewH = Math.max(120, Math.floor(rect.height));
    camera.aspect = viewW / viewH;
    camera.updateProjectionMatrix();
    renderer.setSize(viewW, viewH, false);
    requestRender();
  }
  window.addEventListener('resize', resize);
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { resize(); requestRender(); });

  let renderBusy = false, renderDirty = false, onDemandHook = null;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) window.setTimeout(poll, 5);
        else {
          if (sync) gl.deleteSync(sync);
          window.setTimeout(cb, 70);
        }
      };
      window.setTimeout(poll, 5);
    } else {
      window.setTimeout(cb, 80);
    }
  }

  function requestRender() {
    if (!onDemandHook) return;
    if (renderBusy) { renderDirty = true; return; }
    renderBusy = true;
    requestAnimationFrame(() => {
      renderDirty = false;
      const transitioning = stepCameraTransition(0.032);
      controls.update();
      onDemandHook(0, viewW, viewH);
      renderer.render(scene, camera);
      const done = () => {
        renderBusy = false;
        if (renderDirty || transitioning) requestRender();
      };
      if (isSoftwareGl) afterDraw(done); else done();
    });
  }

  function startOnDemand(onRender) {
    onDemandHook = onRender;
    controls.addEventListener('change', requestRender);
    resize();
    requestRender();
  }

  function startLoop(onTick) {
    let last = performance.now();
    resize();
    const tick = () => {
      if (document.hidden) {
        last = performance.now();
        requestAnimationFrame(tick);
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      stepCameraTransition(dt);
      controls.update();
      onTick(dt, viewW, viewH);
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else requestAnimationFrame(tick);
    };
    tick();
  }

  return {
    THREE, canvas, theme: themeKey, isSoftwareGl,
    renderer, scene, camera, controls, materials,
    setCameraPreset, requestRender, startOnDemand, startLoop, resize,
    getSize: () => ({ width: viewW, height: viewH })
  };
}

export function wireDockCollapse(dockEl, toggleBtn, eqBtn, eqPop) {
  if (dockEl && toggleBtn) {
    const sync = () => {
      const collapsed = dockEl.classList.contains('is-collapsed');
      toggleBtn.textContent = collapsed ? '▴ 展开控制台 (H)' : '▾ 收起控制台 (H)';
      toggleBtn.setAttribute('aria-expanded', String(!collapsed));
    };
    toggleBtn.addEventListener('click', () => { dockEl.classList.toggle('is-collapsed'); sync(); });
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === 'h' || e.key === 'H') { dockEl.classList.toggle('is-collapsed'); sync(); }
    });
    sync();
  }
  if (eqBtn && eqPop) {
    eqBtn.addEventListener('click', () => {
      const nextHidden = !eqPop.hidden;
      eqPop.hidden = nextHidden;
      eqBtn.setAttribute('aria-pressed', String(!nextHidden));
    });
  }
}

export function wireCameraButtons(buttons, presets, engine) {
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.cam;
      const p = presets[key];
      if (!p) return;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      engine.setCameraPreset(p.pos, p.target);
    });
  });
}

/**
 * Standardized ?selftest=1 runner and DOM renderer.
 * checks: Array<{ name: string, ok: boolean, detail?: string }>
 */
export function renderSelfTestPanel(panelEl, checks) {
  const lines = [];
  let passN = 0, failN = 0;
  for (const c of checks) {
    lines.push((c.ok ? '[PASS] ' : '[FAIL] ') + c.name + (c.detail ? ' : ' + c.detail : ''));
    if (c.ok) passN++; else failN++;
  }
  const summary = `SELFTEST ${passN}/${passN + failN}` + (failN ? ' ✗' : ' ✓');
  const fullText = lines.join('\n') + '\n' + summary;
  if (panelEl) {
    panelEl.hidden = false;
    panelEl.className = failN ? 'selftest fail' : 'selftest';
    panelEl.textContent = fullText;
  }
  window.__selftest = { passed: passN, failed: failN, details: fullText };
  return window.__selftest;
}
