/* neural/graph.js — 量子力学跨章知识星云网络图（星轨拓扑 + 力导向星云双布局） */
(function () {
  'use strict';

  var DATA = window.QM_NEURAL_DATA;
  var CHUNK = window.QMChunk;
  if (!DATA || !Array.isArray(DATA.chapters)) return;

  var canvas = document.getElementById('net');
  var ctx = canvas.getContext('2d');
  var statsEl = document.getElementById('stats');
  var chipsEl = document.getElementById('chips');
  var legendItemsEl = document.getElementById('legendItems');
  var qInput = document.getElementById('q');
  var qClear = document.getElementById('qClear');
  var qRes = document.getElementById('qres');
  var tipEl = document.getElementById('tip');
  var panelEl = document.getElementById('panel');
  var pClose = document.getElementById('pClose');
  var pScroll = document.getElementById('pScroll');
  var pKicker = document.getElementById('pKicker');
  var pTitle = document.getElementById('pTitle');
  var pBody = document.getElementById('pBody');
  var listViewEl = document.getElementById('listView');
  var lvInner = document.getElementById('lvInner');
  var noticeEl = document.getElementById('notice');

  var btnLayoutOrbit = document.getElementById('btnLayoutOrbit');
  var btnLayoutForce = document.getElementById('btnLayoutForce');
  var btnConcepts = document.getElementById('btnConcepts');
  var btnFit = document.getElementById('btnFit');
  var btnList = document.getElementById('btnList');
  var btnResetView = document.getElementById('btnResetView');
  var btnZoomIn = document.getElementById('btnZoomIn');
  var btnZoomOut = document.getElementById('btnZoomOut');
  var btnZoomFit = document.getElementById('btnZoomFit');

  /* ==================== 1. Graph Indexing ==================== */
  var nodes = [];
  var nodeById = Object.create(null);
  var chaptersById = Object.create(null);
  var chaptersBySlug = Object.create(null);
  var modulesById = Object.create(null);
  var conceptsById = Object.create(null);

  DATA.chapters.forEach(function (c) {
    var node = {
      id: c.id,
      kind: 'chapter',
      data: c,
      color: c.color || '#ffd27a',
      label: c.id + ' ' + c.short,
      title: c.title,
      chapterId: c.id,
      r: 30,
      x: 0, y: 0, vx: 0, vy: 0,
      ox: 0, oy: 0,
      fx: null, fy: null
    };
    nodes.push(node);
    nodeById[node.id] = node;
    chaptersById[c.id] = c;
    chaptersBySlug[c.slug] = c;
  });

  DATA.modules.forEach(function (m) {
    var node = {
      id: m.id,
      kind: 'module',
      data: m,
      color: m.color || '#6fe3ff',
      label: m.id,
      title: m.title,
      chapterId: m.chapter_id,
      r: 14,
      x: 0, y: 0, vx: 0, vy: 0,
      ox: 0, oy: 0,
      fx: null, fy: null
    };
    nodes.push(node);
    nodeById[node.id] = node;
    modulesById[m.id] = m;
  });

  (DATA.concepts || []).forEach(function (k) {
    var node = {
      id: k.id,
      kind: 'concept',
      data: k,
      color: k.color || '#b79bff',
      label: '§' + k.secno,
      title: k.title,
      chapterId: k.chapter_id,
      moduleId: k.module,
      r: 7.5,
      x: 0, y: 0, vx: 0, vy: 0,
      ox: 0, oy: 0,
      fx: null, fy: null
    };
    nodes.push(node);
    nodeById[node.id] = node;
    conceptsById[k.id] = k;
  });

  var edges = (DATA.edges || []).filter(function (e) {
    return nodeById[e.source || e.from] && nodeById[e.target || e.to];
  }).map(function (e) {
    var sId = e.source || e.from;
    var tId = e.target || e.to;
    return {
      id: e.id,
      s: nodeById[sId],
      t: nodeById[tId],
      kind: e.kind,
      cross: !!e.cross,
      label: e.label || ''
    };
  });

  // Adjacency maps
  var neighborsOf = Object.create(null);
  var linksOf = Object.create(null);
  nodes.forEach(function (n) {
    neighborsOf[n.id] = new Set([n.id]);
    linksOf[n.id] = [];
  });
  edges.forEach(function (e) {
    neighborsOf[e.s.id].add(e.t.id);
    neighborsOf[e.t.id].add(e.s.id);
    if (e.kind === 'link') {
      linksOf[e.s.id].push({ edge: e, dir: 'out', other: e.t });
      linksOf[e.t.id].push({ edge: e, dir: 'in', other: e.s });
    }
  });

  var linkCount = edges.filter(function (e) { return e.kind === 'link'; }).length;
  var crossCount = edges.filter(function (e) { return e.kind === 'link' && e.cross; }).length;
  var intraCount = linkCount - crossCount;
  var belongsCount = edges.filter(function (e) { return e.kind === 'belongs'; }).length;
  var conceptEdgeCount = edges.filter(function (e) { return e.kind === 'concept'; }).length;

  if (statsEl) {
    statsEl.textContent = DATA.chapters.length + ' 章 · ' + DATA.modules.length + ' 实验 · ' +
      (DATA.concepts ? DATA.concepts.length : 0) + ' 概念 · ' + linkCount + ' 脉络';
  }

  /* ==================== 2. Orbital Layout Coordinates ==================== */
  var RING_RX = 415;
  var RING_RY = 315;

  function computeOrbitalPositions() {
    var chCount = DATA.chapters.length;
    DATA.chapters.forEach(function (c, idx) {
      var angle = -Math.PI * 0.78 + (idx / chCount) * Math.PI * 2;
      var chNode = nodeById[c.id];
      chNode.ox = Math.cos(angle) * RING_RX;
      chNode.oy = Math.sin(angle) * RING_RY;
      chNode.angle = angle;

      var mods = c.modules || [];
      var mCount = mods.length;
      var span = mCount >= 4 ? 1.48 : 1.12;
      var modRadius = mCount >= 4 ? 136 : 122;

      mods.forEach(function (mid, j) {
        var mNode = nodeById[mid];
        if (!mNode) return;
        var frac = mCount > 1 ? (j / (mCount - 1) - 0.5) : 0;
        var mAng = angle + frac * span;
        mNode.ox = chNode.ox + Math.cos(mAng) * modRadius;
        mNode.oy = chNode.oy + Math.sin(mAng) * modRadius;
        mNode.angle = mAng;

        // Place module's curated concepts on outer halo arc
        var cps = (DATA.concepts || []).filter(function (k) { return k.module === mid; });
        cps.forEach(function (cp, ci) {
          var kNode = nodeById[cp.id];
          if (!kNode) return;
          var kFrac = cps.length > 1 ? (ci / (cps.length - 1) - 0.5) : 0;
          var kAng = mAng + kFrac * 0.56;
          kNode.ox = mNode.ox + Math.cos(kAng) * 66;
          kNode.oy = mNode.oy + Math.sin(kAng) * 66;
        });
      });
    });
  }

  computeOrbitalPositions();
  nodes.forEach(function (n) {
    n.x = n.ox;
    n.y = n.oy;
  });

  /* ==================== 3. State & Camera ==================== */
  var state = {
    layout: 'orbit',          // 'orbit' | 'force'
    showConcepts: true,
    layers: {
      cross: true,
      intra: true,
      belongs: true,
      concept: true
    },
    chapterFilter: null,      // null or 'C1'..'C8'
    selectedId: null,
    hoveredId: null,
    searchQuery: '',
    searchHits: null,         // null or Set of node ids
    searchIdx: -1,
    alpha: 0,
    time: 0,
    reducedMotion: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  };

  var cam = { x: 0, y: 0, k: 0.72, tx: 0, ty: 0, tk: 0.72 };
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var vw = window.innerWidth;
  var vh = window.innerHeight;

  // Procedural deep-space starfield (100% offline)
  var stars = [];
  (function initStars() {
    var seed = 4219;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    var palettes = ['#dbe8ff', '#ffd899', '#9beeff', '#d8c4ff', '#ffffff'];
    for (var i = 0; i < 210; i++) {
      stars.push({
        x: rand(),
        y: rand(),
        r: 0.55 + rand() * 1.45,
        a: 0.18 + rand() * 0.58,
        tw: 0.6 + rand() * 2.2,
        ph: rand() * Math.PI * 2,
        depth: 0.04 + rand() * 0.14,
        color: palettes[Math.floor(rand() * palettes.length)]
      });
    }
  })();

  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';
  }
  resize();
  window.addEventListener('resize', resize);

  function worldToScreen(wx, wy) {
    return {
      x: (wx - cam.x) * cam.k + vw * 0.5,
      y: (wy - cam.y) * cam.k + vh * 0.5
    };
  }

  function screenToWorld(sx, sy) {
    return {
      x: (sx - vw * 0.5) / cam.k + cam.x,
      y: (sy - vh * 0.5) / cam.k + cam.y
    };
  }

  function isNodeVisible(n) {
    if (n.kind === 'concept' && (!state.showConcepts || !state.layers.concept)) return false;
    return true;
  }

  function fitView(targetNodes, instant) {
    var list = (targetNodes && targetNodes.length) ? targetNodes : nodes.filter(isNodeVisible);
    if (!list.length) return;
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    list.forEach(function (n) {
      if (n.x - n.r < minX) minX = n.x - n.r;
      if (n.x + n.r > maxX) maxX = n.x + n.r;
      if (n.y - n.r < minY) minY = n.y - n.r;
      if (n.y + n.r > maxY) maxY = n.y + n.r;
    });
    var padX = vw > 960 ? 290 : 80;
    var padY = 170;
    var w = Math.max(180, maxX - minX);
    var h = Math.max(180, maxY - minY);
    var k = Math.min((vw - padX) / w, (vh - padY) / h);
    k = Math.max(0.38, Math.min(1.55, k));
    var cx = (minX + maxX) * 0.5;
    var cy = (minY + maxY) * 0.5;
    // Offset slightly if desktop drawer is open
    if (panelEl.classList.contains('open') && vw > 960) {
      cx += 130 / k;
    }
    cam.tx = cx;
    cam.ty = cy;
    cam.tk = k;
    if (instant) {
      cam.x = cam.tx;
      cam.y = cam.ty;
      cam.k = cam.tk;
    }
  }

  function flyToNode(node, zoom) {
    if (!node) return;
    var k = zoom || (node.kind === 'chapter' ? 1.02 : node.kind === 'module' ? 1.24 : 1.42);
    cam.tk = Math.max(0.45, Math.min(2.2, k));
    var offsetX = (vw > 960) ? 165 / cam.tk : 0;
    cam.tx = node.x + offsetX;
    cam.ty = node.y;
  }

  var noticeTimer = null;
  function showNotice(msg) {
    if (!noticeEl) return;
    noticeEl.textContent = msg;
    noticeEl.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(function () { noticeEl.hidden = true; }, 2200);
  }

  /* ==================== 4. Force Simulation ==================== */
  function stepSimulation() {
    if (state.layout === 'orbit') {
      // Gently morph unpinned nodes toward their orbital positions
      nodes.forEach(function (n) {
        if (n.fx != null && n.fy != null) {
          n.x = n.fx;
          n.y = n.fy;
          return;
        }
        var dx = n.ox - n.x;
        var dy = n.oy - n.y;
        if (Math.abs(dx) > 0.08 || Math.abs(dy) > 0.08) {
          n.x += dx * 0.14;
          n.y += dy * 0.14;
        } else {
          n.x = n.ox;
          n.y = n.oy;
        }
      });
      return;
    }

    if (state.alpha < 0.004) return;
    var a = state.alpha;
    var active = nodes.filter(isNodeVisible);
    var len = active.length;

    // 1. Repulsion between all active nodes
    for (var i = 0; i < len; i++) {
      var u = active[i];
      for (var j = i + 1; j < len; j++) {
        var v = active[j];
        var dx = v.x - u.x;
        var dy = v.y - u.y;
        var d2 = dx * dx + dy * dy + 120;
        var minD = (u.r + v.r) * 2.5 + 34;
        var rep = (u.kind === 'chapter' && v.kind === 'chapter') ? 26000 :
                  (u.kind === 'concept' || v.kind === 'concept') ? 2800 : 8800;
        var f = rep / d2;
        if (d2 < minD * minD) f *= 2.1;
        var dist = Math.sqrt(d2);
        var fx = (dx / dist) * f * a;
        var fy = (dy / dist) * f * a;
        u.vx -= fx; u.vy -= fy;
        v.vx += fx; v.vy += fy;
      }
    }

    // 2. Spring attraction along edges
    edges.forEach(function (e) {
      if (!isNodeVisible(e.s) || !isNodeVisible(e.t)) return;
      var targetLen = e.kind === 'belongs' ? 112 : e.kind === 'concept' ? 62 : (e.cross ? 255 : 138);
      var k = e.kind === 'belongs' ? 0.065 : e.kind === 'concept' ? 0.08 : (e.cross ? 0.012 : 0.022);
      var dx = e.t.x - e.s.x;
      var dy = e.t.y - e.s.y;
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var diff = (dist - targetLen) * k * a;
      var fx = (dx / dist) * diff;
      var fy = (dy / dist) * diff;
      e.s.vx += fx; e.s.vy += fy;
      e.t.vx -= fx; e.t.vy -= fy;
    });

    // 3. Soft radial sector pull toward orbital anchors to keep 8 chapters legible
    active.forEach(function (n) {
      var pull = n.kind === 'chapter' ? 0.022 : n.kind === 'module' ? 0.008 : 0.005;
      n.vx += (n.ox - n.x) * pull * a;
      n.vy += (n.oy - n.y) * pull * a;
    });

    // 4. Integrate with damping
    active.forEach(function (n) {
      if (n.fx != null && n.fy != null) {
        n.x = n.fx;
        n.y = n.fy;
        n.vx = 0;
        n.vy = 0;
        return;
      }
      n.vx *= 0.84;
      n.vy *= 0.84;
      var vmax = 18;
      var spd = Math.hypot(n.vx, n.vy);
      if (spd > vmax) {
        n.vx = (n.vx / spd) * vmax;
        n.vy = (n.vy / spd) * vmax;
      }
      n.x += n.vx;
      n.y += n.vy;
    });

    state.alpha *= 0.986;
  }

  /* ==================== 5. Visibility & Highlight Rules ==================== */
  function nodeEmphasis(n) {
    var focusId = state.hoveredId || state.selectedId;
    var ch = state.chapterFilter;
    var hits = state.searchHits;

    if (hits && hits.size > 0) {
      if (hits.has(n.id)) return 1.0;
      if (focusId && neighborsOf[focusId] && neighborsOf[focusId].has(n.id)) return 0.72;
      return 0.14;
    }
    if (focusId) {
      if (n.id === focusId) return 1.0;
      if (neighborsOf[focusId] && neighborsOf[focusId].has(n.id)) return 0.92;
      if (ch && n.chapterId === ch) return 0.45;
      return 0.16;
    }
    if (ch) {
      if (n.chapterId === ch) return 1.0;
      // Show cross-chapter bridge endpoints softly
      var bridged = false;
      var list = linksOf[n.id] || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].other.chapterId === ch) { bridged = true; break; }
      }
      return bridged ? 0.58 : 0.15;
    }
    return 1.0;
  }

  function isEdgeVisible(e) {
    if (!isNodeVisible(e.s) || !isNodeVisible(e.t)) return false;
    if (e.kind === 'belongs') return state.layers.belongs;
    if (e.kind === 'concept') return state.layers.concept && state.showConcepts;
    if (e.kind === 'link') return e.cross ? state.layers.cross : state.layers.intra;
    return true;
  }

  /* ==================== 6. Canvas Renderer ==================== */
  function drawBackground() {
    ctx.clearRect(0, 0, vw, vh);

    // Subtle parallax twinkling starfield
    var px = -cam.x * cam.k;
    var py = -cam.y * cam.k;
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i];
      var sx = ((st.x * vw + px * st.depth) % vw + vw) % vw;
      var sy = ((st.y * vh + py * st.depth) % vh + vh) % vh;
      var tw = state.reducedMotion ? 1 : (0.72 + 0.28 * Math.sin(state.time * st.tw + st.ph));
      ctx.globalAlpha = st.a * tw;
      ctx.fillStyle = st.color;
      ctx.beginPath();
      ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawNebulaClouds() {
    // Soft luminous nebula glow around each chapter cluster
    DATA.chapters.forEach(function (c) {
      var n = nodeById[c.id];
      var emp = nodeEmphasis(n);
      var rad = 210;
      var g = ctx.createRadialGradient(n.x, n.y, 10, n.x, n.y, rad);
      g.addColorStop(0, hexAlpha(c.color, 0.13 * emp));
      g.addColorStop(0.55, hexAlpha(c.color, 0.04 * emp));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(n.x, n.y, rad, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle quantum orbit guide ellipse in orbital layout
    if (state.layout === 'orbit') {
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 184, 248, 0.09)';
      ctx.lineWidth = 1.2 / cam.k;
      ctx.setLineDash([7 / cam.k, 9 / cam.k]);
      ctx.beginPath();
      ctx.ellipse(0, 0, RING_RX, RING_RY, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 210, 122, 0.06)';
      ctx.beginPath();
      ctx.ellipse(0, 0, RING_RX + 128, RING_RY + 128, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function edgeControlPoint(e) {
    var mx = (e.s.x + e.t.x) * 0.5;
    var my = (e.s.y + e.t.y) * 0.5;
    if (e.kind !== 'link') return { x: mx, y: my };
    var dx = e.t.x - e.s.x;
    var dy = e.t.y - e.s.y;
    var dist = Math.hypot(dx, dy) || 1;
    // Curve gently inward toward center for cross-chapter links so arcs look cosmic & harmonious
    var bend = e.cross ? Math.min(95, dist * 0.22) : Math.min(44, dist * 0.18);
    var nx = -dy / dist;
    var ny = dx / dist;
    // Pick inward normal (closer to origin)
    var p1x = mx + nx * bend, p1y = my + ny * bend;
    var p2x = mx - nx * bend, p2y = my - ny * bend;
    return (p1x * p1x + p1y * p1y < p2x * p2x + p2y * p2y)
      ? { x: p1x, y: p1y }
      : { x: p2x, y: p2y };
  }

  function drawEdges() {
    var focusId = state.hoveredId || state.selectedId;
    var ch = state.chapterFilter;

    edges.forEach(function (e, idx) {
      if (!isEdgeVisible(e)) return;
      var s = e.s;
      var t = e.t;
      var isIncident = focusId && (s.id === focusId || t.id === focusId);
      var inChap = ch && (s.chapterId === ch || t.chapterId === ch);

      var alpha;
      var width;
      if (e.kind === 'belongs') {
        alpha = focusId ? (isIncident ? 0.72 : 0.09) : (ch ? (inChap ? 0.52 : 0.07) : 0.34);
        width = isIncident ? 2.1 : 1.3;
      } else if (e.kind === 'concept') {
        alpha = focusId ? (isIncident ? 0.68 : 0.07) : (ch ? (inChap ? 0.40 : 0.05) : 0.22);
        width = isIncident ? 1.5 : 0.9;
      } else {
        // Conceptual links from data/links.json
        if (focusId) {
          alpha = isIncident ? 0.88 : 0.05;
          width = isIncident ? 2.2 : 0.8;
        } else if (ch) {
          alpha = inChap ? (e.cross ? 0.68 : 0.52) : 0.05;
          width = inChap ? (e.cross ? 2.0 : 1.35) : 0.65;
        } else {
          alpha = e.cross ? 0.24 : 0.28;
          width = e.cross ? 1.55 : (e.kind === 'concept' ? 0.72 : 1.05);
        }
      }

      if (state.searchHits && state.searchHits.size > 0 && !isIncident) {
        var hitBoth = state.searchHits.has(s.id) || state.searchHits.has(t.id);
        alpha = hitBoth ? Math.max(alpha, 0.45) : 0.05;
      }

      ctx.save();
      ctx.beginPath();
      var cp = edgeControlPoint(e);
      if (e.kind === 'link') {
        ctx.moveTo(s.x, s.y);
        ctx.quadraticCurveTo(cp.x, cp.y, t.x, t.y);
        if (e.cross) {
          var grad = ctx.createLinearGradient(s.x, s.y, t.x, t.y);
          grad.addColorStop(0, hexAlpha(s.color, alpha));
          grad.addColorStop(1, hexAlpha(t.color, alpha));
          ctx.strokeStyle = grad;
        } else {
          ctx.strokeStyle = hexAlpha(s.color, alpha);
        }
      } else {
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);
        if (e.kind === 'concept') ctx.setLineDash([4 / cam.k, 4 / cam.k]);
        ctx.strokeStyle = hexAlpha(s.color, alpha);
      }
      ctx.lineWidth = width / Math.sqrt(Math.max(0.55, cam.k));
      ctx.stroke();

      // Animated quantum wave pulse + directional arrow on emphasized conceptual links
      if (e.kind === 'link' && (isIncident || (ch && inChap && e.cross))) {
        ctx.setLineDash([]);
        // Arrowhead near target perimeter
        var tr = 0.88;
        var ax = (1 - tr) * (1 - tr) * s.x + 2 * (1 - tr) * tr * cp.x + tr * tr * t.x;
        var ay = (1 - tr) * (1 - tr) * s.y + 2 * (1 - tr) * tr * cp.y + tr * tr * t.y;
        var tx = 2 * (1 - tr) * (cp.x - s.x) + 2 * tr * (t.x - cp.x);
        var ty = 2 * (1 - tr) * (cp.y - s.y) + 2 * tr * (t.y - cp.y);
        var ang = Math.atan2(ty, tx);
        var head = 7.5 / Math.sqrt(Math.max(0.6, cam.k));
        ctx.fillStyle = hexAlpha(t.color, Math.min(1, alpha + 0.12));
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax - head * Math.cos(ang - 0.42), ay - head * Math.sin(ang - 0.42));
        ctx.lineTo(ax - head * Math.cos(ang + 0.42), ay - head * Math.sin(ang + 0.42));
        ctx.closePath();
        ctx.fill();

        // Moving pulse bead
        if (!state.reducedMotion) {
          var pt = ((state.time * 0.36 + idx * 0.17) % 1);
          var bx = (1 - pt) * (1 - pt) * s.x + 2 * (1 - pt) * pt * cp.x + pt * pt * t.x;
          var by = (1 - pt) * (1 - pt) * s.y + 2 * (1 - pt) * pt * cp.y + pt * pt * t.y;
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = t.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(bx, by, 2.7 / Math.sqrt(Math.max(0.6, cam.k)), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    });
  }

  function drawNodes() {
    var focusId = state.hoveredId || state.selectedId;
    var activeNodes = nodes.filter(isNodeVisible);
    // Draw concepts -> modules -> chapters so major hubs sit crisp on top
    var order = { concept: 0, module: 1, chapter: 2 };
    activeNodes.sort(function (a, b) { return order[a.kind] - order[b.kind]; });

    activeNodes.forEach(function (n) {
      var emp = nodeEmphasis(n);
      var isSel = n.id === state.selectedId;
      var isHov = n.id === state.hoveredId;
      var isHit = state.searchHits && state.searchHits.has(n.id);

      ctx.save();
      ctx.globalAlpha = Math.max(0.12, emp);

      if (n.kind === 'chapter') {
        // Outer luminous aura
        var aura = ctx.createRadialGradient(n.x, n.y, n.r * 0.4, n.x, n.y, n.r * 2.1);
        aura.addColorStop(0, hexAlpha(n.color, isSel || isHov ? 0.48 : 0.28));
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 2.1, 0, Math.PI * 2);
        ctx.fill();

        // Orbital ring
        ctx.strokeStyle = hexAlpha(n.color, isSel || isHov ? 0.92 : 0.48);
        ctx.lineWidth = isSel || isHov ? 2.2 : 1.3;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r + 5.5, 0, Math.PI * 2);
        ctx.stroke();

        // Core planet fill
        var core = ctx.createRadialGradient(n.x - n.r * 0.28, n.y - n.r * 0.28, 3, n.x, n.y, n.r);
        core.addColorStop(0, '#ffffff');
        core.addColorStop(0.28, n.color);
        core.addColorStop(1, '#0c152c');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = hexAlpha('#ffffff', isSel || isHov ? 0.92 : 0.42);
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Physics glyph
        ctx.fillStyle = '#071022';
        ctx.font = '700 15px "JetBrains Mono", "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.data.glyph || n.id, n.x, n.y + 0.5);

        // Label below hub
        drawPillLabel(n.id + ' · ' + n.data.short, n.x, n.y + n.r + 17, n.color, true, emp);
      } else if (n.kind === 'module') {
        var r = isSel || isHov ? n.r * 1.22 : n.r;
        // Glow halo
        if (isSel || isHov || isHit) {
          ctx.strokeStyle = isHit ? '#ffd27a' : '#ffffff';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 5, 0, Math.PI * 2);
          ctx.stroke();
        }

        var mg = ctx.createRadialGradient(n.x - r * 0.3, n.y - r * 0.3, 1.5, n.x, n.y, r);
        mg.addColorStop(0, '#ffffff');
        mg.addColorStop(0.45, n.color);
        mg.addColorStop(1, hexAlpha(n.color, 0.35));
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = hexAlpha('#ffffff', isSel || isHov ? 0.95 : 0.50);
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Pin indicator
        if (n.fx != null && n.fy != null) {
          ctx.fillStyle = '#ffd27a';
          ctx.beginPath();
          ctx.arc(n.x + r * 0.72, n.y - r * 0.72, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Milestone ID inside or beside
        ctx.fillStyle = '#050a18';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(n.id, n.x, n.y + 0.5);

        var showTitle = isSel || isHov || isHit || cam.k >= 0.76 || (state.chapterFilter && n.chapterId === state.chapterFilter) || (focusId && neighborsOf[focusId] && neighborsOf[focusId].has(n.id));
        if (showTitle) {
          var shortT = n.title.length > 10 ? n.title.slice(0, 10) + '…' : n.title;
          drawPillLabel(shortT, n.x, n.y + r + 13, n.color, false, emp);
        }
      } else {
        // Curated core manuscript concept satellite (diamond star)
        var cr = isSel || isHov ? n.r * 1.38 : n.r;
        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = isSel || isHov || isHit ? '#ffffff' : hexAlpha(n.color, 0.85);
        ctx.strokeStyle = hexAlpha(n.color, 0.95);
        ctx.lineWidth = 1.2;
        ctx.fillRect(-cr * 0.72, -cr * 0.72, cr * 1.44, cr * 1.44);
        ctx.strokeRect(-cr * 0.72, -cr * 0.72, cr * 1.44, cr * 1.44);
        ctx.restore();

        var showK = isSel || isHov || isHit || cam.k >= 1.18 || (focusId && neighborsOf[focusId] && neighborsOf[focusId].has(n.id));
        if (showK) {
          var kTxt = n.title.length > 11 ? n.title.slice(0, 11) + '…' : n.title;
          drawPillLabel(kTxt, n.x, n.y + cr + 11, n.color, false, emp * 0.92);
        }
      }

      ctx.restore();
    });
  }

  function drawPillLabel(text, x, y, color, isMajor, emp) {
    ctx.save();
    var fontSize = isMajor ? 13 : 11.5;
    ctx.font = (isMajor ? '600 ' : '500 ') + fontSize + 'px "Plus Jakarta Sans", "PingFang SC", sans-serif';
    var w = ctx.measureText(text).width + 12;
    var h = fontSize + 7;
    ctx.fillStyle = 'rgba(4, 8, 20, ' + (0.82 * Math.max(0.35, emp)) + ')';
    ctx.strokeStyle = hexAlpha(color, isMajor ? 0.55 : 0.28);
    ctx.lineWidth = 1;
    roundRect(ctx, x - w * 0.5, y - h * 0.5, w, h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isMajor ? '#f4f8ff' : '#d8e4ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function hexAlpha(hex, a) {
    var h = String(hex || '#6fe3ff').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16) || 111;
    var g = parseInt(h.slice(2, 4), 16) || 227;
    var b = parseInt(h.slice(4, 6), 16) || 255;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
  }

  function renderFrame(ts) {
    state.time = (ts || 0) * 0.001;
    stepSimulation();

    // Smooth camera easing
    cam.x += (cam.tx - cam.x) * 0.14;
    cam.y += (cam.ty - cam.y) * 0.14;
    cam.k += (cam.tk - cam.k) * 0.14;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBackground();

    ctx.translate(vw * 0.5, vh * 0.5);
    ctx.scale(cam.k, cam.k);
    ctx.translate(-cam.x, -cam.y);

    drawNebulaClouds();
    drawEdges();
    drawNodes();
    ctx.restore();

    requestAnimationFrame(renderFrame);
  }

  /* ==================== 7. Hit Testing & Pointer Interaction ==================== */
  function hitNode(sx, sy) {
    var w = screenToWorld(sx, sy);
    var hit = null;
    var bestD = Infinity;
    var active = nodes.filter(isNodeVisible);
    for (var i = active.length - 1; i >= 0; i--) {
      var n = active[i];
      var pad = n.kind === 'concept' ? 7 : 5;
      var d = Math.hypot(w.x - n.x, w.y - n.y);
      if (d <= n.r + pad / cam.k && d < bestD) {
        bestD = d;
        hit = n;
      }
    }
    return hit;
  }

  var drag = {
    active: false,
    mode: null,        // 'pan' | 'node'
    node: null,
    moved: false,
    startX: 0, startY: 0,
    lastX: 0, lastY: 0
  };
  var pointers = new Map();
  var pinchStartDist = 0;
  var pinchStartK = 1;

  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      var pts = Array.from(pointers.values());
      pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      pinchStartK = cam.tk;
      drag.active = false;
      return;
    }
    var n = hitNode(e.clientX, e.clientY);
    drag.active = true;
    drag.moved = false;
    drag.startX = drag.lastX = e.clientX;
    drag.startY = drag.lastY = e.clientY;
    if (n) {
      drag.mode = 'node';
      drag.node = n;
      canvas.classList.add('dragging');
    } else {
      drag.mode = 'pan';
      drag.node = null;
      canvas.classList.add('dragging');
    }
  });

  canvas.addEventListener('pointermove', function (e) {
    if (pointers.has(e.pointerId)) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (pointers.size === 2) {
      var pts = Array.from(pointers.values());
      var dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
      cam.tk = Math.max(0.32, Math.min(2.8, pinchStartK * (dist / pinchStartDist)));
      return;
    }

    if (drag.active) {
      var dx = e.clientX - drag.lastX;
      var dy = e.clientY - drag.lastY;
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 4) {
        drag.moved = true;
      }
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      if (drag.mode === 'pan') {
        cam.tx -= dx / cam.k;
        cam.ty -= dy / cam.k;
        cam.x = cam.tx;
        cam.y = cam.ty;
      } else if (drag.mode === 'node' && drag.node) {
        var w = screenToWorld(e.clientX, e.clientY);
        drag.node.x = drag.node.fx = w.x;
        drag.node.y = drag.node.fy = w.y;
        if (state.layout === 'force') state.alpha = Math.max(state.alpha, 0.35);
      }
      hideTip();
      return;
    }

    var h = hitNode(e.clientX, e.clientY);
    state.hoveredId = h ? h.id : null;
    canvas.classList.toggle('hovering', !!h);
    if (h) showTip(h, e.clientX, e.clientY);
    else hideTip();
  });

  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (!drag.active) return;
    var wasMoved = drag.moved;
    var clickedNode = drag.mode === 'node' ? drag.node : null;
    drag.active = false;
    drag.mode = null;
    drag.node = null;
    canvas.classList.remove('dragging');

    if (!wasMoved) {
      if (clickedNode) {
        selectNode(clickedNode.id, true);
      } else {
        closePanel();
      }
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  canvas.addEventListener('dblclick', function (e) {
    var n = hitNode(e.clientX, e.clientY);
    if (n && (n.fx != null || n.fy != null)) {
      n.fx = null;
      n.fy = null;
      if (state.layout === 'force') state.alpha = Math.max(state.alpha, 0.45);
      showNotice('已解除节点 ' + n.id + ' 固定');
    }
  });

  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    var before = screenToWorld(e.clientX, e.clientY);
    var factor = e.deltaY < 0 ? 1.14 : 0.88;
    cam.tk = Math.max(0.32, Math.min(2.8, cam.tk * factor));
    cam.k = cam.tk;
    var after = screenToWorld(e.clientX, e.clientY);
    cam.tx += before.x - after.x;
    cam.ty += before.y - after.y;
    cam.x = cam.tx;
    cam.y = cam.ty;
  }, { passive: false });

  function showTip(n, x, y) {
    var kindLabel = n.kind === 'chapter' ? ('第 ' + n.data.num + ' 章主节点 · ' + n.data.pages)
      : n.kind === 'module' ? (n.id + ' · 3D 物理实验室')
      : (n.id + ' · §' + n.data.secno + ' 核心书稿概念');
    var sum = (n.data.summary || '').slice(0, 86);
    if ((n.data.summary || '').length > 86) sum += '…';
    tipEl.innerHTML = '<span class="k">' + CHUNK.esc(kindLabel) + '</span>' +
      '<b>' + CHUNK.esc(n.title) + '</b>' +
      '<div class="d">' + CHUNK.renderInlineHtml(sum, false) + '</div>';
    tipEl.hidden = false;
    var left = Math.min(vw - 332, x + 16);
    var top = Math.min(vh - 130, y + 16);
    tipEl.style.left = Math.max(12, left) + 'px';
    tipEl.style.top = Math.max(70, top) + 'px';
  }
  function hideTip() { tipEl.hidden = true; }

  /* ==================== 8. Detail Frosted Drawer ==================== */
  function openPanel() {
    panelEl.classList.add('open');
    panelEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('panel-open');
  }

  function closePanel() {
    state.selectedId = null;
    panelEl.classList.remove('open');
    panelEl.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('panel-open');
  }

  function selectNode(id, shouldFly) {
    var node = nodeById[id];
    if (!node) return;
    if (node.kind === 'concept' && !state.showConcepts) {
      state.showConcepts = true;
      state.layers.concept = true;
      syncLayerButtons();
    }
    state.selectedId = id;
    renderPanel(node);
    openPanel();
    if (shouldFly) flyToNode(node);

    // Update page context attribute for qm-ai-panel
    if (node.kind === 'module') {
      document.body.setAttribute('data-qm-mx', node.id);
      document.body.setAttribute('data-qm-chap', node.data.chapter);
    } else if (node.kind === 'chapter') {
      document.body.removeAttribute('data-qm-mx');
      document.body.setAttribute('data-qm-chap', node.data.slug);
    } else if (node.kind === 'concept') {
      document.body.setAttribute('data-qm-mx', node.data.module);
      document.body.setAttribute('data-qm-chap', node.data.chapter);
    }

    // Update URL ?focus= smoothly without page reload
    try {
      var u = new URL(window.location.href);
      u.searchParams.set('focus', id);
      window.history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }

  function renderPanel(node) {
    var d = node.data;
    var ch = chaptersById[node.chapterId];
    var preferMjx = CHUNK.hasMathJax();

    // Kicker row
    pKicker.innerHTML =
      '<button type="button" class="chip" style="--c:' + CHUNK.esc(ch.color) + '" data-jump="' + CHUNK.esc(ch.id) + '">' +
      CHUNK.esc('第 ' + ch.num + ' 章 · ' + ch.title) + '</button>' +
      '<span class="badge-id">' + CHUNK.esc(node.kind === 'concept' ? ('§' + d.secno + ' · ' + d.id) : node.id) + '</span>';

    pTitle.textContent = node.title;

    var html = '';
    html += '<p class="summary">' + CHUNK.renderInlineHtml(d.summary || '', preferMjx) + '</p>';

    if (d.tags && d.tags.length) {
      html += '<div class="tags">' + d.tags.map(function (tg) {
        return '<span>' + CHUNK.esc(tg) + '</span>';
      }).join('') + '</div>';
    }

    // Primary & secondary direct jump actions
    html += '<div class="acts">';
    if (node.kind === 'module') {
      html += '<a class="primary" href="../' + CHUNK.esc(d.sim) + '">进入 3D 实验室 →</a>';
      html += '<a href="../' + CHUNK.esc(d.book_anchor || d.book) + '">阅读对应书稿 →</a>';
      html += '<button type="button" data-ask-ai="' + CHUNK.esc(d.id) + '" data-ask-ch="' + CHUNK.esc(d.chapter) + '">✦ 问量子助教</button>';
    } else if (node.kind === 'chapter') {
      html += '<a class="primary" href="../' + CHUNK.esc(d.sim) + '">进入本章门户 →</a>';
      html += '<a href="../' + CHUNK.esc(d.book) + '">阅读本章书稿 →</a>';
      html += '<button type="button" data-ask-ai="" data-ask-ch="' + CHUNK.esc(d.slug) + '">✦ 问本章要点</button>';
    } else {
      html += '<a class="primary" href="../' + CHUNK.esc(d.sim) + '">进入关联 3D 实验室 →</a>';
      html += '<a href="../' + CHUNK.esc(d.book) + '">直达书稿 §' + CHUNK.esc(d.secno) + ' →</a>';
      html += '<button type="button" data-ask-ai="' + CHUNK.esc(d.module) + '" data-ask-ch="' + CHUNK.esc(d.chapter) + '">✦ 问量子助教</button>';
    }
    html += '</div>';

    // Core formulas (rendered with local MathJax or QMChunk fallback)
    if (d.formulas && d.formulas.length) {
      html += '<h3>核心公式</h3><div class="eq-stack">';
      d.formulas.forEach(function (f) {
        html += CHUNK.renderFormulaHtml(f, preferMjx);
      });
      html += '</div>';
    }

    // Concept full text / highlights
    if (node.kind === 'concept' && d.text) {
      html += '<h3>书稿物理提要</h3><div class="sec open"><div class="body" style="display:block;border-top:0;padding:10px 12px">' +
        CHUNK.renderBlocksHtml(d.text, preferMjx) +
        '</div></div>';
      var parentMod = nodeById[d.module];
      if (parentMod) {
        html += '<h3>关联 3D 实验</h3><div class="units">' +
          '<button type="button" class="unit-btn" style="--c:' + CHUNK.esc(parentMod.color) + '" data-jump="' + CHUNK.esc(parentMod.id) + '">' +
          '<b>' + CHUNK.esc(parentMod.id) + '</b><span>' + CHUNK.esc(parentMod.title) + '</span><small>聚焦节点</small></button></div>';
      }
    }

    // Cross-chapter & cross-module links
    if (node.kind === 'module') {
      var rels = linksOf[node.id] || [];
      if (rels.length) {
        html += '<h3>关联跨章脉络（' + rels.length + ' 条）</h3><div class="xlinks">';
        rels.forEach(function (r) {
          var other = r.other;
          var otherCh = chaptersById[other.chapterId];
          var tagText = r.edge.cross ? (r.dir === 'out' ? '跨章延伸 →' : '← 跨章前置') : (r.dir === 'out' ? '章内递进 →' : '← 章内承接');
          html += '<button type="button" class="xlink" data-jump="' + CHUNK.esc(other.id) + '">' +
            '<span class="x-top"><span class="badge" style="--tc:' + CHUNK.esc(other.color) + '">' + CHUNK.esc(tagText) + '</span>' +
            '<span class="to">' + CHUNK.esc(otherCh.id + ' · ' + other.id) + '</span></span>' +
            '<span class="tt">' + CHUNK.esc(other.title) + '</span>' +
            '<span class="nt">' + CHUNK.esc(r.edge.label) + '</span>' +
            '</button>';
        });
        html += '</div>';
      }

      // Curated concept satellites of this module
      var modConcepts = (DATA.concepts || []).filter(function (k) { return k.module === node.id; });
      if (modConcepts.length) {
        html += '<h3>核心书稿概念</h3><div class="units">';
        modConcepts.forEach(function (cp) {
          html += '<button type="button" class="unit-btn" style="--c:' + CHUNK.esc(cp.color) + '" data-jump="' + CHUNK.esc(cp.id) + '">' +
            '<b>§' + CHUNK.esc(cp.secno) + '</b><span>' + CHUNK.esc(cp.title) + '</span><small>查看提要</small></button>';
        });
        html += '</div>';
      }

      // Expandable manuscript sections
      if (d.sections && d.sections.length) {
        html += '<h3>配套书稿小节</h3><div class="secs">';
        d.sections.forEach(function (sec, idx) {
          html += '<div class="sec' + (idx === 0 ? ' open' : '') + '">' +
            '<button type="button" class="sec-toggle"><span class="n">' + CHUNK.esc(sec.secno || '§') + '</span>' +
            '<span>' + CHUNK.esc(sec.title) + '</span><span class="chev">▸</span></button>' +
            '<div class="body">' + CHUNK.renderBlocksHtml(sec.summary || sec.text, preferMjx) +
            '<a class="sec-link" href="../' + CHUNK.esc(sec.href) + '">在统一书稿中精读本节 →</a></div></div>';
        });
        html += '</div>';
      }
    }

    // Chapter child modules & concepts + cross-chapter bridges
    if (node.kind === 'chapter') {
      var childMods = (d.modules || []).map(function (mid) { return modulesById[mid]; }).filter(Boolean);
      html += '<h3>本章 3D 实验室（' + childMods.length + ' 个）</h3><div class="units">';
      childMods.forEach(function (m) {
        html += '<button type="button" class="unit-btn" style="--c:' + CHUNK.esc(m.color) + '" data-jump="' + CHUNK.esc(m.id) + '">' +
          '<b>' + CHUNK.esc(m.id) + '</b><span>' + CHUNK.esc(m.title) + '</span><small>详情</small></button>';
      });
      html += '</div>';

      var chConcepts = (DATA.concepts || []).filter(function (k) { return k.chapter_id === node.id; });
      if (chConcepts.length) {
        html += '<h3>本章核心书稿概念（' + chConcepts.length + ' 个）</h3><div class="units">';
        chConcepts.forEach(function (cp) {
          html += '<button type="button" class="unit-btn" style="--c:' + CHUNK.esc(cp.color) + '" data-jump="' + CHUNK.esc(cp.id) + '">' +
            '<b>§' + CHUNK.esc(cp.secno) + '</b><span>' + CHUNK.esc(cp.title) + '</span><small>' + CHUNK.esc(cp.module) + '</small></button>';
        });
        html += '</div>';
      }

      // Cross-chapter bridges touching this chapter
      var bridges = edges.filter(function (e) {
        return e.kind === 'link' && e.cross && (e.s.chapterId === node.id || e.t.chapterId === node.id);
      });
      if (bridges.length) {
        html += '<h3>跨章知识桥梁（' + bridges.length + ' 条）</h3><div class="xlinks">';
        bridges.forEach(function (e) {
          var isOut = e.s.chapterId === node.id;
          var other = isOut ? e.t : e.s;
          var mine = isOut ? e.s : e.t;
          var och = chaptersById[other.chapterId];
          html += '<button type="button" class="xlink" data-jump="' + CHUNK.esc(other.id) + '">' +
            '<span class="x-top"><span class="badge" style="--tc:' + CHUNK.esc(och.color) + '">' +
            CHUNK.esc(isOut ? (mine.id + ' → ' + och.id) : (och.id + ' → ' + mine.id)) + '</span>' +
            '<span class="to">' + CHUNK.esc(other.id) + '</span></span>' +
            '<span class="tt">' + CHUNK.esc(other.title) + '</span>' +
            '<span class="nt">' + CHUNK.esc(e.label) + '</span></button>';
        });
        html += '</div>';
      }
    }

    pBody.innerHTML = html;
    pScroll.scrollTop = 0;

    // Bind internal jump buttons, accordions, and AI trigger
    Array.prototype.forEach.call(panelEl.querySelectorAll('[data-jump]'), function (btn) {
      btn.addEventListener('click', function () {
        selectNode(btn.getAttribute('data-jump'), true);
      });
    });
    Array.prototype.forEach.call(pBody.querySelectorAll('.sec-toggle'), function (btn) {
      btn.addEventListener('click', function () {
        btn.parentElement.classList.toggle('open');
      });
    });
    Array.prototype.forEach.call(pBody.querySelectorAll('[data-ask-ai]'), function (btn) {
      btn.addEventListener('click', function () {
        if (window.QM_AI && typeof window.QM_AI.open === 'function') {
          window.QM_AI.open({
            module: btn.getAttribute('data-ask-ai') || null,
            chapter: btn.getAttribute('data-ask-ch') || null
          });
        }
      });
    });

    CHUNK.typeset(pBody);
  }

  /* ==================== 9. Chapter Chips, Legend, Search & List View ==================== */
  function buildChips() {
    var html = '<button type="button" data-ch="" aria-current="true" style="--c:#7fe0ff">' +
      '<span class="dot"></span><span class="cid">ALL</span><span>全部八章</span><small>27</small></button>';
    DATA.chapters.forEach(function (c) {
      html += '<button type="button" data-ch="' + CHUNK.esc(c.id) + '" aria-current="false" style="--c:' + CHUNK.esc(c.color) + '">' +
        '<span class="dot"></span><span class="cid">' + CHUNK.esc(c.id) + '</span><span>' + CHUNK.esc(c.short) + '</span>' +
        '<small>' + (c.modules ? c.modules.length : 0) + '</small></button>';
    });
    chipsEl.innerHTML = html;

    Array.prototype.forEach.call(chipsEl.querySelectorAll('button'), function (btn) {
      btn.addEventListener('click', function () {
        var cid = btn.getAttribute('data-ch') || null;
        if (cid && state.chapterFilter === cid) cid = null;
        setChapterFilter(cid);
      });
    });
  }

  function setChapterFilter(cid) {
    state.chapterFilter = cid;
    Array.prototype.forEach.call(chipsEl.querySelectorAll('button'), function (b) {
      var val = b.getAttribute('data-ch') || null;
      b.setAttribute('aria-current', val === cid ? 'true' : 'false');
    });
    if (cid) {
      var group = nodes.filter(function (n) { return n.chapterId === cid && isNodeVisible(n); });
      fitView(group, false);
      selectNode(cid, false);
    } else {
      fitView(null, false);
    }
  }

  function buildLegend() {
    var items = [
      { key: 'cross', label: '跨章知识脉络', color: '#6fe3ff', count: crossCount, dash: false },
      { key: 'intra', label: '章内演进关联', color: '#ffd27a', count: intraCount, dash: false },
      { key: 'belongs', label: '章–实验隶属', color: '#b79bff', count: belongsCount, dash: false },
      { key: 'concept', label: '书稿核心概念', color: '#7ff0cf', count: conceptEdgeCount, dash: true }
    ];
    legendItemsEl.innerHTML = items.map(function (it) {
      var lineSvg = '<svg width="24" height="10" viewBox="0 0 24 10" aria-hidden="true">' +
        '<line x1="1" y1="5" x2="23" y2="5" stroke="' + it.color + '" stroke-width="2"' +
        (it.dash ? ' stroke-dasharray="3 3"' : '') + '/></svg>';
      return '<button type="button" data-layer="' + it.key + '" aria-pressed="true">' +
        lineSvg + '<span>' + it.label + '</span><span class="cnt">' + it.count + '</span></button>';
    }).join('');

    Array.prototype.forEach.call(legendItemsEl.querySelectorAll('button'), function (btn) {
      btn.addEventListener('click', function () {
        var k = btn.getAttribute('data-layer');
        state.layers[k] = !state.layers[k];
        if (k === 'concept') state.showConcepts = state.layers.concept;
        syncLayerButtons();
      });
    });
  }

  function syncLayerButtons() {
    if (btnConcepts) btnConcepts.setAttribute('aria-pressed', state.showConcepts ? 'true' : 'false');
    Array.prototype.forEach.call(legendItemsEl.querySelectorAll('button'), function (b) {
      var k = b.getAttribute('data-layer');
      b.setAttribute('aria-pressed', state.layers[k] ? 'true' : 'false');
    });
  }

  function setLayout(mode) {
    state.layout = mode;
    btnLayoutOrbit.setAttribute('aria-pressed', mode === 'orbit' ? 'true' : 'false');
    btnLayoutForce.setAttribute('aria-pressed', mode === 'force' ? 'true' : 'false');
    if (mode === 'force') {
      // Nudge nodes slightly for lively organic settling
      nodes.forEach(function (n, i) {
        if (n.fx == null && n.fy == null) {
          n.vx += Math.cos(i * 2.3) * 1.6;
          n.vy += Math.sin(i * 2.3) * 1.6;
        }
      });
      state.alpha = 1.0;
      showNotice('已切换为「力导向星云」物理布局');
    } else {
      nodes.forEach(function (n) { n.fx = null; n.fy = null; });
      showNotice('已切换为「星轨拓扑」黄金轨道布局');
    }
  }

  // Real-time search & highlight
  function runSearch(query) {
    var q = String(query || '').trim();
    state.searchQuery = q;
    qClear.hidden = !q;
    if (!q) {
      state.searchHits = null;
      qRes.hidden = true;
      qRes.innerHTML = '';
      return;
    }
    var low = q.toLowerCase();
    var terms = low.split(/\s+/).filter(Boolean);
    var scored = [];

    nodes.forEach(function (n) {
      var d = n.data;
      var hayId = (n.id + ' ' + (d.slug || '') + ' ' + (d.secno || '')).toLowerCase();
      var hayTitle = (n.title || '').toLowerCase();
      var hayTags = ((d.tags || []).join(' ')).toLowerCase();
      var hayBody = ((d.summary || '') + ' ' + ((d.formulas || []).join(' '))).toLowerCase();
      var sc = 0;

      if (hayId === low) sc += 120;
      else if (hayId.indexOf(low) !== -1) sc += 65;
      if (hayTitle.indexOf(low) !== -1) sc += 80;
      if (hayTags.indexOf(low) !== -1) sc += 55;
      if (hayBody.indexOf(low) !== -1) sc += 28;

      if (terms.length > 1) {
        var matched = 0;
        terms.forEach(function (tm) {
          if (hayId.indexOf(tm) !== -1 || hayTitle.indexOf(tm) !== -1 || hayTags.indexOf(tm) !== -1 || hayBody.indexOf(tm) !== -1) {
            matched++;
          }
        });
        if (matched === terms.length) sc += 45;
      }

      if (sc > 0) scored.push({ node: n, score: sc });
    });

    scored.sort(function (a, b) { return b.score - a.score; });
    state.searchHits = new Set(scored.map(function (s) { return s.node.id; }));
    state.searchIdx = scored.length ? 0 : -1;

    if (!scored.length) {
      qRes.innerHTML = '<li style="cursor:default;color:var(--muted)">未找到匹配“' + CHUNK.esc(q) + '”的节点</li>';
      qRes.hidden = false;
      return;
    }

    qRes.innerHTML = scored.slice(0, 12).map(function (item, idx) {
      var n = item.node;
      var kindTag = n.kind === 'chapter' ? '章' : n.kind === 'module' ? '3D实验' : '概念';
      return '<li role="option" data-id="' + CHUNK.esc(n.id) + '" aria-selected="' + (idx === 0 ? 'true' : 'false') + '">' +
        '<div class="r-t"><span class="r-dot" style="--c:' + CHUNK.esc(n.color) + '"></span>' +
        '<span>' + highlightMatch(n.title, q) + '</span><i>' + CHUNK.esc(n.id + ' · ' + kindTag) + '</i></div>' +
        '<div class="r-s">' + CHUNK.esc((n.data.summary || '').slice(0, 68)) + '</div></li>';
    }).join('');
    qRes.hidden = false;

    Array.prototype.forEach.call(qRes.querySelectorAll('li[data-id]'), function (li) {
      li.addEventListener('click', function () {
        var id = li.getAttribute('data-id');
        qRes.hidden = true;
        selectNode(id, true);
      });
    });
  }

  function highlightMatch(text, q) {
    var escT = CHUNK.esc(text);
    var escQ = CHUNK.esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return escT.replace(new RegExp(escQ, 'ig'), function (m) { return '<mark>' + m + '</mark>'; });
    } catch (e) {
      return escT;
    }
  }

  function buildListView() {
    lvInner.innerHTML = DATA.chapters.map(function (c) {
      var mods = (c.modules || []).map(function (mid) { return modulesById[mid]; }).filter(Boolean);
      var modHtml = mods.map(function (m) {
        return '<button type="button" class="unit-btn" style="--c:' + CHUNK.esc(m.color) + '" data-lv-jump="' + CHUNK.esc(m.id) + '">' +
          '<b>' + CHUNK.esc(m.id) + '</b><span>' + CHUNK.esc(m.title) + '</span><small>聚焦</small></button>';
      }).join('');
      return '<div class="lv-ch" style="--c:' + CHUNK.esc(c.color) + '">' +
        '<h2>' + CHUNK.esc(c.id + ' · ' + c.title) + '</h2>' +
        '<p>' + CHUNK.esc(c.summary) + '</p>' +
        '<div class="units">' + modHtml + '</div></div>';
    }).join('');

    Array.prototype.forEach.call(lvInner.querySelectorAll('[data-lv-jump]'), function (btn) {
      btn.addEventListener('click', function () {
        toggleListView(false);
        selectNode(btn.getAttribute('data-lv-jump'), true);
      });
    });
  }

  function toggleListView(force) {
    var show = typeof force === 'boolean' ? force : listViewEl.hidden;
    listViewEl.hidden = !show;
    btnList.setAttribute('aria-pressed', show ? 'true' : 'false');
    if (show && !lvInner.children.length) buildListView();
  }

  /* ==================== 10. Event Bindings & URL ?focus= ==================== */
  btnLayoutOrbit.addEventListener('click', function () { setLayout('orbit'); });
  btnLayoutForce.addEventListener('click', function () { setLayout('force'); });
  btnConcepts.addEventListener('click', function () {
    state.showConcepts = !state.showConcepts;
    state.layers.concept = state.showConcepts;
    syncLayerButtons();
    if (state.layout === 'force') state.alpha = Math.max(state.alpha, 0.35);
  });
  btnFit.addEventListener('click', function () { fitView(null, false); });
  btnZoomFit.addEventListener('click', function () { fitView(null, false); });
  btnZoomIn.addEventListener('click', function () { cam.tk = Math.min(2.8, cam.tk * 1.25); });
  btnZoomOut.addEventListener('click', function () { cam.tk = Math.max(0.32, cam.tk * 0.8); });
  btnList.addEventListener('click', function () { toggleListView(); });
  pClose.addEventListener('click', closePanel);
  btnResetView.addEventListener('click', function () {
    nodes.forEach(function (n) { n.fx = null; n.fy = null; });
    state.chapterFilter = null;
    state.searchHits = null;
    qInput.value = '';
    qClear.hidden = true;
    qRes.hidden = true;
    state.showConcepts = true;
    state.layers = { cross: true, intra: true, belongs: true, concept: true };
    syncLayerButtons();
    setChapterFilter(null);
    closePanel();
    fitView(null, false);
    showNotice('已重置星云视野与全部图层');
  });

  qInput.addEventListener('input', function () { runSearch(qInput.value); });
  qClear.addEventListener('click', function () {
    qInput.value = '';
    runSearch('');
    qInput.focus();
  });
  qInput.addEventListener('keydown', function (e) {
    var items = qRes.querySelectorAll('li[data-id]');
    if (!items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      state.searchIdx = (state.searchIdx + 1) % items.length;
      Array.prototype.forEach.call(items, function (li, i) { li.setAttribute('aria-selected', i === state.searchIdx ? 'true' : 'false'); });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      state.searchIdx = (state.searchIdx - 1 + items.length) % items.length;
      Array.prototype.forEach.call(items, function (li, i) { li.setAttribute('aria-selected', i === state.searchIdx ? 'true' : 'false'); });
    } else if (e.key === 'Enter' && state.searchIdx >= 0 && items[state.searchIdx]) {
      e.preventDefault();
      var id = items[state.searchIdx].getAttribute('data-id');
      qRes.hidden = true;
      selectNode(id, true);
    } else if (e.key === 'Escape') {
      qRes.hidden = true;
      qInput.blur();
    }
  });

  document.addEventListener('click', function (e) {
    if (!qRes.hidden && !e.target.closest('.search')) qRes.hidden = true;
  });

  document.addEventListener('keydown', function (e) {
    var tag = e.target && e.target.tagName;
    var typing = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);
    if (e.key === '/' && !typing) {
      e.preventDefault();
      qInput.focus();
      qInput.select();
    } else if ((e.key === 'f' || e.key === 'F') && !typing) {
      fitView(null, false);
    } else if ((e.key === 'l' || e.key === 'L') && !typing) {
      toggleListView();
    } else if (e.key === 'Escape') {
      if (!listViewEl.hidden) toggleListView(false);
      else if (panelEl.classList.contains('open')) closePanel();
    }
  });

  function resolveFocusParam(raw) {
    if (!raw) return null;
    var key = String(raw).trim();
    if (nodeById[key]) return key;
    var up = key.toUpperCase();
    if (nodeById[up]) return up;
    // Match by module or chapter slug
    for (var i = 0; i < DATA.modules.length; i++) {
      if (DATA.modules[i].slug === key) return DATA.modules[i].id;
    }
    for (var j = 0; j < DATA.chapters.length; j++) {
      if (DATA.chapters[j].slug === key) return DATA.chapters[j].id;
    }
    return null;
  }

  buildChips();
  buildLegend();
  fitView(null, true);

  // Auto-focus URL ?focus=M16 (or C1..C8, K*, slug)
  try {
    var params = new URLSearchParams(window.location.search);
    var focusParam = params.get('focus') || params.get('m') || params.get('node');
    var targetId = resolveFocusParam(focusParam);
    if (targetId) {
      setTimeout(function () { selectNode(targetId, true); }, 60);
    }
  } catch (e) {}

  requestAnimationFrame(renderFrame);
})();
